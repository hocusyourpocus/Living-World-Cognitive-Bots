# Supplemental native progression on C3

Three fresh resident fixtures earned XP in four skills at the normal 1x rate. All four resident and skill combinations reached level 99 from level 1 and zero XP. Each combination contributes at most one endpoint to the 100-resident, 24-skill matrix. The Hunter and Prayer records describe the same resident at different milestones. These checks covered isolated skills. They do not establish that any resident completed a 24-skill playthrough.

| Actor | Skill | Final level | XP gained | Actions verified |
| --- | --- | ---: | ---: | --- |
| Jade 1002 | Thieving (17) | 99 | 13,034,439 | 11 successful pickpockets in 14 attempts, then 92,967 successful stall interactions |
| Jade 1003 | Agility (16) | 99 | 13,034,512 | 150,688 complete Gnome courses with seven obstacles each |
| Jade 1004 | Hunter (21) | 99 | 13,034,475 | 136,953 successful bird catches in 137,035 attempts through the first 99 |
| Jade 1004 | Prayer (5) | 99 | 13,034,434.5 | 2,896,541 earned bones buried, 0 retained |

The frozen candidate had SHA-256 10fb680145a075d1dda33d983a1d9c375c6c1f388d7a909500aed7788d557691. A lab-only command invoked original server handlers in a disconnected Java 11 fixture. The checker matched skill classes against the candidate and verified starting and ending rates. Each actor started with the standard 500 worker GP, empty inventory and no equipment. The harness never writes XP, levels, course flags or item rewards. Reported XP uses the independently calculated per-action rates. The raw JSON snapshots also retain native floating point values.

## Reward reconciliation

The Thieving listener determined success, stun, damage, XP and coin drops. The 11 successful rolls paid 88 XP and 33 GP. At level 2 the actor qualified for vegetable stalls. Each later attempt used an eligible stall at both the current and base level and passed the native skill requirement check. The tested stalls were vegetable, baker, silk, fur, silver, spice and gem. The test verified the XP and item change after each completed pulse and reconciled the bank with all 92,967 goods and the coins. A second calculation used the seven per-stall counts and rates in summary.py.

For Agility, the test invoked the original course handler on all seven obstacles in order. Each of 1,054,816 obstacle rewards had to match its expected XP change. The final pipe paid 7.5 XP plus the game's 39 XP lap bonus. At 86.5 XP per lap the final ledger reconciled exactly. The harness processed 4,822,016 pulse updates.

For Hunter, the resident used the supply request and purchase code with the isolated test market. One snare cost 4 GP and left 496 GP. The test checked the level gate, snare removal, trap ownership, native NPC success or failure, collection, and snare return for every attempt. NPC IDs 5073, 5076 and 5072 paid 34, 61 and 95.2 XP per catch respectively. At Hunter 99 the test switched back to 5073 to gather additional bones. Every successful catch supplied eight feathers, one piece of meat and one bone. The final inventory and bank reconciled with 2,896,541 total catches.

For Prayer the native burial listener consumed only bones earned from those catches, awarding 4.5 XP per burial. This reached level 99. The Hunter file stops at the first Hunter 99. The Prayer file includes all subsequent Hunter progress in the same actor's final snapshot. The disposable statistics database passed its SQLite integrity check. Every stored NPC kill count matched the final catches. The test batched only statistics commits in transactions of up to 1,024 attempts and retained the original kill-counter calls.

## Scope and reproduction

The fixture advances game ticks, stages scenery or NPC targets and places the actor at each Agility entry. It accelerates stall renewal, isolates pulse queues, clears test notifications periodically and uses checked inventory-to-bank transfers. These tests establish native reward handling under controlled conditions. Autonomous training choices, full pathfinding, real-time completion, live market availability, competition for resources, guard behavior and crash recovery require other tests.

Use the private verification tree with its existing work/i14/expand and sanitized work/i14/earned/fixture dependencies. From work/i16/release3/supplement run `python -B combined.py cleanTrial`, `python -B summary.py cleanTrial` and `python -B checkhunt.py cleanTrial` in sequence. Use a fresh trial directory each time. Random rolls, loot and the number of additional bones processed within the time budget can vary. The JSON files retain action excerpts, XP and equipment snapshots, item ledgers, class fingerprints and the final kill tallies.
