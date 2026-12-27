# Independent test report · 36,000 entries · 26 December 2026

**69 of 69 automated checks passed.** P7.09 awaits both reviewers. The ten P8 checks require the accepted game build. No result here measures real-player preference or live server capacity.

Tested input digest  
`9c8171de4d3a9cb03b5fd750f48c4e58a4c1a1a30542e928e18f011d6d6c0dba`

## Dictionary audit

- P1.06 confirmed 36,000 distinct active entries across 3,360 concepts. All 1,974 previous entries retained their meanings and channel permissions. The compiler added 34,026 distinct forms.
- Every entry resolved to the expected topic or documented ambiguity. All 144,000 output checks across four channels passed. 14,953 forms are eligible in public, private and overhead chat. Clan chat permits one more. The 21,046 input-only entries include questions and shorthand.
- All 20,979 indexed incoming constructions resolved to their intended topic and purpose. The 2,071 outbound constructions were available under their intended roles. These are structural checks against compiler data. P2.07 adds 33 separately written prompts and targeted cases for missing knowledge, quantity handling and quote validity.
- The short-expression count includes related patterns for distinct topics. One million generated messages does not mean one million unique replies. The repeated pattern rate fell from 0.444% in the original v1.5 run to 0.280% on this controlled workload. Ratings from human readers are still required to assess naturalness.

## What ran

| Phase | Passed | Measured evidence |
|---|---:|---|
| 0 · Isolation and control | 8 | Deterministic replay, input immutability, resource pause and restart, sealed control and 120 separate review scenarios. |
| 1 · Vocabulary | 8 | 100,000 messages, 91,738 distinct strings. All 80,000 supported examples recognized. All 20,000 artificial negative cases rejected. |
| 2 · Comprehension | 9 | 50,000 questions with 40,240 distinct strings. All expected intents and subjects matched. 50,000 distinct three- or four-turn sequences made from five scenario families gave 170,000 turns. |
| 3 · Generation | 9 | 1,000,000 emitted messages from 2,000 identities, 250,000 per channel. Of 998,000 comparable lines, 2,796 repeated a sentence pattern (0.280%) and none repeated a meaning under the test rule. |
| 4 · Voice | 8 | 2,000 distinct profiles. In matched friend and stranger situations 535 responses changed wording. No muted messages were delivered in those trials. |
| 5 · Social interaction | 10 | 25,000 interruptions across ten conditions with no unsafe replies. All 25,000 follow-ups recovered. No duplicate or misdirected replies across 10,000 group encounters. |
| 6 · Learning | 8 | 10,000 relationship scenarios, zero recorded disclosures. Across 365 virtual days and six checkpoints, 1,156 of 6,000 matched lines changed with learning enabled. |
| 7 · Offline qualification | 9 | Java 11 Nashorn and Node.js v24.24.0 matched on all 120 original turns and 24 new vocabulary scenarios. 21 population runs, feature comparisons, injected faults, blind packets and a clean replay passed. |

The original register is in `docs/`. `evidence/results.json` stores each check's metrics. `evidence/inputs.json` lists the 44 tested sources and definitions. `SHA256SUMS.txt` lists all archived files except itself. The build digest identifies the tested inputs, independent of the documentation and evidence added at packaging.

One rejected absolute probe path in P0.01 is displayed as `<private-run>/isolation/forbidden` to remove the local account name. All test outcomes and measurements are preserved.

## Load and reliability

The population ladder used 500, 750, 1,000, 1,250, 1,500, 1,800 and 2,000 identities with seeds 19, 83 and 271. The five conditions covered idle time, ordinary conversation, gathering, crowds and deliberate bursts. Work ran sequentially in groups of up to 32. These identities were simulated without launching game clients.

- The ladder processed 63,450 requests. It delivered 61,980 and intentionally exercised queue limits and timeouts. The 1,470 discarded requests included 672 expirations. None were unaccounted for or delivered stale. The peak queue held 64 drafts. No drafts remained after draining.
- In a separate priority test, all 400 direct player questions survived bot chatter. No priority violations were recorded.
- The highest sampled process memory during population testing was 272.559 MiB. Memory readings are samples. Timing in `evidence/population.json` is specific to this machine and run.
- The tests used generated input, bounded phrase choices and synthetic facts. The million messages count emissions, including recurring wording. A low repeat rate on these fixtures cannot establish that free-form conversation feels natural.

## Confirmed fixes

| Finding | Regression coverage |
|---|---|
| “pc rune scim” could trigger clarification about an activity. | P2.07 checks a multiword item with an exact current quote. “pc” alone remains ambiguous. |
| “Sell me a rune scim” could be mistaken for a sale announcement. | P2.07 checks purchase direction, “selling” with and without a question mark and the requested quantity in “wtb 3 rune 2h swords”. |
| A player reporting a level gain could get the bot's own level in reply. | P2.07 checks the reaction and makes sure the resident's level is absent. |
| A valid invitation or stock count could be misapplied after a topic or inventory change. | P2.07 compares two team activities, invalidates a queued equipment answer and rejects missing or mismatched price data. |
| A delayed order could reopen a sale after cancellation. | P5.02 retains the latest conversation revision after closure. All 12 delayed-revision cases were suppressed. |
| Bot chatter could compete with a player for the final queue slot. | P7.04 gives direct human questions priority. |
| An unrelated quote expiring could cancel a valid level answer. | The regression replay distinguishes quote-sensitive drafts from level replies. |
| A quest question could produce an unrelated training answer. | The regression replay rejects that false response. |
| An interruption between lines could leave the second line queued. | The replay verifies that a cancellation withdraws the remaining line. |

Run `node tools/reproduce.cjs` to check the short regression set and compare the clean replay with P7.10.

## What still needs judgment

The two offline pages compare this build with a frozen synthetic control. They include 20 pairs in each of six settings, with 18 identical pairs retained. Both sides together contain 206 silence markers. These include intentional restraint and limits in supported input. Reviewers should explicitly flag cases where a person would have answered. Zero human votes have been recorded. No score has been assigned to the unfinished combined build.
