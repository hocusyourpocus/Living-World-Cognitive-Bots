# Living World | Cognitive Bots v1.6

## Player individuality

**Development roadmap for review · 26 December 2026**  
**10 individuality systems + a shared GP limit · 9 phases · 92 proposed checks · No implementation started**

**The goal is to recognize a regular by what they do.** A resident should make understandable choices, occasionally change course for a reason, carry unfinished ambitions into the next session and accurately describe what actually happened. The first demonstration will put three residents at the same fishing spot with the same invitation.

**Parked for a future version** — Persistent World Simulation and controller support. Saving an ambition or a memory is in scope. Simulating the time between closing and reopening a world is outside this release. There is no return summary, offline market processing, catch-up job, launcher work or input-device work in v1.6.

| Decision | Plan |
|---|---|
| GP capacity | Raise each player’s and bot’s coin capacity to **100,000,000,000,000 GP**. See the shared economy change in section 3. |
| First development milestone | Build P0–P2 together. Show three decisions, their consequences and a coherent explanation after a reload. |
| Work while v1.5 is in progress | P0–P7 use an isolated simulator, synthetic residents, test inventories and a virtual clock. The independent review can use blinded replay packets. |
| First work on the actual game | P8 begins on a disposable copy of the accepted, fingerprinted v1.5 release. The integrated host and its supported clients determine the final interfaces. |
| How progress is recorded | The companion **Living-World-Cognitive-Bots-v1.6-Test-Register.html** contains setups, pass conditions and required evidence. Open it locally, filter by phase or system, save a row and export the results before closing. |
| Release status | Planning only. All counts, bounds and thresholds are proposed engineering targets. Recorded measurements and human judgments come later. |

## 1. What we should see first

### The Catherby invitation

Start three test residents with equal skills, cash, gear, travel access, food reserves and fish. Give each the same opportunity to sell, cook or join a Castle Wars team. They all know the organizer and have enough active session time to take part. For this first example the simulator supplies a valid invitation. Autonomous organizing comes in P5.

| Resident | Current priority | Expected choice in this example | Example answer to “coming?” |
|---|---|---|---|
| Kit | Save for a whip without spending the food reserve | Bank the catch and try to sell the surplus | “gonna sell these first, still short for a whip” |
| Mira | Reach the next Cooking level | Finish the current batch at a known range | “nearly got my lvl, gonna finish this inv” |
| Rowan | Spend time playing with friends | Bank safely, accept if a slot is available and travel to the lobby | “yeah, after i bank” |

These are illustrative lines. The decision trace and the underlying facts determine whether a reply is justified. Rowan can say yes only after acceptance. The existing chat system chooses the wording and may stay quiet.

**Then change one thing at a time.**

1. Withdraw the market offer before Kit sells. Cash stays unchanged. A later purchase rejection cannot become a memory of owning the weapon.
2. Let Mira burn the last fish before a level-up. She can still be close. Only actual XP and the confirmed level may close the goal.
3. Cancel Rowan’s invitation before the match. Release the commitment, suppress pending promises, award nothing and let Rowan resume a valid activity.
4. Save and reload. Ask “did you get it?” in a conversation with a known subject. A missing subject calls for clarification. Ask a stranger about a private exchange and check that the resident withholds it.
5. Repeat on fresh copies with neutral goals. Rotate motivation profiles while keeping names, facts and random draws fixed. Decisions should respond to the preference change. Personal memories stay with their owners.

**P2 review deliverable.** A small local replay showing each resident’s eligible options, deciding factors, attempted action, confirmed result and permitted answer. Review the choices with names and chat hidden first. If the residents are only distinguishable by writing style, revisit the decision model before adding more features.

## 2. Ten systems and their responsibilities

System numbers preserve the original proposal. Phase numbers show build order. History starts early because goals, learning and later answers all need reliable evidence.

