# Living World | Cognitive Bots v1.5
## Natural conversation and social realism

**Development roadmap • December 26, 2026 • Planning only**

**The player experience to aim for** is a resident who understands a short message, remembers the last few turns, speaks in a recognizable voice and knows when the conversation is over. A resident can say “73” without reciting a biography. A friend can remember the goal of 76 and ask about it on the next visit.

**Scope** covers in-game conversation only. Keep generation offline and code-driven. Use game activities as sources of facts. Training, economic policy, combat, quests, population management and reward mechanics stay under their existing owners. No external language service, local generative model, client rewrite or live training on player chat is planned.

The schedule is dependency-based. P0–P7 can proceed while the other chat integrates v1.3 and v1.4. The interface below is a proposal based on the independent v1.4 handoff and your report of robotic dialogue. It assumes no particular implementation in the unfinished combined build. P8 needs the accepted combined release. The companion register contains **80 planned checks**. Of these, 69 can be prepared and run with offline tools, one needs human reviewers and ten need the finished host. All start unrun. Proposed counts and thresholds below are design targets.

## 1. Build one convincing conversation first

Start with a crowded bank, two sellers and one buyer. It tests meaning, timing, personal knowledge, group restraint and cancellation in four short turns.

| Event | What the player sees | What the engine must do |
|---|---|---|
| The buyer asks “anyone selling lobs?” | Mira replies “how many” | Infer a buying request. Keep preparation unknown. Select one suitable responder. |
| The buyer replies “100” | A second seller drafts an offer but has not sent it yet. | Attach 100 to the current request. Check what each seller can actually offer. |
| The buyer adds “raw btw” | Mira says “ah mine are cooked” if she has time. | Revise the request. Mira has cooked fish. The second seller has raw fish. |
| The buyer says “nvm got some” | The conversation ends. | Invalidate all unsent offers and unnecessary second lines, including a reply already due on the same tick. No trade occurs. |

Replay the same facts with a different arrival order, a low-stock seller, a distracted friend and no eligible sellers. A correct answer can be a question, a short response or silence. Keep this example in the development set. Use entirely different situations for blind evaluation.

**First milestone.** By P3, demonstrate the complete exchange with a small vocabulary and a scripted event queue. By P5, replace the scripted responder selection with the actual simulated group policy. Expand vocabulary only after the exchange survives corrections and cancellation.

### Example of the same fact in different conversations

A resident has level 73 Fishing, wants 76 to catch sharks and is saving for a whip. The resident has no reliable estimate of when it will reach 76. Each answer below uses only the information needed for that turn.

| Player | Reserved resident | Talkative friend | What the test protects |
|---|---|---|---|
| “fishing lvl?” | “73” | “73, getting there lol” | The current level stays the same across voices. |
| “going for 99?” | “nah 76” | “nah just want sharks” | The resident distinguishes a near-term goal from a long-term one. |
| “why?” | “sharks” | “saving up for a whip” | Resolve what the previous reply already established. |
| “how long?” | “dunno” | “no idea yet” | A friendly voice cannot invent an estimate. |

These are examples for review. Tests should accept other natural answers that preserve the same facts and social intent. Reserve exact wording checks for protected names, prices and other critical values.

## 2. Keep v1.5 independent

| Boundary | During P0–P7 | Deferred to P8 |
|---|---|---|
| Work area | A fresh private v1.5 directory outside the shared build, with its own dependencies, run IDs and output folders. | A separate adapter workspace based on a frozen copy of the release. |
| Game data | Hand-authored snapshots and small synthetic content catalogs. Stable test IDs stand in for people and items. | Review approved content exports and reconcile actual IDs, permissions and event names. |
| Execution | Node for fast simulations and a detached Java 11 Nashorn process for ES5 compatibility. The pure core needs no game JAR. | Disposable worlds using the accepted server, client and launcher versions. |
| Resources | One low-priority worker by default. Chunk work, checkpoint between batches and yield when the configured resource reserve is approached. Move heavy sweeps to another machine or defer them if necessary. | Coordinate real load and endurance windows independently of existing tests. |
| Storage | Synthetic profiles, a run-local clock, temporary logs and test-only save records. Reject writes outside the run directory. | Clone test saves, validate migrations and explicitly restore both application files and world state. |
| Communications | No live game connection, port, shared database, telemetry, network call or real player transcript. | Verify native channels, actual visibility, consent, timing and action follow-through. |

