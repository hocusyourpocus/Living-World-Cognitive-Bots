# Living World Cognitive Bots 1.6 | Verification report

**Decision. Suitable for private, disposable-world testing. Public release remains on hold.** No real player scores, long endurance result or validated live capacity are available. Start with 50 bots as an exploratory setting, keep a backup, and stop if latency, saving, inventory or GP appears unstable. Do not use a personal game world.

## What the counts mean

The official register has 92 rows. Of 90 exercised rows, 86 met their stated automated or scoped checks, 4 have incomplete evidence and 0 are failed. 0 were wholly blocked. P7.10 and P8.12 are pending genuine reviewers. Public release remains on hold. See Test register.html or Test register.csv for the acceptance text and evidence for each row.

| Suite | Result |
|---|---|
| Independent v1.6 | 74 of 74. A first pass of 73 checks was followed by extraction and all 74 including clean reproduction. |
| Independent v1.5 | 69 of 69. The Java 11 check loaded all 36,000 forms from the server JAR and checked 144,000 channel permissions. |
| Host integration | 23 dedicated adapter cases. A, B and O have identical state, chosen skills and dialogue in the matched fixture. The observing host evaluated 192 decisions without publishing a profile. |
| Historical controls | 19 inherited scenarios per build across A, B and C. The 57 executions agree after timing normalization. See reports/Legacy for additional negative, gameplay and persistence cases. |
| Native Java | 539 assertions across the four main runs, 139 scripted chat inputs, 149 assertions in the smaller population run, 1075 across eight 50-actor runs, 408 across the three fixed 500-actor runs and 253 in the Catherby run. These runs repeat setup and some chat assertions. |
| Native GP | 106 of 106 assertions on C3, including the 28 full inventory slots and five fresh-process recovery checks. |
| Deployment | Six accepted upgrade paths with repeat installation and rollback. The client report lists the safety, paired startup and component checks by target. |
| Skills | 2,400 earned positive-XP cases across the 100-name primary cohort. 508 of 2,400 unique actor/skill pairs have an earned level-99 result across separate runs. |

The rows in this table overlap. They are not additive. A roadmap check can contain many assertions, decisions and repeated controls. Matching the same skill on different copies is not another resident. The accepted qualification script and pre-install archive have separate fingerprints. See reports/freeze.json.

## Individual behavior and language

With all four v1.6 modules recovered unchanged from C3, the independent replay exercised 10,000 profiles, 5,000,000 decisions, 100,000 goal histories, 500,000 emotional events, 1,000,000 learning observations, 100,000 relationships, 25,000 group scenarios, 1,000 matched gear choices and 10,000 save/reload cycles. The Java version was 11.0.33.1. All eligible threshold checks in the automated independent suite passed. See the per-check statistics in reports/Qualification/rebuild/results.json and the original limits in Source/Integration/input/fixtures/plan.json.

The independent five-way matcher identified 97.6% of 1,000 later profiles. Uniform preferences produced 20.3% and the random control 20.7%. The target was at least 45% correct and ten percentage points above both controls. 972 of 972 eligible interrupted goals resumed within the tested window. The independent maximum serialized snapshot was 7,346 bytes against a 16,384-byte limit.

An extra skill-only matching probe on the extracted host script scored 783/1,000 for C3 and 262/1,000 for v1.5. It uses 12 choices in each session with fresh closures, common starting interest and no dialogue or visual cues. It is a narrower task than the independent recognition check. Neither score measures human believability.

In the native 12-resident matched planner exercise, A, B and O picked Fishing for every resident. C3 chose six different skills. The separate held-out review set produced 46 different choices in 60 matched cases. See Conversations.md and Matched conversations.csv. The live engine still has a limited grammar. Similar personalities can share phrases, and silence or an uncertain answer remains possible.

A and B used matched gameplay inputs. B intentionally retains money protection and client compatibility changes. It is not expected to produce the same binary or CPU time. O records diagnostic counters in memory. The prior hosted conversation tests also exercised public, private, clan and overhead policies, actor invalidation, 365-day adaptation and a million generated lines. See reports/Legacy/v15-C.

## Catherby and actual progression

Three staged residents each earned 720 native Fishing XP and obtained eight raw lobsters. Kit chose to bank. The reserve-blocked sale preserved the fish. Settlement then sold eight for 1,408 GP and a small net cost 3 GP, taking the initial 18,000 to 19,405 GP. Kit answered that the raw lobsters were sold and none remained. Mira chose the range. Stopping after the first native action retained seven raw fish and one output. The next action resumed Cooking. Rowan preferred Castle Wars.

