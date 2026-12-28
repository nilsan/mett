/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

// The 45 Civilization Advances of the Far East block (The Far East – North and
// South). Same shape and rules as the West/East cards in advances.ts, but every
// card has one colour. Costs, credits and next cards were compared with the
// purchase examples in the North rulebook (p. 27-28).

import type { AdvanceCard } from './advances.js';

// One row per line of the Strategy Explorer: tier 1 (1 VP) → tier 2 (3 VP) →
// tier 3 (6 VP), each crediting the next.
export const FAR_EAST_ADVANCES: readonly AdvanceCard[] = [
  // Astrology → Performing Arts → Religious Conversion
  { id: 'astrology', name: 'Astrology', cost: 50, vp: 1, groups: ['religion'], credits: { civics: 5, religion: 10 }, special: { 'performing-arts': 10 } },
  { id: 'performing-arts', name: 'Performing Arts', cost: 160, vp: 3, groups: ['arts'], credits: { arts: 10, crafts: 5 }, special: { 'religious-conversion': 20 } },
  { id: 'religious-conversion', name: 'Religious Conversion', cost: 240, vp: 6, groups: ['religion'], credits: { science: 5, religion: 20 }, special: {} },
  // Hydraulic Engineering → Pound Lock → Silk Routes
  { id: 'hydraulic-engineering', name: 'Hydraulic Engineering', cost: 50, vp: 1, groups: ['science'], credits: { science: 10, arts: 5 }, special: { 'pound-lock': 10 } },
  { id: 'pound-lock', name: 'Pound Lock', cost: 120, vp: 3, groups: ['science'], credits: { science: 10, civics: 5 }, special: { 'silk-routes': 20 } },
  { id: 'silk-routes', name: 'Silk Routes', cost: 260, vp: 6, groups: ['crafts'], credits: { crafts: 20, religion: 5 }, special: {} },
  // Syllabic Script → Movable Type Printing → Standardization
  { id: 'syllabic-script', name: 'Syllabic Script', cost: 50, vp: 1, groups: ['arts'], credits: { arts: 10, crafts: 5, religion: 5 }, special: { 'movable-type-printing': 10 } },
  { id: 'movable-type-printing', name: 'Movable Type Printing', cost: 160, vp: 3, groups: ['science'], credits: { science: 10, religion: 5 }, special: { 'standardization': 20 }, choiceCredits: 10, choiceKind: 'one-colour' },
  { id: 'standardization', name: 'Standardization', cost: 250, vp: 6, groups: ['crafts'], credits: { science: 5, crafts: 20 }, special: {} },
  // Urban Planning → Temple Construction → The Pinnacle Temple
  { id: 'urban-planning', name: 'Urban Planning', cost: 50, vp: 1, groups: ['civics'], credits: { science: 5, crafts: 5, civics: 10 }, special: { 'temple-construction': 10 } },
  { id: 'temple-construction', name: 'Temple Construction', cost: 130, vp: 3, groups: ['arts'], credits: { arts: 10, religion: 5 }, special: { 'the-pinnacle-temple': 20 } },
  { id: 'the-pinnacle-temple', name: 'The Pinnacle Temple', cost: 280, vp: 6, groups: ['religion'], credits: { crafts: 5, religion: 20 }, special: {} },
  // Water Conservation → Pharmacology → Sanitation System
  { id: 'water-conservation', name: 'Water Conservation', cost: 50, vp: 1, groups: ['crafts'], credits: { arts: 5, crafts: 10, civics: 5 }, special: { 'pharmacology': 10 } },
  { id: 'pharmacology', name: 'Pharmacology', cost: 150, vp: 3, groups: ['science'], credits: { science: 10, crafts: 5 }, special: { 'sanitation-system': 20 } },
  { id: 'sanitation-system', name: 'Sanitation System', cost: 230, vp: 6, groups: ['science'], credits: { science: 20, civics: 5 }, special: {} },
  // Nomadic Lifestyle → Horsemanship → Postal System
  { id: 'nomadic-lifestyle', name: 'Nomadic Lifestyle', cost: 60, vp: 1, groups: ['religion'], credits: { science: 5, arts: 5, religion: 10 }, special: { 'horsemanship': 10 } },
  { id: 'horsemanship', name: 'Horsemanship', cost: 150, vp: 3, groups: ['crafts'], credits: { crafts: 10, religion: 5 }, special: { 'postal-system': 20 } },
  { id: 'postal-system', name: 'Postal System', cost: 220, vp: 6, groups: ['civics'], credits: { civics: 20, religion: 5 }, special: {} },
  // Rigging and Knotting → Metallurgy → Treasure Voyages
  { id: 'rigging-and-knotting', name: 'Rigging and Knotting', cost: 60, vp: 1, groups: ['crafts'], credits: { science: 5, crafts: 10 }, special: { 'metallurgy': 10 } },
  { id: 'metallurgy', name: 'Metallurgy', cost: 160, vp: 3, groups: ['crafts'], credits: { crafts: 10, civics: 5 }, special: { 'treasure-voyages': 20 } },
  { id: 'treasure-voyages', name: 'Treasure Voyages', cost: 260, vp: 6, groups: ['civics'], credits: { crafts: 5, civics: 20 }, special: {} },
  // Administrative System → Paper Money → Advanced Tax System
  { id: 'administrative-system', name: 'Administrative System', cost: 70, vp: 1, groups: ['civics'], credits: { civics: 10, religion: 5 }, special: { 'paper-money': 10 } },
  { id: 'paper-money', name: 'Paper Money', cost: 140, vp: 3, groups: ['crafts'], credits: { arts: 5, crafts: 10 }, special: { 'advanced-tax-system': 20 }, choiceCredits: 10, choiceKind: 'one-colour' },
  { id: 'advanced-tax-system', name: 'Advanced Tax System', cost: 240, vp: 6, groups: ['civics'], credits: { arts: 5, civics: 20 }, special: {} },
  // Primal Philosophy → Alchemy → Gunpowder
  { id: 'primal-philosophy', name: 'Primal Philosophy', cost: 70, vp: 1, groups: ['science'], credits: { science: 10, civics: 5, religion: 5 }, special: { 'alchemy': 10 } },
  { id: 'alchemy', name: 'Alchemy', cost: 150, vp: 3, groups: ['religion'], credits: { arts: 5, religion: 10 }, special: { 'gunpowder': 20 } },
  { id: 'gunpowder', name: 'Gunpowder', cost: 270, vp: 6, groups: ['science'], credits: { science: 20, crafts: 5 }, special: {} },
  // Theater → Peaceful Integration → Esoteric Doctrine
  { id: 'theater', name: 'Theater', cost: 70, vp: 1, groups: ['arts'], credits: { science: 5, arts: 10 }, special: { 'peaceful-integration': 10 } },
  { id: 'peaceful-integration', name: 'Peaceful Integration', cost: 170, vp: 3, groups: ['religion'], credits: { civics: 5, religion: 10 }, special: { 'esoteric-doctrine': 20 } },
  { id: 'esoteric-doctrine', name: 'Esoteric Doctrine', cost: 230, vp: 6, groups: ['arts'], credits: { arts: 20, religion: 5 }, special: {}, choiceCredits: 10, choiceKind: 'swap-each-round' },
  // Magnetic Compass → Maritime Dominance → Political Influence
  { id: 'magnetic-compass', name: 'Magnetic Compass', cost: 80, vp: 1, groups: ['science'], credits: { science: 10, crafts: 5 }, special: { 'maritime-dominance': 10 } },
  { id: 'maritime-dominance', name: 'Maritime Dominance', cost: 130, vp: 3, groups: ['civics'], credits: { science: 5, civics: 10 }, special: { 'political-influence': 20 } },
  { id: 'political-influence', name: 'Political Influence', cost: 240, vp: 6, groups: ['arts'], credits: { arts: 20, civics: 5 }, special: {} },
  // Shamanism → Spiritual Guidance → The Four Arts
  { id: 'shamanism', name: 'Shamanism', cost: 80, vp: 1, groups: ['religion'], credits: { crafts: 5, religion: 10 }, special: { 'spiritual-guidance': 10 } },
  { id: 'spiritual-guidance', name: 'Spiritual Guidance', cost: 140, vp: 3, groups: ['religion'], credits: { science: 5, religion: 10 }, special: { 'the-four-arts': 20 } },
  { id: 'the-four-arts', name: 'The Four Arts', cost: 260, vp: 6, groups: ['arts'], credits: { science: 5, arts: 20 }, special: {}, choiceCredits: 10, choiceKind: 'give-up' },
  // Literature → Court Culture → School of Principle
  { id: 'literature', name: 'Literature', cost: 90, vp: 1, groups: ['arts'], credits: { arts: 10, civics: 5 }, special: { 'court-culture': 10 }, choiceCredits: 5, choiceKind: 'one-colour' },
  { id: 'court-culture', name: 'Court Culture', cost: 150, vp: 3, groups: ['arts'], credits: { science: 5, arts: 10 }, special: { 'school-of-principle': 20 } },
  { id: 'school-of-principle', name: 'School of Principle', cost: 220, vp: 6, groups: ['religion'], credits: { civics: 5, religion: 20 }, special: {} },
  // Martial Arts → Military Strategy → The Great Wall
  { id: 'martial-arts', name: 'Martial Arts', cost: 90, vp: 1, groups: ['civics'], credits: { arts: 5, civics: 10 }, special: { 'military-strategy': 10 } },
  { id: 'military-strategy', name: 'Military Strategy', cost: 170, vp: 3, groups: ['civics'], credits: { arts: 5, civics: 10 }, special: { 'the-great-wall': 20 } },
  { id: 'the-great-wall', name: 'The Great Wall', cost: 240, vp: 6, groups: ['crafts'], credits: { arts: 5, crafts: 20 }, special: {} },
  // Paddy Field Farming → Feudalism → Mechanical Clock
  { id: 'paddy-field-farming', name: 'Paddy Field Farming', cost: 90, vp: 1, groups: ['crafts'], credits: { crafts: 10, religion: 5 }, special: { 'feudalism': 10 } },
  { id: 'feudalism', name: 'Feudalism', cost: 150, vp: 3, groups: ['civics'], credits: { crafts: 5, civics: 10 }, special: { 'mechanical-clock': 20 } },
  { id: 'mechanical-clock', name: 'Mechanical Clock', cost: 260, vp: 6, groups: ['science'], credits: { science: 20, arts: 5 }, special: {}, choiceCredits: 10, choiceKind: 'each-round' },
];

/** The Far East cards with a special ability (rulebook ch. 9). */
export const FAR_EAST_SPECIAL_ABILITY_IDS: readonly string[] = [
  'advanced-tax-system', 'alchemy', 'esoteric-doctrine', 'maritime-dominance', 'mechanical-clock',
  'peaceful-integration', 'performing-arts', 'political-influence', 'primal-philosophy',
  'religious-conversion', 'standardization', 'the-great-wall', 'treasure-voyages',
];
