/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

// The Pirate Incursion, an event in every Far East game: when the turn marker
// reaches square 6, players move pirate ships before the round begins (Far
// East North rulebook p. 42). It is resolved at the table; the pages remind
// players of it from the start of round 6 until the census is revealed.

import type { FullState, PlayerRow } from '../types.js';
import { mixesCardSets } from './blocks.js';
import { escapeHtml } from './html.js';
import { ordinal } from './scoring.js';

const PIRATE_INCURSION_ROUND = 6;

export interface PirateIncursion {
  /** Who moves a ship, first to last; null when last round's census is not complete. */
  order: PlayerRow[] | null;
  /** The Far East plays with West or East, who only take part with the
   *  Pirate Ships Expansion (Silk Road rulebook p. 46). */
  mixed: boolean;
}

/** The Pirate Incursion if it is to be resolved now, else null. */
export function pirateIncursion({ game, players, prevCensus }: Pick<FullState, 'game' | 'players' | 'prevCensus'>): PirateIncursion | null {
  if (!game.active || game.census_revealed || game.current_round !== PIRATE_INCURSION_ROUND) return null;
  const far = players.filter(p => p.region === 'fareast');
  if (!far.length) return null;
  const census = new Map(prevCensus.map(c => [c.player_id, c.population]));
  const pop = (p: PlayerRow) => census.get(p.id) ?? null;
  // Not the move order turned round: Military only counts for moving units.
  const order = far.some(p => pop(p) === null) ? null
    : [...far].sort((a, b) => pop(a)! - pop(b)! || b.civ_number - a.civ_number);
  return { order, mixed: mixesCardSets(players.map(p => p.region)) };
}

const ORDER_RULE = `Lowest census from round ${PIRATE_INCURSION_ROUND - 1} first`;

/** One line for the status board. */
export function renderPirateLine(state: FullState): string {
  const event = pirateIncursion(state);
  if (!event) return '';
  return `<span class="event-line"><strong>Pirate Incursion</strong> before the census: ${event.mixed ? 'each Far East player' : 'each player'} moves a pirate ship</span>`;
}

/** The whole order, for the GM to call out. */
export function renderPirateOrder(state: FullState): string {
  const event = pirateIncursion(state);
  if (!event) return '';
  return `<p class="event-line"><strong>Pirate Incursion</strong> before the census. `
    + (event.order ? `Each moves a pirate ship in this order: ${event.order.map(p => p.civ_name).join(', ')}.` : `Each moves a pirate ship. ${ORDER_RULE}.`)
    + (event.mixed ? ' With the Pirate Ships Expansion, West and East take part too, in one order by census.' : '')
    + '</p>';
}

/** What this player does, and when it is their turn. */
export function renderPirateNote(state: FullState, playerId: number): string {
  const event = pirateIncursion(state);
  if (!event) return '';
  const me = state.players.find(p => p.id === playerId);
  const section = (body: string) => `<section class="civ-section event-note"><h3>Pirate Incursion</h3>${body}</section>`;
  const rule = 'Move one pirate ship 1 step, to a coast where a player has tokens or a city. If none can, to a coast without. Each ship moves only once.';
  if (me?.region !== 'fareast') {
    return section(`<p>Only with the Pirate Ships Expansion do you take part. ${ORDER_RULE}. ${rule}</p>`);
  }
  const i = event.order?.findIndex(p => p.id === playerId) ?? -1;
  const turn = i < 0 ? `${ORDER_RULE}.`
    : `You are <strong>${i + 1}${ordinal(i + 1)}</strong> of ${event.order!.length}${i > 0 ? `, after ${escapeHtml(event.order![i - 1]!.civ_name)}` : ''}.`;
  return section(`<p>${turn} ${rule}</p><small>Before the census. ${i < 0 ? '' : `${ORDER_RULE}.`}${event.mixed ? ' With the Pirate Ships Expansion, West and East take part too.' : ''}</small>`);
}
