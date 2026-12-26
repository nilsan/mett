/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

/// <reference lib="dom" />
import { test, expect, adminLogin } from './fixtures';

// Regression: the admin census input committed only on blur, so editing it with
// the native number-spinner up/down arrows (which fire `change` but never blur)
// silently dropped the edit. It must now persist on `change` too.
test.describe('admin census input', () => {
  test('spinner/arrow change persists without blurring the field', async ({ page, request }) => {
    // /admin is GM-gated — log the page's browser context in.
    await adminLogin(page.context().request);
    await page.goto('/admin');

    const input = page.locator('input.census-admin-input').first();
    await expect(input).toBeVisible();
    const pid = await input.getAttribute('data-player-id');
    expect(pid).toBeTruthy();

    // ArrowUp on a focused number input increments it and fires input+change with
    // NO blur — the same event sequence as clicking the spinner's up arrow.
    await input.focus();
    await input.press('ArrowUp');

    // The value must be persisted server-side even though the field never blurred.
    await expect
      .poll(async () => {
        const res = await request.get('/api/state');
        const state = await res.json();
        const c = state.census.find((row: { player_id: number }) => String(row.player_id) === pid);
        return c?.population ?? null;
      }, { message: 'census population must persist on change-without-blur' })
      .not.toBeNull();
  });
});

// The advance VP follows the cards live and opens the GM's card correction
// dialog: any card, locked or not, in any phase.
test.describe('admin: cards', () => {
  test('Adv VP opens the card dialog, where the GM unticks a locked card', async ({ page, request }) => {
    await adminLogin(page.context().request);
    await page.goto('/admin');
    const state = await (await request.get('/api/state')).json();
    const id = state.players.find((p: { civ_slug: string }) => p.civ_slug === 'minoa').id;
    await request.post(`/api/players/${id}/advances`, { data: { ids: ['military', 'mysticism'] } });
    await request.post('/api/debug/set-round', { data: { round: state.game.current_round + 1 } });
    const vp = page.locator(`.adv-pts-btn[data-player-id="${id}"]`);
    await expect(vp).toHaveText('4');
    await vp.click();
    const dialog = page.locator('#gm-cards');
    await expect(dialog).toBeVisible();
    await expect(dialog.locator('h3')).toHaveText('Correct cards: Minoa');
    await expect(dialog).toContainText('GM correction');
    const tile = dialog.locator('.adv-pick[data-advance="mysticism"]');
    await expect(tile).toHaveAttribute('aria-pressed', 'true');
    await expect(tile).not.toHaveAttribute('aria-disabled', 'true');
    await tile.click();
    await expect.poll(async () => (await (await request.get('/api/state')).json()).advances[id].map((h: { id: string }) => h.id))
      .toEqual(['military']);
    await expect(vp).toHaveText('3');
    await expect(tile).toHaveAttribute('aria-pressed', 'false');
    await dialog.locator('.gm-cards-close').click();
    await expect(dialog).toBeHidden();
  });
  test('the GM reopens a purchase the player confirmed', async ({ page, request }) => {
    await adminLogin(page.context().request);
    const state = await (await request.get('/api/state')).json();
    const id = state.players.find((p: { civ_slug: string }) => p.civ_slug === 'minoa').id;
    await request.post('/api/game/cities/clear');
    // A card Minoa doesn't hold yet in this (randomly seeded) game.
    const held: string[] = (state.advances[id] ?? []).map((h: { id: string }) => h.id);
    const fresh = ['pottery', 'masonry', 'mysticism', 'cloth-making'].find(c => !held.includes(c))!;
    await request.post(`/api/players/${id}/advances`, { data: { ids: [...held, fresh] } });
    expect((await request.post(`/api/players/${id}/advances/confirm`, { data: {} })).ok()).toBe(true);
    await page.goto('/admin');
    await page.locator(`.adv-pts-btn[data-player-id="${id}"]`).click();
    const dialog = page.locator('#gm-cards');
    await expect(dialog.locator('.adv-basket')).toContainText('Confirmed by the player');
    await dialog.locator('.adv-basket-reopen').click();
    await expect(dialog.locator('.adv-basket-clear')).toBeVisible();
    await expect.poll(async () => (await (await request.get('/api/state')).json()).players
      .find((p: { id: number }) => p.id === id).cards_confirmed).toBe(0);
  });

  test('the GM can still reopen a confirmed purchase after removing its only card', async ({ page, request }) => {
    await adminLogin(page.context().request);
    const state = await (await request.get('/api/state')).json();
    const id = state.players.find((p: { civ_slug: string }) => p.civ_slug === 'minoa').id;
    await request.post(`/api/players/${id}/advances`, { data: { ids: [] } });
    await request.post('/api/game/cities/clear');
    await request.post(`/api/players/${id}/advances`, { data: { ids: ['pottery'] } });
    await request.post(`/api/players/${id}/advances/confirm`, { data: {} });
    await page.goto('/admin');
    await page.locator(`.adv-pts-btn[data-player-id="${id}"]`).click();
    const dialog = page.locator('#gm-cards');
    await dialog.locator('.adv-pick[data-advance="pottery"]').click();
    await expect(dialog.locator('.adv-basket')).toContainText('No cards bought this round');
    await dialog.locator('.adv-basket-reopen').click();
    await expect(dialog.locator('.adv-basket')).toHaveCount(0);
    await expect.poll(async () => (await (await request.get('/api/state')).json()).players
      .find((p: { id: number }) => p.id === id).cards_confirmed).toBe(0);
  });
});