| System | What we will build | What changes for the player | Main checks |
|---|---|---|---|
| S1 · Individual motivations | Stable, mixed preferences for completion, skills, trading, socializing, competition, exploration, PvP, casual play, collecting, minigames, helping and wealth. | Two equally capable residents can value different activities. | P1.01–04 |
| S2 · Personal ambitions | One active long-term goal, a practical next step, limited secondary goals and reasons to pause, finish or abandon them. | A resident can save for equipment, switch to a trip and later return to saving. | P1.05–08, P2.05 |
| S3 · Decision-making | Rank eligible choices using priorities, likely cost, opportunity, current commitments and recent experience. Add brief variation for close calls. | A resident can finish an inventory, decline a poor deal or interrupt a grind for a friend. | P2.01–05, P7.01 |
| S4 · Emotions | Track temporary boredom, frustration, excitement, caution, confidence, curiosity, satisfaction, disappointment, motivation and desire for company with bounded effects. | Repeated failures may prompt a different method. A calm interval can restore confidence. | P3.01–04 |
| S5 · Routines | Learn preferred banks, spots, routes, stopping points and familiar company within existing session windows. | You can recognize a Catherby regular who tries another spot when fishing gets crowded. | P3.05–08 |
| S6 · Learning | Maintain local estimates of effort, yield, cost, danger, travel success, crowding and reliability. Distinguish observation from advice. | A resident can stop using a poor method and later reconsider it with fresh evidence. | P4.01–07 |
| S7 · Relationships | Use existing social records for trust by activity, mentoring, rivalries, partnerships and familiarity. | A reliable trading partner can still be an unreliable teammate. A newcomer can earn trust. | P5.01–05 |
| S8 · Autonomous groups | Let willing residents propose, organize, attend and conclude activities with or without a human participant while the world is running. | A group can arrange a fishing trip, replace a no-show or disband and resume individual plans. | P5.06–12 |
| S9 · Appearance and attachment | Add preferences for owned outfits, colors, favorite weapons, meaningful rewards and optional purchases. | A resident can return to a recognizable look after removing required gear. Losing an item matters. | P6.01–05 |
| S10 · Personal history | Store a bounded record of witnessed milestones, attempts, verified results and important relationships with audience restrictions. | “I used to own one” and “I have one now” can both be accurate at different times. | P2.06–10, P6.06–08 |

## 3. How v1.6 fits the existing game

The split below is the proposed integration contract. Confirm actual ownership on the accepted build in P8.01 before connecting any hooks.

| Existing authority | Information v1.6 may use or propose | Responsibility that stays with the existing system |
|---|---|---|
| v1.3 social systems | Rank eligible partners, model trust and request a social interaction. | Stable identity, relationships, permission, blocks, opt-outs, invitation acceptance and social effects. |
| v1.4 activity systems | Rank feasible goals, suggest a method or request a safe interruption. | Skill execution, movement, banking, equipment, survival, access rules, economy, minigame state, sessions and population turnover. |
| v1.5 conversation | Offer a permitted reason, verified memory or current intention with an expiry. Share one bounded mood effect per event. | Interpretation, voice, vocabulary, timing, responder selection, cancellation and the single delivery path. |
| Game server and saves | Read a limited snapshot and store a versioned per-resident record through a reviewed adapter. | Authoritative balances, ownership, XP, outcomes, world time, validation, persistence and recovery. |

**One decision cycle**

1. Take a versioned snapshot of legal options and visible facts. Include stable IDs, current restrictions, resources, existing commitments and active world time.
2. Exclude unsafe, impossible or unauthorized actions. Respect reserves, travel, quest, session and audience rules before preference scoring.
3. Compare the remaining options. Use stable motives and goals first, then bounded adjustments for recent history, habits, mood and social opportunity. Keep a short explanation and the best rejected alternative.
4. Continue the current plan when scores are close unless a safe interruption or a higher priority event justifies a change. If nothing qualifies, wait with a retry condition or hand back to the existing planner.
5. Pass one proposed plan, expected revision, expiry and cancellation condition to the existing owner. Recheck just before execution. An invalid proposal creates no reward or completed memory.
6. Record the outcome once using its authoritative event ID. A failed attempt can inform learning. Only a verified success changes achievement history. Let v1.5 phrase a permitted answer from the current facts.

