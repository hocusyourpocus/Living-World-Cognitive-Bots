# Living World · Cognitive Bots 1.4

**Independent development build · Accelerated functional testing · December 26, 2026**

The next step is integration with the final tested 1.3 release. This package contains source, staging tools, tests and measured results. It has no installer. Keep it outside the game folder. There is no server, client, cache, world, account or patch for a running game in this archive.

## What changed

A resident working toward Cooking can use fish it already owns, seek a bank, compare a finite market offer with the effort of fishing, or gather its own food. Partners can wait for one another at a known range. A successful meal, burnt fish and an unconfirmed result have separate outcomes. The server decides what the action actually earned. The existing social system decides who gets credit.

| Area | Implemented behavior | Main source |
|---|---|---|
| 1. Progression | Reconsider the current skill using eligibility, material readiness, recent failures, group obligations and time since the last attempt. Retain the host's methods for the 24 skills. | Skills.js, Bridge.js |
| 2. Supplies | Compare time, budget, quantity, reserves and reliability. Cooking uses 15 verified fish recipes. The host retains its other gathering, production and direct-trade routines. | Outing.js, Market.js |
| 3. Banking | Check real stock and personal reserve records, withdraw only the deficit, protect supplies and reconcile partial moves. | tools/market.cjs |
| 4. Equipment | Compare eligible weapons, ammunition, armour and spell supplies against existing possessions, access and budgets. | Journey.js |
| 5. Travel | Remember blocked directions, retry after a cooldown, limit door and stair interaction attempts, and recheck the native pathfinder. | Journey.js |
| 6. Survival | Retreat, rest, compare previous gear with actual possessions after death, then refit or reconsider. Never recreate missing gear. | Journey.js |
| 7. Quest awareness | Recheck Herblore, Runecrafting and Summoning prerequisites even on resumed plans. Keep the existing starting quest policy and native area, gear and transport restrictions. | Skills.js, tools/compose.cjs |
| 8. Economy | Check limited supplies, distinguish earned and excluded stock, reserve essentials, verify purchase deltas, and reject repeated or inconsistent settlement evidence. | Market.js, tools/market.cjs |
| 9. Minigames | Use ordinary residents for Castle Wars, Fishing Trawler and three Pest Control tiers. Account for available partners, unfinished work, real match participation, capped bonuses and return to the previous activity. | Community.js |
| 10. Population | Stagger sessions, pauses and returns. Preserve resident identity through absences and use the host's existing newcomer and retirement policies. | Community.js |

The code runs locally. It adds no model calls, networking or external services. The reference adapter uses world time, bounded histories and the host scheduler. Pending actions and live partner references remain transient. On reload, residents must recheck actual inventory, activity and social state.

## Test evidence

See **reports/verified-run.txt** for measured results and reference build fingerprints. Fishing and Cooking use the game's random outcomes, so catch totals will vary. The tests separate native actions, staged host functions and longer simulations.

