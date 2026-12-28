# Cognitive Bots 1.6 integration record

This is a private Windows test build. It combines the accepted v1.5 server with the v1.3 social rules, v1.4 activity systems, v1.5 conversation engine and the v1.6 individuality and GP work. Start with INSTALL.txt. The status of each original requirement is in Test register.html. The independent handoff under Source/Integration/input is a dated reference. Its original planning labels do not describe this build.

## Build identity and custody

The handoff measured 270,210 bytes. SHA-256 was 127007495605a807bafa3f8d86a0a20a456277862725fa53cc132edcd54d08a7. The accepted v1.5 package was de58baa2aad53c33b662b150bc9c6a09920009cae0956344bfd4d1ad02582935. The reference V3 server was 7131da562f9693b730fa8e5fc5cfc4f0d1d8b416e07f6d561c70dce32abd80d5. The V4 R2 test package was 449c6332e34c93bc3dcd9951347a93fbd345b9898e85fad6a6ea643e5162cb25.

The qualification server C3 was 10fb680145a075d1dda33d983a1d9c375c6c1f388d7a909500aed7788d557691. Its Autonomy11.js was 40101870d3dcc439affa2f9716813df4912e686591d94fab80b3d72c4f96c18f. The installer rebuilds JARs from the selected pair. ZIP metadata and preserved V4 code affect whole-file hashes. The installer checks full entry catalogs and the required target changes. See reports/Clients16 and reports/freeze.json.

A separate, hash-verified local backup covered the 0.2.8 build 2 launcher, settings, two worlds and saved characters. Only aggregate counts accompany this ZIP. Personal worlds supplied no simulation state. All destructive tests used disposable files. No public repository, launcher release or active Client V4 workspace was changed.

## What changed

| Area | Integration and limits |
|---|---|
| S1. Motivations | The open world receives a persistent key. A resident's canonical account name and creation day seed twelve preferences. The host reserves names and keeps absent residents. Do not manually recycle names or edit individual keys. Identity, schema, order and counter checks guard restore. |
| S2. Ambitions | One primary objective and up to three secondary goals cover training, savings, equipment, supplies, company and games. Progress comes from observed levels, funds and verified actions. Unproductive plans can give way to another goal. A savings milestone is historical, not proof of present buying power. |
| S3. Decisions | The host filters skills, races, group commitments, recovery, unsafe combat and quest access first. The ranking uses current supplies, recent purchase amounts, cash reserve, commitment, uncertainty and available session time. A low reserve favors gathering. The v1.4 planner retains its fairness and legality checks. A forecast cannot charge the player. |
| S4. Emotion | Success, repeated work, setbacks, damage, deaths and company affect ten bounded, decaying values. A small part of the effect adjusts warmth and brevity. Only active-world seconds advance the model. |
| S5. Routines | Successful routes, familiar booths, work and companion habits affect preference. Familiar banks must be present, nearby and close in distance to the nearest alternative. Repeated approach attempts fall back to the ordinary route. Session margins defer discretionary plans to the existing login and departure scheduler. |
| S6. Learning | Self-observations cover supply failures, successful XP, route outcomes, effort, nearby activity, cost or income relative to the purse, danger and cooperation. A past quote expires. It does not guarantee stock or profitability. Advice and raw player text never become trusted market facts. |
| S7. Relationships | The existing social system keeps friendships and permissions. Bounded directed records add team, mentoring, trade, attendance and competitive experience. A verified breach affects the appropriate trust record. Name lists, balances and private scores stay out of public answers. |
| S8. Groups | Nearby residents can recruit locally for Fishing and Cooking or coordinate interest in Castle Wars, Fishing Trawler and the available Pest Control tiers. Invitation and acceptance differ from attendance. The coordinator can try alternates, then hands membership to existing circles or admission rules. There is no forced grouping or reserved team slot. A party may split if a queue fills. |
| S9. Attachment | Owned and usable equipment, remembered weapons, color preferences and savings affect optional gear upgrades. Mandatory slot rules stay with the game. The host checks inventory, bank and equipped items before recalling a missing favorite. A purchase does not equip an item. |
| S10. History | Goal attempts, changes, cancellations, settled activity, sales, purchases and losses are distinct. Histories keep up to 32 recent records and 12 milestones. Recollection looks up verified events and rechecks actual possession before delivery. The bot declines to name an arbitrary item from a mixed basket. |

## Conversation and economy

Personal questions go through the same 36,000-entry vocabulary, context, permissions, speaker selection, delay, final delivery and memory commit as existing dialogue. No network inference or subscription is involved. The dictionary recognizes game terms and phrasing. It is not a promise of 36,000 distinct replies. Unrecognized questions can reach the previous conversation owner or receive silence. The generated replies and preferences are bounded, code-based choices.

The inclusive individual limit is 100,000,000,000,000 GP. The native money service combines the pouch or resident cash, loose coins, bank, trade escrow and exchange rights, and applies checked long operations. Existing physical stacks and individual orders keep their original limits. A player may need several operations. The complete flow, locks, pending payment recovery and transaction limits are in reports/Money/Native-GP.md. A saved GE credit can be claimed with ::claimcoins after making room. Do not move individual character files or downgrade a played world in place.

The v1.6 behavior switch takes the JVM property -Dlivingworld.individuality=off, observe or on before startup. Default is on. It also respects the existing cognitive setting. Observation collects diagnostics on a temporary model. It cannot publish a new profile, action or line. Switching off leaves all GP checks and saved profile data intact. The launcher does not need a new screen.

## Additional Construction exercise

The isolated return-to-house exercise in reports/Construction uses the native build and removal handlers with repeated visits, real supply limits, ordinary purchase fees and a staged change in what the bot sells. The scripted trial confirms that buying supplies and resuming work can succeed after a market fills. A player can still see delays when a resource or buyer is absent. This is one accelerated example, not proof of level 99 or autonomous recovery from every shortage.

## Remaining release work

1. Run the two independent human rounds as described in Human review/Instructions.md. Use separate, fresh live sessions to judge timing and play naturalness.
2. Check routed chat, invitations, movement, visible equipment, actual keyboard input, overlay, trade confirmation and reconnects on the three paired clients.
3. Finish the outstanding earned-level and end-to-end gameplay work identified by the regression report. Keep simulated eligibility separate from XP.
4. Test rare reward callbacks, concurrent sessions and interrupted cross-store writes on expendable worlds. A single SQLite transaction cannot make two separate character files atomic.
5. Schedule a dedicated real-time comparison with the same open-world population and play workload. Record stalls, disconnects and post-GC memory. The long endurance run requires separate authorization.

Closed-world simulation, offline progress, economic catch-up, controller support and publishing are outside this package. Nothing runs when the server is closed.