The existing owner created a training circle, disbanded it cleanly, and prevented an unavailable leader from claiming attendance. A separate open session recruited local Castle Wars volunteers. Invitation alone admitted nobody. Queue entry added zero tickets and cancellation removed the actor. The bot used portal 4387. Its registered handler placed the bot directly into the native waiting room, with no fallback teleport or direct queue edit. The test then invoked the existing exit handler. A real client still needs to confirm visible walking, team selection and game play.

The pilot controlled positions, resources and motive weights to expose all three branches. Its player was a synthetic session using the normal player path. An invitation test, a handler trace and a human-observed continuous journey are different kinds of evidence.

### Earned progress

The primary cohort began with the ordinary server defaults, including level 10 Hitpoints, 3 Herblore and 4 Summoning. All 100 earned XP in every skill. All reached Fishing and Cooking 99. A second 100-copy cohort reached 99 in Woodcutting, Firemaking and Mining. One resident reached 99 in Runecrafting and 99 reached level 37. Together they mined 3,200,904 essence, used 133,371 altar batches and banked 25,669,055 air runes.

Separate trials reached 99 in Fletching, Smithing, Crafting, Agility, Thieving, Hunter and Prayer. In total, 13 skills have at least one 99. Across all fresh copies 508 of 2,400 distinct resident and skill pairs reached 99, leaving 1,892 without a verified endpoint. No one resident played through every skill to 99. We include all individual records and cutoffs under reports/Legacy/Native-progression.md and progression-100x24.csv.

All 233,800 legal below-cap selections and 2,400 at-cap cases were checked per build. These are eligibility checks. They award no XP. The separate earned cohorts use ordinary 1x native rewards, accelerated handlers, staged scenery and controlled travel. They do not demonstrate autonomous 1–99 pathfinding in every skill.

Three residents initially lacked equipment or ammunition for Magic or Ranged. The harness resubmitted the purchases through the ordinary supply path. The 1,422 GP paid for these retries matched the shop receipts, and protected bank stock was unchanged. See reports/Legacy/Combat-recovery.json. An additional trial ran 254,395 accelerated combat ticks and verified 21,691 kills. It used 74 meals from the resident’s own Fishing and Cooking. See reports/Supplement/Combat.md for partial levels, route limitations and safety stops.

A separate Construction resident earned 12,209 XP to reach level 29, with 145 builds and 144 removals. The lab advanced the active market after a nail shortage. When shark demand filled, the harness selected a lobster sale. The 12 unsold sharks remained in the bank, the sale settled for 2,112 GP and training resumed. See reports/Construction/Construction.md. These controlled recovery cases establish what the handlers allow. They do not prove unassisted route selection in an open session.

## Active time and finances

The inherited 500-profile scheduler covered 720 simulated hours. It registered 3,299,592 meetings, 1,187,936 conversations, 81,342 races and 4,825 results. The fixture stops increasing its supplied levels at 98, so later races can time out without new wins. See reports/Legacy/Earlier-systems.md for the plateau, additional cases, native evidence and limitations. Across earlier versions 19 of 19 workflow jobs and 32 of 32 indexed probes passed. These overlap the totals above.

The Java social-day driver ran 144,000 accelerated ticks with 500 staged actors. At 144 checkpoints the harness recorded 1,200 goal queries, 91,146 meetings, 42,990 conversations and 11,034 races with 11,034 results. The 12,426 team starts and 12,416 team completions differ by ten at the cutoff. Event attribution used staged XP changes. None of those changes count toward the earned totals or establish a full live server day. See reports/Legacy/Java-social-day.csv.

The six-day close and reopen test moved the wall clock forward 518,400 seconds while game time stayed still. Immediate and delayed reloads returned identical world and profile digests for 16 residents, 27 goals and 21 ties. Each reload rejected 39 repeated history events and 64 invalid records. There is no offline progress feature. See reports/Legacy/Six-day-replay.json.

Horizon results.csv records A, B, O and C with seeds 19, 83 and 271 at days 1, 7, 30, 90, 365 and 1,095. Each run schedules 36 active seats and 12 reserves, rotates one seat every 30 days and offers one daily choice per active resident. Departures and returning slots are inputs. Full native population policy checks are separate. The model changes no in-game XP or real account. Every synthetic trade conserves the combined treasury and resident balances. It uses one modeled commodity, an adjustable scarcity price and a protected 100 GP spending reserve.

