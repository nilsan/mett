/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

// The Far East and The Silk Road: empires, setups, cards, credits to pick,
// calamities, and the Late Iron Age with three blocks.

import { describe, it, expect, beforeEach, afterEach } from 'bun:test';
import type { Database } from 'bun:sqlite';
import { CIVS, SCENARIOS, civLabel, getCivAstProfile, scenariosFor, type ScenarioId } from '../src/civs.js';
import {
  ADVANCES, ADVANCE_BY_ID, ADVANCE_GROUPS, advanceFlags, advancesFor, cheapCardCount, colourCredits, confirmPurchaseError,
  creditChoiceError, creditChoiceOpen, pickColour, playerAdvanceChangeError, priceList, type HeldAdvance,
} from '../src/shared/advances.js';
import { FAR_EAST_ADVANCES } from '../src/shared/far-east-advances.js';
import { FAR_EAST_TEXT } from '../src/shared/far-east-text.js';
import { ADVANCE_TEXT } from '../src/shared/advance-text.js';
import { FAR_EAST_CALAMITIES, FAR_EAST_CARD_CALAMITIES, FAR_EAST_ROLES } from '../src/shared/far-east-calamities.js';
import { renderCalamityReference } from '../src/shared/calamity-panel.js';
import { renderAdvancePicker, renderCardList } from '../src/shared/advance-picker.js';
import { reqLegendItems, requirementFor } from '../src/shared/ast-pure.js';
import { checkAndSetLateIronAgeBonus } from '../src/models/game.js';
import { _setTestDb } from '../src/services/db.js';
import type { Region } from '../src/types.js';
import { createAdminSession } from '../src/db.js';
import api from '../src/routes/api.js';
import { addPlayer, getPlayer, makeDb } from './_helpers.js';

const civ = (name: string) => CIVS.find(c => c.name === name)!;
const names = (id: ScenarioId, n: number) => SCENARIOS[id].setups[n]!.civNumbers.map(x => CIVS.find(c => c.number === x)!.name);

function blockSizes(id: ScenarioId, n: number): Record<Region, number> {
  const { civNumbers, regionOverrides } = SCENARIOS[id].setups[n]!;
  const sizes: Record<Region, number> = { west: 0, east: 0, fareast: 0 };
  for (const x of civNumbers) sizes[regionOverrides[x] ?? CIVS.find(c => c.number === x)!.defRegion]++;
  return sizes;
}

describe('empires', () => {
  it('a dotted number ranks right after the same number without a dot, and is shown with its dot', () => {
    const order = [...CIVS].sort((a, b) => a.number - b.number).map(c => c.name);
    expect(order.slice(0, 3)).toEqual(['Minoa', 'Mongol', 'Saba']);
    expect(order.slice(-2)).toEqual(['Zhangzhung', 'Tibet']);
    expect([civLabel(1), civLabel(1.5), civLabel(21.5)]).toEqual(['1', '1.', '21.']);
  });

  it('keeps the ids of the first 18 empires, which saved games point to', () => {
    expect(CIVS.slice(0, 18).every(c => Number.isInteger(c.number) && c.defRegion !== 'fareast')).toBe(true);
    expect(new Set(CIVS.map(c => c.number)).size).toBe(CIVS.length);
    expect(new Set(CIVS.map(c => c.slug)).size).toBe(CIVS.length);
  });

  it('A.S.T. rows as printed on the boards', () => {
    const at = (name: string, expert: boolean) => getCivAstProfile(civ(name).number, expert);
    expect(at('Mongol', false)).toEqual({ stoneEnd: 20, ebaEnd: 40 });
    expect(at('Majapahit', false)).toEqual({ stoneEnd: 25, ebaEnd: 40 });
    for (const n of ['Mongol', 'Majapahit', 'Heian', 'Sulawesi']) expect(at(n, true)).toEqual({ stoneEnd: 25, ebaEnd: 35 });
    for (const n of ['Dai Viet', 'Ming', 'Srivijaya', 'Tang', 'Khmer', 'Song', 'Tibet', 'Zhangzhung']) {
      for (const expert of [true, false]) expect(at(n, expert)).toEqual({ stoneEnd: 20, ebaEnd: 35 });
    }
  });
});

