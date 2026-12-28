/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

// What changes on a card when the Far East plays with the West or East block
// (12-30 players), in our own words from The Silk Road rulebook, p. 45. Shown
// after the card's own text, which stays as printed.

const MOVES_LAST = 'Players holding Military and players holding Military Strategy all move last, in census order among themselves.';

export const SILK_ROAD_NOTES: Readonly<Record<string, string>> = {
  'cultural-ascendancy': 'Players holding Gunpowder may cause conflict in your areas too.',
  'diplomacy': 'Players holding Gunpowder may move into your city areas too. Military Strategy, unlike Military, does not allow it.',
  'engineering': 'Attackers holding Gunpowder don’t need the 8 tokens either.',
  'military': MOVES_LAST,
  'monotheism': 'You can’t annex units of players holding Esoteric Doctrine either.',
  'politics': 'You can’t annex units of players holding Esoteric Doctrine either. Political Influence and Politics don’t protect against each other.',
  'military-strategy': MOVES_LAST,
  'primal-philosophy': 'You are only compared with the players of your own block.',
  'spiritual-guidance': 'Against Regression, only the players of your own block count.',
};
