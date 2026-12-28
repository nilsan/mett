/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

// Civilization Advance cards — the single source of truth for card data.
// Pure: imported by the server and the browser bundles alike.
//
// Card data comes from the game's Strategy Explorer sheet (the rulebook names
// the cards but not their cost, groups or credits). Credit rules, from the rulebook § Purchase
// of Civilization Advances:
//   • Permanent group credits come from cards bought in *previous* turns.
//   • A card in two groups takes the credit of the one group that discounts
//     it most; the two groups' credits are never combined.
//   • Special credits printed at the bottom of a card discount one named card.

import type { Region } from '../types.js';
import { FAR_EAST_ADVANCES, FAR_EAST_SPECIAL_ABILITY_IDS } from './far-east-advances.js';

export type AdvanceGroup = 'science' | 'arts' | 'crafts' | 'civics' | 'religion';

export const ADVANCE_GROUPS: readonly AdvanceGroup[] = ['science', 'arts', 'crafts', 'civics', 'religion'];

export interface AdvanceCard {
  /** Stable slug, stored in player_advances.advance_id — never rename. */
  id: string;
  name: string;
  /** Printed cost, before credits. */
  cost: number;
  /** Printed victory points. */
  vp: 1 | 3 | 6;
  /** One group, or two for dual-group cards. */
  groups: readonly AdvanceGroup[];
  /** Permanent credit tokens the card gives, per group (colour credits plus any
   *  additional credits named in the attributes). */
  credits: Readonly<Partial<Record<AdvanceGroup, number>>>;
  /** Special credits to specific cards: advance id → amount. */
  special: Readonly<Record<string, number>>;
  /** Credit tokens in colours the player picks and keeps for the rest of the
   *  game: Monument 20 and Written Record 10, plus some Far East cards, which
   *  each have their own way of choosing (`choiceKind`). */
  choiceCredits?: number;
  /** How the player picks them; unset = split over any colours, once. */
  choiceKind?: ChoiceKind;
}

/** How a card's choiceCredits are picked:
 *  - 'one-colour': all in one colour, when buying the card.
 *  - 'give-up' (The Four Arts): pick the one colour to hand the amount in
 *    from; the four others gain it, when buying the card.
 *  - 'each-round' (Mechanical Clock): that much in one colour every turn.
 *  - 'swap-each-round' (Esoteric Doctrine): every turn, that much may move
 *    from one colour to another. */
export type ChoiceKind = 'one-colour' | 'give-up' | 'each-round' | 'swap-each-round';