describe('setups', () => {
  it('every setup has the right number of different, existing empires', () => {
    for (const { setups } of Object.values(SCENARIOS)) for (const [n, s] of Object.entries(setups)) {
      expect(new Set(s.civNumbers).size).toBe(Number(n));
      expect(s.civNumbers).toHaveLength(Number(n));
      expect(s.civNumbers.every(x => CIVS.some(c => c.number === x))).toBe(true);
      expect(Object.keys(s.regionOverrides).every(k => s.civNumbers.includes(Number(k)))).toBe(true);
    }
  });

  it('offers what the rulebooks offer for each player count', () => {
    expect(scenariosFor(5)).toEqual(['west', 'east', 'north', 'south']);
    expect(scenariosFor(9)).toEqual(['west', 'east', 'fareast']);
    expect(scenariosFor(11)).toEqual(['combined', 'fareast']);
    expect(scenariosFor(18)).toEqual(['combined', 'silkroad']);
    expect(scenariosFor(19)).toEqual(['silkroad']);
    expect(scenariosFor(30)).toEqual(['silkroad']);
    expect(scenariosFor(31)).toEqual([]);
  });

  it('Silk Road block sizes match the rulebook', () => {
    const want: Record<number, [number, number, number]> = {
      12: [0, 6, 6], 13: [0, 6, 7], 14: [0, 7, 7], 20: [0, 10, 10], 21: [7, 7, 7], 22: [7, 7, 8], 23: [7, 8, 8],
      24: [8, 8, 8], 29: [9, 10, 10], 30: [10, 10, 10],
    };
    for (const [n, [west, east, fareast]] of Object.entries(want)) {
      expect({ n, ...blockSizes('silkroad', Number(n)) }).toEqual({ n, west, east, fareast });
    }
    for (let n = 21; n <= 30; n++) {
      const { west, east, fareast } = blockSizes('silkroad', n);
      expect(Math.max(west, east, fareast) - Math.min(west, east, fareast)).toBeLessThanOrEqual(1);
    }
  });

  it('spot checks: 7 players in the Far East, 23 and 24 on the Silk Road', () => {
    expect(names('fareast', 7).sort()).toEqual(['Dai Viet', 'Heian', 'Khmer', 'Ming', 'Mongol', 'Song', 'Tang']);
    expect(names('silkroad', 23)).toContain('Nubia');
    expect(names('silkroad', 24)).not.toContain('Nubia');
    expect(SCENARIOS.silkroad.setups[30]!.regionOverrides).toEqual({ 6: 'west', 21.5: 'east' });
  });
});