New decisions run at meaningful events, task boundaries or staggered review times. Avoid ranking every option for every bot on every server tick. Keep real-time safety, combat and transaction checks in their current paths.

### Shared economy change · 100 trillion GP per player or bot

**Capacity.** Each human player and each bot must be able to hold **100,000,000,000,000 GP (100T)**, inclusive, in a single character’s money pouch. The same validation applies to both. Raising the limit grants no coins and changes no item values, earning rates, personal spending targets or trade permissions.

**Proposed rule for split balances.** Treat the limit as one total per character in a world. Count each owned coin once across the pouch, loose inventory, bank and Grand Exchange funds held in escrow or awaiting collection. Exclude equipment value, item resale value and other currencies. Keep reserved coins unavailable to spend. A transfer between a character’s own stores preserves the total. The pouch icon continues to show the pouch balance alone. Confirm this ownership rule when mapping the accepted host.

| Example | Required behavior |
|---|---|
| A bot has 99,999,999,999,999 GP and earns 1 GP. | Credit exactly 1 GP. The new balance is 100,000,000,000,000 GP. |
| A player holds 100T in the pouch and buys an item for 1 GP. | The balance becomes 99,999,999,999,999 GP if the purchase succeeds. |
| A player has 99,999,999,999,900 GP in the pouch and 100 loose coins. | Depositing those coins reaches 100T in the pouch. Another incoming coin cannot be credited. |
| The player or bot has room for 1 GP and receives two competing 1 GP payments. | Settle at most one. The other payment keeps its original owner or remains safely claimable at its source. |
| A player cancels a funded GE offer while at the limit. | Release the existing reservation exactly once. A refund of owned GP creates no additional wealth. |

**Implementation sequence**

1. **P0–P2 · Define the accounting contract.** List every GP field in the independent fixtures. Separate available, reserved and incoming coins. Define one checked amount type for balances and transfers. Keep the inventory quantity type separate. Let bot savings, affordability and reserve decisions use the same contract.
2. **P3–P6 · Exercise spending and display.** Use checked signed 64-bit integers for authoritative balances. Carry exact decimal strings across boundaries that cannot preserve these values. Validate inputs before conversion. Check price multiplied by quantity, fees and aggregate audits with overflow-safe arithmetic. Never use floating-point rounding, silent clipping or wraparound. Keep existing physical stack limits and respect actual withdrawal space. A large balance does not automatically increase unit-price limits.
3. **P7 · Test without a live economy.** Run GP.01–GP.06 for humans and bots. Use synthetic ledgers and replay both successful and rejected transfers. Verify the precise values after saves and restarts. Include bot-to-bot, player-to-bot and bot-to-player transactions.
4. **P8 · Verify the real host and clients.** Run GP.07–GP.10 before the clean retest and release decision. Trace existing server, script, save, trade, shop, reward, pickup, death, bank, GE and client paths. Reuse the existing MoneyPouch ledger and owner permissions. Replace narrow money fields where required. Keep quantity limits and unrelated settings intact. Coordinate with the accepted Client V4 build.

**Settlement and recovery.** Validate both sides at commit time. If a payment would exceed capacity, reject the transaction before removing items or funds. For an unavoidable reward, preserve the outstanding entitlement at the source for later claim. Give a clear reason, prevent repeated claims and let bots replan. Never discard an excess amount. Migration must preserve existing balances exactly. Stop on inconsistent data and protect the original save. If an older build cannot represent a newer balance, block the incompatible downgrade and provide verified restore options.

**Client behavior.** Support a compact label such as **100T** and show the full exact value in the authorized inspection and confirmation views. Never round a lower balance up to the cap. Preserve PIN masking, restricted-area rules, owner-only updates and reconnect refresh. Do not send a widened value through an old 32-bit field. Use a compatible display path or explicitly block an unsupported operation.

## 4. Build sequence

The order follows dependencies. Each phase has a reviewable result. Integration can wait without holding up independent development.