// The cards of the West and East blocks, transcribed from the game's
// Civilization Advances – Strategy Explorer sheet, one row per line of it: tier 1 (1 VP) → tier 2 (3 VP) → tier 3 (6 VP).
// Each card gives a special credit to the next card in its row (10 from tier 1,
// 20 from tier 2).
export const ADVANCES: readonly AdvanceCard[] = [
  // Mysticism → Monument → Wonder of the World
  { id: 'mysticism', name: 'Mysticism', cost: 50, vp: 1, groups: ['arts', 'religion'], credits: { arts: 5, religion: 5 }, special: { 'monument': 10 } },
  { id: 'monument', name: 'Monument', cost: 180, vp: 3, groups: ['crafts', 'religion'], credits: { crafts: 10, religion: 10 }, special: { 'wonder-of-the-world': 20 }, choiceCredits: 20 },
  { id: 'wonder-of-the-world', name: 'Wonder of the World', cost: 290, vp: 6, groups: ['arts', 'crafts'], credits: { arts: 20, crafts: 20 }, special: {} },
  // Sculpture → Architecture → Mining
  { id: 'sculpture', name: 'Sculpture', cost: 50, vp: 1, groups: ['arts'], credits: { arts: 10, civics: 5 }, special: { 'architecture': 10 } },
  { id: 'architecture', name: 'Architecture', cost: 140, vp: 3, groups: ['arts'], credits: { science: 5, arts: 10 }, special: { 'mining': 20 } },
  { id: 'mining', name: 'Mining', cost: 230, vp: 6, groups: ['crafts'], credits: { science: 5, crafts: 20 }, special: {} },
  // Cloth Making → Naval Warfare → Diaspora
  { id: 'cloth-making', name: 'Cloth Making', cost: 50, vp: 1, groups: ['crafts'], credits: { arts: 5, crafts: 10 }, special: { 'naval-warfare': 10 } },
  { id: 'naval-warfare', name: 'Naval Warfare', cost: 160, vp: 3, groups: ['civics'], credits: { crafts: 5, civics: 10 }, special: { 'diaspora': 20 } },
  { id: 'diaspora', name: 'Diaspora', cost: 270, vp: 6, groups: ['religion'], credits: { arts: 5, religion: 20 }, special: {} },
  // Urbanism → Diplomacy → Provincial Empire
  { id: 'urbanism', name: 'Urbanism', cost: 50, vp: 1, groups: ['civics'], credits: { science: 5, civics: 10 }, special: { 'diplomacy': 10 } },
  { id: 'diplomacy', name: 'Diplomacy', cost: 160, vp: 3, groups: ['arts'], credits: { arts: 10, civics: 5 }, special: { 'provincial-empire': 20 } },
  { id: 'provincial-empire', name: 'Provincial Empire', cost: 260, vp: 6, groups: ['civics'], credits: { civics: 20, religion: 5 }, special: {} },
  // Monarchy → Law → Cultural Ascendancy
  { id: 'monarchy', name: 'Monarchy', cost: 60, vp: 1, groups: ['civics'], credits: { civics: 10, religion: 5 }, special: { 'law': 10 } },
  { id: 'law', name: 'Law', cost: 150, vp: 3, groups: ['civics'], credits: { civics: 10, religion: 5 }, special: { 'cultural-ascendancy': 20 } },
  { id: 'cultural-ascendancy', name: 'Cultural Ascendancy', cost: 280, vp: 6, groups: ['arts'], credits: { arts: 20, religion: 5 }, special: {} },
  // Written Record → Cartography → Library
  { id: 'written-record', name: 'Written Record', cost: 60, vp: 1, groups: ['civics', 'science'], credits: { science: 5, civics: 5 }, special: { 'cartography': 10 }, choiceCredits: 10 },
  { id: 'cartography', name: 'Cartography', cost: 160, vp: 3, groups: ['science'], credits: { science: 10, arts: 5 }, special: { 'library': 20 } },
  { id: 'library', name: 'Library', cost: 220, vp: 6, groups: ['science'], credits: { science: 20, arts: 5 }, special: {} },
  // Pottery → Agriculture → Democracy
  { id: 'pottery', name: 'Pottery', cost: 60, vp: 1, groups: ['crafts'], credits: { arts: 5, crafts: 10 }, special: { 'agriculture': 10 } },
  { id: 'agriculture', name: 'Agriculture', cost: 120, vp: 3, groups: ['crafts'], credits: { science: 5, crafts: 10 }, special: { 'democracy': 20 } },
  { id: 'democracy', name: 'Democracy', cost: 220, vp: 6, groups: ['civics'], credits: { arts: 5, civics: 20 }, special: {} },
  // Masonry → Engineering → Roadbuilding
  { id: 'masonry', name: 'Masonry', cost: 60, vp: 1, groups: ['crafts'], credits: { science: 5, crafts: 10 }, special: { 'engineering': 10 } },
  { id: 'engineering', name: 'Engineering', cost: 160, vp: 3, groups: ['crafts', 'science'], credits: { science: 10, crafts: 10 }, special: { 'roadbuilding': 20 } },
  { id: 'roadbuilding', name: 'Roadbuilding', cost: 220, vp: 6, groups: ['crafts'], credits: { science: 5, crafts: 20 }, special: {} },
  // Mythology → Literacy → Mathematics
  { id: 'mythology', name: 'Mythology', cost: 60, vp: 1, groups: ['religion'], credits: { arts: 5, religion: 10 }, special: { 'literacy': 10 } },
  { id: 'literacy', name: 'Literacy', cost: 110, vp: 3, groups: ['arts', 'civics'], credits: { science: 5, arts: 10, crafts: 5, civics: 10, religion: 5 }, special: { 'mathematics': 20 } },
  { id: 'mathematics', name: 'Mathematics', cost: 250, vp: 6, groups: ['arts', 'science'], credits: { science: 20, arts: 20, crafts: 10, civics: 10, religion: 10 }, special: {} },
  // Empiricism → Medicine → Anatomy
  { id: 'empiricism', name: 'Empiricism', cost: 60, vp: 1, groups: ['science'], credits: { science: 10, arts: 5, crafts: 5, civics: 5, religion: 5 }, special: { 'medicine': 10 } },
  { id: 'medicine', name: 'Medicine', cost: 140, vp: 3, groups: ['science'], credits: { science: 10, crafts: 5 }, special: { 'anatomy': 20 } },
  { id: 'anatomy', name: 'Anatomy', cost: 270, vp: 6, groups: ['science'], credits: { science: 20, crafts: 5 }, special: {} },
  // Deism → Fundamentalism → Monotheism
  { id: 'deism', name: 'Deism', cost: 70, vp: 1, groups: ['religion'], credits: { crafts: 5, religion: 10 }, special: { 'fundamentalism': 10 } },
  { id: 'fundamentalism', name: 'Fundamentalism', cost: 150, vp: 3, groups: ['religion'], credits: { arts: 5, religion: 10 }, special: { 'monotheism': 20 } },
  { id: 'monotheism', name: 'Monotheism', cost: 240, vp: 6, groups: ['religion'], credits: { civics: 5, religion: 20 }, special: {} },
  // Theocracy → Universal Doctrine → Theology
  { id: 'theocracy', name: 'Theocracy', cost: 80, vp: 1, groups: ['civics', 'religion'], credits: { civics: 5, religion: 5 }, special: { 'universal-doctrine': 10 } },
  { id: 'universal-doctrine', name: 'Universal Doctrine', cost: 160, vp: 3, groups: ['religion'], credits: { civics: 5, religion: 10 }, special: { 'theology': 20 } },
  { id: 'theology', name: 'Theology', cost: 250, vp: 6, groups: ['religion'], credits: { science: 5, religion: 20 }, special: {} },
  // Drama and Poetry → Rhetoric → Politics
  { id: 'drama-and-poetry', name: 'Drama and Poetry', cost: 80, vp: 1, groups: ['arts'], credits: { arts: 10, religion: 5 }, special: { 'rhetoric': 10 } },
  { id: 'rhetoric', name: 'Rhetoric', cost: 130, vp: 3, groups: ['arts'], credits: { arts: 10, civics: 5 }, special: { 'politics': 20 } },
  { id: 'politics', name: 'Politics', cost: 230, vp: 6, groups: ['arts'], credits: { arts: 20, religion: 5 }, special: {} },
  // Music → Enlightenment → Philosophy
  { id: 'music', name: 'Music', cost: 80, vp: 1, groups: ['arts'], credits: { arts: 10, religion: 5 }, special: { 'enlightenment': 10 } },
  { id: 'enlightenment', name: 'Enlightenment', cost: 160, vp: 3, groups: ['religion'], credits: { crafts: 5, religion: 10 }, special: { 'philosophy': 20 } },
  { id: 'philosophy', name: 'Philosophy', cost: 220, vp: 6, groups: ['religion', 'science'], credits: { science: 20, religion: 20 }, special: {} },
  // Astronavigation → Calendar → Public Works
  { id: 'astronavigation', name: 'Astronavigation', cost: 80, vp: 1, groups: ['science'], credits: { science: 10, religion: 5 }, special: { 'calendar': 10 } },
  { id: 'calendar', name: 'Calendar', cost: 180, vp: 3, groups: ['science'], credits: { science: 10, civics: 5 }, special: { 'public-works': 20 } },
  { id: 'public-works', name: 'Public Works', cost: 230, vp: 6, groups: ['civics'], credits: { crafts: 5, civics: 20 }, special: {} },
  // Coinage → Trade Routes → Trade Empire
  { id: 'coinage', name: 'Coinage', cost: 90, vp: 1, groups: ['science'], credits: { science: 10, civics: 5 }, special: { 'trade-routes': 10 } },
  { id: 'trade-routes', name: 'Trade Routes', cost: 180, vp: 3, groups: ['crafts'], credits: { crafts: 10, religion: 5 }, special: { 'trade-empire': 20 } },
  { id: 'trade-empire', name: 'Trade Empire', cost: 260, vp: 6, groups: ['crafts'], credits: { crafts: 20, civics: 5 }, special: {} },
  // Metalworking → Military → Advanced Military
  { id: 'metalworking', name: 'Metalworking', cost: 90, vp: 1, groups: ['crafts'], credits: { crafts: 10, civics: 5 }, special: { 'military': 10 } },
  { id: 'military', name: 'Military', cost: 170, vp: 3, groups: ['civics'], credits: { crafts: 5, civics: 10 }, special: { 'advanced-military': 20 } },
  { id: 'advanced-military', name: 'Advanced Military', cost: 240, vp: 6, groups: ['civics'], credits: { science: 5, civics: 20 }, special: {} },
];