describe('cards', () => {
  it('45 cards, 15 in each tier, in chains of three; no id shared with West/East', () => {
    expect(FAR_EAST_ADVANCES).toHaveLength(45);
    for (const vp of [1, 3, 6]) expect(FAR_EAST_ADVANCES.filter(c => c.vp === vp)).toHaveLength(15);
    for (const c of FAR_EAST_ADVANCES) {
      expect([c.id, c.vp]).toEqual([c.id, c.cost < 100 ? 1 : c.cost < 200 ? 3 : 6]);
      expect(ADVANCES.some(a => a.id === c.id)).toBe(false);
      for (const to of Object.keys(c.special)) expect(FAR_EAST_ADVANCES.some(a => a.id === to)).toBe(true);
    }
    expect(ADVANCE_BY_ID.size).toBe(ADVANCES.length + 45);
  });

  it('every card says what it does: a text, a calamity effect or both', () => {
    for (const c of FAR_EAST_ADVANCES) {
      expect([c.id, !!FAR_EAST_TEXT[c.id]?.length || !!FAR_EAST_CARD_CALAMITIES[c.id]?.length]).toEqual([c.id, true]);
      expect(ADVANCE_TEXT[c.id]).toBeUndefined();
    }
  });

  it('a block only sees and prices its own cards', () => {
    expect([...priceList([], 1, 0, advancesFor('fareast')).keys()]).toEqual(FAR_EAST_ADVANCES.map(c => c.id));
    for (const html of [renderCardList([], 1, { region: 'fareast' }), renderAdvancePicker([], 1, { region: 'fareast' })]) {
      expect(html).toContain('data-advance="military-strategy"');
      expect(html).not.toContain('data-advance="pottery"');
    }
    expect(renderCardList([], 1)).not.toContain('military-strategy');
  });

  it('Military Strategy moves last and the Pinnacle Temple counts as a city', () => {
    expect(advanceFlags(['military-strategy']).military).toBe(1);
    expect(advanceFlags(['the-pinnacle-temple']).wonder).toBe(1);
  });

  it('the expert Late Iron Age asks for the 15 cheap cards there are', () => {
    expect([cheapCardCount('fareast'), cheapCardCount('west')]).toEqual([15, 17]);
    expect(requirementFor(70, true, 'fareast')?.advCount).toBe(15);
    expect(requirementFor(70, true, 'east')?.advCount).toBe(17);
    expect(requirementFor(70, false, 'fareast')).toEqual(requirementFor(70, false, 'west'));
    expect(reqLegendItems(true, ['fareast'])).not.toContain('17');
    expect(reqLegendItems(true, ['east', 'fareast'])).toContain('all Adv <100');
    expect(reqLegendItems(true, ['west', 'east'])).toBe(reqLegendItems(true));
  });
});

