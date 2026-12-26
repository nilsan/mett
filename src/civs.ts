/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

// Static civilization data and game setup recommendations
// Based on official Mega Empires: The West & The East rulebook and Scenarios document

import type { Region, TextColor } from './types.js';

export interface CivDef {
  number: number;
  name: string;
  slug: string;
  color: string;
  textColor: TextColor;
  defRegion: Region;
}

export const CIVS: CivDef[] = [
  { number: 1,  name: 'Minoa',    slug: 'minoa',    color: '#BDCF01', textColor: 'black', defRegion: 'west' },
  { number: 2,  name: 'Saba',     slug: 'saba',     color: '#FF6A14', textColor: 'white', defRegion: 'east' },
  { number: 3,  name: 'Assyria',  slug: 'assyria',  color: '#A3D8E2', textColor: 'black', defRegion: 'west' },
  { number: 4,  name: 'Maurya',   slug: 'maurya',   color: '#DD4343', textColor: 'white', defRegion: 'east' },
  { number: 5,  name: 'Celt',     slug: 'celt',     color: '#16C345', textColor: 'black', defRegion: 'west' },
  { number: 6,  name: 'Babylon',  slug: 'babylon',  color: '#A7A9AB', textColor: 'white', defRegion: 'east' },
  { number: 7,  name: 'Carthage', slug: 'carthage', color: '#FE9016', textColor: 'black', defRegion: 'west' },
  { number: 8,  name: 'Dravidia', slug: 'dravidia', color: '#0A2A8A', textColor: 'white', defRegion: 'east' },
  { number: 9,  name: 'Hatti',    slug: 'hatti',    color: '#E8AFCE', textColor: 'black', defRegion: 'west' },
  { number: 10, name: 'Kushan',   slug: 'kushan',   color: '#9C422C', textColor: 'white', defRegion: 'east' },
  { number: 11, name: 'Rome',     slug: 'rome',     color: '#EC008D', textColor: 'black', defRegion: 'west' },
  { number: 12, name: 'Persia',   slug: 'persia',   color: '#5F43B7', textColor: 'white', defRegion: 'east' },
  { number: 13, name: 'Iberia',   slug: 'iberia',   color: '#FFFFFF', textColor: 'black', defRegion: 'west' },
  { number: 14, name: 'Nubia',    slug: 'nubia',    color: '#00B1B7', textColor: 'white', defRegion: 'east' },
  { number: 15, name: 'Hellas',   slug: 'hellas',   color: '#F5EE2A', textColor: 'black', defRegion: 'west' },
  { number: 16, name: 'Indus',    slug: 'indus',    color: '#3F8D43', textColor: 'white', defRegion: 'east' },
  { number: 17, name: 'Egypt',    slug: 'egypt',    color: '#F7E6DE', textColor: 'black', defRegion: 'west' },
  { number: 18, name: 'Parthia',  slug: 'parthia',  color: '#847C49', textColor: 'white', defRegion: 'east' },
];

// Recommended civ selection per player count.
// Based on official Mega Empires Scenarios rulebook (mega-empires.com).
// regionOverrides: civs that play in the opposite block from their default region.
export interface SetupRecommendation {
  civNumbers: number[];
  regionOverrides: Record<number, Region>;
  note?: string;
}

// ─── West-only scenarios (3–9 players) ───────────────────────────────────────
// Cumulative: each count adds one civ to the previous.
// W3: Hellas(15), Minoa(1), Hatti(9)
// W4: + Assyria(3)
// W5: + Egypt(17)
// W6: Hellas(15), Minoa(1), Rome(11), Carthage(7), Iberia(13), Hatti(9)
// W7: Rome(11), Carthage(7), Hellas(15), Minoa(1), Hatti(9), Assyria(3), Egypt(17)
// W8: Iberia(13), Rome(11), Hellas(15), Minoa(1), Hatti(9), Assyria(3), Egypt(17), Carthage(7)
// W9: all west empires
export const WEST_SCENARIOS: Record<number, SetupRecommendation> = {
  3: { civNumbers: [15, 1, 9],                      regionOverrides: {} },
  4: { civNumbers: [15, 1, 9, 3],                   regionOverrides: {} },
  5: { civNumbers: [15, 1, 9, 3, 17],               regionOverrides: {} },
  6: { civNumbers: [15, 1, 11, 7, 13, 9],           regionOverrides: {} },
  7: { civNumbers: [11, 7, 15, 1, 9, 3, 17],        regionOverrides: {} },
  8: { civNumbers: [13, 11, 15, 1, 9, 3, 17, 7],    regionOverrides: {} },
  9: { civNumbers: [1, 3, 5, 7, 9, 11, 13, 15, 17], regionOverrides: {} },
};

// ─── East-only scenarios (3–9 players) ───────────────────────────────────────
// E3: Indus(16), Kushan(10), Parthia(18)
// E4: + Persia(12)
// E5: Parthia(18), Babylon(6), Persia(12), Saba(2), Nubia(14)
// E6: Kushan(10), Parthia(18), Indus(16), Persia(12), Babylon(6), Saba(2)
// E7: + Nubia(14)
// E8: Kushan(10), Parthia(18), Indus(16), Maurya(4), Dravidia(8), Persia(12), Babylon(6), Saba(2)
// E9: all east empires
export const EAST_SCENARIOS: Record<number, SetupRecommendation> = {
  3: { civNumbers: [16, 10, 18],                    regionOverrides: {} },
  4: { civNumbers: [16, 10, 18, 12],                regionOverrides: {} },
  5: { civNumbers: [18, 6, 12, 2, 14],              regionOverrides: {} },
  6: { civNumbers: [10, 18, 16, 12, 6, 2],          regionOverrides: {} },
  7: { civNumbers: [10, 18, 16, 12, 6, 2, 14],      regionOverrides: {} },
  8: { civNumbers: [10, 18, 16, 4, 8, 12, 6, 2],    regionOverrides: {} },
  9: { civNumbers: [2, 4, 6, 8, 10, 12, 14, 16, 18], regionOverrides: {} },
};