| Test environment | Result | What that establishes |
|---|---|---|
| Fishing and Cooking | One fresh character reached 99 in both skills through native rewards. All 15 recipes also ran individually at level 99. | The harness supplied equipment, fishing spots, method changes, banking opportunities and accelerated timing. Every catch became a cooked or burnt item. The bank totals matched. |
| Paired Cooking | 100 pairs, 200 successful meals, 6,000 Cooking XP | Both partners kept taking turns until both had earned XP. Team completion and saved partner credit reconciled. |
| Other native production | 100 characters, 100 pairs of leather gloves, 100 bronze bars and 500 air runes | Verified input consumption, output and XP from the action handlers with supplied materials. |
| Native inventory | 174 capacity cases, 155 successful round trips, 28 Cooking batch sizes | Real item containers with a controlled market, including an interrupted purchase, banked net, and one portion from a full bag. |
| Verified 1.2.2 scheduler functions | 4,000 identical disabled decisions, 36,000 enabled choices across 500 profiles | The disabled planner preserved selected skills and profile state. Enabled profiles each selected every unlocked skill in the controlled run. |
| Staged skill dispatch | 2,400 requests across 24 skills | The host routed each request to its expected handler. Action callbacks were controlled. Further cases cover interrupted orders, stale quests, lost paths, full inventories and inconsistent XP or product evidence. |
| Skill selection | 100 modeled residents, 2,400 resident-skill pairs, 233,800 eligible level cases and 2,400 level-99 exclusions | Tests cover skill eligibility across level boundaries. Reaching 99 through gameplay is a separate test. |
| Social history | 1,000 scripted sessions, ten player identities, 125 completed and 875 incomplete | No incorrect shared completion after interruption, timeout, name change, replacement profile or reload. |
| Travel, equipment and survival | 17,718 assertions including 53 host checks, plus 25,000 budget cases | Includes 1,024 recovery scenarios with reloads and 1,024 constrained retreats. |
| Shop and banking | 5,184 combinations, 14 interrupted operations or retries and six transfer failures | Controlled containers verify balances, owned stock and failure recovery against the staged host. |
| Minigames | 500 simulated rounds across five game variants and 183 spotlight periods under uneven demand | Verified reward limits, replay rejection across two midnights and continued access to less popular games. |
| Orders | 250,000 order scenarios, 52,124 filled, 85,096 cancelled, 85,690 expired, 12,384 unfunded and 14,706 flagged as spawned | Controlled item and coin accounting reconciled. Partial fills, stale events and replays were tested separately. |
| Economy and population | Separate simulations of 500 accounts for 365 days, with snapshots at 30 and 90 days | Supply reacted to a forced shortage. Resident simulation recorded 284 returns, 56 retirements and 56 replacements without identity or holdings loss. |
| Scaling | 320,000 planning decisions across five sizes from 500 to 1,500 | Model behavior stayed consistent under larger record counts. Live server capacity remains unmeasured. |

The native trials used unregistered in-memory Player objects and detached sessions. The test supplied the meeting positions, clock, visibility, bank proximity and accepted team. It checked the existing social completion and memory routines through JSON round trips. The runner used no game server, client login or personal save. It never assigned skill levels or XP.

## Fixes from this test pass

- Cooking can use a full catch before generic banking. A partner who has contributed can wait at the range. Residents recheck bank arrival, use stored fishing tools and bait, and let outstanding orders finish. Unconfirmed results cannot add saleable meals or task credit. Completed solo practice can expire without a failure penalty.
- Failed transfers and interrupted stock changes roll back. The market protects personal reserves and checks item provenance, replayed receipts and duplicate orders.
- A failed equipment choice retains its retry time after another item is tried. Recovery preserves the death cooldown and checks inventory. Waiting for pathfinding capacity no longer counts as a failed route.
- The scheduler rechecks quest access on a resumed Runecrafting trip and ignores expired team or race commitments. Spotlight selection gives quieter games a turn. Missed shifts after absences and duplicate rewards across midnight have regression tests.
- Only the detached test process discards queued client messages to keep the 256 MB test heap bounded. Cooking tests advance through the normal pulse after starting an action. Calling the reward method directly a second time had incorrectly consumed an extra fish in the harness.

## Repeating the checks

- **Portable tests** run with `node test.cjs` from this directory. Node 24 was used. No third-party packages are needed. The runner reports skipped private-reference tests explicitly.
- **Complete independent tests** run with `Verify-Reference.ps1` using PowerShell 7, Node and Java 11 with Nashorn. Supply `-Game` pointing to an offline reference game directory, `-Jjs` pointing to the Java 11 jjs executable and, for a V12.7 base, `-Extracts` pointing to the parent of the original unpacked Cognitive Bots 1.0-from-V12.7, 1.2-Social and 1.2.2-Social folders. A matching 1.2.2 reference needs no extracts. Use a separate copy. The runner reads the original archive, interface definitions and cache, stages private files under a fresh temporary path, and removes that temporary path at the end.
- **Integration work** is described in HANDOFF.md. The staging tools reject unknown script hashes, including an unreviewed v1.3 archive.

## Remaining limits

The final v1.3 social changes, autonomous progression across all 24 skills, travel across the map, player-facing trade and minigame interfaces, save migration, real-time endurance and install/restore behavior require testing in disposable combined worlds. The verified reference exposes no origin marker on a player's submitted Grand Exchange offer. The new rules reject known spawned stock and limit resident sales to tracked production. Player-side origin enforcement must be checked before an offer enters the exchange.
