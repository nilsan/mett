/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

import { Hono, type Context } from 'hono';
import { HTTPException } from 'hono/http-exception';
import * as db from '../db.js';
import { broadcastState } from '../ws.js';
import { SCENARIOS } from '../civs.js';
import { isAdminAuthed } from './pages.js';
import { isRegion, type Region } from '../types.js';
import { BLOCK_LABEL } from '../shared/blocks.js';
import { ADVANCE_BY_ID, advancesFor, confirmPurchaseError, creditChoiceError, freeCardError, freeCardOffer, playerAdvanceChangeError, startingCredits, type CreditChoice } from '../shared/advances.js';
import { AST_LEVELS, LIA_THRESHOLD, MAX_POPULATION, MAX_CITIES } from '../models/ast.js';
import { useSeed, scenarioFor, simulateGame, fakeCensus, fakeCities, fakeAdvances } from '../services/simulate.js';
import { takeBackup, listBackups, restoreBackup, backupBeforeAdvanceTo, type BackupReason } from '../services/backup.js';

const api = new Hono();

// JSON errors for everything under /api — HTTPExceptions thrown by the
// validation helpers below carry their status; anything else is a 500 that
// never leaks a stack trace. Registered on the sub-app so it applies however
// the router is mounted (index.ts, or the bare Hono apps in tests).
api.onError((err, c) => {
  if (err instanceof HTTPException) return c.json({ error: err.message }, err.status);
  console.error(`${new Date().toISOString()} ERROR ${c.req.method} ${c.req.path}`);
  console.error(err instanceof Error ? (err.stack ?? err.message) : err);
  return c.json({ error: 'Internal server error' }, 500);
});

// ─── Request validation helpers ───────────────────────────────────────────────

function badRequest(message: string): never {
  throw new HTTPException(400, { message });
}

/** Parse the JSON body as an object; 400 on malformed or non-object input.
 *  Fields are typed loosely on purpose — each handler validates what it uses. */
async function readJson(c: Context): Promise<Record<string, unknown>> {
  let body: unknown;
  try { body = await c.req.json(); } catch { badRequest('Invalid JSON body'); }
  if (!body || typeof body !== 'object' || Array.isArray(body)) badRequest('Expected a JSON object');
  return body as Record<string, unknown>;
}

/** `:id` route param as an existing player id; 404 otherwise. */
function playerParam(c: Context): number {
  const id = Number(c.req.param('id'));
  if (!Number.isInteger(id) || !db.playerExists(id)) throw new HTTPException(404, { message: 'Player not found' });
  return id;
}

/** The game, for a change to a player's cards: the GM can still correct them
 *  on the final scores, players only while a game is running. */
function gameForCards(c: Context) {
  return isAdminAuthed(c.req.raw) ? db.getGame() : requireActiveGame();
}

/** Current game row; 409 when no game is running. */
function requireActiveGame() {
  const game = db.getGame();
  if (!game.active) throw new HTTPException(409, { message: 'No game in progress' });
  return game;
}

function isNonNegInt(v: unknown): v is number {
  return typeof v === 'number' && Number.isInteger(v) && v >= 0;
}

/** Back up before a game-rewriting action. A failed backup is logged but
 *  never blocks the table — losing the safety net beats stopping the game. */
function safeBackup(reason: BackupReason): void {
  try { takeBackup(reason); } catch (err) {
    console.error(`${new Date().toISOString()} BACKUP FAILED (${reason}):`, err instanceof Error ? err.message : err);
  }
}

function requireAdmin(c: Context): void {
  if (!isAdminAuthed(c.req.raw)) throw new HTTPException(401, { message: 'Unauthorized' });
}

function expertFlag(v: unknown): 0 | 1 {
  if (v === 0 || v === 1 || v === true || v === false) return v ? 1 : 0;
  badRequest('expert must be 0 or 1');
}

// Player-facing POST endpoints — no auth required (players submit from their own civ page)
const PLAYER_PUBLIC = new Set(['/census', '/city-count', '/advances', '/choice', '/confirm', '/free', '/move']);

// Protect all mutating API endpoints — read-only GETs and player actions are public
api.use('*', async (c, next) => {
  if (c.req.method === 'GET') return next();
  const path = c.req.path;  // e.g. /api/players/3/census
  const lastSegment = path.slice(path.lastIndexOf('/'));
  if (path.includes('/players/') && PLAYER_PUBLIC.has(lastSegment)) return next();
  if (!isAdminAuthed(c.req.raw)) {
    return c.json({ error: 'Unauthorized' }, 401);
  }
  return next();
});

// ─── Game ─────────────────────────────────────────────────────────────────────