A, B and O agree on the matched decisions, funds and persisted state. The revised C3 model kept all 24 skills represented across all three full runs. Its largest sampled personal state was 6,287 bytes. Its final commodity stock ranged from 3,967 to 5,769 units. Old C had 26,914 blocked opportunities including forced disruptions. C3 had 12,204 of 118,260, versus 7,159 for A. Seed 83 had the highest final inequality with 101 GP at the low end and 8,341 GP at the high end. This is a follow-up for player testing. The simulation does not certify long-term GE prices or real-world population retention.

The native GE trial checked locked bids, cancellation and outstanding payments. It restored a pre-collection player snapshot against the newer database and recovered exactly two GP once. The payout reached 100,000,000,000,000 without a second payment. The database integrity check passed. Pouch, loose stacks, bank, worker cash and escrow limits are explained in reports/Money. Old versions cannot safely read all played 1.6 states. Use the matched restore procedure in INSTALL.txt.

## Disabled and observation-only checks

The controlled six-hour social schedule matched across A, B and C, including 26,134 meetings, 5,940 conversations, 972 races and 702 team starts. The enabled planner and stage-specific exercises are reported separately. All 34 scripted native chat traces and the 12-person planning sequence agreed across A, B and O. In the 500-start trials all three had the same timed actor counts and ended with 488. The GP ceiling, recovery and client protections remain enabled even with individuality switched off.

One unfilled 50-start trial ended with eight active actors on A and nine on B. The first C trial ended with thirteen. We repeated A and B in new processes. Both repeats ended with eight and their complete 200-sample occupancy sequences matched. The single-seat difference did not recur. Departure eligibility can depend on activity, interaction locks and movement. The test did not log an individual cause for that seat. Timing differs on shared hardware. The controlled comparisons do not establish identical scheduling in every free-running session. See reports/Native16/starter-*.json and repeat-*.json.

## Load and latency

The independent model executed all 63 tier/seed/condition combinations from 500 to 2,000 residents. The script harness separately tested all seven tiers under A, B, O, C and a C-only personal question mix. The actors are registered doubles. This never increases the launcher limit.

At 2,000 in C, 72/72 ordinary prompts and 39/72 deliberate burst prompts were answered. 33 requests overflowed under pressure. The queue peaked at 13 and drained to zero. The personal mix answered 64/72 ordinary questions, holding silence on all eight private trust inquiries. At that tier ordinary-run peak RSS was 220.1 MiB. The 95th percentile response delay including bursts was 68 virtual ticks. Bursts deliberately exceed the mailbox. Do not describe that workload as lossless.

| Native mode | Initial → final actors | Timed ticks | Median ms | p95 ms | Worst ms | Above 600 ms | CPU seconds¹ | Sampled heap MiB |
|---|---|---:|---:|---:|---:|---:|---:|---:|
| A | 500 → 488 | 48 | 84.9 | 508.5 | 4863.6 | 2 | 16.91 | 1095 |
| B | 500 → 488 | 48 | 57.7 | 625.4 | 2623.9 | 3 | 14.59 | 1199 |
| O | 500 → 488 | 48 | 47.8 | 335.1 | 2062.5 | 1 | 12.25 | 1215 |
| C | 500 → 488 | 48 | 102.8 | 1671.6 | 7456.4 | 5 | 25.88 | 1068 |
| C | 64 → 46 | 80 | 14.5 | 308.7 | 969.7 | 2 | 14.67 | 1157 |
| C | 125 → 107 | 80 | 13.9 | 197.0 | 358.7 | 0 | 9.44 | 999 |
| C | 250 → 232 | 80 | 16.9 | 101.2 | 517.7 | 0 | 10.73 | 1049 |
| A | 50 → 8 | 200 | 5.9 | 77.9 | 1516.6 | 3 | 11.02 | 1197 |
| B | 50 → 9 | 200 | 9.4 | 254.3 | 1874.8 | 5 | 17.80 | 1326 |
| C | 50 → 13 | 200 | 5.6 | 128.6 | 1250.0 | 3 | 17.03 | 1367 |
| A repeat | 50 → 8 | 200 | 4.6 | 78.6 | 1282.5 | 2 | 9.89 | 1252 |
| B repeat | 50 → 8 | 200 | 7.4 | 154.3 | 1597.2 | 3 | 10.98 | 1312 |
| A fixed | 50 → 50 | 200 | 7.8 | 132.7 | 951.0 | 2 | 14.36 | 1309 |
| B fixed | 50 → 50 | 200 | 7.4 | 91.0 | 914.3 | 1 | 12.27 | 1239 |
| C fixed | 50 → 50 | 200 | 9.0 | 137.9 | 1305.0 | 2 | 13.61 | 1593 |
| A fixed | 500 → 500 | 200 | 24.9 | 117.5 | 1075.6 | 2 | 23.17 | 1282 |
| B fixed | 500 → 500 | 200 | 29.5 | 181.2 | 904.4 | 4 | 26.14 | 1272 |
| C fixed | 500 → 500 | 200 | 48.7 | 443.6 | 2093.4 | 6 | 39.92 | 1229 |