// ─── Combined scenarios (10–18 players, West + East) ─────────────────────────
export const SETUP_RECOMMENDATIONS: Record<number, SetupRecommendation> = {
  // Combined game (West + East)
  10: { civNumbers: [15, 9, 1, 17, 3, 6, 12, 2, 14, 18], regionOverrides: {} },
  11: { civNumbers: [3, 17, 6, 14, 2, 12, 18, 16, 10, 4, 8], regionOverrides: {} },
  12: {
    civNumbers: [15, 11, 9, 7, 1, 17, 3, 6, 12, 2, 14, 18],
    regionOverrides: { 3: 'east' },
    note: 'Assyria → East',
  },
  13: {
    civNumbers: [15, 13, 11, 9, 7, 1, 3, 17, 6, 12, 2, 14, 18],
    regionOverrides: { 3: 'east', 17: 'east' },
    note: 'Assyria + Egypt → East',
  },
  14: {
    civNumbers: [15, 13, 11, 9, 7, 5, 1, 3, 17, 6, 12, 2, 14, 18],
    regionOverrides: { 3: 'east', 17: 'east' },
    note: 'Assyria + Egypt → East',
  },
  15: {
    civNumbers: [17, 15, 13, 11, 9, 7, 1, 3, 10, 16, 6, 12, 2, 14, 18],
    regionOverrides: { 3: 'east' },
    note: 'Assyria → East',
  },
  16: {
    civNumbers: [17, 15, 13, 11, 9, 7, 5, 1, 3, 10, 16, 6, 12, 2, 14, 18],
    regionOverrides: { 3: 'east' },
    note: 'Assyria → East',
  },
  17: {
    civNumbers: [17, 15, 13, 11, 9, 7, 1, 3, 4, 8, 10, 16, 6, 12, 2, 14, 18],
    regionOverrides: {},
  },
  18: {
    civNumbers: [17, 15, 13, 11, 9, 7, 5, 1, 3, 4, 8, 10, 16, 6, 12, 2, 14, 18],
    regionOverrides: {},
  },
};

// ─── AST era profile sets ─────────────────────────────────────────────────────
//
// EXPERT MODE — two groups:
//   Slow-start (5 Stone, 2 EBA, 3 MBA): Minoa(1), Saba(2), Kushan(10), Iberia(13)
//   Normal     (4 Stone, 3 EBA, 3 MBA): all other civs
//
// BASIC MODE — three groups:
//   Slow-start (5 Stone, 3 EBA, 2 MBA): Minoa(1), Saba(2)
//   Late-start (4 Stone, 4 EBA, 2 MBA): Celt(5), Carthage(7), Iberia(13), Parthia(18)
//   Normal     (4 Stone, 3 EBA, 3 MBA): all other civs
//
// All civs: 3 LBA, 1 EIA, 2 LIA (expert) / 1 LIA (basic) — plus level 80 unreachable in basic
//
// The "stoneEnd" and "ebaEnd" values are the LAST COLUMN of that era.
// Stone always starts at 5; EBA starts at stoneEnd+5; MBA ends at 50; LBA = [55,60,65].

export const LATE_BRONZE_BASIC  = new Set([1, 2]);           // slow-start in basic
export const LATE_BRONZE_EXPERT = new Set([1, 2, 10, 13]);   // slow-start in expert
export const LATE_START         = new Set([5, 7, 13, 18]);   // late-start (basic only)

export interface CivAstProfile {
  stoneEnd: number;  // last Stone Age level (20 or 25)
  ebaEnd:   number;  // last EBA level      (35 or 40)
  // MBA always ends at 50; LBA at 65; EIA at 70; LIA at 75 (basic) or 80 (expert)
}

// THE EAST with 3-4 players has its own A.S.T. (scenarios rulebook p. 6-7):
// Parthia's Middle Bronze Age starts at 40 (Basic) and Kushan's Early Bronze
// Age at 25 (Expert), which is the normal row. THE WEST has no such change,
// and neither empire plays there, so the player count is enough to tell.
const NORMAL_IN_SMALL_GAME = new Set([10, 18]);

/** Return the per-empire AST era profile for the given mode and number of
 *  empires in the game (PlayerRow.player_count; without it, the large A.S.T.). */
export function getCivAstProfile(civNumber: number, expert: boolean, playerCount?: number): CivAstProfile {
  if ((playerCount === 3 || playerCount === 4) && NORMAL_IN_SMALL_GAME.has(civNumber)) return { stoneEnd: 20, ebaEnd: 35 };
  if (expert) {
    // Slow-start civs: 5 Stone (end=25), 2 EBA (end=35)
    if (LATE_BRONZE_EXPERT.has(civNumber)) return { stoneEnd: 25, ebaEnd: 35 };
    // Normal: 4 Stone (end=20), 3 EBA (end=35)
    return { stoneEnd: 20, ebaEnd: 35 };
  } else {
    // Slow-start civs: 5 Stone (end=25), 3 EBA (end=40)
    if (LATE_BRONZE_BASIC.has(civNumber)) return { stoneEnd: 25, ebaEnd: 40 };
    // Late-start civs: 4 Stone (end=20), 4 EBA (end=40)
    if (LATE_START.has(civNumber))        return { stoneEnd: 20, ebaEnd: 40 };
    // Normal: 4 Stone (end=20), 3 EBA (end=35)
    return { stoneEnd: 20, ebaEnd: 35 };
  }
}