api.get('/state', (c) => {
  return c.json(db.getFullState());
});

api.get('/civs', (c) => {
  return c.json(db.getAllCivs());
});

api.get('/setup-recommendations', (c) => {
  return c.json(Object.fromEntries(Object.entries(SCENARIOS).map(([id, s]) => [id, s.setups])));
});

api.post('/game/start', async (c) => {
  const body = await readJson(c);
  const expert = expertFlag(body.expert);
  const players = body.players;
  if (!Array.isArray(players) || !players.length) {
    return c.json({ error: 'At least one player required' }, 400);
  }

  // Validate at the boundary so PlayerRow.region can rely on the
  // Region type everywhere downstream.
  const civIds = new Set(db.getAllCivs().map(cv => cv.id));
  const validated: Array<{ civ_id: number; name: string; region: Region }> = [];
  for (const p of players as Array<Record<string, unknown>>) {
    if (typeof p?.civ_id !== 'number' || !civIds.has(p.civ_id)) {
      return c.json({ error: `Unknown civ: ${String(p?.civ_id)}` }, 400);
    }
    if (!isRegion(p.region)) {
      return c.json({ error: `Invalid region for civ ${p.civ_id}: ${String(p.region)}` }, 400);
    }
    const name = typeof p.name === 'string' ? p.name.trim() : '';
    validated.push({ civ_id: p.civ_id, name: name || '?', region: p.region });
  }

  safeBackup('before-start');
  db.startGame(expert);
  for (const p of validated) {
    db.addPlayer(p.civ_id, p.name, p.region);
  }
  broadcastState();
  return c.json({ ok: true });
});

api.post('/game/reset', async (c) => {
  const body = await readJson(c);
  if (body.confirm !== true) return c.json({ error: 'confirm required' }, 400);
  safeBackup('before-reset');
  db.resetGame();
  broadcastState();
  return c.json({ ok: true });
});

api.post('/game/round/next', (c) => {
  if (!db.allCitiesSubmitted(requireActiveGame().current_round)) {
    return c.json({ error: 'All empires must have a city count before advancing the round' }, 400);
  }
  // advanceRoundWithSummary captures a pre/post snapshot, computes the
  // round-transition summary, and pushes it onto the ring buffer that
  // surfaces through getFullState (admin page reads state.roundSummaries).
  safeBackup('before-round');
  const round = db.advanceRoundWithSummary();
  broadcastState();
  // round === null means game ended (basic hit 75, or expert final round completed)
  return c.json(round === null ? { ok: true, ended: true } : { ok: true, round });
});

// ─── Backups ──────────────────────────────────────────────────────────────────

api.get('/backups', (c) => {
  requireAdmin(c);
  const game = db.getGame();
  return c.json({ backups: listBackups(), undoRound: backupBeforeAdvanceTo(game.current_round)?.file ?? null });
});

api.post('/backups/restore', async (c) => {
  const body = await readJson(c);
  if (typeof body.file !== 'string') badRequest('file required');
  try {
    restoreBackup(body.file);
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Restore failed';
    return c.json({ error: message }, message === 'Unknown backup' ? 404 : 409);
  }
  broadcastState();
  return c.json({ ok: true, round: db.getGame().current_round });
});

/** Undo the last round advance: restore the backup taken right before it. */
api.post('/game/round/undo', (c) => {
  const backup = backupBeforeAdvanceTo(db.getGame().current_round);
  if (!backup) return c.json({ error: 'No backup from before this round started' }, 409);
  restoreBackup(backup.file);
  broadcastState();
  return c.json({ ok: true, round: db.getGame().current_round });
});

api.post('/game/cities/clear', (c) => {
  const game = db.getGame();
  db.clearCityCount(game.current_round);
  broadcastState();
  return c.json({ ok: true });
});

api.post('/census/reveal', () => {
  db.revealCensus();
  broadcastState();
  return new Response(JSON.stringify({ ok: true }), {
    headers: { 'Content-Type': 'application/json' },
  });
});

// ─── Players ──────────────────────────────────────────────────────────────────

api.post('/players/:id/census', async (c) => {
  const playerId = playerParam(c);
  const body = await readJson(c);
  const game = requireActiveGame();
  let pop = Number(body.population);
  if (pop < 0) pop = MAX_POPULATION + pop; // negative shorthand: -27 → 28 tokens remaining
  if (!Number.isInteger(pop) || pop < 1 || pop > MAX_POPULATION) {
    return c.json({ error: `Invalid population (must be 1–${MAX_POPULATION})` }, 400);
  }
  db.submitCensus(playerId, game.current_round, pop);

  // Auto-reveal if all submitted
  if (db.allPlayersSubmitted(game.current_round)) {
    db.revealCensus();
    broadcastState(); // global — reveal affects all players' move-order display
  } else {
    broadcastState(playerId);
  }
  return c.json({ ok: true });
});

