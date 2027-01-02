/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

// The map blocks. A player's block (PlayerRow.region) decides which trade
// cards, Civilization Advances and calamities they play with: West and East
// share one set, the Far East has its own.

import type { Region } from '../types.js';

/** In the order the status board lists them. */
export const BLOCKS: readonly Region[] = ['west', 'east', 'fareast'];

export const BLOCK_LABEL: Readonly<Record<Region, string>> = { west: 'West', east: 'East', fareast: 'Far East' };

/** From 12 players up the table splits into blocks, each with its own trade
 *  cards; smaller games share one set, whichever block the empires come from. */
export function hasSeparateBlocks(playerCount: number): boolean {
  return playerCount >= 12;
}

/** Whether Far East players share the table with West or East players
 *  (The Silk Road, 12-30 players), so both card sets are in play. */
export function mixesCardSets(regions: Iterable<Region>): boolean {
  const far = new Set(Array.from(regions, r => r === 'fareast'));
  return far.size === 2;
}
