# The Far East and The Silk Road: what me[tt] needs

Working notes for `feat/far-east`. The rules for players are in [far-east-players.html](far-east-players.html).

Sources, all in `docs/` (PDFs, not in git):

| Short name | File |
|---|---|
| N | `MEEM003…North-Rulebook_3_5-EN.pdf` (3–5 players) |
| N6 | `MEEM003…North-Rulebook_6_11-EN.pdf` (6–11 players) |
| S | `MEEM004…South-Rulebook_3_5-EN.pdf` (3–5 players) |
| SR | `MEEM005…TheSilkRoad-Rulebook_12_30-EN.pdf` (12–30 players and alternative setups) |

N and S have the same rules. They differ in map, empires, commodities and examples.

## Status

First version in 2.1.0-beta.1: 3–30 players, all empires, setups, cards, credits, calamities and the Late Iron Age bonus. The sections below are the notes it was built from; "Today" in the table means 2.0.1.

Where the data come from, beyond the rulebooks:

1. **Cost, colour and credits of the 45 advances:** read from Matt Crawford's calculator, facts only. The texts are me[tt]'s own wording of the rulebook.
2. **A.S.T. rows:** measured from the board pictures in N, N6 and SR. The same measurement gives the known West and East rows, and every board agrees.
3. **Tibet is number 21,** last on the boards.
4. **Empire colours** are sampled from the pictures, so they are close but not exact.

Stored as is: an empire number with a dot is x.5 in `civs.number` ("5." = 5.5), which sorts right without a migration (`civLabel` in `src/civs.ts` prints it).

Left out so far:

1. Primal Philosophy's free card is not taken off the price.
2. The cards that read differently with 12 or more players (SR p. 44–45) have been entered in one version only.
3. Reminders for the Pirate Incursion and the Zodiac events.
4. The alternative setups in SR p. 31–39.
5. At a mixed table, a calamity with the same name in both sets is shown with the player's own block's text.

## Empires

| Far East block | No. | | Far East block | No. |
|---|---|---|---|---|
| Mongol | 1. | | Tang | 13. |
| Majapahit | 3. | | Khmer | 15. |
| Heian | 5. | | Song | 17. |
| Dai Viet | 7. | | Sulawesi | 19. |
| Ming | 9. | | Tibet | 21.? |
| Srivijaya | 11. | | | |

Zhangzhung (20) is always in the East block (SR p. 6). The dot is part of the number: with 21 or more players, Minoa is 1 and Mongol is 1., and the one without a dot ranks first (SR p. 6).

## Setups

Read from the setup maps; the block sizes add up to the player count in every row.

**The Far East alone** (N p. 12, S p. 12, N6 p. 6–9)

| Players | Empires |
|---|---|
| 3 North | Mongol, Heian, Ming |
| 4 North | + Song |
| 5 North | + Tang |
| 3 South | Dai Viet, Khmer, Srivijaya |
| 4 South | + Majapahit |
| 5 South | + Sulawesi |
| 6 | Ming, Song, Tang, Dai Viet, Khmer, Srivijaya |
| 7 | Mongol, Heian, Ming, Song, Tang, Dai Viet, Khmer |
| 8 | Mongol, Ming, Song, Tang, Dai Viet, Khmer, Srivijaya, Majapahit |
| 9 | + Heian |
| 10 | + Sulawesi |
| 11 | + Tibet (needs The Silk Road) |

**East + Far East** (SR p. 12–20). These replace nothing: West + East for 10–18 players stays as it is.

| Players | Added empire |
|---|---|
| 12 | East: Zhangzhung, Kushan, Maurya, Parthia, Indus, Dravidia. Far East: Tang, Song, Tibet, Dai Viet, Khmer, Srivijaya |
| 13 | Ming |
| 14 | Persia |
| 15 | Majapahit |
| 16 | Babylon |
| 17 | Mongol |
| 18 | Saba |
| 19 | Heian |
| 20 | Nubia |

**All three blocks** (SR p. 21–30)

| Players | West / East / Far East | Change |
|---|---|---|
| 21 | 7 / 7 / 7 | West: Hellas, Hatti, Minoa, Assyria, Egypt, **Babylon, Parthia**. East: Zhangzhung, Kushan, Maurya, Indus, Dravidia, Persia, Saba. Far East: Tang, Song, Ming, Tibet, Dai Viet, Khmer, Srivijaya |
| 22 | 7 / 7 / 8 | + Majapahit |
| 23 | 7 / 8 / 8 | + **Nubia (West)**; Parthia moves to East |
| 24 | 8 / 8 / 8 | + Rome, Carthage; Nubia out |
| 25 | 8 / 8 / 9 | + Mongol |
| 26 | 8 / 9 / 9 | + Nubia (East) |
| 27 | 9 / 9 / 9 | + Celt |
| 28 | 9 / 9 / 10 | + Heian |
| 29 | 9 / 10 / 10 | + Iberia; Babylon moves to East |
| 30 | 10 / 10 / 10 | + Sulawesi; **Babylon in West, Tibet in East** |