/** Every card in the game, whichever block it belongs to: no id is shared. */
export const ADVANCE_BY_ID: ReadonlyMap<string, AdvanceCard> = new Map([...ADVANCES, ...FAR_EAST_ADVANCES].map(a => [a.id, a]));

/** The cards an empire in this block buys from. */
export function advancesFor(region: Region | undefined): readonly AdvanceCard[] {
  return region === 'fareast' ? FAR_EAST_ADVANCES : ADVANCES;
}

// Cards that set the other player flags (rulebook § Card-Specific Rules).
export const MILITARY_ID = 'military';
export const WONDER_ID = 'wonder-of-the-world';
/** Holders of any of these move after everyone else. */
const MOVES_LAST_IDS: readonly string[] = [MILITARY_ID, 'military-strategy'];
/** Any of these counts as a city on the A.S.T. */
const COUNTS_AS_CITY_IDS: readonly string[] = [WONDER_ID, 'the-pinnacle-temple'];
/** "There are 7 different Civilization Advances with special abilities." (West and East) */
export const SPECIAL_ABILITY_IDS: readonly string[] = [
  'diaspora', 'fundamentalism', 'monotheism', 'politics', 'provincial-empire', 'trade-routes', 'universal-doctrine',
];

/** Whether a card, of any block, has a special ability. */
export const hasSpecialAbility = (id: string): boolean =>
  SPECIAL_ABILITY_IDS.includes(id) || FAR_EAST_SPECIAL_ABILITY_IDS.includes(id);