api.post('/players/:id/city-count', async (c) => {
  const playerId = playerParam(c);
  const body = await readJson(c);
  const count = Number(body.city_count);
  if (!Number.isInteger(count) || count < 0 || count > MAX_CITIES) {
    return c.json({ error: `Invalid city count (must be 0–${MAX_CITIES})` }, 400);
  }
  const game = requireActiveGame();
  // Cities are counted after movement, which starts once the census is out.
  if (!game.census_revealed) {
    return c.json({ error: 'City counts open once the census is revealed' }, 409);
  }
  db.submitCityCount(playerId, game.current_round, count);
  broadcastState(playerId);
  return c.json({ ok: true });
});

api.post('/players/:id/move', (c) => {
  const playerId = playerParam(c);
  const game = requireActiveGame();
  const next = db.toggleMoved(playerId, game.current_round);
  // Targeted broadcast: the status display (non-civ socket) always receives it,
  // so neighbours see the signal on the shared TV; other civ pages are skipped.
  broadcastState(playerId);
  return c.json({ ok: true, moved: next });
});

api.post('/players/:id/ast', async (c) => {
  const playerId = playerParam(c);
  const body = await readJson(c);
  const level = body.level;
  if (typeof level !== 'number' || !AST_LEVELS.includes(level)) {
    return c.json({ error: 'Invalid AST level' }, 400);
  }
  // setAstLevel may clear is_final_round; checkAndSetLateIronAgeBonus and
  // checkAndSetFinalRound then re-evaluate. Wrap so a partial failure can't
  // leave the game with the LIA bonus granted but the final-round flag wrong.
  db.getDb().transaction(() => {
    db.setAstLevel(playerId, level);
    db.checkAndSetLateIronAgeBonus();
    db.checkAndSetFinalRound();
  })();
  broadcastState();
  return c.json({ ok: true });
});

api.post('/players/:id/regress', (c) => {
  const playerId = playerParam(c);
  // Calamity regression: drop the empire one AST step and flag it so the status
  // board shows a red marker on that empire's token. Admin-only (not in
  // PLAYER_PUBLIC) — the GM applies this, not the player.
  const level = db.regressAst(playerId);
  broadcastState(); // global — the status board changes for everyone
  return c.json({ ok: true, ast_level: level });
});

api.get('/players/:id/advances', (c) => c.json(db.getPlayerAdvances(playerParam(c))));

// The advance cards a player holds: `add` and / or `remove` cards, or `ids` to
// replace the whole set. The pages send add / remove, so a screen that is
// behind can't undo a change it hasn't seen. Tier counts are derived from the
// cards; cards already held keep the round they were bought in.
// Players: new cards only after calamities, earlier rounds' cards locked.
api.post('/players/:id/advances', async (c) => {
  const playerId = playerParam(c);
  const body = await readJson(c);
  const isIdList = (v: unknown): v is string[] => Array.isArray(v) && v.every(id => typeof id === 'string');
  const { ids: all, add = [], remove = [] } = body;
  const partial = body.add !== undefined || body.remove !== undefined;
  if (partial ? all !== undefined || !isIdList(add) || !isIdList(remove) : !isIdList(all)) {
    return c.json({ error: partial ? 'add and remove must be lists of advance ids, without ids' : 'ids must be a list of advance ids' }, 400);
  }
  const named = (partial ? [...add as string[], ...remove as string[]] : all) as string[];
  const unknown = named.filter(id => !ADVANCE_BY_ID.has(id));
  if (unknown.length) return c.json({ error: `Unknown advance: ${unknown.join(', ')}` }, 400);
  const { region } = db.getPlayers().find(p => p.id === playerId)!;
  const onOffer = new Set(advancesFor(region).map(a => a.id));
  const foreign = (partial ? add as string[] : named).filter(id => !onOffer.has(id));
  if (foreign.length) return c.json({ error: `Not a card of the ${BLOCK_LABEL[region]} block: ${foreign.join(', ')}` }, 400);
  const game = gameForCards(c);
  const ids = partial
    ? [...db.getPlayerAdvances(playerId).map(h => h.id), ...add as string[]].filter(id => !(remove as string[]).includes(id))
    : named;
  // Players buy in the post-calamity phase and can't untick earlier rounds'
  // cards; the GM may change anything, to correct mistakes.
  if (!isAdminAuthed(c.req.raw)) {
    const err = playerAdvanceChangeError(db.getPlayerAdvances(playerId), ids, game.current_round, game.cities_phase === 1,
      db.getCardsConfirmed(playerId), startingCredits(db.getPlayers().length));
    if (err) return c.json({ error: err }, 409);
  }
  // A card the GM adds outside the buying phase was missed when it was bought:
  // it dates to the round that has closed, locked, not to this round's purchase.
  const boughtIn = game.cities_phase === 1 ? game.current_round : Math.max(1, game.current_round - 1);
  db.setPlayerAdvances(playerId, ids, boughtIn);
  // A GM's correction can change everyone's placing on the final scores, or
  // who has the fewest cards (Primal Philosophy).
  broadcastState(game.active && !isAdminAuthed(c.req.raw) ? playerId : undefined);
  return c.json({ ok: true });
});