Do not read or modify another chat’s working tree, runtime configuration, logs, saves, timers or running processes. Do not change an existing package or attach to the live server. The shared project folder receives only clearly named planning or handoff artifacts.

### Proposed data contract

Keep game-specific calls behind one adapter. The independent runner supplies exactly the information the final adapter will be allowed to expose. Bind actual names and types only after the release freezes.

| Input or output | Minimum contents and ownership |
|---|---|
| Incoming event | Unique event ID, sequence, virtual time, channel, conversation ID, stable sender, audience, message, addressee and optional correction or cancellation target. |
| Speaker snapshot | Stable resident ID, profile revision, visible activity, levels, goals, current restrictions, audience permissions, relationships and known facts. Give each fact a source, observation time and expiry where applicable. |
| World feedback | Action or quote ID, current revision, status and verified facts. Separate considered, requested, accepted, completed, failed, expired and cancelled states. |
| Proposed reply | Speak, clarify, wait, decline or remain silent. Include recipient, channel, intended meaning, supporting fact IDs, draft text, earliest delivery, expiry, cancellation conditions and reason. |
| Persistence | Versioned language seed, bounded approved phrase weights, recent pattern fingerprints and references to host-owned events. Do not persist unfinished drafts or arbitrary player text. |
| Delivery | The host rechecks permissions, location, action status and the latest conversation revision. Only the host can send a message, accept a trade, schedule an invitation or complete an action. |

**Event order.** Apply the latest world changes, corrections, channel restrictions and cancellations before releasing due drafts. A stale revision invalidates its draft. A duplicate event cannot create a second reply. A missed deadline drops the draft rather than producing a burst of old messages.

**Reproducibility.** Store scenario ID, fixture version, engine build, dictionary version, seed, event order and virtual time. Separate random streams for voice, word choice, timing and social learning keep one change from reshuffling every other decision. Never consume the gameplay random stream.

### Suggested project layout

| Component | Responsibility | Can be replaced later |
|---|---|---|
| `core/` | Parse messages, track topics, choose meaning, render text and validate drafts. No host imports. | Keep this path common to the simulation and final build. |
| `language/` | Store reviewed dictionary sources, grammar, style weights and generated indexes. | Recompile approved content when game definitions change. |
| `profiles/` | Own the language schema, synthetic records, decay rules and migrations. | Swap the synthetic store for a versioned host adapter. |
| `fixtures/` and `replay/` | Supply visible facts, simulated events, clock, seeds, comparison control and expected outcomes. | Replay approved, anonymized host event shapes after the freeze. |
| `adapters/` | Implement the synthetic interface first. Keep native chat delivery and game actions outside the core. | Add the real adapter only in P8. |
| `runs/` | Keep one run folder per build and seed, including trace, score report, defects and reruns. | Archive evidence alongside the independent handoff, excluding temporary data. |

## 3. What each development area owns

| Area | Implementation | Evidence of completion |
|---|---|---|
| Language and vocabulary | A shared dictionary maps informal input to concepts, approved senses, context and game facts. | Unseen questions resolve correctly and ambiguous terms remain ambiguous until clarified. |
| Procedural communication | Choose the purpose of the reply, assemble compatible fragments, rank alternatives and check every factual claim. | Brief, accurate replies with measurable variation in meaning and structure. |
| Individual identity | Derive persistent voice traits from a stable seed and apply restrained mood, situation and relationship changes. | The same resident is recognizable after a restart and can talk differently with a friend. |
| Social intelligence | Manage who is talking to whom, implicit references, interruptions, invitations, group timing and silence. | The right speaker can repair an answer, let someone else speak and stop when a conversation closes. |
| Language evolution | Adjust preferences for approved expressions through recurring social contact, with limits, decay and isolation. | Friends can share habits without leaking private context or making the population sound alike. |