test.describe('after the game', () => {
  /** Play the seeded game's last round to its end. */
  async function endGame(request: import('@playwright/test').APIRequestContext) {
    const { players } = await (await request.get('/api/state')).json();
    await request.post(`/api/players/${players[0].id}/ast`, { data: { level: 80 } });
    await request.post('/api/debug/census', { data: { seed: 1 } });
    await request.post('/api/game/cities/clear');
    await request.post('/api/debug/cities', { data: { seed: 1 } });
    expect(await (await request.post('/api/game/round/next', { data: {} })).json()).toMatchObject({ ended: true });
  }

  for (const [name, viewport] of [['desktop', { width: 1920, height: 1080 }], ['phone', { width: 412, height: 915 }]] as const) {
    test(`the GM corrects a card on the final scores (${name})`, async ({ page, request }) => {
      await page.setViewportSize(viewport);
      await adminLogin(page.context().request);
      const { players } = await (await request.get('/api/state')).json();
      const id = players.find((p: { civ_slug: string }) => p.civ_slug === 'minoa').id;
      await request.post(`/api/players/${id}/advances`, { data: { ids: ['pottery'] } });
      await endGame(request);
      await page.goto('/admin');
      const vp = page.locator(`.adv-pts-btn[data-player-id="${id}"]`);
      const row = page.locator('.game-over-table tr', { has: vp });
      const total = async () => Number(await row.locator('.go-total strong').textContent());
      await expect(vp).toHaveText('1');
      const before = await total();
      await vp.click();
      const dialog = page.locator('#gm-cards');
      await dialog.locator('.adv-pick[data-advance="mysticism"]').click();
      await expect(dialog.locator('.adv-pick[data-advance="mysticism"]')).toHaveAttribute('aria-pressed', 'true');
      await expect(dialog.locator('.adv-basket')).toHaveCount(0);
      await dialog.locator('.gm-cards-close').click();
      await expect(vp).toHaveText('2');
      expect(await total()).toBe(before + 1);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    });
  }

  test('a player can look through their cards but not change anything, and the open page follows the end', async ({ page, request }) => {
    const { players } = await (await request.get('/api/state')).json();
    const id = players.find((p: { civ_slug: string }) => p.civ_slug === 'minoa').id;
    await request.post('/api/game/cities/clear');
    await request.post(`/api/players/${id}/advances`, { data: { ids: ['pottery', 'monument'] } });
    await page.goto('/minoa#cards');
    await expect(page.locator('.adv-buy').first()).toBeVisible();
    await endGame(request);
    await expect(page.locator('#adv-picker')).toContainText('The game is over');
    const readOnly = async () => {
      await expect(page.locator('#tab-cards')).toBeVisible();
      await expect(page.locator('.adv-buy, .adv-basket, .adv-choice, .adv-choice-change')).toHaveCount(0);
      await expect(page.locator('#adv-picker .adv-ref-held')).toHaveCount(2);
      const pottery = page.locator('#adv-picker details[data-advance-ref="pottery"]');
      if (await pottery.getAttribute('open') === null) await pottery.locator('summary').click();
      await expect(pottery).toContainText('Bought in round');
    };
    await readOnly();
    await page.reload();
    await readOnly();
    await page.locator('#tab-btn-round').click();
    await expect(page.locator('#tab-round')).toContainText('The game is over');
    await expect(page.locator('#tab-round')).toContainText('Cities:');
    await expect(page.locator('#tab-round button, #tab-round input, #tab-round select')).toHaveCount(0);
    for (const tab of ['ast', 'calamities']) {
      await page.locator(`#tab-btn-${tab}`).click();
      await expect(page.locator(`#tab-${tab}`)).toBeVisible();
    }
  });

  test('a correction updates the final placing on every open player page, and a second admin page follows the end', async ({ page, context, request }) => {
    await adminLogin(context.request);
    const { players } = await (await request.get('/api/state')).json();
    const [first, second] = players;
    // Two 6 VP cards keep the first ahead whatever the random city counts are.
    await request.post(`/api/players/${first.id}/advances`, { data: { ids: ['politics', 'monotheism'] } });
    await request.post(`/api/players/${second.id}/advances`, { data: { ids: [] } });
    await page.goto('/admin');
    await expect(page.locator('.round-section')).toBeVisible();
    await endGame(request);
    await expect(page.locator('#game-over')).toBeVisible();
    // Level on the A.S.T., the second empire passes the first with its cards.
    const placing = page.locator('.ast-section .ast-level-value').first();
    await page.goto(`/${first.civ_slug}#ast`);
    await request.post(`/api/players/${second.id}/ast`, { data: { level: 80 } });
    await expect(placing).toHaveText('1st');
    const all = ['anatomy', 'library', 'monotheism', 'monument', 'politics', 'military', 'theology'];
    await request.post(`/api/players/${second.id}/advances`, { data: { add: all } });
    await expect(placing).toHaveText('2nd');
  });
});