/** The held cards that work against calamities and as special abilities: both come before
 *  cards are bought, so this round's purchases wait until the next. */
export function cardsInEffect(held: readonly HeldAdvance[], game: { active: number; current_round: number }): string[] {
  return held.filter(h => !game.active || h.round < game.current_round).map(h => h.id);
}

/** The players-row flags a set of held cards implies (1/0, as stored). */
export function advanceFlags(ids: Iterable<string>): { military: number; wonder: number; special: number } {
  const held = new Set(ids);
  return {
    military: MOVES_LAST_IDS.some(id => held.has(id)) ? 1 : 0,
    wonder: COUNTS_AS_CITY_IDS.some(id => held.has(id)) ? 1 : 0,
    special: [...held].some(hasSpecialAbility) ? 1 : 0,
  };
}

/** The credits a card's choice adds: group → amount. The Four Arts and
 *  Esoteric Doctrine also take credits away, as negative amounts. */
export type CreditChoice = Partial<Record<AdvanceGroup, number>>;

/** A card a player holds, the round it was bought in and, for Monument and
 *  Written Record, the colours the player chose for the extra credits. */
export interface HeldAdvance {
  id: string;
  round: number;
  choice?: CreditChoice;
  /** Taken with Primal Philosophy in `round`: it cost nothing and its colour
   *  credits count from that same round. */
  free?: boolean;
}

const added = (choice: CreditChoice = {}): number => Object.values(choice).reduce((sum, n) => sum + Math.max(0, n), 0);

/** Whether a card's credits are picked turn by turn, not when buying it. */
export const isPerRoundChoice = (card: AdvanceCard): boolean =>
  card.choiceKind === 'each-round' || card.choiceKind === 'swap-each-round';

/** How much of a turn-by-turn choice is still unused in `round`. A special
 *  ability is used at the end of a turn, also the turn the card was bought
 *  in, and what it gives counts from the next: hence one use per round since
 *  the purchase. */
export function perRoundCreditsLeft(card: AdvanceCard, held: HeldAdvance, round: number): number {
  return Math.max(0, card.choiceCredits! * (round - held.round) - added(held.choice));
}

/** Whether a held card's colour choice may still be made or changed in
 *  `round`: while none is set, or during the round the card was bought until
 *  the player confirms that round's purchase (`confirmed`, the last round
 *  they confirmed). A turn-by-turn choice is open while a use is left. */