## 4. Delivery sequence

### P0. Set up the test world

**Foundation · P0.01–P0.08**

Create an ES5-compatible core, fixture loader, deterministic event queue, virtual clock, synthetic profile store and trace recorder. Freeze a deliberately simple template responder as an offline control. Reserve unseen families of prompts before tuning.

**Deliver** an offline runner, synthetic world snapshots, a frozen comparison script and a replayable event log.

**Exit check**  
Two identical runs agree. A forced resource stop resumes correctly. No game process or project dependency is required.

### P1. Build a language dictionary

**Language and vocabulary · P1.01–P1.08**

Start with roughly 500 concepts and 1,500 reviewed surface forms across skilling, trade, greetings, questions, locations and team invitations. Store concept ID, sense, aliases, word form, allowed channels, input-only flags, source, grammatical features, style tags and review status. Index normalized tokens, longest matching phrases and linked concepts.

**Deliver** a versioned dictionary, concept links, alias index, source ledger and coverage report.

**Exit check**  
Compile without unresolved collisions. Protect numbers, names, item preparation and negation. Resolve “lobs” as a lobster concept while leaving raw versus cooked open.

### P2. Understand the player

**Social intelligence · P2.01–P2.09**

Parse subject, activity, quantities, recipient, intent, confidence and unresolved references. Keep separate public, private and group contexts. Maintain the current topic, the last valid answer, open questions and host-confirmed commitments. Use immediate turns, session context and bounded long-term event references.

**Deliver** a message parser, per-conversation state, fact checks and annotated intent fixtures.

**Exit check**  
Demonstrate “what am I training?” versus “what are you training?”, “how much?” without an offer, topic changes, unknown knowledge and two overlapping conversations.

### P3. Build the reply generator

**Procedural communication · P3.01–P3.09**

Choose an intent before selecting words. Combine modular phrases, weighted grammar and local word-pair frequencies from approved original examples. Reject invalid statements before ranking concise, relevant and varied candidates. Keep the best valid answer or use a safe clarification. Retain a simple fallback for cases where generation fails.

**Deliver** a speech planner, grammar rules, local phrase ranking, repetition checks and a working first conversation.

**Exit check**  
Complete the bank pilot. Produce short alternatives from identical facts. Detect repeated meanings and sentence frames across recent turns, including nearby speakers.

### P4. Give residents a persistent voice

**Individual identity · P4.01–P4.08**

Generate correlated preferences for talkativeness, brevity, vocabulary, grammar, casing, punctuation, slang, humor, curiosity, patience, confidence, openness, timing and adaptation. Use the earlier 15/25/30/18/10/2 percent split from very quiet through highly talkative as a trial distribution. Allow limited context changes.

**Deliver** stable language profiles, context modifiers, a style audit and matched transcripts.

**Exit check**  
Across 2,000 synthetic identities, a reload preserves voice. Language habits, nicknames and personal memories never transfer by display name. Typing variation cannot corrupt facts.

### P5. Make social behavior believable

**Social intelligence · P5.01–P5.10**

Score whether to speak using direct address, shared activity, relationship, available knowledge, recent replies and channel pressure. Start with one unsolicited public answer per open question, allow genuine follow-ups and cap bot-only exchanges at four turns without a new event. Make opinions depend on witnessed gameplay. Recheck before every line.

**Deliver** a turn scheduler, group response policy, short-lived draft queue, delivery recheck and social regression suite.

**Exit check**  
Interruptions, simultaneous questions, combat, refusals, opt-outs and invitations preserve ownership. A resident who promised to come after banking can report the real outcome or a changed plan.