Tibet uses the West/East cards when it is in the East block (SR p. 6), so the card set follows the block, not the empire.

SR p. 31–39 also has alternative setups for 3–11 players, for The East with 10–11 and for West + East with 19–20. Leave them for later.

## What changes in the code

| Area | Today | Needed |
|---|---|---|
| Block | `Region = 'west' \| 'east'` (`src/types.ts:9`), validated in `src/routes/api.ts:126` | Add `'fareast'` |
| Empire number | `civs.number` is unique and is also the sort key everywhere, e.g. `src/shared/scoring.ts:107` | Unique id plus a separate A.S.T. rank and printed label ("1.") |
| Setups | Three tables in `src/civs.ts`; `/setup-recommendations` returns west/east/combined; the client picks by count (`src/client/admin.ts:189`) | 3–5 players: choose West, East, North or South. 6–11 and 12–18: also choose the combination |
| A.S.T. rows | Sets of numbers in `src/civs.ts`, with an exception for 3–4 players | Rows per board, once we have the boards |
| Late Iron Age, Expert | Fixed at 17 cards under 100 (`src/shared/ast-pure.ts:85`); "all 17" in `src/views/civ.ts:78` and `src/client/civ.ts:538` | All 1 VP cards of the player's set: 17 in West/East, 15 in the Far East (N p. 28, 44) |
| Advances | One `ADVANCES` list, used directly by the picker, calamity panel, API and simulator | One set per block. Ids must not collide |
| Card texts | `ADVANCE_TEXT`, `CARD_CALAMITIES` | The Far East texts are in N p. 36–41, ready to enter. With 12 or more players a few cards read differently (SR p. 44–45) |
| Calamities | One list, one set of victims | A Far East list (N p. 32–35, N6 p. 13–17), with different secondary victims for 3–4 players |
| Military flag | `military` card id | Military Strategy sets the same flag; both move last, together, in census order (SR p. 45) |
| Wonder flag | One extra city and one free trade card (`src/views/main.ts:18`) | The Pinnacle Temple gives the extra city, but its trade card costs 5 treasury and is optional. Split the flag in two |
| Special abilities | 7 cards | 13 other cards (N p. 27) |
| Trade table | West rows, then East rows (`src/views/main.ts:78`) | A third group |
| Minor calamities | 9–11 and 15 or more players | Same rule in the Far East; only the text in `calamity-panel.ts:100` needs to change |
| Late Iron Age bonus | A lone arrival, or two from different blocks | Also three from three blocks; see below |

### Credits that don't come from a card's print

me[tt] works out prices from the cards a player holds. In the Far East that is not enough:

| Source | Effect |
|---|---|
| Start of the game | Same as West and East, and already in me[tt] (`startingCredits` in `src/shared/advances.ts`; N p. 10, N6 p. 4) |
| Literature, Movable Type Printing, Paper Money | 5, 10 and 10 in one colour the player picks. Works like Written Record today |
| Mechanical Clock | 10 in a colour the player picks, **every turn** |
| The Four Arts | 10 in each of four colours, and hand in a 10 of the fifth. Can't be bought without one |
| Esoteric Doctrine | Swap a 10 for a 10 in another colour, every turn |
| Snake (Zodiac event) | Swap a 20 for a 20 in another colour, once |
| Primal Philosophy, Horse (Zodiac event) | A free 1 VP card, outside the buying phase. With Primal Philosophy its credits count the same turn |

The simplest design that covers all of them is a small list of credit changes per player (round, colour, amount, reason) added to what the cards give.

The rulebook doesn't say whether Mechanical Clock's credit can be used the same turn. It comes in phase 10, before buying in phase 12, but N p. 27 says credits must be from previous turns.

### A.S.T. moves outside "Advance"

The game master can already set any square by hand, so none of these block a first release:

1. Regression left on the Market board moves the player who is alone in last place **forward** one step (3–4 players, N p. 35).
2. The Dragon event moves anyone two or more steps behind the leader forward one (N p. 43).
3. Standardization blocks Regression; Spiritual Guidance does too, unless you are the leader (N p. 40).

### Events

The Pirate Incursion happens at the end of turn 5, when the turn marker reaches square 6. With the Zodiac module, tokens lie on squares 7–15 (N p. 42). A reminder on the board and admin page would be a small, useful addition. Resolving events stays at the table.

### Status board

The board must never scroll at 1080p and is built for 18 rows. 20 rows may fit with tighter spacing; 30 will not. Measure before promising step 3, and design step 4 separately.

## Late Iron Age bonus with three blocks

me[tt] 2.0.1 gives the bonus to two arrivals from different blocks (`checkAndSetLateIronAgeBonus` in `src/models/game.ts`). With 21 or more players, three arrivals from three different blocks also all get it (SR p. 44).