// Primal Philosophy: the 1 VP card its holder takes for free this round
// ({ card: id }), replacing one taken earlier in the round, or { card: null }.
api.post('/players/:id/advances/free', async (c) => {
  const playerId = playerParam(c);
  const { card } = await readJson(c);
  if (card !== null && typeof card !== 'string') return c.json({ error: 'card must be an advance id or null' }, 400);
  const game = requireActiveGame();
  const players = db.getPlayers();
  const advances = db.getAllPlayerAdvances();
  const err = freeCardError(card, advances[playerId] ?? [], freeCardOffer(playerId, players, advances, game.current_round),
    players.find(p => p.id === playerId)!.region, game.current_round, game.cities_phase === 1, db.getCardsConfirmed(playerId));
  if (err) return c.json({ error: err }, 409);
  db.setFreeAdvance(playerId, card, game.current_round);
  broadcastState(playerId);
  return c.json({ ok: true });
});

// The player is done buying this round: the purchase locks now instead of
// when the GM ends the round. Only the GM can reopen it ({ confirm: false }).
api.post('/players/:id/advances/confirm', async (c) => {
  const playerId = playerParam(c);
  const body = await readJson(c);
  const game = requireActiveGame();
  if (body.confirm === false) {
    if (!isAdminAuthed(c.req.raw)) return c.json({ error: 'Only the GM can reopen a confirmed purchase' }, 403);
    db.setCardsConfirmed(playerId, 0);
  } else {
    const err = confirmPurchaseError(db.getPlayerAdvances(playerId), game.current_round, game.cities_phase === 1,
      db.getCardsConfirmed(playerId), startingCredits(db.getPlayers().length));
    if (err) return c.json({ error: err }, 409);
    db.setCardsConfirmed(playerId, game.current_round);
  }
  broadcastState(playerId);
  return c.json({ ok: true });
});

// The colours of the credits a held card lets its player pick. Most are chosen
// once (Monument, Written Record): while none is set or corrected in the round
// the card was bought, and locked after that, except for the GM correcting a
// mistake. Mechanical Clock and Esoteric Doctrine are used once per round.
api.post('/players/:id/advances/:advance/choice', async (c) => {
  const playerId = playerParam(c);
  const card = ADVANCE_BY_ID.get(c.req.param('advance'));
  if (!card) return c.json({ error: 'Unknown advance' }, 404);
  const body = await readJson(c);
  const round = gameForCards(c).current_round;
  const gm = isAdminAuthed(c.req.raw);
  const err = creditChoiceError(card, body.choice,
    { held: db.getPlayerAdvances(playerId), round, start: startingCredits(db.getPlayers().length), gm });
  if (err) return c.json({ error: err }, 400);
  if (!db.setCreditChoice(playerId, card.id, body.choice as CreditChoice, round, gm)) {
    return c.json({ error: `${card.name} is not held, or its colours are already chosen` }, 409);
  }
  broadcastState(playerId);
  return c.json({ ok: true });
});

api.post('/players/:id/late-iron-age-bonus', async (c) => {
  const playerId = playerParam(c);
  const body = await readJson(c);
  if (typeof body.grant !== 'boolean') return c.json({ error: 'grant must be true or false' }, 400);
  if (body.grant) {
    const player = db.getPlayers().find(p => p.id === playerId);
    if (!player || player.ast_level < LIA_THRESHOLD) {
      return c.json({ error: 'LIA bonus can only be granted to empires that have reached Late Iron Age (AST ≥75)' }, 400);
    }
  }
  db.setLateIronAgeBonus(playerId, body.grant);
  broadcastState();
  return c.json({ ok: true });
});