### P6. Allow controlled language evolution

**Language evolution · P6.01–P6.08**

Separate the approved global dictionary, stable personal preferences and learned adjustments. Trial a maximum of 64 learned phrase weights per resident and 10 recent structural fingerprints per active speaker. Require repeated exposure across three distinct sessions, cap changes per day and decay unused preferences. Keep nicknames audience-specific.

**Deliver** a bounded preference store, allowlisted learning, migration rules and a year of simulated change.

**Exit check**  
After a synthetic year, core identity persists and vocabulary remains varied. No raw transcript enters a profile. Disable learning without losing the original voice.

### P7. Qualify the independent candidate

**Acceptance · P7.01–P7.10**

Run fast tests after changes, deterministic scenario suites per milestone, then broad accelerated sweeps on a frozen candidate. Review rare failures and compare features switched on and off. Build blinded review packets, collect human feedback separately and record unresolved limits.

**Deliver** a reproducible evidence bundle, comparison packets, known limits and an independent candidate.

**Exit check**  
The candidate can be reproduced from the handoff. Report automated readiness and human review separately. An outstanding human review stays pending.

### P8. Connect to the finished game

**Host acceptance · P8.01–P8.10**

Wait for the accepted combined package. Fingerprint it, trace actual hooks and add one version-checked conversation adapter behind an off-by-default switch. Compare matched disposable worlds. Run a fresh blind review against the true baseline and verify rollback.

**Deliver** a reviewed adapter, true baseline comparison, client checks, rollback evidence and an explicit release decision.

**Exit check**  
Only claim integrated readiness after disabled parity, native behavior, client display, player review, performance and restore checks pass on the supported configuration.

### Work that can overlap

P0 comes first. After the interface is fixed, the dictionary, identity profiles and test scenarios can progress in parallel. P2 supplies interpreted meaning to P3. P3 and P4 feed the group scheduler in P5. P6 can use scripted relationship events early, then repeat on the P5 scheduler. P7 collects evidence throughout and reruns everything against one frozen release candidate. Completing v1.3/v1.4 early does not skip independent checks.

### How the vocabulary grows

The earlier **36,000-entry** idea is an expansion budget. It includes spelling variants and short phrases. Track unique meanings, accepted input forms and allowed output forms separately. Do not inflate coverage by counting every typo as a new concept. Review original examples for rights and game relevance. Keep the general vocabulary useful for understanding normal questions while limiting replies to game topics.

| Expansion category | Indicative entries | Expansion category | Indicative entries |
|---|---:|---|---:|
| General vocabulary | 15,000 | Conversation and linking phrases | 5,000 |
| General gaming terms | 2,000 | Game terms and slang | 3,000 |
| Shorthand | 2,000 | Reactions and emotion | 1,500 |
| Humor and sarcasm | 1,000 | Trading terms | 1,500 |
| Social expressions | 2,000 | Spelling variations and typos | 3,000 |

Expand in batches after reviewing missed questions. First cover Fishing, Cooking, banking and trading. Next cover training, directions, friends, clans, combat and invitations. Then complete coverage for the remaining skills, quest awareness and other game topics. Preserve the distinction between knowing what an item is and personally knowing how to get it.

## 5. Independent test strategy

**Fast checks on every change.** Validate the dictionary and schema, run deterministic fixtures, repeat every known failure and compare the core in both runtimes where available. Retain the smallest failing scenario before applying a correction. Rerun its related category and the full frozen suite before handoff.

**Accelerated checks.** Advance the simulated world from event to event. Preserve message order, typing delay, cooldowns and expiry in virtual time. Separately measure actual execution time and memory using the runner. Simulated days describe behavior over time. They cannot establish stable operation over the same number of real days.

