/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

import type { FullState, PlayerRow, CensusRow } from '../db.js';
import { AST_LEVELS, getAgeBands, civBandClass, isAgeEnd, reqLegendItems } from '../models/ast.js';
import { playerTotalVp, compareScores, makeScoreEntry, computeTieGroupMeta, sortCensusOrder } from '../models/game.js';
import { empireCell } from './empire.js';
import { renderPhaseSteps, roundPhase } from './phases.js';
import { renderPirateLine } from '../shared/events.js';
import { cardsInEffect, hasSpecialAbility } from '../shared/advances.js';
import { BLOCKS, BLOCK_LABEL, hasSeparateBlocks } from '../shared/blocks.js';

export { empireCell };

interface PlayerWithCensus extends PlayerRow {
  census: CensusRow | null;
  city_count: number | null;
}

/** The trade cards an empire draws: one from each stack up to its cities, plus
 *  `extra`, Wonder of the World's free card from a higher stack. */
function cardChips(cityCount: number, extra = false): string {
  const bonusChip = extra && cityCount < 9;
  if (cityCount === 0 && !bonusChip) return '<span class="trade-no-cards">—</span>';
  const chips = Array.from({ length: cityCount }, (_, i) => `<span class="trade-chip">${i + 1}</span>`);
  if (bonusChip) chips.push(`<span class="trade-chip trade-chip-wonder">X</span>`);
  return `<div class="trade-chips">${chips.join('')}</div>`;
}

/** The Basic/Expert badge. It sits in the page header, outside the part HTMX
 *  swaps, so every live refresh sends it again out of band. */
export function renderModeBadge(game: FullState['game'], refresh = false): string {
  const label = !game.active ? '' : game.expert ? 'Expert' : 'Basic';
  return `<span id="mode-badge"${label ? ' class="mode-badge"' : ''}${refresh ? ' hx-swap-oob="true"' : ''}>${label}</span>`;
}

