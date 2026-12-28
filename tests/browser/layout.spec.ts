/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

/// <reference lib="dom" />
import type { APIRequestContext } from '@playwright/test';
import { test, expect, adminLogin } from './fixtures';
import { ADVANCES, SPECIAL_ABILITY_IDS, WONDER_ID } from '../../src/shared/advances';

/** Cards worth exactly `points` VP, 6s and 3s first, none that changes a flag
 *  the board shows (Wonder, special abilities) or asks for a colour choice. */
function cardsWorth(points: number): string[] {
  const plain = ADVANCES.filter(a => a.id !== WONDER_ID && !SPECIAL_ABILITY_IDS.includes(a.id) && !a.choiceCredits)
    .sort((a, b) => b.vp - a.vp);
  const ids: string[] = [];
  for (const a of plain) if (a.vp <= points) { ids.push(a.id); points -= a.vp; }
  if (points) throw new Error('not enough cards');
  return ids;
}

// The status display must fit a full 18-empire game without vertical scrolling
// on the TV targets. The auto-seed fixture guarantees exactly 18 players, so the
// "all 18 fit" claim is enforced — not coincidentally true for a smaller game.
//
// 3072×1600 is a 4K screen at 125 % OS scaling minus browser chrome: wide
// enough for the 4K column widths but much shorter than native 4K, which once
// clipped the bottom ~100 px of every panel.
const VIEWPORTS = [
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
  { width: 3072, height: 1600 },
  { width: 3440, height: 1440 },
  { width: 3840, height: 2160 },
  { width: 5120, height: 2160 },
];

/** Worst case for the trade table: census revealed and every empire at 9
 *  cities, so every trade row carries the maximum 9 chips. */
async function fillTradeChips(request: APIRequestContext, seed?: number): Promise<void> {
  await adminLogin(request);
  expect((await request.post('/api/debug/census', { data: seed === undefined ? {} : { seed } })).ok()).toBe(true);
  const state = await (await request.get('/api/state')).json();
  for (const p of state.players) {
    const res = await request.post(`/api/players/${p.id}/city-count`, { data: { city_count: 9 } });
    expect(res.ok()).toBe(true);
  }
}

