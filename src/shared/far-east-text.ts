/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

// What each Far East card does, in our own words from the rulebook (The Far
// East – North, 3-5 players, ch. 9), one string per paragraph, the special
// ability first. Calamity effects are in far-east-calamities.ts, costs and
// credits in far-east-advances.ts.

export const FAR_EAST_TEXT: Readonly<Record<string, readonly string[]>> = {
  'administrative-system': [
    "You may raise your tax rate by 1, for all your cities, even if that causes a tax revolt.",
  ],
  'advanced-tax-system': [
    "Take up to 10 treasury tokens from stock.",
    "Your cities don’t revolt when you can’t pay all your tax.",
  ],
  'alchemy': [
    "Once per turn: name a commodity, pay treasury tokens equal to its face value and look at the top card of a trade card stack you pick. If it is the card you named, show it and take it; if not, put it back unseen by the others.",
  ],
  'astrology': [
    "Once per turn, when trade cards are dealt: discard a commodity card to draw 1 extra trade card from a stack with the same number or lower.",
  ],
  'court-culture': [
    "When trade cards are dealt, you may buy extra cards from stack 7 and/or 8 for 14 treasury tokens each. If you do, you also get 1 card from stack 1 for free (one in total).",
  ],
  'esoteric-doctrine': [
    "Swap one of your 10-point credit tokens for a 10-point token in another colour, for good.",
    "Special abilities can’t annex your cities and tokens, except Political Influence.",
  ],
  'feudalism': [
    "When you successfully attack a city, first place up to 2 extra tokens from stock in the area. Not against a player who also holds Feudalism.",
  ],
  'gunpowder': [
    "You attack a city with 5 tokens and may attack any city, whatever cards its owner holds. After a successful attack the defender removes 2 of their tokens before the token conflict.",
    "Your tokens may cross walls. Political Influence can’t be used on you.",
  ],
  'horsemanship': [
    "Your tokens may move 2 steps over land, unless they are in a conflict after the first.",
    "Your trade card hand limit is 1 lower.",
  ],
  'hydraulic-engineering': [
    "When trade cards are dealt, you may buy up to 2 Water cards for 1 treasury token each.",
    "When you buy Advances, up to 2 Water cards count for 3 points each.",
  ],
  'literature': [
    "When you buy it, take an extra 5-point credit token in a colour of your choice.",
    "Extra trade cards cost you 1 treasury token less each (at least 1).",
  ],
  'magnetic-compass': [
    "Your ships may move through open sea areas, but not end their move there.",
    "Over land, 1 of your tokens that enters an area with printed limit 0 on its first step may take a second step, unless it is in a conflict.",
  ],
  'maritime-dominance': [
    "Move any number of pirate ships up to 3 steps, from areas with your units or coasts with your ships to coastal areas, and add 3 barbarian tokens in each area they reach.",
    "Your ships may carry 6 tokens. Treasure Voyages can’t be used on you.",
  ],
  'martial-arts': [
    "In a conflict with your tokens, other players and the barbarians remove 2 tokens instead of 1 in the first round of removal; then check the majority again. Players who hold Martial Arts are not affected.",
  ],
  'mechanical-clock': [
    "Take a 10-point credit token in one colour of your choice. You may do this every turn.",
  ],
  'metallurgy': [
    "When trade cards are dealt, you may buy extra cards from stack 6 for 12 treasury tokens each.",
    "If you buy Advances without paying treasury tokens, you may take 5 treasury tokens from stock.",
  ],
  'military-strategy': [
    "You move after all players who don’t hold Military Strategy.",
  ],
  'movable-type-printing': [
    "When you buy it, take an extra 10-point credit token in one colour of your choice.",
    "When trade cards are dealt, you may buy extra cards from stack 2 for 5 treasury tokens each and from stack 3 for 9 each.",
  ],
  'nomadic-lifestyle': [
    "The printed population limit is 1 higher for you in areas without other players’ units or barbarians.",
    "Against barbarians, they always remove their token first.",
  ],
  'paddy-field-farming': [
    "The printed population limit is 1 higher for you in areas without other players’ units or barbarians.",
    "Each new city costs you 1 more token.",
  ],
  'paper-money': [
    "When you buy it, take an extra 10-point credit token in one colour of your choice.",
    "Your trade card hand limit is 1 higher.",
  ],
  'peaceful-integration': [
    "Annex up to 3 tokens from areas next to yours by land, at most 1 from each player or the barbarians. Not from players who hold Peaceful Integration or Esoteric Doctrine.",
    "Religious Conversion can’t annex your cities.",
  ],
  'performing-arts': [
    "Annex up to 5 barbarian tokens from areas next to your units by land.",
  ],
  'pharmacology': [
    "Once per turn, during calamities: discard commodity cards to prevent secondary damage up to their total face value.",
  ],
  'political-influence': [
    "Annex all units of one player in an area next to your units by land or water, or in an area with your ship. Give that player a commodity card with face value 2 or more. Not from players who hold Political Influence or Gunpowder.",
  ],
  'postal-system': [
    "Your tokens that move 2 steps may take the second step even out of a conflict.",
    "Your trade card hand limit is 1 higher.",
  ],
  'pound-lock': [
    "Your tokens may use river movement upstream as well as downstream.",
  ],
  'primal-philosophy': [
    "If you alone have the fewest Advances, take one worth 1 VP for free. Its credits count at once.",
  ],
  'religious-conversion': [
    "Annex 1 city next to your units by land; a pirate city counts too. Not from players who hold Religious Conversion, Esoteric Doctrine or Peaceful Integration.",
  ],
  'rigging-and-knotting': [
    "Your ships may move 5 steps.",
  ],
  'sanitation-system': [
    "During population expansion, place 1 token from stock in each of up to 3 areas with your cities. These don’t expand this turn.",
    "No tokens may stay beside your cities when surplus population is checked.",
    "The printed population limit is 1 higher for you in areas without other players’ units or barbarians.",
  ],
  'school-of-principle': [
    "2 of your cities need no city support, and you collect no tax from 2 of your cities.",
    "Attackers need 2 more tokens to take your cities, unless they hold Gunpowder.",
  ],
  'shamanism': [
    "Once per turn, at the start of the conflict phase, pick an area: in its token conflict your first token is not removed. Then check the majority again.",
  ],
  'silk-routes': [
    "Once per turn, when you buy Advances, 1 commodity card may stand in for 1 card missing from a set, if its face value is higher.",
  ],
  'standardization': [
    "Once per turn, pay 5 treasury tokens to build a city on a city site where you have at least 1 token. Not where there is a city, barbarians or another player’s token.",
    "Each new city costs you 1 token less.",
  ],
  'temple-construction': [
    "For each city you build, 1 of the tokens may come from your treasury.",
  ],
  'the-four-arts': [
    "When you buy it, hand in a 10-point credit token of one colour and take one in each of the four other colours. You must have had the token before this purchase.",
  ],
  'the-great-wall': [
    "Build 1 wall on the land border of an area with your units.",
    "When you buy it, build up to 7 walls on land borders of areas with your units. Tokens can’t cross walls, except those of players who hold The Great Wall or Gunpowder. Special abilities don’t reach across a wall.",
  ],
  'the-pinnacle-temple': [
    "When trade cards are dealt, you may buy 1 extra card from any stack for 5 treasury tokens.",
    "Counts as a city for the A.S.T. requirements.",
  ],
  'treasure-voyages': [
    "Pick any players with units next to your units or ships. Each discards a commodity card with face value 2 or more, and you may take treasury tokens up to twice their total face value. Not players who hold Treasure Voyages or Maritime Dominance.",
    "Your treasury tokens are worth 2 points each when you buy Advances.",
  ],
  'urban-planning': [
    "Wilderness cities cost you 2 fewer tokens.",
  ],
  'water-conservation': [
    "2 Water cards don’t count towards your trade card hand limit.",
  ],
};
