# v1.6 · Integration handoff

## Boundary of this delivery

Use the independent code as an input to phase 8. Never overlay this directory on an installed game or import its generated accounts. All examples assume trusted synthetic world observations. No server bindings, private data, game assets, previous releases, launcher changes or client binaries are included.

Load **core/gp.js**, **core/groups.js**, **core/history.js** and **core/mind.js** in that order in a private script context. The only exports are LWGP, LWGroups, LWHistory and LWMind. The standalone test uses Node's VM with external variables unavailable and a separate Java 11 script engine. No module starts a timer, opens a socket, reads the wall clock or writes a save.

| System | Adapter interface | Authority and failure behavior |
|---|---|---|
| Motivations | LWMind.create(world, id, seed), restore(record, world, id) | Bind to a permanent world and character key. Resolve display names externally. Reject unknown schemas before use. |
| Ambitions | assign, nextStep, receipt | One primary and three secondary goals. The caller supplies verified progress and prerequisite availability. Save or wait on a blocked chain. |
| Choice | rank, check, outing, resume | Filter before scoring. Offer at most one plan. Revalidate at execution. Discard expired or superseded offers. Keep tickets transient. |
| Emotions | feel, advance | Ten bounded dimensions. Advance to the current open-world tick first. Pass a single bounded hint to the voice owner. Never apply its effect twice. |
| Routines | rehearse, session, schedule | Observe completed routes and habits. Request a time only within an existing session window. No second login scheduler. |
| Experience | observe, estimate | Store up to 32 local estimates. Value is a normalized signal from -1 to 1. Positive risk, cost, effort and crowding penalize a method. Tips require a permitted attributed source. |
| Relationships | LWGroups.rate, rank | Apply directed patches only if the social owner confirms the expected revision. Ask the host for current blocks and consent at every step. |
| Organization | LWGroups.create, open, step, dispatch | One coordinator per world. Interpret travel, invitation and start requests through their existing owners. Never count an accepted invitation as attendance. |
| Equipment | LWHistory.prefer, chooseGear, confirmGear, offer | Pass only owned, usable and compatible equipment and the mandatory slot requirements. Commit only after a confirmed host change. |
| Personal history | LWHistory.record, latest, propose, revalidate, forget | Keep 32 recent events and 12 milestones with the first pinned. Apply channel, viewer, bond and expiry checks. Withhold disputed history until reconciled. |

## Example host cycle

1. Load the matching world, resident and schema. Check the authoritative retirement registry and use fresh keys for replacements. Shields around storage must verify the envelope and sequence counters. See **tests/recovery.cjs** for a synthetic example.
2. Convert the server's active clock to integer seconds. Never derive a balance, renewal, emotion, memory age or activity tick from a gap while a world was closed. Advance only when the host supplies an active-world event.
3. At a task boundary, use the snapshot and option shapes from **tools/scenes.cjs**. Supply unique action IDs, explicit eligibility, safety, travel, costs, current supplies, reserves, consent and remaining session time. The host must compute legal targets and validate all movement. Missing or stale information should defer to the existing planner. No goal creates funds.
4. Supply current verified goal progress, approved trust and activity metadata. Use rank for a request. Keep mandatory survival logic with the host. Before accepting a proposal, refresh the snapshot and check its expected revision, expiry, prerequisites and actual cost. The host alone executes an action. A queued invitation, dialogue draft or purchase cannot be revived from a resident save.
5. Assign a unique event ID and an increasing sequence number to each authoritative transition. Reuse the same sequence for retries. An accepted action is distinct from its outcome. Deliver evidence to the applicable stores in order. Each component uses its own high-water mark. Reject conflicts and reconcile against the authoritative ledger. The host must not assign a fresh sequence to a replayed effect.
6. Offer only permitted intent or facts to v1.5. Revalidate the message context, subject, audience, current ownership and revisions immediately before delivery. Retain one speaker selection, cooldown and delivery path. Discard drafts and transient commitments on disconnect. Preserve goals and learned evidence. A resident may stay silent.

## Money contract

Apply the inclusive **100,000,000,000,000 GP** cap to each human or bot in one world. Count the pouch, inventory coins, bank coins, escrow at the locked offer price and proceeds awaiting collection exactly once. Outstanding rejected rewards remain at their source. Item resale value is excluded. The simulator spends from the pouch after reserves. A larger capacity grants no GP. One loose stack retains a 2,147,483,647 maximum in the fixture. Confirm actual slots, prices, currencies and ownership rules on the host.

The portable model validates exact nonnegative integers and canonical decimal strings before arithmetic. All individual amounts and bounded intermediates stay within the exact integer range of both engines. The GP model uses decimal summation for totals larger than that range. The Java 11 verifier independently uses checked signed longs and BigInteger. When integrating, retain the actual MoneyPouch as authority and widen narrow monetary fields to checked signed 64-bit values where required. Never serialize GP through an incompatible packet or use a client-displayed rounded figure for settlement.

Use the same ledger revision to validate payer, payee, item and storage space, escrow release, fees and capacity together. Store receipts in the same durable transaction. Rejection must leave both parties' property unchanged. Preserve non-rejectable rewards as claims at the source. Synthetic receipts in LWGP are an in-memory reference journal. Supply durable deduplication and audited compaction on the host. A character's resident record is separate from the economy journal and social store.

## Phase 8 sequence

- Fingerprint the accepted v1.5 release and supported clients. Preserve recoverable software, world and balance backups. Work only on disposable copies with their own storage and ports.
- Compare unchanged baseline, adapter disabled, observation only, and enabled modes. Confirm disabled parity, no duplicate owners and no new writes in observation mode. Use genuine login, logout, restart, interrupted saves and rollback. Block incompatible downgrades before altering the original.
- Recheck all eight social systems, ten activity systems, 24 skills, 69 language checks, native Catherby behavior, economy, group attendance and effects. Confirm real queue tiers and capacities instead of importing synthetic thresholds.
- Run GP.07–GP.10 on the authoritative server and supported clients, including Client V4. Verify PIN masking, private inspection, exact confirmations, formatting, owner-only refresh, access restrictions and reconnect. Check pickups, death, shops, bank, trades, rewards, auctions and cancellations.
- Measure real tick time, queue depth, memory, session impact and client behavior. The synthetic burst rate gives no live concurrency guarantee. Complete the separate human rounds and the clean installation and recovery checks. Record a release decision based on that evidence.

## Interpreting the evidence

Seeds 19, 83 and 271 are fixed. The recognition task matches later behavior to one of five anonymous summaries. It uses activity and route shares, average trip duration, switching and social choices. The two controls share legal choices and draws. One keeps shared utility and equal preferences. The other chooses by a random draw. Controlled choices with deliberately distinct preferences can make this task much easier than real player observation. The development control with higher recognition is used for blind review, with uniform as the tie-break.

The long-run test samples a daily decision for present residents across 1,095 active days. It uses scheduled replacements and absences, and separates forced scarcity from ordinary opportunities. It does not simulate every server tick. Rates in the JSON use Wilson intervals where supplied. Paired deltas use approximate 95% intervals for the matched difference. Treat these as descriptive summaries. Repeated decisions from the same residents need not be independent. Human judgments and live player feedback remain open.

One worker processes bounded batches below normal priority. The declared limits are 256 MiB for the Node heap, 640 MiB sampled process memory, at least 4 GiB free memory, 60 seconds per tier/seed/condition and 10 seconds to drain the last batch. The Java check runs separately with one active processor and a 256 MiB heap. A low-memory condition pauses execution. A persistent shortage stops the attempt and preserves the previous checkpoint.