test.describe('main display layout', () => {
  for (const vp of VIEWPORTS) {
    for (const chips of [false, true]) {
    test(`${vp.width}×${vp.height}${chips ? ' with 9 trade cards each' : ''}: all 18 empires fit, nothing clipped`, async ({ page, request }) => {
      if (chips) await fillTradeChips(request);
      await page.setViewportSize(vp);
      await page.goto('/');

      // Web-first assertion auto-waits for render; also pins the precondition
      // that this is genuinely an 18-player layout.
      await expect(page.locator('.ast-order-section tbody tr')).toHaveCount(18);
      if (chips) await expect(page.locator('.trade-chip')).toHaveCount(18 * 9);
      await page.evaluate(() => document.fonts.ready);

      const { overflow, clipped, rowHeights, cutText } = await page.evaluate(() => ({
        overflow: document.documentElement.scrollHeight - window.innerHeight,
        // The status grid uses overflow:hidden, so content pushed past the fold
        // is clipped WITHOUT growing scrollHeight — the overflow check can't see
        // it. Every panel (and so the AST legend at the bottom of the timeline)
        // must end inside the viewport.
        clipped: Array.from(document.querySelectorAll('.table-section'))
          .filter(el => el.getBoundingClientRect().bottom > window.innerHeight + 1)
          .map(el => el.querySelector('h3')?.textContent?.trim()),
        // Rows line up across tables only if every table's rows are the same
        // height (trade chips once made the trade rows taller).
        rowHeights: Array.from(new Set(
          ['.census-table', '.trade-table', '.ast-order-table', '.lb-table'].map(sel =>
            Math.round(document.querySelector(`${sel} tbody tr`)!.getBoundingClientRect().height)),
        )),
        // Text cut off inside a cell: names, player names and every number.
        cutText: Array.from(document.querySelectorAll('.status-grid .empire-civ, .status-grid .empire-player-name, .status-grid td:not(.empire-cell):not(.trade-region)'))
          .filter(el => el.scrollWidth > el.clientWidth + 1)
          .map(el => el.textContent?.trim()),
      }));
      expect(overflow, 'page must not scroll').toBeLessThanOrEqual(0);
      expect(clipped, 'panels clipped below the viewport').toEqual([]);
      expect(rowHeights, 'row height must match across tables').toHaveLength(1);
      expect(cutText, 'text cut off inside a cell').toEqual([]);

      await expect(page.locator('.mett-version')).toBeVisible();
    });
    }
  }

  // Smaller games fill the board: rows grow by 18 / players (up to 3×) and
  // text a little, without clipping names or numbers or breaking alignment.
  for (const players of [6, 12]) {
    for (const vp of [{ width: 1920, height: 1080 }, { width: 3840, height: 2160 }]) {
      test(`${players} players at ${vp.width}×${vp.height}: rows fill the board, nothing clipped`, async ({ page, request }) => {
        expect((await request.post('/api/debug/simulate', { data: { expert: 1, player_count: players, rounds: 6 } })).ok()).toBe(true);
        await fillTradeChips(request);
        await page.setViewportSize(vp);
        await page.goto('/');
        await expect(page.locator('.census-table tbody tr')).toHaveCount(players);

        const r = await page.evaluate(() => {
          const rows = Array.from(document.querySelectorAll('.census-table tbody tr'));
          return {
            filled: rows[rows.length - 1]!.getBoundingClientRect().bottom / window.innerHeight,
            clippedPanels: Array.from(document.querySelectorAll('.table-section'))
              .filter(el => el.getBoundingClientRect().bottom > window.innerHeight + 1).length,
            rowHeights: Array.from(new Set(
              ['.census-table', '.trade-table', '.ast-order-table', '.lb-table'].map(sel =>
                Math.round(document.querySelector(`${sel} tbody tr`)!.getBoundingClientRect().height)),
            )),
            // Text cut off inside a cell: names, player names and every number.
            cutText: Array.from(document.querySelectorAll('.status-grid .empire-civ, .status-grid .empire-player-name, .status-grid td:not(.empire-cell):not(.trade-region)'))
              .filter(el => el.scrollWidth > el.clientWidth + 1)
              .map(el => el.textContent?.trim()),
          };
        });
        expect(r.filled, 'rows should use most of the screen height').toBeGreaterThan(0.7);
        expect(r.clippedPanels).toBe(0);
        expect(r.rowHeights).toHaveLength(1);
        expect(r.cutText).toEqual([]);
      });
    }
  }

  // The Silk Road: 19-30 empires shrink the rows instead; from 23 the player
  // name follows the empire on one line and may be cut, the empire never.
  for (const players of [20, 22, 23, 30]) {
    for (const vp of [{ width: 1920, height: 1080 }, { width: 3072, height: 1600 }, { width: 3840, height: 2160 }]) {
      test(`${players} players at ${vp.width}×${vp.height}: all empires fit, rows line up`, async ({ page, request }) => {
        expect((await request.post('/api/debug/simulate', { data: { expert: 1, player_count: players, rounds: 6, scenario: 'silkroad', seed: 1 } })).ok()).toBe(true);
        await fillTradeChips(request, 1);
        await page.setViewportSize(vp);
        await page.goto('/');
        await expect(page.locator('.census-table tbody tr')).toHaveCount(players);
        await page.evaluate(() => document.fonts.ready);

        const r = await page.evaluate(() => {
          const grid = document.querySelector('.status-grid')!;
          const heights = ['.census-table', '.trade-table', '.ast-order-table', '.lb-table', '.status-ast']
            .map(sel => document.querySelector(`${sel} tbody tr`)!.getBoundingClientRect().height);
          return {
            overflow: grid.scrollHeight - grid.clientHeight,
            clippedPanels: Array.from(document.querySelectorAll('.table-section'))
              .filter(el => el.getBoundingClientRect().bottom > window.innerHeight + 1).length,
            uneven: Math.max(...heights) - Math.min(...heights),
            cutEmpires: Array.from(document.querySelectorAll('.status-grid .empire-civ'))
              .filter(el => el.getBoundingClientRect().right > el.closest('td')!.getBoundingClientRect().right + 1 || el.scrollWidth > el.clientWidth + 1 && el.clientWidth > 0)
              .map(el => el.textContent?.trim()),
            cutNumbers: Array.from(document.querySelectorAll('.status-grid td:not(.empire-cell):not(.trade-region)'))
              .filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.textContent?.trim()),
          };
        });
        expect(r.overflow).toBeLessThanOrEqual(0);
        expect(r.clippedPanels).toBe(0);
        expect(r.uneven).toBeLessThan(1);
        expect(r.cutEmpires).toEqual([]);
        expect(r.cutNumbers).toEqual([]);
      });
    }
  }

  // The leaderboard's width once followed its content: a two-digit tie rank
  // ("=10") widened it, which narrowed the timeline, which wrapped the age
  // legend onto an extra line and pushed the board past the bottom of a 1080p
  // screen — in some games but not others. Its width must not depend on ties.
  // 12 players is the demanding case: numbers there are 1.15× larger.
  for (const players of [18, 12]) {
    test(`${players} players: a two-digit tie rank keeps the leaderboard width, and the board fits at 1920×1080`, async ({ page, request }) => {
      await page.setViewportSize({ width: 1920, height: 1080 });
      if (players !== 18) {
        expect((await request.post('/api/debug/simulate', { data: { expert: 1, player_count: players, rounds: 6 } })).ok()).toBe(true);
      }
      await fillTradeChips(request);
      const state = await (await request.get('/api/state')).json();
      const score = async (tiedFrom: number) => {
        for (const [i, p] of state.players.entries()) {
          const tied = i >= tiedFrom;
          await request.post(`/api/players/${p.id}/ast`, { data: { level: tied ? 30 : 50 } });
          await request.post(`/api/players/${p.id}/advances`, { data: { ids: cardsWorth(tied ? 1 : 2 + i) } });
        }
        await page.goto('/');
        await expect(page.locator('.lb-table tbody tr')).toHaveCount(players);
        return page.evaluate(() => ({
          lb: Math.round(document.querySelector('.lb-table')!.getBoundingClientRect().width),
          clippedPanels: Array.from(document.querySelectorAll('.table-section'))
            .filter(el => el.getBoundingClientRect().bottom > window.innerHeight + 1).length,
          cutRanks: Array.from(document.querySelectorAll('.lb-table td.rank')).filter(el => el.scrollWidth > el.clientWidth + 1).length,
        }));
      };
      const distinct = await score(players);  // every empire scores differently: no ties
      await expect(page.locator('.lb-table td.rank', { hasText: '=' })).toHaveCount(0);
      const tied = await score(9);            // the rest tie for 10th
      await expect(page.locator('.lb-table td.rank', { hasText: '=10' })).toHaveCount(players - 9);
      expect(tied).toEqual({ lb: distinct.lb, clippedPanels: 0, cutRanks: 0 });
    });
  }

  // Phones are supported too: the status page stacks and scrolls table by
  // table, and the admin page must stay usable — but neither may ever scroll
  // horizontally.
  for (const path of ['/', '/admin']) {
    test(`phone 412×915: ${path} never scrolls horizontally`, async ({ page }) => {
      await page.setViewportSize({ width: 412, height: 915 });
      if (path === '/admin') await adminLogin(page.context().request);
      await page.goto(path);
      await expect(page).toHaveURL(new RegExp(`${path}$`));
      await expect(page.locator('.mett-version')).toBeVisible();
      const hOverflow = await page.evaluate(() =>
        document.documentElement.scrollWidth - window.innerWidth,
      );
      expect(hOverflow).toBeLessThanOrEqual(0);
    });
  }
});
