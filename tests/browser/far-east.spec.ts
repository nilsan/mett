/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

import type { APIRequestContext, Page } from '@playwright/test';
import { test, expect, adminLogin } from './fixtures.js';

/** A Far East game after calamities, when cards are bought; Tang's id. */
async function buyingPhase(request: APIRequestContext, cards: string[]): Promise<number> {
  const post = async (path: string, data: object = {}) => {
    const res = await request.post(path, { data });
    expect(res.ok(), `${path}: ${await res.text()}`).toBe(true);
  };
  await post('/api/debug/simulate', { expert: 1, player_count: 6, rounds: 0, scenario: 'fareast', seed: 1 });
  await post('/api/debug/census', { seed: 1 });
  await post('/api/debug/cities', { seed: 1 });
  await post('/api/game/cities/clear');
  const { players } = await (await request.get('/api/state')).json();
  const tang = players.find((p: { civ_slug: string }) => p.civ_slug === 'tang').id;
  await post(`/api/players/${tang}/advances`, { ids: cards });
  return tang;
}

const chooser = (page: Page, id: string) => page.locator(`.adv-choice[data-choice-for="${id}"]`);

test('setup offers the scenarios that exist for the player count', async ({ page, request }) => {
  await adminLogin(page.context().request);
  expect((await request.post('/api/game/reset', { data: { confirm: true } })).ok()).toBe(true);
  await page.goto('/admin');
  const shown = page.locator('input[name="scenario"]:visible');
  await page.locator('#player-count').selectOption('4');
  await expect(shown).toHaveCount(4);
  await page.locator('#player-count').selectOption('8');
  await expect(shown).toHaveCount(3);
  await page.locator('input[name="scenario"][value="fareast"]').check();
  await expect(page.locator('body')).toContainText('Majapahit');
  await page.locator('#player-count').selectOption('30');
  await expect(shown).toHaveCount(0);
});