¹ Process CPU includes creation of the test population and ten warmup updates. The latency sample excludes warmup. Java actor updates run on isolated hosts in sequence, with other low-priority qualification workers sharing the machine. The 64, 125 and 250 tiers admit additional actors on one running test world. The 50-actor trials each start fresh and time 200 updates after warmup. In the first set the existing eligibility and safe departure rules remove test actors as time advances. The trials marked repeat check these departures again in fresh processes. Fixed trials fill empty seats inside the timed interval after the global pulse. The harness verifies the full count on all 200 timed updates at both 50 and 500 occupied seats. These are script-controlled admissions and removals. Real player disconnects cannot be inferred. The workload includes fixture residents set to defer normal autonomous scheduling. They exercise native actor and world pulse work, with less activity than a typical free-roaming population. Departures and scheduling change the actual count. No real clients are connected. The measured time includes active pulses and actor updates, not full wall-clock gameplay.

The initial 48-sample 500-actor test used a process CPU window of +53.1% versus A. The CPU difference includes cold initialization, enrollment, personality creation and shared scheduling. It does not isolate steady-state overhead. B and O were measured separately to show the spread. The biggest spike on both A and C occurred at update 20. During this window 12 actors left each cohort. This shared-load run does not establish stable 500-player performance.

For the fixed trial with 50 occupied seats, C ended with 50 active residents. Over 200 timed updates C recorded p95 137.9 ms. The corresponding measurements were 132.7 ms on A and 91.0 ms on B. Excluding the first 60 total updates, p95 on C was 89.3 ms and 1 of the last 150 updates took more than 600 ms. This second view shows how timing changed after initial admission. It does not erase initial spikes. Record live tick percentiles and reduce the count if pauses recur.

With all 500 seats filled, the 200-update p95 was 117.5 ms on A, 181.2 ms on B and 443.6 ms on C. The enabled run recorded 6 updates over 600 ms and a worst update of 2093.4 ms. Over its final 150 updates the p95 was 285.8 ms with 4 over 600 ms. A fixture with constant admission is useful for measuring individual updates. It cannot establish how the live game responds to players and game traffic.

Two further runs sampled the fixture thread to investigate the 500-resident slowdown. Code generation and dynamic method linking were prominent during warmup. The group organizer appeared in 155 of 1,068 early C samples. State serialization and capture were frequent later in both builds. These observations are diagnostic and can overlap. See reports/Native16/Timing investigation.md. The two sampling runs are excluded from the main CPU comparisons.

Across 786 samples during overlapping verification, total machine CPU averaged 94.3% over eight logical processors and available memory stayed at or above 22.6 GiB. This is shared machine usage. See reports/Integration/utilization.csv for the observation window. The independent clean replay itself sampled peak RSS of 265.7 MiB and reported 0 pressure pauses. Short runs cannot exclude a slow leak.

## Open release conditions

Four parts of the host assessment remain incomplete. P8.04 needs human invitation and continuous travel evidence. P8.06 needs additional earned endpoints and unassisted progression. P8.08 needs physical clients, simultaneous recipients and visual checks. P8.09 needs representative live-load timing, memory and disconnect measurements. Neither a simulation nor a fast native handler loop establishes sustainable concurrent capacity. The larger test shows enough timing risk to avoid recommending 500 for initial play.

The original P7.10 and P8.12 blind-review requirements remain pending. The organizer can use Human review/Instructions.md and the separate masked packets. The installed feature can be set to off or observe using the server startup property in Development.md.

Keep this candidate private. Two genuine reviewers must score each human round. Verify real client input and rendering, session continuity, invitations, inventory and routed speech. Finish the remaining progression cases and investigate delayed payments, abrupt power loss between distinct saves, rare reward sources and simultaneous trade attempts on isolated copies. A separate long real-time endurance test is still required. No such run or public upload occurred.
