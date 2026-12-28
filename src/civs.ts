/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

// Static civilization data and game setup recommendations
// Based on official Mega Empires: The West & The East rulebook and Scenarios document

import type { Region, TextColor } from './types.js';

export interface CivDef {
  /** A.S.T. ranking, lowest first. The Far East empires' numbers are printed
   *  with a dot ("5.") and rank right after the same number without one
   *  (Silk Road rulebook, p. 6), so "5." is stored as 5.5: unique, and in
   *  order wherever empires are sorted by number. Show it with civLabel. */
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
  // The Far East and The Silk Road. Tibet's grey and Zhangzhung's blue are
  // sampled from the A.S.T. boards pictured in the Silk Road rulebook (p. 4).
  { number: 1.5,  name: 'Mongol',     slug: 'mongol',     color: '#288745', textColor: 'white', defRegion: 'fareast' },
  { number: 3.5,  name: 'Majapahit',  slug: 'majapahit',  color: '#EEAEC9', textColor: 'black', defRegion: 'fareast' },
  { number: 5.5,  name: 'Heian',      slug: 'heian',      color: '#8E4C8A', textColor: 'white', defRegion: 'fareast' },
  { number: 7.5,  name: 'Dai Viet',   slug: 'dai-viet',   color: '#F8A82D', textColor: 'black', defRegion: 'fareast' },
  { number: 9.5,  name: 'Ming',       slug: 'ming',       color: '#F5CE0F', textColor: 'black', defRegion: 'fareast' },
  { number: 11.5, name: 'Srivijaya',  slug: 'srivijaya',  color: '#A3D3E1', textColor: 'black', defRegion: 'fareast' },
  { number: 13.5, name: 'Tang',       slug: 'tang',       color: '#E52E80', textColor: 'white', defRegion: 'fareast' },
  { number: 15.5, name: 'Khmer',      slug: 'khmer',      color: '#FFEAB1', textColor: 'black', defRegion: 'fareast' },
  { number: 17.5, name: 'Song',       slug: 'song',       color: '#49A8DE', textColor: 'black', defRegion: 'fareast' },
  { number: 19.5, name: 'Sulawesi',   slug: 'sulawesi',   color: '#ABC468', textColor: 'black', defRegion: 'fareast' },
  { number: 20,   name: 'Zhangzhung', slug: 'zhangzhung', color: '#0F7298', textColor: 'white', defRegion: 'east' },
  { number: 21.5, name: 'Tibet',      slug: 'tibet',      color: '#8C8A90', textColor: 'black', defRegion: 'fareast' },
];

/** An empire's number as printed. */
export function civLabel(number: number): string {
  return Number.isInteger(number) ? String(number) : `${Math.floor(number)}.`;
}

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

// ─── Far East scenarios (The Far East – North and South, 3–11 players) ───────
// North and South rulebooks 3-5 players, p. 7-8; 6-11 players, p. 6-9.
const setup = (civNumbers: number[], regionOverrides: Record<number, Region> = {}, note?: string): SetupRecommendation =>
  ({ civNumbers, regionOverrides, ...(note ? { note } : {}) });
const FE = { mongol: 1.5, majapahit: 3.5, heian: 5.5, daiViet: 7.5, ming: 9.5, srivijaya: 11.5, tang: 13.5, khmer: 15.5, song: 17.5, sulawesi: 19.5, tibet: 21.5 };
const ZHANGZHUNG = 20;

export const NORTH_SCENARIOS: Record<number, SetupRecommendation> = {
  3: setup([FE.mongol, FE.heian, FE.ming]),
  4: setup([FE.mongol, FE.heian, FE.ming, FE.song]),
  5: setup([FE.mongol, FE.heian, FE.ming, FE.song, FE.tang]),
};
export const SOUTH_SCENARIOS: Record<number, SetupRecommendation> = {
  3: setup([FE.daiViet, FE.khmer, FE.srivijaya]),
  4: setup([FE.daiViet, FE.khmer, FE.srivijaya, FE.majapahit]),
  5: setup([FE.daiViet, FE.khmer, FE.srivijaya, FE.majapahit, FE.sulawesi]),
};

const FAR_EAST_6 = [FE.ming, FE.song, FE.tang, FE.daiViet, FE.khmer, FE.srivijaya];
const FAR_EAST_8 = [...FAR_EAST_6, FE.mongol, FE.majapahit];
export const FAR_EAST_SCENARIOS: Record<number, SetupRecommendation> = {
  6: setup(FAR_EAST_6),
  7: setup([FE.mongol, FE.heian, FE.ming, FE.song, FE.tang, FE.daiViet, FE.khmer]),
  8: setup(FAR_EAST_8),
  9: setup([...FAR_EAST_8, FE.heian]),
  10: setup([...FAR_EAST_8, FE.heian, FE.sulawesi]),
  11: setup([...FAR_EAST_8, FE.heian, FE.sulawesi, FE.tibet]),
};

// ─── The Silk Road (12–30 players) ───────────────────────────────────────────
// 12-20: the East and the Far East, each count adding one empire. 21-30: all
// three blocks. Zhangzhung always plays in the East block.
const SILK_12 = [ZHANGZHUNG, 10, 4, 18, 16, 8, FE.tang, FE.song, FE.tibet, FE.daiViet, FE.khmer, FE.srivijaya];
const SILK_ADDED = [FE.ming, 12, FE.majapahit, 6, FE.mongol, 2, FE.heian, 14];
// Hellas, Hatti, Minoa, Assyria, Egypt; then the East; then the Far East.
const SILK_22 = [15, 9, 1, 3, 17, 6, 18, ZHANGZHUNG, 10, 4, 16, 8, 12, 2,
  FE.tang, FE.song, FE.ming, FE.tibet, FE.daiViet, FE.khmer, FE.srivijaya, FE.majapahit];