export function creditChoiceOpen(held: HeldAdvance, round: number, confirmed = 0): boolean {
  const card = ADVANCE_BY_ID.get(held.id);
  if (card && isPerRoundChoice(card)) return perRoundCreditsLeft(card, held, round) > 0;
  return !held.choice || (held.round === round && confirmed < round);
}

/** A card bought in an earlier round, or in a round whose purchase the player
 *  has confirmed, is locked: the player can no longer untick it (the GM still
 *  can, to correct a mistake). */
export function advanceLocked(held: HeldAdvance, round: number, confirmed = 0): boolean {
  return held.round < round || held.round <= confirmed;
}

/** Whether a player holds too few credits in every colour to hand in what The
 *  Four Arts costs. "Discarding a credit token worth 10 is considered part of
 *  the purchase cost" and it must be held before the purchase (Far East
 *  rulebook, p. 40), so they can't buy it; only the GM can enter it. */
export function nothingToGiveUp(card: AdvanceCard, round: number, held: readonly HeldAdvance[], start = 0): boolean {
  if (card.choiceKind !== 'give-up') return false;
  const had = colourCredits(held, round, start);
  return ADVANCE_GROUPS.every(g => had[g] < card.choiceCredits!);
}

/** Why a player may not change their cards from `held` to `ids` in `round`,
 *  or null when they may. Cards are bought in phase 12, after calamities
 *  (`buyingOpen`), and lock when the round ends or the player confirms the
 *  purchase (`confirmed`, the last round they confirmed). */
export function playerAdvanceChangeError(held: readonly HeldAdvance[], ids: readonly string[],
  round: number, buyingOpen: boolean, confirmed = 0, start = 0): string | null {
  const want = new Set(ids);
  const had = new Set(held.map(h => h.id));
  const changed = want.size !== had.size || [...want].some(id => !had.has(id));
  if (changed && confirmed >= round) return 'Your cards for this round are confirmed, ask the GM to correct them';
  const dropped = held.filter(h => !want.has(h.id) && advanceLocked(h, round));
  if (dropped.length) {
    return `${dropped.map(h => ADVANCE_BY_ID.get(h.id)?.name ?? h.id).join(', ')}: bought in an earlier round, ask the GM to correct it`;
  }
  // Outside phase 12 nothing changes, not even a card ticked this round.
  if (!buyingOpen && changed) return 'Cards are bought after calamities are resolved';
  const short = ids.map(id => ADVANCE_BY_ID.get(id)).find(c => c && !had.has(c.id) && nothingToGiveUp(c, round, held, start));
  if (short) return `${short.name} costs ${short.choiceCredits} credits of one colour, and you have no colour with that many`;
  return null;
}

/** Why a player may not confirm this round's purchase, or null when they
 *  may: only while buying, once, with at least one card, and with the colours
 *  of a new Monument, Written Record or the like chosen, if there is anything
 *  to choose. `start` = the credits they began with in every colour. */
export function confirmPurchaseError(held: readonly HeldAdvance[], round: number, buyingOpen: boolean,
  confirmed = 0, start = 0): string | null {
  if (!buyingOpen) return 'Cards are bought after calamities are resolved';
  if (confirmed >= round) return 'Your cards for this round are already confirmed';
  const fresh = held.filter(h => h.round === round);
  if (!fresh.length) return 'No cards bought this round';
  const unchosen = fresh.filter(h => {
    const card = ADVANCE_BY_ID.get(h.id);
    return card?.choiceCredits && !isPerRoundChoice(card) && !h.choice && !nothingToGiveUp(card, h.round, held, start);
  });
  if (unchosen.length) return `Choose the colours of ${unchosen.map(h => ADVANCE_BY_ID.get(h.id)!.name).join(' and ')} first`;
  return null;
}

/** Where a choice is made: the player's cards, the round, the credits they
 *  started with, and whether it is the GM correcting a mistake. */
export interface ChoiceContext { held: readonly HeldAdvance[]; round: number; start?: number; gm?: boolean }

/** Why `choice` is not a valid set of credits for `card`, or null if it is.
 *  The kinds that depend on the player's other credits or on the round need
 *  `ctx`; without it only the shape of the choice is checked. */