| Phase | Work and dependencies | Deliverable and exit condition | Checks |
|---|---|---|---|
| P0 · Isolation and time | Start in a private folder. Define the event clock, read-only snapshot, decision proposal, action result, safe storage and repeatable seeds. Seal the comparison scenarios. | A deterministic test runner reproduces a session, rejects unintended writes and passes the closed-world freeze test. | 6 independent |
| P1 · Motivations and ambitions | Use P0 to create stable identities, blended preferences, goal chains, budget checks and goal revisions. | A profile viewer and goal trace show why a resident picked a feasible target and what it will try next. | 8 independent |
| P2 · Decisions and history | Use P1 profiles and a minimal event ledger. Stage the Catherby invitation, forced interruptions and retries. | A complete three-resident replay survives cancellation and reload. Decisions remain understandable with chat hidden. | 10 independent |
| P3 · Emotions and routines | Add temporary state, habitual places, stopping points, fallback behavior and safe interruptions to P2. | Matched timelines show a response to failure, recovery and a familiar routine without synchronized population resets. | 8 independent |
| P4 · Experience | Start observation storage after P2. Combine it with P3 before qualification. Track confidence, recency, evidence quality and occasional safe exploration. | A resident learns from repeated losses, can relearn after recovery and cannot borrow another resident’s private knowledge. | 7 independent |
| P5 · Relationships and groups | Combine P2 plans with P3 session constraints and P4 reliability estimates. Begin with pairs, then group fishing, Cooking and minigame parties. | Autonomous groups recruit, travel, cope with no-shows, settle attendance and release all commitments. | 12 independent |
| P6 · Appearance and conversation | Gear work can start after P2. Connect P3–P5 to permitted facts, ownership and the v1.5 dialogue boundary. | Side-by-side outfit, gear and dialogue histories agree with real simulated possessions and confirmed outcomes. | 8 independent |
| P7 · Independent qualification | Freeze P0–P6, test scale and behavior, inject known faults, compare controls, test GP accounting, prepare blind packets and rebuild cleanly. | An independent source ZIP, reproducible evidence and a separate human scorecard. Report pending reviews explicitly. | 15 independent, 1 human |
| P8 · Integrated acceptance | Wait for the accepted v1.5 package. Compare disposable worlds, test native actions, coin settlement, supported clients, migration, performance and recovery. | An integrated testing patch, full regression matrix, fresh human comparison and written release decision. | 16 host, 1 human |

### First implementation order after approval

1. Define a minimal resident snapshot and a versioned result record. Build the active-time clock and event deduplication before scoring choices.
2. Create the three Catherby residents, a scripted invitation and the four outcomes of interest — successful sale, failed sale, interrupted Cooking and cancelled match.
3. Implement eligibility and deterministic scoring. Make each decision inspectable, including why alternatives lost. Run the same scene with one preference changed.
4. Add just enough history to distinguish the plan, attempt and confirmed outcome. Save, reload and repeat the conversation with changed inventory.
5. Run all 24 checks in P0–P2. Review the replay and fix unexplained behavior before expanding to the remaining systems.

### State and time rules

- **Long-lived state** includes the stable identity reference, base preferences, goal progress, learned estimates, favored gear and a bounded personal history. Key records by world and permanent resident ID. Validate schema versions, preserve unknown data safely and never transfer history by display name.
- **Temporary state** includes active route attempts, draft conversations, unconfirmed invitations and group reservations. Recheck actual host state after reconnect. Do not replay pending speech or issue a purchase again because a save ended mid-action.
- **Initial sizing for measurement** allows one primary and up to three secondary goals, 32 recent events, 12 milestone summaries, 32 learned estimates and eight preferred items per resident. Keep relationship references in the existing social system. Start with a 16 KiB serialized target per resident, measure actual memory separately and revise limits before freezing acceptance. Preserve key milestones when compacting repeated routine events.
- **World open** means the existing simulation clock may advance. A resident can be absent while other residents participate. Respect current session rules. An absent resident receives no activity credit.
- **World closed** means v1.6 gains no elapsed simulation time. A January 1 save reopened on January 7 retains the exact saved v1.6 state before the first active tick. No new mood decay, route learning, market settlement, relationship changes or XP are generated by the gap. Existing host mechanics remain under their current owners.
- **Accelerated tests** advance controlled active-world events. The simulated year and three-year tests exercise running-world behavior. They introduce no offline progression feature.

