/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

// Shared TypeScript interfaces — no project-level imports

/** The map block an empire plays in. Validated at API boundaries
 *  (POST /game/start) so the rest of the codebase can trust the literal type. */
export type Region = 'west' | 'east' | 'fareast';

/** Foreground colour against the civ's brand colour. Static reference data. */
export type TextColor = 'black' | 'white';

/** Type guard for Region — use at request boundaries before passing user input
 *  to functions whose signature expects Region. */
export function isRegion(s: unknown): s is Region {
  return s === 'west' || s === 'east' || s === 'fareast';
}

export interface GameRow {
  id: number;
  expert: number;
  current_round: number;
  active: number;
  census_revealed: number;
  is_final_round: number;
  cities_phase: number;
  started_at: string | null;
}

export interface PlayerRow {
  id: number;
  civ_id: number;
  name: string;
  military: number;
  wonder: number;
  special: number;
  ast_level: number;
  adv_points: number;
  adv_1vp: number;
  adv_3vp: number;
  adv_6vp: number;
  region: Region;
  rank_order: number;
  late_iron_age_bonus: number;
  regressed: number;
  /** The last round whose card purchase the player confirmed (0 = none). */
  cards_confirmed: number;
  /** Empires in this game: with 3-4, some use another A.S.T. row. */
  player_count: number;
  // joined from civs
  /** Rank order; a Far East number "5." is 5.5 — show it with civLabel (src/civs.ts). */
  civ_number: number;
  civ_name: string;
  civ_slug: string;
  civ_color: string;
  civ_text_color: TextColor;
}

export interface CensusRow {
  id: number;
  player_id: number;
  round: number;
  population: number | null;
  city_count: number | null;
  moved: number;
  submitted_at: string | null;
}

export type AstStatus = 'advance' | 'stay' | 'regress' | 'unknown';

/**
 * Compact reference to an empire that ended a round in some interesting state
 * (advanced, regressed, reached LIA). Carries enough to render a chip without
 * re-joining against players + civs on the client.
 */
export interface RoundSummaryPlayer {
  player_id: number;
  civ_number: number;
  civ_name: string;
  civ_color: string;
  civ_text_color: TextColor;
  /** AST level coming into the round (before autoAdvanceAst). */
  fromLevel: number;
  /** AST level after the round resolved. */
  toLevel: number;
}

/**
 * Round transition summary, pushed onto a small ring buffer (`state.roundSummaries`)
 * after each advanceRound. Surfaces what changed so the admin page can answer
 * "what just happened?" without diffing two states by eye. Status page ignores
 * these — admin-only feature.
 */
export interface RoundSummary {
  /** Round that just completed (e.g. round 7 → 8 → fromRound = 7). */
  fromRound: number;
  /** Round we advanced into. Null when the game ended at this transition. */
  toRound: number | null;
  /** Players who moved up at least one AST level during this round. */
  advanced: RoundSummaryPlayer[];
  /** Players who dropped at least one AST level during this round. Expert mode only. */
  regressed: RoundSummaryPlayer[];
  /** Players whose level was unchanged. Useful as an at-a-glance "everyone else". */
  stayed: RoundSummaryPlayer[];
  /** Players whose level crossed from <75 to ≥75 this round (entered Late Iron Age). */
  liaArrived: RoundSummaryPlayer[];
  /** Who received the +5 VP LIA bonus this round: a lone first arrival, or
   *  from 12 players up first arrivals from different blocks. */
  liaBonusGranted: RoundSummaryPlayer[];
  /** Two or more players arrived at LIA in the same round and none got the bonus. */
  liaBonusBlocked: boolean;
  /** Expert: is_final_round just transitioned 0 → 1; the round we just entered is the last. */
  finalRoundTriggered: boolean;
  /** True if the game ended at this transition (basic LIA, or expert post-final-round). */
  gameEnded: boolean;
}

export interface FullState {
  game: GameRow;
  players: PlayerRow[];
  census: CensusRow[];
  /** Previous round's census — lets clients fall back to the last known city
   *  count (the cities actually on the board) before this round's count is in. */
  prevCensus: CensusRow[];
  /** Per-player next-AST prediction. Keyed by player id; computed once in
   *  getFullState so render paths and the WS broadcast both read the same map. */
  astStatus: Record<number, AstStatus>;
  /** Last few round transitions, newest last. Capped at 3 by the server. */
  roundSummaries: RoundSummary[];
  /** Advance cards each player holds, keyed by player id (absent = none) —
   *  HeldAdvance in src/shared/advances.ts. */
  advances: Record<number, { id: string; round: number; choice?: Partial<Record<string, number>>; free?: boolean }[]>;
}

export interface CivRefRow {
  id: number;
  number: number;
  name: string;
  slug: string;
  color: string;
  text_color: TextColor;
  def_region: Region;
}