export function creditChoiceError(card: AdvanceCard, choice: unknown, ctx?: ChoiceContext): string | null {
  const amount = card.choiceCredits;
  if (!amount) return `${card.name} has no credits to choose`;
  if (typeof choice !== 'object' || choice === null || Array.isArray(choice)) return 'choice must be an object of group amounts';
  const takesAway = card.choiceKind === 'give-up' || card.choiceKind === 'swap-each-round';
  let sum = 0;
  for (const [g, n] of Object.entries(choice)) {
    if (!ADVANCE_GROUPS.includes(g as AdvanceGroup)) return `Unknown group: ${g}`;
    if (!Number.isInteger(n) || (!takesAway && n < 0) || n % 5 !== 0) return 'Amounts must be multiples of 5';
    sum += n;
  }
  const picked = choice as CreditChoice;
  const values = ADVANCE_GROUPS.map(g => picked[g] ?? 0);
  const mine = ctx?.held.find(h => h.id === card.id);
  switch (card.choiceKind) {
    case undefined:
      return sum === amount ? null : `${card.name} gives ${amount} credits to choose, not ${sum}`;
    case 'one-colour':
      return sum === amount && values.includes(amount) ? null : `${card.name} gives ${amount} credits in one colour`;
    case 'give-up': {
      const from = ADVANCE_GROUPS.find(g => picked[g] === -amount);
      if (!from || values.filter(n => n === amount).length !== 4) {
        return `${card.name} takes ${amount} credits of one colour and gives ${amount} in each of the others`;
      }
      if (ctx && mine && colourCredits(ctx.held, mine.round, ctx.start)[from] < amount) {
        return `You had no ${amount} credits to hand in there before this purchase`;
      }
      return null;
    }
    case 'each-round':
    case 'swap-each-round': {
      if (values.some(n => n % amount !== 0)) return `Amounts must be multiples of ${amount}`;
      if (card.choiceKind === 'swap-each-round' && sum !== 0) return `${card.name} swaps credits, it does not add any`;
      if (!ctx || !mine) return null;
      if (added(picked) > amount * (ctx.round - mine.round)) return `${card.name} gives ${amount} credits once per round`;
      // Tokens taken in earlier turns stay where they are.
      if (card.choiceKind === 'each-round') {
        return !ctx.gm && ADVANCE_GROUPS.some(g => (picked[g] ?? 0) < (mine.choice?.[g] ?? 0))
          ? 'Credits already taken can’t be moved, ask the GM to correct them' : null;
      }
      const others = colourCredits(ctx.held.filter(h => h !== mine), ctx.round, ctx.start);
      return ADVANCE_GROUPS.some(g => others[g] + (picked[g] ?? 0) < 0) ? `You don’t have ${amount} credits to swap there` : null;
    }
  }
}

/** The choice after tapping colour `g` for a card picked by colour buttons
 *  (every kind but the free split). Swapping takes two taps, first the colour
 *  to give and then the one to get: until the second, `done` is false. */
export function pickColour(card: AdvanceCard, saved: CreditChoice | undefined, draft: CreditChoice | undefined,
  g: AdvanceGroup): { choice: CreditChoice; done: boolean } {
  const amount = card.choiceCredits!;
  const plus = (c: CreditChoice, group: AdvanceGroup, n: number): CreditChoice => ({ ...c, [group]: (c[group] ?? 0) + n });
  switch (card.choiceKind) {
    case 'give-up':
      return { choice: Object.fromEntries(ADVANCE_GROUPS.map(x => [x, x === g ? -amount : amount])), done: true };
    case 'each-round':
      return { choice: plus(saved ?? {}, g, amount), done: true };
    case 'swap-each-round':
      return draft ? { choice: plus(draft, g, amount), done: true } : { choice: plus(saved ?? {}, g, -amount), done: false };
    default:
      return { choice: { [g]: amount }, done: true };
  }
}

/** Tier counts and VP total for a set of held cards, in the shape of the
 *  players columns the A.S.T. rules already read: adv_1vp = cards costing under
 *  100, adv_3vp = 100–199, adv_6vp = 200 and up. */
export function advanceTotals(ids: Iterable<string>, catalogue: ReadonlyMap<string, AdvanceCard> = ADVANCE_BY_ID):
  { adv_1vp: number; adv_3vp: number; adv_6vp: number; adv_points: number } {
  const t = { adv_1vp: 0, adv_3vp: 0, adv_6vp: 0, adv_points: 0 };
  for (const id of new Set(ids)) {
    const card = catalogue.get(id);
    if (!card) continue;
    if (card.vp === 1) t.adv_1vp++;
    else if (card.vp === 3) t.adv_3vp++;
    else t.adv_6vp++;
    t.adv_points += card.vp;
  }
  return t;
}