### How development stays independent

Use a fresh private directory, a mock world, synthetic identities and test-only storage. Treat the completed v1.4 handoff and independent v1.5 package as design references. Keep the simulation offline and code-based, with no model server, external API, downloaded player chat or new background service.

Do not read or modify the other chat’s in-progress source, test worlds, runtime processes, ports, logs, saves or launch settings. Do not change its workload or stop its tests. Use one low-priority worker with bounded batches and checkpoints. Declare memory, CPU and free-memory limits before testing. Pause the v1.6 worker if capacity is tight and defer heavy tiers until the machine has headroom. Use portable JavaScript for the core and compare Node with the Java 11 runtime expected by the project before handoff.

Use stable, separately seeded random streams for each resident and context so a new player entering the world does not silently reshuffle every existing decision. Keep a reproducible failure record with build, seed, snapshot, stimulus, expected result, actual result and trace. Minimize the failing case, fix it, rerun related cases and rerun the complete frozen suite from a fresh copy.

## 5. How we will test realism

**The question is whether a player can tell who made a choice and understand why.** A crowd that behaves identically can look orderly. Random decisions can look diverse. Neither is sufficient. Test individual consistency, population variety, responsiveness to change and correctness together.

### Accelerated workload targets

These are proposed workloads inside the register’s checks. A million simulated events still count as one workload, and a real host test requires its own evidence.

| Workload | Proposed coverage | What to inspect |
|---|---:|---|
| Coin capacity | GP.01–GP.10 for players and bots | Exact balances, conservation of funds, legacy compatibility and safe recovery up to 100T GP |
| Profile generation | 10,000 identities | Stable traits, blended play styles, clean retirement and name reuse |
| Decisions | 5,000,000 | Feasibility, explanations, waits, interruptions and switch frequency |
| Goal histories | 100,000 | Prerequisites, savings, completion, cancellation and resumption |
| Emotional changes | 500,000 | Recovery, persistence, repeated failure and safety overrides |
| Learning | 1,000,000 observations | Knowledge limits, changing conditions and bad information |
| Social development | 100,000 relationships | Trust, consent, repair, newcomers and privacy |
| Group activities | 25,000 encounters | Recruitment, arrivals, cancellations, actual participation and cleanup |
| Appearance | 1,000 matched optional choices | Familiar outfits, required gear, ownership and loss |
| Personal history | 10,000 save/reload cycles | Missing or duplicate events, record growth, compaction and corruption |
| Long-term behavior | 30, 90 and 365 active-world days, then three simulated years | Convergence, retirement, recovery, knowledge drift and storage limits |
| Population | 500, 750, 1,000, 1,250, 1,500, 1,800 and 2,000 residents | Run one tier at a time at three seeds. Distinguish simulated residents from concurrently active players. |

Use fixed reference seeds 19, 83 and 271 for repeatability. Spread the stated aggregate workloads across them unless the register calls for per-seed or per-motivation coverage. Record every seed separately. Use unseen scene families for acceptance and keep them out of development tuning.

### Comparison design and proposed targets

Compare the full model to two controls. The first gives residents identical preferences. The second chooses randomly among legal alternatives at the same decision rate. Match access, resource levels, initial skills, partners, opportunities and simulated time. Reuse random draws where appropriate. Report compulsory choices, blocked alternatives, deaths, opt-outs and single-option cases separately.