export function renderMain(state: FullState): string {
  const { game, players, census, astStatus } = state;
  const expert = game.expert === 1;

  const censusByPlayer = new Map(census.map(c => [c.player_id, c]));
  const pwc: PlayerWithCensus[] = players.map(p => {
    const c = censusByPlayer.get(p.id) ?? null;
    return { ...p, census: c, city_count: c?.city_count ?? null };
  });

  const revealed = game.census_revealed === 1;
  const citiesPhase = game.cities_phase === 1;
  const allCensusSubmitted = players.length > 0 && pwc.every(p => p.census?.population != null);
  const allCitiesSubmitted = players.length > 0 && pwc.every(p => p.city_count != null);

  // ── Census table ────────────────────────────────────────────────────────
  const censusOrdered = revealed
    ? sortCensusOrder(pwc)
    : [...pwc].sort((a, b) => a.civ_number - b.civ_number);

  const censusRows = censusOrdered.map(p => {
    const submitted = p.census?.population != null;
    const milCell = p.military ? `<td class="mil-col"><span class="mil-dot"></span></td>` : `<td class="mil-col"></td>`;
    let popCell: string;
    // Post-calamity: the census (population) was only needed earlier this round
    // for the move order — it isn't relevant again until next round's census.
    if (citiesPhase)    popCell = `<td class="census-pop cell-na">—</td>`;
    else if (!submitted)popCell = `<td class="census-pop not-submitted">?</td>`;
    else if (revealed)  popCell = `<td class="census-pop">${p.census!.population}</td>`;
    else                popCell = `<td class="census-pop submitted-hidden">✓</td>`;
    const cityCell = p.city_count != null
      ? `<td class="city-col">${p.city_count}</td>`
      : `<td class="city-col not-submitted">?</td>`;
    // MOV: optional "units moved" readiness signal. Only meaningful once the
    // census is revealed (players move in census order); blank otherwise.
    const movCell = revealed && p.census?.moved
      ? `<td class="mov-col"><span class="mov-check">✓</span></td>`
      : `<td class="mov-col"></td>`;
    return `<tr>${empireCell(p)}${milCell}${cityCell}${popCell}${movCell}</tr>`;
  }).join('');

  // ── Trade cards (each block on its own) ───────────────────────
  // Order by trade-card count only while trade cards are actually live (trade
  // phase, all first city counts in). In every other state — census, pre-trade
  // collection, and the post-calamity recount — keep plain empire-number order,
  // since the count there feeds the A.S.T., not the trade hand.
  const tradeSorted = (!citiesPhase && allCitiesSubmitted)
    ? [...pwc].sort((a, b) => {
        const ca = a.city_count ?? Infinity, cb = b.city_count ?? Infinity;
        return ca !== cb ? ca - cb : a.civ_number - b.civ_number;
      })
    : [...pwc].sort((a, b) => a.civ_number - b.civ_number);

  // One table, block after block, so every trade row lines up with the other
  // status tables. With several blocks present, each gets a vertical side
  // label (rowspan) instead of a heading row, and every block after the first
  // starts with a divider drawn in the row gap — neither adds height.
  const tradeBlocks = hasSeparateBlocks(pwc.length)
    ? BLOCKS.map(region => ({ label: BLOCK_LABEL[region], list: tradeSorted.filter(p => p.region === region) }))
        .filter(b => b.list.length > 0)
    : [{ label: '', list: tradeSorted }];
  const manyBlocks = tradeBlocks.length > 1;

  function tradeRegionRows(list: PlayerWithCensus[], label: string, first: boolean): string {
    return list.map((p, i) => {
      let cardCell: string;
      if (citiesPhase) {
        // Post-calamity: trading is over and the count now being entered feeds
        // the A.S.T., not the trade hand — so don't recompute trade-card chips.
        cardCell = `<td class="trade-card-col trade-no-cards">—</td>`;
      } else if (!allCitiesSubmitted) {
        cardCell = p.city_count != null
          ? `<td class="trade-card-col submitted-hidden">✓</td>`
          : `<td class="trade-card-col not-submitted">?</td>`;
      } else {
        cardCell = p.city_count != null
          ? `<td class="trade-card-col">${cardChips(p.city_count, p.wonder === 1 && p.region !== 'fareast')}</td>`
          : `<td class="trade-card-col not-submitted">?</td>`;
      }
      // Trade-card count groupings only make sense while trade cards are live.
      const groupStart = !citiesPhase && allCitiesSubmitted && i > 0 && list[i - 1]!.city_count !== p.city_count;
      const regionStart = manyBlocks && !first && i === 0;
      const cls = regionStart ? 'trade-region-start' : groupStart ? 'trade-group-start' : '';
      const side = manyBlocks && i === 0
        ? `<td class="trade-region" rowspan="${list.length}"><span>${label}</span></td>`
        : '';
      return `<tr${cls ? ` class="${cls}"` : ''}>${side}${empireCell(p)}${cardCell}</tr>`;
    }).join('');
  }

  // ── Leaderboard ─────────────────────────────────────────────────────────
  // City VP (1 per city) is only scored at end of game — during play it is excluded.
  const lbCityVp = (p: PlayerWithCensus) => game.active ? 0 : (p.city_count ?? 0);

  // During active play, rank by Total VP alone (final=false) — the advance-card
  // breakdown tiebreakers only apply at game over.
  const finalRanking = !game.active;
  const leaderboard = [...pwc].sort((a, b) =>
    compareScores(makeScoreEntry(a, lbCityVp(a)), makeScoreEntry(b, lbCityVp(b)), finalRanking)
  );

  const lbScores = leaderboard.map(p => ({ ...makeScoreEntry(p, lbCityVp(p)), rank_order: p.rank_order }));
  const lbMeta = computeTieGroupMeta(lbScores, finalRanking);

  const lbRows = leaderboard.map((p, i) => {
    const { displayRank, tied, groupStart, resolved } = lbMeta[i]!;
    const unresolved = tied && !resolved;
    const rankCell = unresolved
      ? `<td class="rank rank-tie" title="Manual resolution needed">=${displayRank}</td>`
      : `<td class="rank">${displayRank}</td>`;
    const rowClass = [unresolved ? 'lb-tied' : '', groupStart && i > 0 ? 'lb-group-start' : ''].filter(Boolean).join(' ');
    return `<tr${rowClass ? ` class="${rowClass}"` : ''}>
      ${rankCell}
      ${empireCell(p)}
      <td class="adv-pts">${p.adv_points}</td>
      <td class="ast-pts">${p.ast_level}</td>
      <td class="total-vp">${playerTotalVp(p, lbCityVp(p))}${p.late_iron_age_bonus ? ' <span class="lia-bonus-chip" title="Late Iron Age bonus: +5 VP">★</span>' : ''}</td>
    </tr>`;
  }).join('');

  // ── AST order (rightmost column) ────────────────────────────────────────
  const astOrderSorted = [...pwc].sort((a, b) =>
    b.ast_level !== a.ast_level ? b.ast_level - a.ast_level : a.civ_number - b.civ_number
  );
  // Special abilities come before buying: a card bought this round waits.
  const usable = new Set(players.filter(p => cardsInEffect(state.advances[p.id] ?? [], game).some(hasSpecialAbility)).map(p => p.id));
  const astOrderRows = astOrderSorted.map((p, i) => {
    const groupStart = i > 0 && astOrderSorted[i - 1]!.ast_level !== p.ast_level;
    const dim = usable.size > 0 && !usable.has(p.id);
    const classes = [groupStart ? 'ast-order-group-start' : '', dim ? 'special-dim' : ''].filter(Boolean).join(' ');
    return `<tr${classes ? ` class="${classes}"` : ''}>${empireCell(p)}</tr>`;
  }).join('');

  // ── AST board ───────────────────────────────────────────────────────────
  const sorted = [...players].sort((a, b) => a.civ_number - b.civ_number);
  const boardLevels = expert ? AST_LEVELS : AST_LEVELS.filter(l => l <= 75);
  const AGE_BANDS = getAgeBands(expert);
  const levelBand: Record<number, string> = {};
  for (const b of AGE_BANDS) for (const l of b.levels) levelBand[l] = b.cls;

  const bandHeaders = AGE_BANDS.map(b =>
    `<th colspan="${b.levels.length}" class="ab-header ${b.cls}" title="${b.name}">
      ${b.shortName ? `<span class="ab-name">${b.shortName}</span>` : ''}
    </th>`
  ).join('');

  const reqLegend = reqLegendItems(expert, players.map(p => p.region));

  const defaultAgeEnds = new Set([20, 35, 50, 65, 70, expert ? 80 : 75]);
  const levelHeaders = boardLevels.map(l =>
    `<td class="ab-level-num ${levelBand[l] ?? 'age-liron'}${l === 0 ? ' ab-start-col' : ''}${defaultAgeEnds.has(l) ? ' ab-age-end' : ''}">${l === 0 ? 'S' : l}</td>`
  ).join('');

  const roundBeyondBoard = game.current_round > boardLevels.length;
  const lastRoundIdx = boardLevels.length - 1;
  const roundCells = boardLevels.map((l, i) => {
    const num = i + 1;
    const displayRound = i === lastRoundIdx ? `${num}+` : `${num}`;
    const isCurrent = game.started_at !== null && (
      (!roundBeyondBoard && num === game.current_round) ||
      (roundBeyondBoard && i === lastRoundIdx)
    );
    return `<td class="ab-round-num${l === 0 ? ' ab-start-col' : ''}${defaultAgeEnds.has(l) ? ' ab-age-end' : ''}${isCurrent ? ' ab-round-current' : ''}">${displayRound}</td>`;
  }).join('');

  const boardRows = sorted.map(p => {
    const status = astStatus[p.id];
    const willRegress = status === 'regress';
    const willAdvance = status === 'advance';
    const rowClass = willRegress ? 'will-regress' : willAdvance ? 'will-advance' : '';
    const titlePrefix = willRegress
      ? 'Will regress next round — '
      : willAdvance ? 'Will advance next round — ' : '';
    // Movement indicator in the start column (before S.A.), not in the empire
    // box: green → advance, orange = no change, red ← regress. Only meaningful
    // once calamities are resolved and the second (post-calamity) city count is
    // in — i.e. the Calamities phase (cities_phase=1). Before that (after only
    // the first city count) the prediction is premature, so it stays hidden.
    const moveKind = willAdvance ? 'advance' : willRegress ? 'regress' : 'stay';
    const moveGlyph = willAdvance ? '→' : willRegress ? '←' : '=';
    const moveTitle = willAdvance ? 'Will advance next round' : willRegress ? 'Will regress next round' : 'Will not advance';
    const showMove = game.current_round >= 2 && citiesPhase && (willAdvance || willRegress || status === 'stay');
    const moveInd = showMove
      ? `<span class="ab-move ab-move-${moveKind}" title="${moveTitle} — ${p.civ_name}">${moveGlyph}</span>`
      : '';
    // Calamity regression marker: a red ring on the empire's token this round,
    // so the GM can confirm the correct empire was regressed. Cleared on advance.
    const regressed = p.regressed === 1;
    const magnetClass = regressed ? 'ab-magnet ab-magnet-regressed' : 'ab-magnet';
    const magnetTitle = regressed ? `Regressed this round (calamity) — ${p.civ_name}` : `${titlePrefix}${p.civ_name}`;
    const cells = boardLevels.map(l => {
      const here = p.ast_level === l;
      const band = civBandClass(p.civ_number, l, expert, p.player_count);
      // Late Iron Age cells take the empire's own colour (the "finish line"),
      // toned down in CSS via --civ.
      const lironStyle = band === 'age-liron' ? ` style="--civ:${p.civ_color}"` : '';
      return `<td class="ab-cell ${band}${here ? ' ab-here' : ''}${l === 0 ? ' ab-start-col' : ''}${isAgeEnd(p.civ_number, l, expert, p.player_count) ? ' ab-age-end' : ''}"${lironStyle}>` +
        (here ? `<span class="${magnetClass}" style="background:${p.civ_color};color:${p.civ_text_color}" title="${magnetTitle}">${l === 0 ? 'S' : l}</span>` : '') +
        (l === 0 && !here ? moveInd : '') +
        `</td>`;
    }).join('');
    return `<tr${rowClass ? ` class="${rowClass}"` : ''}>
      ${empireCell(p, 'cell-ab')}
      ${cells}
    </tr>`;
  }).join('');

  const statusLabel = game.active ? `Round ${game.current_round}` : players.length > 0 ? 'Game over' : 'No active game';

  // A refresh swaps only what is inside #main-content. Replacing the element
  // itself would drop any change that arrives while the swap is under way.
  return /* html */`
<div id="main-content" hx-get="/" hx-trigger="mett:state from:window" hx-select="#main-content > *" hx-swap="innerHTML">
<div class="mett-header status-header">
  <div class="phase-strip">
    <span class="phase-info">${statusLabel}</span>
    ${game.active ? renderPhaseSteps(roundPhase(game), 'Game phase') : ''}
    ${renderPirateLine(state)}
    <button type="button" id="fullscreen-toggle" class="fullscreen-toggle" title="Full screen (Esc to leave)" aria-label="Toggle full screen"><span aria-hidden="true">⛶</span></button>
  </div>
</div>

<div class="status-grid${players.length > 22 ? ' board-dense' : ''}" id="main-tables" style="--players:${Math.max(players.length, 1)}">
  <section class="table-section">
    <h3>Census — Round ${game.current_round}</h3>
    <table class="mett-table census-table">
      <thead><tr>
        <th>Empire</th>
        <th class="mil-col" title="Military">MIL</th>
        <th class="city-col" title="Cities">CITY</th>
        <th class="census-pop">POP</th>
        <th class="mov-col" title="Units moved">MOV</th>
      </tr></thead>
      <tbody>${censusRows || '<tr><td colspan="5">No players</td></tr>'}</tbody>
    </table>
    ${allCensusSubmitted ? '' : `<p class="table-hint">${pwc.filter(p => p.census?.population != null).length} / ${players.length} submitted</p>`}
  </section>

  <section class="table-section">
    <h3>Trade Cards</h3>
    ${pwc.length > 0 ? `<table class="mett-table trade-table${manyBlocks ? ' trade-two-regions' : ''}">
      <colgroup>${manyBlocks ? '<col class="trade-region-col">' : ''}<col class="trade-empire-col"><col class="trade-chip-col"></colgroup>
      <thead><tr>${manyBlocks ? '<th class="trade-region"></th>' : ''}<th>Empire</th><th class="trade-card-col">Cards</th></tr></thead>
      <tbody>${tradeBlocks.map((b, i) => tradeRegionRows(b.list, b.label, i === 0)).join('')}</tbody>
    </table>` : ''}
    ${allCitiesSubmitted ? '' : `<p class="table-hint">${pwc.filter(p => p.city_count != null).length} / ${players.length} submitted</p>`}
  </section>

  <section class="table-section ast-order-section">
    <h3>A.S.T. Progress Order</h3>
    <table class="mett-table ast-order-table">
      <thead><tr><th>Special Abilities</th></tr></thead>
      <tbody>${astOrderRows || '<tr><td style="opacity:0.4">—</td></tr>'}</tbody>
    </table>
  </section>

  <section class="table-section ast-section">
    <h3>Archaeological Succession Timeline</h3>
    <div class="ab-scroll">
      <table class="ab-table status-ast">
        <colgroup>
          <col class="ab-label-col">
          ${boardLevels.map(() => '<col class="ab-data-col">').join('')}
        </colgroup>
        <thead>
          <tr>
            <th class="ab-civ-label ab-corner"></th>
            ${bandHeaders}
          </tr>
        </thead>
        <tbody>${boardRows || `<tr><td colspan="${boardLevels.length + 1}" style="text-align:center;padding:2rem;opacity:0.5">No active game</td></tr>`}</tbody>
        <tfoot>
          <tr>
            <td class="ab-civ-label ab-corner ab-vp-label">VP →</td>
            ${levelHeaders}
          </tr>
          <tr>
            <td class="ab-civ-label ab-corner ab-round-label${roundBeyondBoard ? ' ab-round-current' : ''}">
              ${roundBeyondBoard ? `R${game.current_round} →` : 'Round →'}
            </td>
            ${roundCells}
          </tr>
        </tfoot>
      </table>
    </div>
    <ul class="ab-legend">${reqLegend}</ul>
  </section>

  <section class="table-section">
    <h3>Leaderboard</h3>
    <table class="mett-table lb-table">
      <colgroup>
        <col class="lb-rank-col">
        <col class="lb-empire-col">
        <col class="lb-adv-col">
        <col class="lb-ast-col">
        <col class="lb-total-col">
      </colgroup>
      <thead><tr>
        <th class="rank">#</th>
        <th>Empire</th>
        <th class="adv-pts" title="Advance Victory Points">ADV</th>
        <th class="ast-pts" title="A.S.T. Position">AST</th>
        <th class="total-vp" title="Total Victory Points">TOTAL</th>
      </tr></thead>
      <tbody>${lbRows || '<tr><td colspan="5">No players</td></tr>'}</tbody>
    </table>
  </section>
</div>
</div><!-- #main-content -->
`;
}