describe('credits to pick', () => {
  const get = (id: string) => ADVANCE_BY_ID.get(id)!;
  const ctx = (held: HeldAdvance[], round: number, start = 0) => ({ held, round, start });

  it('Paper Money: all in one colour', () => {
    expect(creditChoiceError(get('paper-money'), { arts: 10 })).toBeNull();
    expect(creditChoiceError(get('paper-money'), { arts: 5, civics: 5 })).not.toBeNull();
    expect(pickColour(get('paper-money'), undefined, undefined, 'arts')).toEqual({ choice: { arts: 10 }, done: true });
  });

  it('The Four Arts: ten of one colour, from before the purchase, for ten in the four others', () => {
    const card = get('the-four-arts');
    const { choice } = pickColour(card, undefined, undefined, 'science');
    expect(choice).toEqual({ science: -10, arts: 10, crafts: 10, civics: 10, religion: 10 });
    const held = [{ id: card.id, round: 3 }];
    expect(creditChoiceError(card, choice, ctx(held, 3, 10))).toBeNull();
    expect(creditChoiceError(card, choice, ctx(held, 3, 5))).toContain('no 10 credits');
    const credits = colourCredits([{ ...held[0]!, choice }], 4, 10);
    expect(credits.science).toBe((card.credits.science ?? 0));
    expect(credits.arts).toBe(20 + (card.credits.arts ?? 0));
  });

  it('The Four Arts can’t be bought without ten credits to hand in; entered by the GM, it asks for nothing', () => {
    expect(playerAdvanceChangeError([], ['the-four-arts'], 3, true, 0, 5)).toContain('costs 10 credits');
    expect(playerAdvanceChangeError([], ['the-four-arts'], 3, true, 0, 10)).toBeNull();
    const held = [{ id: 'the-four-arts', round: 3 }];
    expect(confirmPurchaseError(held, 3, true)).toBeNull();
    expect(confirmPurchaseError(held, 3, true, 0, 10)).not.toBeNull();
    expect(renderCardList(held, 3, { region: 'fareast' })).not.toContain('data-choice-for');
  });

  it('only the GM can clear the picks of a turn-by-turn card', () => {
    const held = [{ id: 'mechanical-clock', round: 1, choice: { arts: 10 } }];
    expect(renderAdvancePicker(held, 2, { region: 'fareast' })).toContain('data-choice-reset');
    expect(renderCardList(held, 2, { region: 'fareast' })).not.toContain('data-choice-reset');
    expect(creditChoiceError(get('mechanical-clock'), {}, { ...ctx(held, 2), gm: true })).toBeNull();
  });

  it('Mechanical Clock: ten more every round, and taken credits stay', () => {
    const card = get('mechanical-clock');
    const held: HeldAdvance[] = [{ id: card.id, round: 3 }];
    expect(creditChoiceOpen(held[0]!, 3)).toBe(false);
    expect(creditChoiceOpen(held[0]!, 4)).toBe(true);
    expect(creditChoiceError(card, { arts: 10 }, ctx(held, 4))).toBeNull();
    expect(creditChoiceError(card, { arts: 20 }, ctx(held, 4))).not.toBeNull();
    held[0]!.choice = { arts: 10 };
    expect(creditChoiceOpen(held[0]!, 4)).toBe(false);
    expect(creditChoiceError(card, { crafts: 20 }, ctx(held, 5))).not.toBeNull();
    expect(creditChoiceError(card, { crafts: 20 }, { ...ctx(held, 5), gm: true })).toBeNull();
    expect(pickColour(card, held[0]!.choice, undefined, 'arts').choice).toEqual({ arts: 20 });
  });

  it('Esoteric Doctrine: a swap takes two taps, needs the credits, and never blocks Confirm', () => {
    const card = get('esoteric-doctrine');
    const held: HeldAdvance[] = [{ id: card.id, round: 2 }];
    const first = pickColour(card, undefined, undefined, 'arts');
    expect(first).toEqual({ choice: { arts: -10 }, done: false });
    const second = pickColour(card, undefined, first.choice, 'civics');
    expect(second).toEqual({ choice: { arts: -10, civics: 10 }, done: true });
    expect(creditChoiceError(card, second.choice, ctx(held, 3, 20))).toBeNull();
    expect(creditChoiceError(card, { arts: -20, civics: 20 }, ctx(held, 3, 20))).not.toBeNull();
    expect(creditChoiceError(card, { arts: -100, civics: 100 }, ctx(held, 30, 0))).not.toBeNull();
    expect(creditChoiceError(card, { civics: 10 }, ctx(held, 3, 20))).not.toBeNull();
    expect(confirmPurchaseError([{ id: card.id, round: 3 }], 3, true)).toBeNull();
    expect(confirmPurchaseError([{ id: 'paper-money', round: 3 }], 3, true)).not.toBeNull();
  });

  it('credits never go below zero', () => {
    const credits = colourCredits([{ id: 'esoteric-doctrine', round: 1, choice: { arts: -50, civics: 50 } }], 9);
    for (const g of ADVANCE_GROUPS) expect(credits[g]).toBeGreaterThanOrEqual(0);
  });

  it('draws one button per colour', () => {
    const html = renderAdvancePicker([{ id: 'paper-money', round: 1 }], 1, { region: 'fareast' });
    expect(html.match(/data-choice-colour=/g)).toHaveLength(5);
  });
});

describe('calamities', () => {
  const rows = (html: string) => [...html.matchAll(/data-calamity="([^"]+)"/g)].map(m => m[1]!);

  it('8 minor and 16 major, each with its roles; card effects name one of them', () => {
    expect(FAR_EAST_CALAMITIES.filter(c => c.kind === 'minor')).toHaveLength(8);
    expect(FAR_EAST_CALAMITIES).toHaveLength(24);
    const known = new Set(FAR_EAST_CALAMITIES.flatMap(c => [c.name, c.alias]));
    for (const effects of Object.values(FAR_EAST_CARD_CALAMITIES)) for (const e of effects) expect(known.has(e.calamity)).toBe(true);
    for (const c of FAR_EAST_CALAMITIES.filter(x => x.kind !== 'minor')) expect([c.name, !!FAR_EAST_ROLES[c.name]]).toEqual([c.name, true]);
  });

  it('each block reads its own; at a mixed table the other set’s tradeable ones follow', () => {
    const own = rows(renderCalamityReference([], 11, undefined, 'fareast', ['fareast']));
    expect(own.sort()).toEqual(FAR_EAST_CALAMITIES.map(c => c.name).sort());
    const mixed = renderCalamityReference([], 20, undefined, 'fareast', ['east', 'fareast']);
    expect(mixed).toContain('Traded from West or East');
    expect(new Set(rows(mixed)).size).toBe(rows(mixed).length);
    expect(renderCalamityReference([], 18, undefined, 'west', ['west', 'east'])).toBe(renderCalamityReference([], 18));
  });
});