api.post('/players/:id/rank', async (c) => {
  const playerId = playerParam(c);
  const raw = await readJson(c);
  if (!isNonNegInt(raw.rank_order)) return c.json({ error: 'Invalid rank_order' }, 400);
  const intList = (v: unknown) => (Array.isArray(v) && v.every(isNonNegInt) ? v : undefined);
  const body = {
    rank_order: raw.rank_order,
    group_players: intList(raw.group_players),
    group_positions: intList(raw.group_positions),
  };

  // Single fetch — both branches below need the player+civ join.
  const allPlayers = (body.group_players?.length) ? db.getPlayers() : null;

  // Clear any sibling already holding this position (allows admin to correct mistakes)
  if (allPlayers && body.group_players?.length) {
    for (const p of allPlayers) {
      if (body.group_players.includes(p.id) && p.id !== playerId && p.rank_order === body.rank_order) {
        db.setRankOrder(p.id, 0);
      }
    }
  }

  db.setRankOrder(playerId, body.rank_order);

  // Auto-assign the sole remaining position to any unresolved group member.
  // Re-read rank_order from the same allPlayers snapshot — the above sibling
  // clears wrote to the DB but allPlayers is in-memory; we apply the same
  // diff manually so the second pass sees consistent values.
  if (allPlayers && body.group_players?.length && body.group_positions?.length) {
    for (const p of allPlayers) {
      if (body.group_players.includes(p.id) && p.id !== playerId && p.rank_order === body.rank_order) {
        p.rank_order = 0;
      }
    }
    const others = allPlayers.filter(p => body.group_players!.includes(p.id) && p.id !== playerId);
    const claimed = new Set([body.rank_order]);
    const unresolved: typeof others = [];
    for (const p of others) {
      if (body.group_positions!.includes(p.rank_order)) claimed.add(p.rank_order);
      else unresolved.push(p);
    }
    const unclaimed = body.group_positions!.filter(pos => !claimed.has(pos));
    if (unresolved.length === 1 && unclaimed.length === 1) {
      db.setRankOrder(unresolved[0]!.id, unclaimed[0]!);
    }
  }

  broadcastState();
  return c.json({ ok: true });
});

api.post('/players/:id/name', async (c) => {
  const playerId = playerParam(c);
  const body = await readJson(c);
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  if (!name) return c.json({ error: 'Name required' }, 400);
  db.updatePlayerName(playerId, name);
  broadcastState();
  return c.json({ ok: true });
});

// ─── Debug / simulation ───────────────────────────────────────────────────────

/** Pick the generator for this request from an optional body `seed`. The
 *  body is optional on these endpoints, so a missing or empty one is fine. */
async function useSeedFrom(c: Context): Promise<Record<string, unknown>> {
  const body = await c.req.json().catch(() => ({})) as Record<string, unknown>;
  useSeed(body.seed);
  return body ?? {};
}

api.post('/debug/set-round', async (c) => {
  const body = await readJson(c);
  const round = Math.floor(Number(body.round));
  if (!Number.isFinite(round) || round < 1) return c.json({ error: 'round must be a positive integer' }, 400);
  db.setRound(round);
  broadcastState();
  return c.json({ ok: true, round });
});

api.post('/debug/census', async (c) => {
  await useSeedFrom(c);
  fakeCensus();
  broadcastState();
  return c.json({ ok: true });
});

api.post('/debug/cities', async (c) => {
  await useSeedFrom(c);
  fakeCities();
  broadcastState();
  return c.json({ ok: true });
});

api.post('/debug/simulate', async (c) => {
  const body = await readJson(c);
  useSeed(body.seed);
  const expert = expertFlag(body.expert);
  const rounds = Number(body.rounds);
  const delay_ms = body.delay_ms === undefined ? 0 : Number(body.delay_ms);
  if (!isNonNegInt(rounds) || !isNonNegInt(delay_ms)) {
    return c.json({ error: 'rounds and delay_ms must be non-negative integers' }, 400);
  }
  const playerCount = Number(body.player_count);
  if (!scenarioFor(playerCount, body.scenario)) return c.json({ error: `No scenario for ${body.player_count} players` }, 400);

  safeBackup('before-reset');
  const roundsPlayed = await simulateGame({
    expert, playerCount, rounds, scenario: body.scenario,
    // Broadcast each step so a watching status board animates the game.
    onStep: async () => {
      broadcastState();
      if (delay_ms > 0) await Bun.sleep(delay_ms);
    },
  });
  return c.json({ ok: true, rounds_played: roundsPlayed });
});

api.post('/debug/advances', async (c) => {
  await useSeedFrom(c);
  fakeAdvances();
  broadcastState();
  return c.json({ ok: true });
});

export default api;
