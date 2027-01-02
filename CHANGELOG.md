# Changelog

All notable changes to me[tt]. Versions follow [semantic versioning](DEV.md#versioning): **major** = upgrading needs manual work or breaks bookmarks/config; **minor** = new features, visible changes, database migrations; **patch** = fixes. Docker images are tagged with each version (`1.5.0`, `1.5`, `1`).

## 2.1.0-beta.5 — 2027-01-02

### Fixed
- **No West and East blocks below 12 players.** With 10 or 11 players the board's trade cards are one list, sorted across everyone, and player pages no longer name a block.
- The Basic/Expert badge on the status board follows the game. It kept the old mode when a new game was started while the board stayed open.
- The status board no longer misses a change that arrives while it is still showing the previous one.

## 2.1.0-beta.4 — 2026-12-29

### Changed
- With only Primal Philosophy's free card picked, Confirm asks whether the player really buys nothing else, as it ends their buying for the round. The bar at the bottom says so too.

## 2.1.0-beta.3 — 2026-12-29

### Added
- **Pirate Incursion reminder** in games with the Far East: from the start of round 6 until the census is revealed, the board says it is time, each player's page says what to do and when it is their turn, and the admin page lists the whole order.

### Changed
- The steps of a round are now called Census › Move & Trade › Calamities & Advances.
- The hints for the second city count and for advancing the round say what to wait for: special abilities, the city support check, and everyone's purchases.

### Fixed
- Cards bought this round no longer change the Calamities tab or the board's special abilities until the next round, as both come before buying.

## 2.1.0-beta.2 — 2026-12-28

### Added
- **Primal Philosophy's free card.** When its holder alone has the fewest Advances in their block, the Cards tab offers the 1 VP cards to take for free after calamities. The card costs nothing and its colour credits lower the round's other prices at once. When there is no free card, the tab says why, and Confirm warns if one is left untaken. One database migration.
- **Cards that change when the Far East plays with West or East** say so after their own text: Cultural Ascendancy, Diplomacy, Engineering, Military, Monotheism, Politics, Military Strategy, Primal Philosophy and Spiritual Guidance.

## 2.1.0-beta.1 — 2026-12-28

First test version of **The Far East** and **The Silk Road**. No database migration: a 2.0 game opens as before.

### Added
- **The Far East block:** 12 new empires (Zhangzhung plays in the East) with their A.S.T. rows, and the official setups for the Far East alone (3–11 players) and The Silk Road (12–30).
- **The 45 Far East advances** with prices, credits, text and calamity effects. Players see and buy the cards of their own block. In the Expert Late Iron Age the Far East needs 15 cards under 100, not 17.
- **Credits to pick** on Far East cards: Literature, Movable Type Printing, Paper Money and The Four Arts when buying; Mechanical Clock and Esoteric Doctrine once per round.
- **The Far East calamities.** With several blocks at the table, the tab also lists the calamities that can be traded over from the other card set.
- The status board fits up to 30 empires; from 23, empire and player name share a line.
- With 21 or more players, two or three simultaneous first arrivals in the Late Iron Age from different blocks all get the bonus.

## 2.0.1 — 2026-12-28

### Fixed
- **Starting credits count in the card prices.** With 3 or 5 players everyone starts with 10 credits in every colour, with 4, 6 or 12 players with 5. Prices were too high by that amount.
- **Late Iron Age bonus with 12–18 players:** when exactly two empires from different blocks arrive in the same round, both get the 5 VP. Before, neither did. The GM's ★ button can now also give the bonus to one empire in each block.
- After a tie for the Late Iron Age, where nobody gets the bonus, an empire left there alone by calamities in the final round no longer gets it.

## 2.0.0 — 2026-12-27

Players now keep their actual advance cards in me[tt], and everything that follows from them is worked out. Upgrade between games: a 1.x game still opens and keeps its advance counts, but the first card entered for an empire replaces that empire's counts.

### Added
- **Advance cards per player.** Players buy their cards on a new Cards tab after calamities; the cards lock when the round ends, and a round undo unlocks them again. Advance counts, VP, Military, Wonder of the World and special abilities all follow from the cards.
- **Prices after credits**, including Library (40 off one other card bought the same round) and Anatomy (one science card printed under 100 free). A bar sums the purchase, with **Clear** and **Confirm**.
- Every card opens to its full text, calamity effects and credits. Sort by colour, A–Z, cost, VP or VP/cost. The colour credits and the cards the next age asks for are shown above the list.
- Monument and Written Record: the extra credits are split between colours once and kept for the rest of the game.
- **Calamities tab:** every calamity with its Quick Chart text, what the player's cards change, and the result for them as primary or secondary victim, other player or beneficiary.
- The GM corrects a player's cards by clicking their Adv VP on the admin page, in any phase and on the final scores, and can reopen a confirmed purchase.
- After the game, player pages stay open for looking through cards, A.S.T. and calamities, with nothing left to press.
- Foldable phones (checked against the Galaxy Z Fold 8), unfolded and held either way.

### Changed
- The player page is split into Round · Cards · A.S.T. · Calamities tabs under a summary line with A.S.T. position and VP.
- Larger text on phones where it was smallest, and finger-sized census, city and Submit controls on touch screens wider than a phone.
- Final scores on a phone show each empire's advances and cities, labelled, on a second line.
- Docker images: a version with a suffix (`2.1.0-beta.1`) is published only as `:beta`.

### Removed
- The Military / Wonder / special ability toggles and the hand-entered advance counts, with their API: `POST /api/players/:id/adv`, `/military`, `/wonder` and `/special`.

### Fixed
- THE EAST with 3 or 4 players uses its own A.S.T. from the scenarios rulebook: Parthia's Middle Bronze Age starts at 40 (Basic) and Kushan's Early Bronze Age at 25 (Expert).
- "Next round" on an admin page left open on another screen can't change a finished game any more, and that page follows when the game ends.
- A new game no longer shows the round summaries of the game before it on the admin page.
- On a phone the status board has no full-screen button; it covered the phase steps in the header.

## 1.7.1 — 2026-12-08

### Fixed
- The server stops at once when Docker stops the container (`docker compose down`, restart, redeploy, host reboot), closing its connections and the database cleanly. It ignored the stop signal before, so Docker killed it after 10 seconds. The sample `docker/docker-compose.yml` also sets `init: true`.

## 1.7.0 — 2026-10-26

### Added
- Player pages end with the same quiet source code and Ko-fi line as the admin page.

### Changed
- The A.S.T. timeline on the status board matches the softer look: each age is a rounded block per empire, with a small gap between ages.
- The "A.S.T. Progress Order" heading stays on one line from 1440p up, with its rows as wide as the heading (it still wraps at 1080p, where the board needs the width).
- Table rows are slightly less rounded.

## 1.6.1 — 2026-10-26

### Fixed
- The Expert Iron Age requirement on the player page and board read "10 Adv ≤100"; the rulebook says *less than* 100, which is what me[tt] always counted. It now reads "10 Adv <100".
- `db/schema.sql` was missing the `special` column (databases got it from a migration, so nothing broke).

### Changed
- README, RULES.md and DEV.md rewritten and brought up to date.

## 1.6.0 — 2026-10-26

### Added
- The admin page ends with a quiet line linking the source code and a Ko-fi tip jar; the repository has a Sponsor button.

### Changed
- me[tt] is now public on GitHub, and the README says why it exists.

## 1.5.0 — 2026-10-26

### Added
- **Demo mode** (`DEMO=1`): a public instance that starts every night from the same 12-empire, round-7 Expert game with half the census in. The admin password is `demo`, shown on the login page, and cannot be changed. Runs at [demo.mett.games](https://demo.mett.games).
- End-to-end game simulations in the test suite: complete Expert and Basic games over the API, with every rule checked after every round.
- `CONTRIBUTING.md`, issue templates, this changelog, and a test that every source file carries the MPL notice.

### Changed
- README rewritten for newcomers, with new screenshots. `bun run screenshots` now starts its own demo instance instead of resetting the dev server's game.

### Fixed
- RULES.md described the Late Iron Age bonus wrongly (as a reward for arriving *together*). The rulebook, and me[tt] since it first had the bonus, give it to the one empire that arrives first, alone.
- Unit tests no longer leave files in `/tmp`.

## 1.4.3 — 2026-10-26
### Fixed
- The status board fits 1080p with wide system fonts (e.g. DejaVu Sans on Linux TVs); browser tests now also run with that font.

## 1.4.2 — 2026-10-26
### Changed
- Bun 1.4.4.

## 1.4.1 — 2026-10-25
### Fixed
- Leaderboard keeps a fixed width, so tie ranks like "=10" no longer squeeze the timeline.
### Changed
- About 70 unused CSS rules removed; CI fails if unused CSS comes back.

## 1.4.0 — 2026-10-25
### Added
- Debug data endpoints take a `seed` for reproducible games; pixel-exact screenshot tests.

## 1.3.0 — 2026-10-25
### Changed
- Games with fewer empires fill the status board: rows and text grow (rows up to 3×).

## 1.2.0 — 2026-10-25
### Added
- The status page keeps the screen awake and has a full-screen button.

## 1.1.0 — 2026-10-25
### Added
- A backup before every round advance, game start, reset and restore; a Restore list on the admin page.
### Fixed
- "Undo round advance" restores the game exactly (it used to change only the round number).

## 1.0.0 — 2026-10-25
### Changed
- Calm redesign of the status board, admin page and player pages, with one shared stylesheet. Trade cards in one table with West/East labels, aligned with the other tables.
- Supported screens: phones, and 1920×1080 at 100 % and up (smaller desktop layouts removed).

## 0.18.0 — 2026-10-25
### Changed
- Security hardening: the admin cookie is a session token instead of the password, login throttling, the password hash never leaves the server, player names escaped everywhere, input validation on the API.
- Game data in one place (A.S.T. rules, civ data); database migrations tracked by version.
- Docker image runs as an unprivileged user; health check; CI builds the image only after all tests pass.

## 0.17.x — 2026-07-04
- A.S.T. requirements on the player page coloured green (reached) / red (needed); city counts lock until the census is revealed.

## 0.16.0 — 2026-07-04
- Calamity regression button on the admin page, with a red marker on the status board.

## 0.15.x — 2026-07-04
- "Units moved" readiness signal; census locks after calamities.

## 0.14.x — 2026-06-30 to 07-02
- Three-phase rounds (census, trade, calamities) on the status and admin pages; 4K TV pass.

## 0.13.x — 2026-06-01 to 06-28
- Shared scoring and A.S.T. code between server and player page; status tables aligned row by row; player-page readability pass; leaderboard ranks by total VP during play.

## 0.1 – 0.12 — 2026-04 to 2026-06
- First versions: census, move order, cities, advance VP, A.S.T., Wonder, final scoring, live updates, admin setup from the official scenario table, Docker image and multi-instance deploys. Inspired by [METool](https://github.com/roenoe/METool).