/** How many cards cost under 100 in a block: the Late Iron Age asks for all. */
export const cheapCardCount = (region: Region | undefined): number => advancesFor(region).filter(c => c.vp === 1).length;

/** The credit tokens every player starts with, in each colour, by the number
 *  of empires in the game. */
export function startingCredits(playerCount: number): number {
  return ({ 3: 10, 4: 5, 5: 10, 6: 5, 12: 5 } as Record<number, number>)[playerCount] ?? 0;
}

/** The colour credits a player has: `start` in every colour (startingCredits),
 *  plus what their cards give, chosen colours included: from cards bought
 *  before `round` and a card taken for free in it (what prices use), or from
 *  all held cards when `round` is omitted. */
export function colourCredits(held: readonly HeldAdvance[], round = Infinity, start = 0,
  catalogue: ReadonlyMap<string, AdvanceCard> = ADVANCE_BY_ID): Record<AdvanceGroup, number> {
  const total = { science: start, arts: start, crafts: start, civics: start, religion: start };
  for (const h of held) {
    const card = catalogue.get(h.id);
    if (!card || !(h.round < round || (h.free && h.round === round))) continue;
    for (const g of ADVANCE_GROUPS) total[g] += (card.credits[g] ?? 0) + (h.choice?.[g] ?? 0);
  }
  // A swapped credit can lose its source when the GM corrects a card.
  for (const g of ADVANCE_GROUPS) total[g] = Math.max(0, total[g]);
  return total;
}

/** What `cardId` costs a player in `round`, given the cards they hold: the
 *  best colour's credits (colourCredits), and the credits cards bought before
 *  `round` give to this one card. Never below 0. */
export function advanceCost(cardId: string, held: readonly HeldAdvance[], round: number, start = 0,
  catalogue: ReadonlyMap<string, AdvanceCard> = ADVANCE_BY_ID): number {
  const card = catalogue.get(cardId);
  if (!card) throw new Error(`Unknown advance: ${cardId}`);
  const others = held.filter(h => h.id !== cardId);
  const groupCredit = colourCredits(others, round, start, catalogue);
  let special = 0;
  for (const h of others) {
    if (h.round < round) special += catalogue.get(h.id)?.special[cardId] ?? 0;
  }
  const bestGroup = Math.max(0, ...card.groups.map(g => groupCredit[g]));
  return Math.max(0, card.cost - bestGroup - special);
}

// ─── Purchase-time effects: Library and Anatomy ──────────────────────────────

export const LIBRARY_ID = 'library';
export const ANATOMY_ID = 'anatomy';
/** Library: "discount the cost of 1 other Civilization Advance that you
 *  purchase in the same turn as Library by 40 points" (one card only, FAQ). */
export const LIBRARY_DISCOUNT = 40;
/** Anatomy: "acquire 1 science card with an undiscounted cost price of less
 *  than 100 for free" upon purchase. */
export const ANATOMY_FREE_BELOW = 100;

/** What each card bought in `round` costs, and the total: the price after
 *  credits from earlier rounds, then Anatomy's free science card and Library's
 *  40 off one other card, both used where they save the most. */
export function purchaseCost(held: readonly HeldAdvance[], round: number, start = 0,
  catalogue: ReadonlyMap<string, AdvanceCard> = ADVANCE_BY_ID): { total: number; prices: Map<string, number> } {
  const fresh = held.filter(h => h.round === round && catalogue.has(h.id)).map(h => h.id);
  const taken = new Set(held.filter(h => h.free).map(h => h.id));
  const prices = new Map(fresh.map(id => [id, taken.has(id) ? 0 : advanceCost(id, held, round, start, catalogue)]));
  const anatomyPicks = fresh.includes(ANATOMY_ID)
    ? fresh.filter(id => id !== ANATOMY_ID && catalogue.get(id)!.groups.includes('science') && catalogue.get(id)!.cost < ANATOMY_FREE_BELOW)
    : [];
  let best = { saving: 0, free: undefined as string | undefined, library: undefined as string | undefined };
  for (const free of [undefined, ...anatomyPicks]) {
    let saving = free ? prices.get(free)! : 0;
    let library: string | undefined;
    if (fresh.includes(LIBRARY_ID)) {
      for (const id of fresh) {
        if (id === LIBRARY_ID || id === free) continue;
        if (!library || prices.get(id)! > prices.get(library)!) library = id;
      }
      if (library) saving += Math.min(LIBRARY_DISCOUNT, prices.get(library)!);
    }
    if (saving > best.saving) best = { saving, free, library };
  }
  if (best.free) prices.set(best.free, 0);
  if (best.library) prices.set(best.library, Math.max(0, prices.get(best.library)! - LIBRARY_DISCOUNT));
  return { total: [...prices.values()].reduce((a, b) => a + b, 0), prices };
}