test('one tap picks Paper Money’s colour, and the page does not scroll sideways', async ({ page, request }) => {
  const tang = await buyingPhase(request, ['paper-money']);
  await page.setViewportSize({ width: 412, height: 915 });
  await page.goto('/tang#cards');
  await expect(page.locator('body')).toContainText('Far East block');
  await chooser(page, 'paper-money').locator('[data-choice-colour="arts"]').click();
  await expect(chooser(page, 'paper-money')).toHaveCount(0);
  const { advances } = await (await request.get('/api/state')).json();
  expect(advances[tang][0].choice).toEqual({ arts: 10 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test('Esoteric Doctrine swaps in two taps, the round after it was bought', async ({ page, request }) => {
  // Six players start with 5 credits in each colour; cards add the rest.
  const tang = await buyingPhase(request, ['esoteric-doctrine', 'literature', 'court-culture']);
  await page.goto('/tang#cards');
  await expect(page.locator('.adv-ref-item').first()).toBeVisible();
  await expect(chooser(page, 'esoteric-doctrine')).toHaveCount(0);
  await request.post('/api/debug/cities', { data: { seed: 1 } });
  expect((await request.post('/api/game/round/next', { data: {} })).ok()).toBe(true);
  await page.reload();
  const box = chooser(page, 'esoteric-doctrine');
  await box.locator('[data-choice-colour]:enabled').first().click();
  await expect(box).toContainText('in which colour');
  await box.locator('[data-choice-cancel]').click();
  await expect(box).toContainText('Which colour do you give');
  const from = await box.locator('[data-choice-colour]:enabled').first().getAttribute('data-choice-colour');
  await box.locator('[data-choice-colour]:enabled').first().click();
  await box.locator('[data-choice-colour]:enabled').first().click();
  await expect(box).toHaveCount(0);
  const { advances } = await (await request.get('/api/state')).json();
  const choice = advances[tang].find((h: { id: string }) => h.id === 'esoteric-doctrine').choice;
  expect(choice[from!]).toBe(-10);
  expect(Object.values(choice).reduce((a, b) => (a as number) + (b as number), 0)).toBe(0);
});

test('Primal Philosophy: take a free card, see the prices drop, change your mind', async ({ page, request }) => {
  const tang = await buyingPhase(request, ['primal-philosophy']);
  const { players } = await (await request.get('/api/state')).json();
  for (const p of players) {
    if (p.id !== tang) await request.post(`/api/players/${p.id}/advances`, { data: { ids: ['alchemy', 'feudalism'] } });
  }
  await request.post('/api/debug/cities', { data: { seed: 1 } });
  expect((await request.post('/api/game/round/next', { data: {} })).ok()).toBe(true);
  await page.setViewportSize({ width: 412, height: 915 });
  await page.goto('/tang#cards');
  const box = page.locator('.adv-free');
  await expect(box).toContainText('after calamities');
  await request.post('/api/debug/census', { data: { seed: 1 } });
  await request.post('/api/debug/cities', { data: { seed: 1 } });
  await request.post('/api/game/cities/clear', { data: {} });
  await expect(box).toContainText('Take one of these for free');
  const price = page.locator('[data-advance-ref="spiritual-guidance"] .adv-ref-meta');
  const before = await price.textContent();
  await box.locator('[data-free-card="shamanism"]').click();
  await expect(box).toContainText('Shamanism is your free card');
  await expect(page.locator('.adv-basket-cost')).toHaveText('0');
  await expect(price).not.toHaveText(before!);
  // Confirming with nothing but the free card asks whether that is all.
  let only = '';
  page.once('dialog', d => { only = d.message(); void d.dismiss(); });
  await page.locator('.adv-basket-confirm').click();
  expect(only).toContain('Take only your free card, Shamanism, and buy nothing else');
  await expect(page.locator('.adv-basket-confirm')).toBeVisible(); // cancelled: still open
  await box.locator('[data-free-card=""]').click();
  await expect(price).toHaveText(before!);
  await expect(box.locator('[data-free-card="shamanism"]')).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  // Confirming without it warns first.
  await page.locator('[data-advance-ref="shamanism"] .adv-buy').click();
  await expect(page.locator('.adv-basket-confirm')).toBeVisible();
  let asked = '';
  page.once('dialog', d => { asked = d.message(); void d.dismiss(); });
  await page.locator('.adv-basket-confirm').click();
  expect(asked).toContain('not taken your free card');
});

test('Pirate Incursion: everyone is told in round 6, until the census is revealed', async ({ page, request }) => {
  await request.post('/api/debug/simulate', { data: { expert: 1, player_count: 11, rounds: 5, scenario: 'fareast', seed: 1 } });
  await adminLogin(page.context().request);
  const fits = async () => expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await page.goto('/admin');
  const order = (await page.locator('p.event-line').textContent())!.match(/order: (.*)\./)![1]!.split(', ');
  expect(order).toHaveLength(11);
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/');
  await expect(page.locator('.event-line')).toContainText('Pirate Incursion');
  // One line at 1080p: the board has no room to grow.
  expect((await page.locator('.phase-strip').boundingBox())!.height).toBeLessThan(40);
  await page.setViewportSize({ width: 412, height: 915 });
  await fits();
  await page.goto('/ming');
  const note = page.locator('.event-note');
  const pos = order.indexOf('Ming') + 1;
  await expect(note).toContainText(new RegExp(`You are ${pos}(st|nd|rd|th) of 11`));
  await fits();
  await request.post('/api/debug/census', { data: { seed: 1 } });
  await expect(note).toHaveCount(0); // live, without a reload
  await page.goto('/');
  await expect(page.locator('.event-line')).toHaveCount(0);
});

test('a card bought this round changes the Calamities tab from the next round', async ({ page, request }) => {
  await buyingPhase(request, ['spiritual-guidance']);
  await page.goto('/tang#calamities');
  await expect(page.locator('.cal-ref-item').first()).toBeVisible();
  await expect(page.locator('#cal-ref .cal-held')).toHaveCount(0);
  await request.post('/api/debug/cities', { data: { seed: 1 } });
  await request.post('/api/game/round/next', { data: {} });
  await expect(page.locator('#cal-ref .cal-held')).not.toHaveCount(0);
});