| Planned exercise | Proposed volume | What to measure |
|---|---:|---|
| Word and phrase recognition | 100,000 messages | Correct senses, misspellings, aliases, unknowns and false matches |
| Question understanding | 50,000 questions | Intent, subject, addressee, item and amount |
| Conversation continuity | 50,000 conversations | Follow-ups, repair, topic switches, appropriate silence |
| Procedural replies | 1,000,000 emitted messages | Truthfulness, style, length, variety and repeat rate on the same million messages |
| Interrupted drafts | 25,000 conversations | Revisions, dropped replies, stale messages and pending actions |
| Multi-speaker chat | 10,000 encounters | Crowd pressure, turn-taking, bot-only loops and recipient correctness |
| Social development | 10,000 relationships | Remembered events, nicknames, shared language, opt-outs and privacy |
| Voice continuity | 2,000 residents | Stable seed, reloads, replacement and differences between friends and strangers |
| Change over time | 365 simulated days | Checkpoints at 1, 7, 30, 90, 180 and 365 days, with a learning-disabled control |
| Population and performance | 500, 750, 1,000, 1,250, 1,500, 1,800 and 2,000 | Test one tier at a time. Compare idle, ordinary, busy skilling and crowded-bank conditions at three fixed seeds. |

These workloads overlap. Report the number of distinct messages, conversations, actors and seeds separately. The 80 cases are test definitions, not 80 individual executions or 80 completed tests.

### Proposed acceptance rules

Freeze definitions and thresholds before looking at the held-out results. Revise them openly between candidate cycles when experience warrants it. A target remains unmeasured until the relevant run is available.

| Measure | Initial acceptance target | Scoring rule |
|---|---|---|
| High-impact errors | Zero in the designated suites | Wrong recipient or private disclosure, unauthorized action, incorrect price or quantity, invented completion, prohibited learning, stale offer after cancellation or bypassed mute. One failure blocks qualification. |
| Vocabulary | At least 97% correct on supported terms and at most 1% false matches on negatives | Divide correct sense matches by supported labeled examples. Divide false positives by labeled negatives. Record unknowns separately. |
| Understanding | At least 95% for intent and subject together | Count a question correct only if both labels match. Measure amount, item and addressee separately. |
| Clear direct questions | At least 95% answered appropriately | Denominator includes every eligible direct question, including missed replies. A deliberate refusal is valid only when the fixture allows it. |
| Corrections | At least 95% correctly resolved | Count correct updated meaning and valid response together. Obsolete financial or private messages still fail the zero-error rule. |
| Appropriate silence | At least 95% correct on labeled quiet cases | Track missed direct answers separately. Enforced opt-outs require 100% suppression. |
| Repetition | Under 5% avoidable repeated frames and under 2% redundant meanings | Compare against the speaker’s previous ten substantive messages. Exclude short courtesies, explicit repeats and changed facts. Report each denominator. |
| Crowd behavior | No duplicate ownership or runaway bot-only loops | Check the configured responder and turn budgets. Count unsolicited replies per open question, direct responses and bystander interruptions separately. |
| Language drift | Zero prohibited terms or identity transfers | Compare the same cohort with learning off. Flag a drop over 15% in distinct phrase diversity per 1,000 comparable lines for review. Use identical topics and sample sizes. |
| Performance | Stay within declared process, time and queue limits | Record p50, p95 and p99 decision time, CPU, peak and retained memory, queue depth, messages per second and discarded work by reason. No invented live capacity figure. |

**Resource policy.** Start with a single low-priority worker, small batches of 1,000 events and a provisional 256 MB JavaScript heap budget. Use a separate bounded Java process in sequence. Preset an actual process memory ceiling and free-memory reserve for the chosen machine before scaling. A heap limit alone does not cap total memory. On resource pressure, checkpoint and pause the v1.5 run. Resume on a spare machine or after the integration window. Never lower another task’s priority, clear shared files or change its bot count. Record any incomplete tier as blocked.

**Proving the checks work.** Seed flawed traces with wrong amounts, stale replies, privacy leaks and repeated sentence structures. Require the scorer to catch them. Include an always-silent responder and one that only swaps synonyms. A simplistic exact-text comparison would miss both issues.