// ─── Primal Philosophy ───────────────────────────────────────────────────────

export const PRIMAL_PHILOSOPHY_ID = 'primal-philosophy';

/** Where a holder of Primal Philosophy stands this round. */
export interface FreeCardOffer {
  /** They alone have the fewest Advances. */
  open: boolean;
  mine: number;
  /** The players of their block with as few Advances or fewer, fewest first. */
  rivals: { name: string; count: number }[];
}

/** Primal Philosophy: "If you are the single player with the fewest
 *  Civilization Advances, you may acquire 1 Advance worth 1 VP for free",
 *  compared within the player's own block (The Silk Road rulebook, p. 45).
 *  Special abilities come before buying, so only cards from earlier rounds
 *  count, Primal Philosophy itself included. Null for a player without it. */
export function freeCardOffer(playerId: number, players: readonly { id: number; region: Region; civ_name: string }[],
  advances: Readonly<Record<number, readonly HeldAdvance[]>>, round: number): FreeCardOffer | null {
  const before = (id: number) => (advances[id] ?? []).filter(h => h.round < round);
  const me = players.find(p => p.id === playerId);
  if (!me || !before(playerId).some(h => h.id === PRIMAL_PHILOSOPHY_ID)) return null;
  const mine = before(playerId).length;
  const rivals = players.filter(p => p.id !== playerId && p.region === me.region)
    .map(p => ({ name: p.civ_name, count: before(p.id).length }))
    .filter(r => r.count <= mine)
    .sort((a, b) => a.count - b.count || a.name.localeCompare(b.name));
  return { open: rivals.length === 0, mine, rivals };
}

/** The cards Primal Philosophy can give: 1 VP, not held from an earlier round. */
export const freeCardChoices = (held: readonly HeldAdvance[], round: number, region: Region | undefined): AdvanceCard[] =>
  advancesFor(region).filter(c => c.vp === 1 && !held.some(h => h.id === c.id && h.round < round));

/** Why a player may not take `cardId` for free (null = give the free card
 *  back) in `round`, or null when they may. */
export function freeCardError(cardId: string | null, held: readonly HeldAdvance[], offer: FreeCardOffer | null,
  region: Region, round: number, buyingOpen: boolean, confirmed = 0): string | null {
  if (!buyingOpen) return 'The free card is taken after calamities are resolved';
  if (confirmed >= round) return 'Your cards for this round are confirmed, ask the GM to correct them';
  if (cardId === null) return null;
  if (!offer) return 'You need Primal Philosophy from an earlier round to take a free card';
  if (!offer.open) return 'Only the single player with the fewest Advances gets a free card';
  if (!freeCardChoices(held, round, region).some(c => c.id === cardId)) return 'The free card must be a 1 VP card you don’t have';
  return null;
}

/** What every card in `cards` (the player's block's) costs in `round`: a card bought this round, its
 *  share of the purchase; a card not held, what ticking it adds to this
 *  round's total (so Library and Anatomy count); an earlier card, its print. */
export function priceList(held: readonly HeldAdvance[], round: number, start = 0,
  cards: readonly AdvanceCard[] = ADVANCES): Map<string, number> {
  const now = purchaseCost(held, round, start);
  const out = new Map<string, number>();
  for (const c of cards) {
    const h = held.find(x => x.id === c.id);
    if (h) out.set(c.id, h.round < round ? c.cost : now.prices.get(c.id) ?? c.cost);
    else out.set(c.id, purchaseCost([...held, { id: c.id, round }], round, start).total - now.total);
  }
  return out;
}
