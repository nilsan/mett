/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

// The calamities in the Far East block's trade cards, and what its Advances do
// to them, in our own words from the rulebooks (The Far East – North, 3-5
// players ch. 9 and 6-11 players ch. 8). Several share a name with a West/East
// calamity but work differently, so the two sets are never merged.

import type { Calamity, CalamityEffect, CalamityRoles } from './calamities.js';

export const FAR_EAST_CALAMITIES: readonly Calamity[] = [
  { name: 'Monsoon', stack: 2, kind: 'minor', text: ["Destroy all your ships and take 1 damage for each."] },
  { name: 'Bribery', stack: 3, kind: 'minor', text: ["Return half of your treasury tokens to stock, rounded up."] },
  { name: 'Wildfires', stack: 4, kind: 'minor', text: ["Take 5 damage. You may pay 1 treasury token per damage to prevent it."] },
  { name: 'Deforestation', stack: 5, kind: 'minor', text: ["Reduce 1 of your cities, or pay 5 treasury tokens to prevent it."] },
  { name: 'Locust Swarm', stack: 6, kind: 'minor', text: ["Take 5 damage."] },
  { name: 'Flash Floods', stack: 7, kind: 'minor', text: ["Take 5 damage in total from areas with a river."] },
  { name: 'Trade Disruption', stack: 8, kind: 'minor', text: ["Discard 2 commodity cards of your choice, or pay 5 treasury tokens to prevent it."] },
  { name: 'Anarchy', stack: 9, kind: 'minor', text: ["In one area with the most of your tokens, all your tokens become barbarian tokens."] },
  { name: 'Seismic Activity', stack: 2, kind: 'non-tradeable', text: ["Destroy 1 of your cities, with any tokens in its area. You may reduce 1 city of another player in an area next to it by land or water."] },
  { name: 'Betrayal', stack: 2, kind: 'tradeable', text: ["The beneficiary picks 1 area and annexes all your units there, city and tokens."] },
  { name: 'Drought', stack: 3, kind: 'non-tradeable', text: ["Reduce 2 of your cities. Pick 3 other players (1 with 3–4 players), who each reduce 1.", "After that you and they each take 5 damage from areas with a printed population limit of 1 or 2."] },
  { name: 'Rebellion', stack: 3, kind: 'tradeable', text: ["With 4–5 cities, reduce 1 of them. With 6–7, reduce 2. With 8–9, reduce 3."] },
  { name: 'Raging River', stack: 4, kind: 'non-tradeable', text: ["On the river system with the most of your unit points, take 10 damage in total. Every other player with units downstream of that damage takes 5 damage from the same system."] },
  { name: 'Superstition', stack: 4, kind: 'tradeable', text: ["Reduce 3 of your cities."] },
  { name: 'Splintered Empire', stack: 5, kind: 'non-tradeable', text: ["The beneficiary annexes unit points equal to twice your number of cities. You pick the units: neighbouring areas, and all your units in each area you pick."] },
  { name: 'Barbarian Hordes', stack: 5, kind: 'tradeable', text: ["The beneficiary places 15 barbarian tokens in one of your cities, a wilderness city if possible, and they attack it. Barbarians above the population limit move on to a neighbouring area with your units and fight there, until none are left over. If they have nowhere to go, the surplus is destroyed."] },
  { name: 'Typhoon', stack: 6, kind: 'non-tradeable', text: ["Take the open sea area with the most of your cities beside it. Reduce 3 of your cities beside it; every other player reduces 1 of theirs there. No effect if none of your cities is beside an open sea area."] },
  { name: 'Epidemic', stack: 6, kind: 'tradeable', text: ["Take 15 damage. Pick 2 other players (1 with 3–4 players), not the beneficiary, who take 10 damage each."] },
  { name: 'Intrigue', stack: 7, kind: 'non-tradeable', text: ["The beneficiary annexes unit points equal to twice your number of cities, and picks the units: neighbouring areas, and all your units in each area they pick."] },
  { name: 'Civil Disorder', stack: 7, kind: 'tradeable', text: ["Reduce all but 3 of your cities."] },
  { name: 'Extortion', stack: 8, kind: 'non-tradeable', text: ["Discard commodity cards worth at least 15 points; a set counts at its set value."] },
  { name: 'Iconoclasm', stack: 8, kind: 'tradeable', text: ["Reduce 4 of your cities. Pick 2 other players (1 with 3–4 players), not the beneficiary, who reduce 1 city each."] },
  { name: 'Regression', stack: 9, kind: 'non-tradeable', text: ["Your marker on the A.S.T. moves 1 step back."] },
  { name: 'Pirate Invasion', stack: 9, kind: 'tradeable', text: ["The beneficiary turns 2 of your cities into pirate cities, and 1 more if you have a city in an area with a pirate ship. Then you turn 1 city each of 2 other players (1 with 3–4 players), not the beneficiary, into pirate cities.", "Cities in areas with a river or a pirate ship go first; without any, cities in coastal areas."] },
];

