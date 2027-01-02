/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

import type { APIRequestContext } from '@playwright/test';
import { test, expect } from './fixtures';

// The status page re-renders via HTMX and never reads the JSON state, so it
// identifies as ping-only: after the initial full frame it must receive tiny
// `state_changed` frames (no state payload) and still refresh on each one.
test.describe('status page live updates', () => {
  test('receives ping-only frames and re-fetches its HTML on change', async ({ page, request }) => {
    const wsPromise = page.waitForEvent('websocket');
    await page.goto('/');
    const ws = await wsPromise;
    await expect(page.locator('#main-content')).toBeVisible();
    await page.waitForLoadState('networkidle');

    const frame = ws.waitForEvent('framereceived', {
      predicate: f => typeof f.payload === 'string' && f.payload.includes('state_'),
    });
    const refetch = page.waitForRequest(r => new URL(r.url()).pathname === '/' && r.headers()['hx-request'] === 'true');

    // `request` was logged in as admin by the autoSeed fixture.
    const res = await request.post('/api/debug/advances', { data: {} });
    expect(res.ok()).toBe(true);

    const f = await frame;
    expect(JSON.parse(String(f.payload))).toEqual({ type: 'state_changed' });
    await refetch;
  });
});

// The board once replaced the very element that listens for changes, so a change
// during a refresh was lost and the TV stayed stale until the next one.
test.describe('a change during a refresh still reaches the board', () => {
  const rename = async (request: APIRequestContext, name: string) =>
    expect((await request.post('/api/players/1/name', { data: { name } })).ok()).toBe(true);

  test('while the refresh is being fetched', async ({ page, request }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => {
      window.addEventListener('mett:state', () => { document.body.dataset.pings = String(Number(document.body.dataset.pings ?? 0) + 1); });
    });
    let held = false;
    await page.route('/', async route => {
      if (held) return route.continue();
      held = true;
      const response = await route.fetch();
      await rename(request, 'Second');
      await expect(page.locator('body')).toHaveAttribute('data-pings', '2');
      await route.fulfill({ response });
    });
    await rename(request, 'First');
    await expect(page.locator('.census-table')).toContainText('Second');
  });

  test('right after the new content is swapped in', async ({ page, request }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');
    await page.evaluate(() => {
      document.body.addEventListener('htmx:afterSwap', () => {
        window.dispatchEvent(new CustomEvent('mett:state'));
      }, { once: true });
    });
    let refreshes = 0;
    page.on('request', r => { if (r.headers()['hx-request'] === 'true') refreshes++; });
    await rename(request, 'First');
    await expect.poll(() => refreshes).toBe(2);
  });
});

test('the mode badge follows a new game without a reload', async ({ page, request }) => {
  const start = (expert: number) => request.post('/api/debug/simulate', { data: { expert, player_count: 10, rounds: 1 } });
  const badge = page.locator('#mode-badge');
  await start(0);
  await page.goto('/');
  await expect(badge).toHaveText('Basic');
  await page.evaluate(() => { document.body.dataset.sameLoad = '1'; });
  await start(1);
  await expect(badge).toHaveText('Expert');
  expect((await request.post('/api/game/reset', { data: { confirm: true } })).ok()).toBe(true);
  await expect(badge).toHaveText('');
  await expect(badge).not.toHaveClass(/mode-badge/);
  await expect(page.locator('#main-content')).toHaveCount(1);
  await expect(page.locator('body')).toHaveAttribute('data-same-load', '1');
});