describe('Late Iron Age bonus with three blocks', () => {
  let db: Database;
  beforeEach(() => { db = makeDb(); _setTestDb(db); });
  afterEach(() => _setTestDb(null));

  /** 21 empires, seven per block; the arrivals stand in the Late Iron Age. */
  function arrivals(...regions: Region[]): number[] {
    const blocks: Region[] = ['west', 'east', 'fareast'];
    const ids = Array.from({ length: 21 }, (_, i) => ({ region: blocks[i % 3]!, id: addPlayer(db, i + 1, `p${i}`, blocks[i % 3]!) }));
    const arrived = regions.map(r => ids.splice(ids.findIndex(p => p.region === r), 1)[0]!.id);
    for (const id of arrived) db.query('UPDATE players SET ast_level=75 WHERE id=?').run(id);
    checkAndSetLateIronAgeBonus();
    return arrived.map(id => getPlayer(db, id).late_iron_age_bonus);
  }

  it('goes to two or three arrivals when each is from its own block', () => {
    expect(arrivals('west', 'east', 'fareast')).toEqual([1, 1, 1]);
  });
  it('goes to two from different blocks', () => {
    expect(arrivals('east', 'fareast')).toEqual([1, 1]);
  });
  it('goes to nobody when two share a block', () => {
    expect(arrivals('west', 'west', 'fareast')).toEqual([0, 0, 0]);
  });
});

describe('advances API', () => {
  let db: Database;
  let me: number;
  const post = (path: string, body: unknown, cookie = '') =>
    api.request(path, { method: 'POST', headers: { 'Content-Type': 'application/json', cookie }, body: JSON.stringify(body) });
  const gm = () => `mett_admin=${createAdminSession()}`;
  beforeEach(() => {
    db = makeDb(); _setTestDb(db);
    db.exec('UPDATE game SET cities_phase=1, census_revealed=1, current_round=3 WHERE id=1');
    me = addPlayer(db, db.query<{ id: number }, []>("SELECT id FROM civs WHERE slug='tang'").get()!.id, 'A', 'fareast');
  });
  afterEach(() => _setTestDb(null));

  it('refuses another block’s card', async () => {
    const res = await post(`/players/${me}/advances`, { ids: ['pottery'] });
    expect(res.status).toBe(400);
    expect(((await res.json()) as { error: string }).error).toContain('Far East');
    expect((await post(`/players/${me}/advances`, { ids: ['mechanical-clock'] })).status).toBe(200);
  });

  it('Mechanical Clock: one pick per round, corrected only by the GM', async () => {
    await post(`/players/${me}/advances`, { ids: ['mechanical-clock'] });
    const pick = (choice: object, cookie?: string) => post(`/players/${me}/advances/mechanical-clock/choice`, { choice }, cookie);
    expect((await pick({ arts: 10 })).status).toBe(400);
    db.exec('UPDATE game SET current_round=4 WHERE id=1');
    expect((await pick({ arts: 10 })).status).toBe(200);
    expect((await pick({ crafts: 10 })).status).not.toBe(200);
    expect((await pick({ crafts: 10 }, gm())).status).toBe(200);
    db.exec('UPDATE game SET current_round=5 WHERE id=1');
    expect((await pick({ crafts: 10, arts: 10 })).status).toBe(200);
  });
});