const TRADED = 'the player who traded the calamity to you. If you drew it yourself, or no one can tell who traded it: the player with the most cities in stock (tie: most tokens in stock, then A.S.T. ranking).';
const STOCK = 'the player with the most cities in stock (tie: most tokens in stock, then A.S.T. ranking). Never the primary victim.';
const reduce = (none: string) => (n: number) => n > 0 ? `Reduce ${n} of your cities.` : none;
const damage = (none = 'No damage.') => (n: number) => n > 0 ? `Take ${n} damage.` : none;

export const FAR_EAST_ROLES: Readonly<Record<string, CalamityRoles>> = {
  ...Object.fromEntries(FAR_EAST_CALAMITIES.filter(c => c.kind === 'minor').map(c => [c.name, { primary: { say: () => c.text[0]! } }])),
  'Seismic Activity': {
    primary: { say: () => 'Destroy 1 of your cities, with any tokens in its area.' },
    others: 'You may reduce one of their cities next to the destroyed one.',
  },
  'Betrayal': {
    primary: { n: 1, say: n => `The beneficiary annexes all your units in ${n} ${n === 1 ? 'area' : 'areas'}.` },
    beneficiary: `${TRADED} They pick the area.`,
  },
  'Drought': {
    primary: { n: 2, say: n => `${n > 0 ? `Reduce ${n} of your cities` : 'No city is reduced'}, then take 5 damage from areas with a printed limit of 1 or 2.` },
    secondary: { n: 1, who: '3 players the primary victim picks, 1 with 3–4 players', say: n => `${n > 0 ? `Reduce ${n} of your cities` : 'No city is reduced'}, then take 5 damage from areas with a printed limit of 1 or 2.` },
  },
  'Rebellion': { primary: { say: () => 'With 4–5 cities reduce 1, with 6–7 reduce 2, with 8–9 reduce 3.' } },
  'Raging River': {
    primary: { n: 10, say: n => n > 0 ? `Take ${n} damage from the river system with the most of your unit points.` : 'No damage.' },
    secondary: { n: 5, who: 'every other player with units downstream of that damage', say: n => n > 0 ? `Take ${n} damage from that river system.` : 'No damage.' },
  },
  'Superstition': { primary: { n: 3, say: reduce('No city is reduced.') } },
  'Splintered Empire': {
    primary: { say: () => 'The beneficiary annexes unit points equal to twice your number of cities; you pick them, in neighbouring areas.' },
    beneficiary: `${STOCK} They annex the units.`,
  },
  'Barbarian Hordes': {
    primary: { n: 15, say: n => `${n} barbarian tokens attack one of your cities and keep attacking your units while they exceed a population limit.` },
    beneficiary: `${TRADED} They pick the city (a wilderness city if possible) and move the barbarians.`,
  },
  'Typhoon': {
    primary: { n: 3, say: n => n > 0 ? `Reduce ${n} of your cities beside the open sea area with the most of your cities.` : 'No city is reduced.' },
    secondary: { n: 1, who: 'every other player with cities beside that sea area', say: n => n > 0 ? `Reduce ${n} of your cities beside it.` : 'No city is reduced.' },
  },
  'Epidemic': {
    primary: { n: 15, say: damage() },
    secondary: { n: 10, who: '2 other players the primary victim picks, 1 with 3–4 players, not the beneficiary', say: damage() },
    beneficiary: `${TRADED} They can’t be picked as a secondary victim.`,
  },
  'Intrigue': {
    primary: { say: () => 'The beneficiary annexes unit points equal to twice your number of cities, in neighbouring areas.' },
    beneficiary: `${STOCK} They pick the units and annex them.`,
  },
  'Civil Disorder': { primary: { n: 3, say: n => `Reduce all but ${n} of your cities.` }, higherIsBetter: true },
  'Extortion': { primary: { n: 15, say: n => n > 0 ? `Discard commodity cards worth at least ${n} points.` : 'Nothing to discard.' } },
  'Iconoclasm': {
    primary: { n: 4, say: reduce('No city is reduced. It still hits the secondary victims.') },
    secondary: { n: 1, who: '2 other players the primary victim picks, 1 with 3–4 players, not the beneficiary', say: reduce('No city is reduced.') },
    beneficiary: `${TRADED} They can’t be picked as a secondary victim.`,
  },
  'Regression': { primary: { n: 1, say: n => n > 0 ? `Your A.S.T. marker moves ${n} ${n === 1 ? 'step' : 'steps'} back.` : 'Your A.S.T. marker stays.' } },
  'Pirate Invasion': {
    primary: { n: 2, say: n => `The beneficiary turns ${n} of your cities into pirate cities, and 1 more if you have a city in an area with a pirate ship.` },
    secondary: { who: '2 other players the primary victim picks, 1 with 3–4 players, not the beneficiary', say: () => '1 of your cities becomes a pirate city.' },
    beneficiary: `${TRADED} They pick your cities and can’t be picked as a secondary victim.`,
  },
};