| Question | Initial decision rule |
|---|---|
| Do motivations matter? | In 1,000 pairs per motivation, increasing one preference should raise its associated choice rate by at least 15 percentage points. |
| Are residents recognizable without chat? | Match 1,000 later sessions to one of five earlier residents using the same fixed rule. Use activity share, trip length, route preferences, optional switches and social choices. Require at least 45% correct against 20% chance, and 10 points above both controls. Remove identity, chat, gear and spawn clues. |
| Do plans survive a distraction? | At least 90% of eligible interrupted goals should resume within three eligible decisions. Explain exceptions and separately count completed or invalidated goals. |
| Is a mood temporary? | Match remaining HP, resources and legal options. A failure streak should raise strategy changes by at least 15 points versus a neutral control. After the configured recovery period the gap should fall below 5 points. |
| Do residents learn from their own experience? | After repeated losses, exposed residents should choose that method at least 20 points less often than uninformed peers under the same current conditions. |
| Can we detect personality collapse? | For matched opportunities, calculate effective variety as 1 divided by the sum of squared shares across activities or locations. Four equally common choices score four. One universal choice scores one. Investigate drops above 20% against the first comparable interval. Separate special events and forced scarcity. |
| Does the system make progress? | Account for every planned action or wait. Investigate stalls, repetitive invitations, forced variety, and regressions in skill progress or goal completion against the accepted baseline. |

**Zero tolerance** for fabricated achievements, duplicated effects, unauthorized spending, item creation, leaked private memories, forced joins, illegal actions, transferred identities, closed-world progress or lost saves. A high preference score cannot offset any of these. Set the effect thresholds before testing, report numerator, denominator and uncertainty, and retain failed results if a design revision is necessary.

### Human review

Prepare two distinct rounds. P7.10 compares the candidate to the stronger synthetic control selected on development data. P8.12 compares the integrated candidate to the actual accepted v1.5 release on fresh scenes. Use two independent reviewers per round, 60 matched pairs each, ten per setting across skilling, trading, combat recovery, friendships, groups and repeat encounters.

Randomize sides per reader. Begin with actions only, then reveal the conversation and ask whether the explanation fits. Record preference, ties, the first implausible moment and disagreement. Score the final preference once per pair per reader. Give a win one point and a tie half a point. Divide by 120 judgments per round. Proposed targets are at least 65% overall and at least 50% in each setting. Keep all ties and silences. Report in-game sessions separately. If no people have reviewed the build, leave those rows unrun.

## 6. What happens after v1.5 is accepted

1. **Freeze the real target.** Record package and client fingerprints. Confirm the owners of decisions, social state, activities, speech, time and persistence. Fail safely on an unknown hook or target.
2. **Compare matched disposable worlds.** A uses unchanged v1.5. B installs the adapter with v1.6 disabled. Require parity before continuing. Then observe proposals without committing them. C enables v1.6 with one owner for each side effect. Keep databases and ports separate.
3. **Test actual gameplay.** Repeat the Catherby pilot, the eight v1.3 social systems, all ten v1.4 systems and paths across all 24 skills. Rerun the 69 v1.5 independent tests, then repeat affected cases on the integrated host. Compare chat reasons, real movement, ownership, XP and rewards with the ledgers. Verify the supported client and accepted Client V4 when available.
4. **Verify persistence and performance.** Test old saves, interrupted writes, reconnects, disabled behavior and recovery. Compare live tick times, queue delay, memory, active counts, errors and disconnects against A under matched loads. Use the accepted host’s performance budget. Separate actual endurance evidence from accelerated simulations.
5. **Qualify a clean testing patch.** Verify clean and repeat installs, incompatible target rejection and both software and world restoration. Repeat affected tests and defect cases on the final build. Conduct the real-baseline human review. Record unresolved evidence, including unavailable clients or unscheduled real-time tests, before any release decision.

### Planned handoffs

| Stage | Contents |
|---|---|
| After P2 | Three-resident replay, traces, sample answers and results for the first 24 checks |
| After P7 | **Living-World-Cognitive-Bots-1.6-Independent.zip** with portable source, synthetic runner, fixtures, manifest, evidence, defect history, blind review packets and integration instructions |
| After P8 | **Living-World-Cognitive-Bots-1.6-Integrated.zip** as a testing candidate with compatibility checks, install and recovery instructions, comparisons, regression evidence and release status |

The two ZIP names are future deliverables. This plan creates neither build. The v1.6 register contains **74 independent checks, two human reviews and 16 integrated-host checks**. Existing regression suites are additional workloads within these checks. A testing candidate can remain under review until the evidence is complete. Publishing, changing the launcher and starting an extended endurance session are separate decisions.