const SILK_24 = [...SILK_22, 11, 7];
const SILK_28 = [...SILK_24, FE.mongol, 14, 5, FE.heian];

export const SILK_ROAD_SCENARIOS: Record<number, SetupRecommendation> = {
  ...Object.fromEntries(Array.from({ length: 9 }, (_, i) => [12 + i, setup([...SILK_12, ...SILK_ADDED.slice(0, i)])])),
  21: setup(SILK_22.filter(n => n !== FE.majapahit), { 6: 'west', 18: 'west' }, 'Babylon + Parthia → West'),
  22: setup(SILK_22, { 6: 'west', 18: 'west' }, 'Babylon + Parthia → West'),
  23: setup([...SILK_22, 14], { 6: 'west', 14: 'west' }, 'Babylon + Nubia → West'),
  24: setup(SILK_24, { 6: 'west' }, 'Babylon → West'),
  25: setup([...SILK_24, FE.mongol], { 6: 'west' }, 'Babylon → West'),
  26: setup([...SILK_24, FE.mongol, 14], { 6: 'west' }, 'Babylon → West'),
  27: setup([...SILK_24, FE.mongol, 14, 5], { 6: 'west' }, 'Babylon → West'),
  28: setup(SILK_28, { 6: 'west' }, 'Babylon → West'),
  29: setup([...SILK_28, 13]),
  30: setup([...SILK_28, 13, FE.sulawesi], { 6: 'west', [FE.tibet]: 'east' }, 'Babylon → West, Tibet → East'),
};

// ─── Choosing a setup ────────────────────────────────────────────────────────

export type ScenarioId = 'west' | 'east' | 'combined' | 'north' | 'south' | 'fareast' | 'silkroad';

/** Every official setup, in the order the setup page offers them. */
export const SCENARIOS: Readonly<Record<ScenarioId, { label: string; setups: Record<number, SetupRecommendation> }>> = {
  west:     { label: 'West',                       setups: WEST_SCENARIOS },
  east:     { label: 'East',                       setups: EAST_SCENARIOS },
  combined: { label: 'West + East',                setups: SETUP_RECOMMENDATIONS },
  north:    { label: 'Far East – North',           setups: NORTH_SCENARIOS },
  south:    { label: 'Far East – South',           setups: SOUTH_SCENARIOS },
  fareast:  { label: 'Far East',                   setups: FAR_EAST_SCENARIOS },
  silkroad: { label: 'Silk Road',                  setups: SILK_ROAD_SCENARIOS },
};

/** The scenarios that have a setup for this many players; the first is the default. */
export function scenariosFor(playerCount: number): ScenarioId[] {
  return (Object.keys(SCENARIOS) as ScenarioId[]).filter(id => SCENARIOS[id].setups[playerCount]);
}

// ─── AST era profile sets ─────────────────────────────────────────────────────
//
// EXPERT MODE — two groups:
//   Slow-start (5 Stone, 2 EBA, 3 MBA): Minoa(1), Saba(2), Kushan(10), Iberia(13),
//     Mongol(1.), Majapahit(3.), Heian(5.), Sulawesi(19.)
//   Normal     (4 Stone, 3 EBA, 3 MBA): all other civs
//
// BASIC MODE — three groups:
//   Slow-start (5 Stone, 3 EBA, 2 MBA): Minoa(1), Saba(2), Majapahit(3.), Sulawesi(19.)
//   Late-start (4 Stone, 4 EBA, 2 MBA): Celt(5), Carthage(7), Iberia(13), Parthia(18), Mongol(1.)
//   Normal     (4 Stone, 3 EBA, 3 MBA): all other civs
//
// The Far East rows are read from the boards pictured in the rulebooks (North
// and South 3-5 players p. 5, Silk Road p. 4); every board shows the same rows.
//
// All civs: 3 LBA, 1 EIA, 2 LIA (expert) / 1 LIA (basic) — plus level 80 unreachable in basic
//
// The "stoneEnd" and "ebaEnd" values are the LAST COLUMN of that era.
// Stone always starts at 5; EBA starts at stoneEnd+5; MBA ends at 50; LBA = [55,60,65].

export const LATE_BRONZE_BASIC  = new Set([1, 2, 3.5, 19.5]);                   // slow-start in basic
export const LATE_BRONZE_EXPERT = new Set([1, 2, 10, 13, 1.5, 3.5, 5.5, 19.5]); // slow-start in expert
export const LATE_START         = new Set([5, 7, 13, 18, 1.5]);                 // late-start (basic only)

export interface CivAstProfile {
  stoneEnd: number;  // last Stone Age level (20 or 25)
  ebaEnd:   number;  // last EBA level      (35 or 40)
  // MBA always ends at 50; LBA at 65; EIA at 70; LIA at 75 (basic) or 80 (expert)
}

// THE EAST with 3-4 players has its own A.S.T. (scenarios rulebook p. 6-7):
// Parthia's Middle Bronze Age starts at 40 (Basic) and Kushan's Early Bronze
// Age at 25 (Expert), which is the normal row. THE WEST has no such change,
// and neither empire plays there or in the Far East, so the player count is
// enough to tell.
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

