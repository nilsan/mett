/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

import type { FullState } from '../db.js';

// The round as me[tt] follows it: three steps between the players' inputs.
// Everything else happens at the table.
const PHASES = ['Census', 'Move & Trade', 'Calamities & Advances'];

/** 0 Census: populations, which set the move order.
 *  1 Move & Trade: the first city count, for the trade cards.
 *  2 Calamities & Advances: the recount for the A.S.T., and buying cards. */
export function roundPhase(game: FullState['game']): 0 | 1 | 2 {
  return !game.census_revealed ? 0 : !game.cities_phase ? 1 : 2;
}

export function renderPhaseSteps(current: number, label: string, extraClass = ''): string {
  const steps = PHASES.map((name, i) => {
    const cls = i < current ? 'phase-done' : i === current ? 'phase-active' : 'phase-future';
    return `<li class="phase-step ${cls}">${name.replace('&', '&amp;')}</li>`;
  }).join('<li class="phase-sep" aria-hidden="true">›</li>');
  return `<ol class="phase-steps${extraClass ? ` ${extraClass}` : ''}" aria-label="${label}">${steps}</ol>`;
}