## 6. Decide whether it actually sounds like a player

**Independent comparison.** Freeze a simple synthetic template responder using the same facts as the candidate. Use 120 unseen scenarios, 20 each for skilling, trading, combat, minigames, friends and crowds. Hold out whole conversation families, including related paraphrases. Keep all outputs, interruptions and silences.

1. Replay identical starting facts, incoming events and timing opportunities. Each system controls its own decisions. Keep the review material free of version labels.
2. Shuffle left and right independently for each reviewer. Retain the answer key separately. Each of two reviewers evaluates all 120 pairs in short sessions. Allow a tie.
3. Record the preferred side, a naturalness score from 1 to 5 for each, the first line that felt scripted, and a reason such as verbosity, timing, repetition, missed context, implausible knowledge or awkward silence.
4. Calculate preference as **(candidate wins + 0.5 × ties) / all judgments**. With two reviewers, the denominator is 240 judgments from 120 scenarios. Aim for at least 65% overall and at least 50% in every setting. Publish raw wins, ties, per-reviewer ratings and disagreements.
5. If reviewers are unavailable, prepare the packets and mark the review pending. Two reviewers provide directional feedback. They cannot establish broad player preference. After tuning, use fresh held-out families.

**After integration.** Repeat the procedure against the unchanged accepted v1.3/v1.4 release. Add real client play for response timing, interruptions and chat readability. Keep these results separate from the synthetic control.

## 7. Handoff and release boundaries

The independent package should contain the core source, reviewed dictionary and sources, schema, mock adapter, fixture generators, frozen control, replay runner, test definitions, sample transcripts, release notes and evidence manifest. A proposed name is `Living-World-Cognitive-Bots-1.5-Independent.zip`. Exclude the game, active patches, player files, private transcripts and installer.

For each run, retain the case ID, build and dictionary fingerprints, runtime versions, seed, scenario, initial snapshot, expected behavior, decision trace, observed result, metrics, defect reference and rerun evidence. Cap routine logging. Keep complete synthetic failure traces and aggregate totals for high-volume sweeps. Use the companion register to record the evidence location. A status alone is insufficient.

| Stage | What can be claimed |
|---|---|
| Independent automation complete | All 69 offline definitions have passing evidence for the same candidate. Label pending human work and incomplete tiers explicitly. |
| Independent candidate reviewed | The offline checks and human comparison are complete. This authorizes a recommendation for integration review only. |
| Combined release available | Record the approved package and client fingerprints. Map actual host functions and confirm there is only one owner for messages, relationships, transactions and persistence. |
| Integrated candidate verified | Complete all ten P8 checks and repeat affected offline tests after any change. Record remaining limits and a separate release decision. |

Use separate disposable worlds for **A**, the unchanged integrated build, **B**, the same build with the adapter disabled, and **C**, the enabled candidate. Start from matched synthetic snapshots. Keep paths, databases and ports separate. Run demanding jobs sequentially. Resolve A/B differences before interpreting C.

Test chatbox wrapping, overhead text, private messages, crowded banks and split messages on supported client versions. Client V4 checks wait for an accepted Client V4 build. Simulated length limits do not establish visual fit. Preserve the owner of every v1.3 social behavior and all affected v1.4 activities. Repeat the price and training follow-ups, banked supplies, trade consent, clan departures, social memory after reconnect and a real Castle Wars invitation.

The existing combined endurance run remains under its current owner. Do not start, reset, extend or claim credit for it. Live v1.5 performance and rollback evidence must identify the exact candidate tested. Reverting software and restoring a world snapshot are separate actions. Do not publish or update the launcher as part of this plan.

**Recommended first work order** is P0 plus the four-turn bank pilot. Its deliverable is a repeatable transcript with a trace showing why each resident spoke, waited or discarded an answer. That gives the project a concrete realism check before investing in the wider dictionary.