const fewer = (n: number) => `Reduce ${n} fewer ${n === 1 ? 'city' : 'cities'}.`;
const MORE_CITY = 'Reduce 1 more city.';
const primary = (s: string) => `As the primary victim: ${s[0]!.toLowerCase()}${s.slice(1)}`;
const annexed = (sign: 'fewer' | 'more') => `5 ${sign} of your unit points are annexed.`;

export const FAR_EAST_CARD_CALAMITIES: Readonly<Record<string, readonly CalamityEffect[]>> = {
  'administrative-system': [{ calamity: 'Extortion', effect: 'hurt', text: 'Discard 5 more points.', delta: 5 }],
  'advanced-tax-system': [{ calamity: 'Civil Disorder', effect: 'hurt', text: MORE_CITY, delta: -1 }],
  'alchemy': [
    { calamity: 'Epidemic', effect: 'help', text: 'As a secondary victim: prevent 5 damage.', role: 'secondary', delta: -5 },
    { calamity: 'Intrigue', effect: 'help', text: annexed('fewer') },
  ],
  'court-culture': [
    { calamity: 'Superstition', effect: 'help', text: fewer(1), delta: -1 },
    { calamity: 'Extortion', effect: 'hurt', text: 'Discard 5 more points.', delta: 5 },
  ],
  'esoteric-doctrine': [{ calamity: 'Iconoclasm', effect: 'hurt', text: primary(MORE_CITY), role: 'primary', delta: 1 }],
  'feudalism': [
    { calamity: 'Splintered Empire', effect: 'help', text: annexed('fewer') },
    { calamity: 'Intrigue', effect: 'hurt', text: annexed('more') },
  ],
  'gunpowder': [{ calamity: 'Splintered Empire', effect: 'hurt', text: annexed('more') }],
  'horsemanship': [
    { calamity: 'Raging River', effect: 'help', text: 'Prevent 5 damage.', delta: -5 },
    { calamity: 'Epidemic', effect: 'hurt', text: 'As the primary victim: take 5 more damage.', role: 'primary', delta: 5 },
  ],
  'literature': [{ calamity: 'Civil Disorder', effect: 'help', text: fewer(2), delta: 2 }],
  'maritime-dominance': [{ calamity: 'Typhoon', effect: 'hurt', text: 'As the primary victim: all your cities beside that sea area are reduced, less what your other cards save.', role: 'primary' }],
  'mechanical-clock': [{ calamity: 'Betrayal', effect: 'hurt', text: 'The beneficiary annexes 1 more area.', delta: 1 }],
  'military-strategy': [
    { calamity: 'Pirate Invasion', effect: 'help', text: 'As the primary victim: 1 fewer city is replaced. You can’t be picked as a secondary victim.', role: 'primary', delta: -1, noSecondary: true },
    { calamity: 'Splintered Empire', effect: 'hurt', text: annexed('more') },
  ],
  'movable-type-printing': [{ calamity: 'Iconoclasm', effect: 'hurt', text: primary(MORE_CITY), role: 'primary', delta: 1 }],
  'paper-money': [{ calamity: 'Extortion', effect: 'help', text: 'Discard 5 fewer points.', delta: -5 }],
  'peaceful-integration': [{ calamity: 'Superstition', effect: 'hurt', text: MORE_CITY, delta: 1 }],
  'performing-arts': [
    { calamity: 'Splintered Empire', effect: 'help', text: annexed('fewer') },
    { calamity: 'Iconoclasm', effect: 'help', text: fewer(1), delta: -1 },
  ],
  'pharmacology': [
    { calamity: 'Typhoon', effect: 'help', text: fewer(1), delta: -1 },
    { calamity: 'Epidemic', effect: 'help', text: 'Prevent 5 damage.', delta: -5 },
  ],
  'political-influence': [{ calamity: 'Intrigue', effect: 'hurt', text: annexed('more') }],
  'postal-system': [{ calamity: 'Barbarian Hordes', effect: 'hurt', text: '5 more barbarian tokens.', delta: 5 }],
  'pound-lock': [
    { calamity: 'Drought', effect: 'help', text: `${fewer(1)} The damage stays.`, delta: -1 },
    { calamity: 'Raging River', effect: 'help', text: 'Prevent 5 damage.', delta: -5 },
  ],
  'primal-philosophy': [{ calamity: 'Epidemic', effect: 'help', text: 'As the primary victim: prevent 5 damage.', role: 'primary', delta: -5 }],
  'religious-conversion': [{ calamity: 'Barbarian Hordes', effect: 'hurt', text: '5 more barbarian tokens.', delta: 5 }],
  'rigging-and-knotting': [{ calamity: 'Typhoon', effect: 'help', text: primary(fewer(1)), role: 'primary', delta: -1 }],
  'shamanism': [
    { calamity: 'Superstition', effect: 'help', text: fewer(1), delta: -1 },
    { calamity: 'Civil Disorder', effect: 'help', text: fewer(1), delta: 1 },
  ],
  'silk-routes': [{ calamity: 'Epidemic', effect: 'hurt', text: 'As the primary victim: take 5 more damage.', role: 'primary', delta: 5 }],
  'spiritual-guidance': [
    { calamity: 'Civil Disorder', effect: 'help', text: fewer(1), delta: 1 },
    { calamity: 'Iconoclasm', effect: 'help', text: fewer(1), delta: -1 },
    { calamity: 'Regression', effect: 'help', text: 'Your marker stays if any other player is further ahead on the A.S.T.' },
  ],
  'standardization': [{ calamity: 'Regression', effect: 'help', text: 'Your marker stays.', delta: -1 }],
  'syllabic-script': [
    { calamity: 'Superstition', effect: 'help', text: fewer(1), delta: -1 },
    { calamity: 'Iconoclasm', effect: 'help', text: primary(fewer(1)), role: 'primary', delta: -1 },
  ],
  'temple-construction': [{ calamity: 'Seismic Activity', effect: 'help', text: 'Your city is reduced instead of destroyed.', role: 'primary' }],
  'the-four-arts': [{ calamity: 'Intrigue', effect: 'help', text: annexed('fewer') }],
  'the-great-wall': [{ calamity: 'Rebellion', effect: 'hurt', text: 'Reduce 1 more city, also with 1–3 cities.' }],
  'the-pinnacle-temple': [{ calamity: 'Pirate Invasion', effect: 'hurt', text: 'As the primary victim: 1 more city is replaced.', role: 'primary', delta: 1 }],
  'theater': [
    { calamity: 'Rebellion', effect: 'help', text: fewer(1) },
    { calamity: 'Splintered Empire', effect: 'help', text: annexed('fewer') },
  ],
  'treasure-voyages': [{ calamity: 'Typhoon', effect: 'hurt', text: 'Your cities are destroyed instead of reduced.' }],
  'water-conservation': [{ calamity: 'Drought', effect: 'help', text: 'Prevent 5 damage. The cities are still reduced.' }],
};
