# Integrating with Cognitive Bots 1.3

**Hold integration until the final 1.3 candidate has completed its own tests.** Preserve the candidate and its evidence. No 1.3 archive, process, world, log or save was used for the independent build.

## 1 · Match the final release

Record the final server and Client V3 fingerprints, launcher version, test configuration, known issues, social changes and serialization rules. Recheck component names against that exact release. The earlier 1.2.2 fingerprint in tools/compose.cjs is intentionally restrictive. Keep it as a reproducible control. Create a separate reviewed adapter for the accepted 1.3 fingerprint.

| Reference area | What to reconcile with 1.3 |
|---|---|
| Autonomy11.js | The six ES5 source files share the existing resident closure. Load them before scheduler callbacks. Preserve all 1.3 social changes and never substitute the complete 1.2.2 script. |
| choose20, select20, questAllows20, curriculumUnsafe12, skillCapture15 | Pass the actual eligible skill set, signed-off team or race, health, observed gains and current quest state. A login, a starting level floor or a restored snapshot cannot earn progress. |
| teamFor22, raceOf20, finishTeam22, pending trades | Map these to final 1.3 identity, consent and timing rules. Let 1.3 settle trades, manage memory and determine team completion. Cancel stale plans after disconnects. Prevent duplicate matching or reward paths. |
| need12, shop12, withdrawReserve15, bankHandle and the trade confirmation path | Track quantities as deficits. Recheck actual bank stock and escrow before making a second purchase. Compare player spawn command, item stacking, banking and listing paths for durable origin metadata. Reject prohibited quantities before pricing or escrow. |
| studyStart16, studyPulse16, route20 and native combat hooks | Use existing collision checks, level restrictions and real movement. Verify door, stair and ladder cases, dangerous routes, death, gear loss and recovery under the live scheduler. |
| eligible13, safeDeparture13, chooseActivity14 and observeMatch14 | Keep the one population, final activity state, account identity and reward receipts. Recheck queue timeouts, turn-of-day caps and partial grants with the real minigame interfaces. |

The independent build uses the existing cognition switch plus a build-time `lw14Configured` switch for controlled comparisons. Preserve the final 1.3 world settings by default. The embedded LocalEconomy code was read as a reference. This package does not replace it. Review the final 1.3 trade dispatch and any changed host APIs before composition. A missing or ambiguous hook must stop the build.

## 2 · Compare three disposable worlds

1. A runs the frozen 1.3 release.
2. B uses the same release and the reviewed adapter with 1.4 disabled.
3. C enables 1.4 on a clone of the same starting snapshot.

Use matching settings, test accounts, starting items, bot population and seeds where supported. Keep each database and port independent. Run heavy workloads sequentially on the same hardware. Compare A and B before interpreting C.

## 3 · Live acceptance sequence

- Repeat the Cooking trip with two residents and then a player and resident. Confirm native invitation, actual walking, proximity, net and bait, bank access, item changes, burnt food, XP and accurate memories after restart. Repeat with closed paths, a missing range, a full bank, out-of-stock supplies and cancellation.
- Recheck all eight social systems, opt-outs and conversation ownership. Include simultaneous questions, pending quotes, cancelled transactions and identity reuse. Recheck the 1.3 fixes for the training and price follow-ups.
- Track 100 controlled residents individually across 24 skills to 99 from legal starts. Keep free-choice observations separate. Record the last action, obstacle and verified gain for every unfinished path. Prioritize Construction, Firemaking and quest gates. Do not count edits or injected progress.
- Reconcile native balances, market stock, listing escrow, receipts and legitimate sources and sinks. Check manually spawned items through trades, bank deposits and stack merges. Exercise all supported queues, failed starts, mid-match exits, verified rewards and return to prior goals. Keep bots and players under the same reward caps.
- Test clean saves, reconnects, interrupted actions, rollback of the clock, migration and disable/re-enable behavior on disposable worlds. Compare snapshots and check for mismatched relationships, stale reservations and repeated effects.
- Run the final combined candidate for 12 continuous wall-clock hours targeting 500 active residents. Record actual counts, latency percentiles, tick overruns, memory, interruptions, disconnects and errors. Repeat affected tests after fixes. Test 750, 1,000, 1,250 and 1,500 separately as hardware allows. Stop on sustained instability and report the last sustainable load.
- Only after these checks, build the 1.3-to-1.4 Windows patch with a compatibility check, installer and restore command. Test clean installation, a second install, mismatched builds, restart and byte-exact restoration. A server rollback does not rewind gameplay. Verify full world restoration independently. Do not publish or modify a live world as part of the tests.
