# Evidence for 24 skills

At the ordinary 1× multiplier, all 100 detached Java actors gained positive native XP in all 24 skills. **508 of 2,400 distinct name and skill combinations reached 99 across fresh trials.** There is no recorded 99 for the other 1,892 combinations. No actor has a verified all-99 playthrough.

| Scenario | Actors | Confirmed results |
| --- | ---: | --- |
| Primary | 100 | Fishing and Cooking for all 100 |
| Gathering and fire | 100 fresh copies | Woodcutting, Firemaking and Mining for all 100 |
| Air altar | 100 fresh copies | One actor in Runecrafting and Mining |
| Cut logs to finished products | 1 fresh copy | Fletching and Woodcutting |
| Ores to jewellery | 1 fresh copy | Smithing, Crafting, Mining, Fishing and Cooking |
| Agility | 1 fresh copy | Jade 1003 reached 99 in Agility |
| Hunter | 1 fresh copy | Jade 1004 reached 99 in Hunter |
| Prayer | 1 fresh copy | Jade 1004 reached 99 in Prayer |
| Thieving | 1 fresh copy | Jade 1002 reached 99 in Thieving |
| Attack | Jade 1005 | Level 15 and 2,416.00 XP, outside the 99 count |
| Defence | Jade 1005 | Level 15 and 2,416.00 XP, outside the 99 count |
| Hitpoints | Jade 1005 | Level 48 and 88,331.51 XP, outside the 99 count |
| Slayer | Jade 1005 | Level 2 and 102.00 XP, outside the 99 count |
| Strength | Jade 1005 | Level 59 and 257,356.00 XP, outside the 99 count |

The summary counts a given name and skill once even when independent trials reach the same endpoint. Hunter and Prayer share a single actor and its catches. The five additional combat rows share one further actor and one test. They count only as partial progress. The supplemental columns identify which trial reached 99 for a skill absent from the earlier trials. Primary end levels and XP always refer to the first trial.

## What the actors did

- Each trial began with normal server starting levels, 500 resident GP, no equipment and an empty carried inventory. Actors paid for tools and supplies using starter balances and sale receipts. The primary cohort recorded 844,800 GP from sales and 572,930 GP in purchases, with 322,170 GP left in resident balances. The ledger tracks 300 carried GP separately.
- The primary actors caught 12,320,787 fish in 84,764,227 reward attempts. They cooked 10,818,468, burnt 1,501,119 and sold 1,200 raw sharks. The test reconciled catches and inventory. A separate reserve case protected six sharks and sold only eligible stock. It then verified a paid restock of 24 iron arrows.
- Combat-recovery.json compares 3 incomplete combat cases with the same actors after a scripted retry. Those actors spent 1,422 GP in total on retries. The test checked resident debits against shop receipts, preserved bank items that were unavailable for use and verified positive game-awarded Ranged and Magic XP after recovery. Native-checkpoints.log records the requests. Native-tick-windows.csv separates sampled events from complete totals for each reported interval.
- In the primary cohort, 5 actors sampled zero health at some point. All 100 were active with positive health and no death flag or open death summary at the final check. A zero sample alone cannot prove an entire death and equipment recovery sequence.
- The gathering cohort cut 5,587,100 logs and used 4,668,800 in Firemaking. The Runecrafting cohort mined its own essence and completed 133,371 altar batches.
- In a separate fresh trial, Jade 1000 cut and fletched 152,523 logs. Jade 1001 sold self-caught fish and purchased moulds, leather, needle and thread. The harness spread ten purchases of three leathers across two simulated daily restock windows on an active disposable market. All ten lots were paid in full. This actor crafted 29 gloves, smelted 6,004 bronze and 577,654 gold bars from its own ores, then made 27 rings and 434,455 amulets.

## Evidence limits

These are accelerated native handler trials. The lab directed activities, placed actors at working locations, drove pulses, moved inventory through native containers and supplied controlled resource nodes. Some trials skipped ordinary waiting, travel and respawn delays. The v1.4 free-roaming activity scheduler was paused during the dedicated primary trial. These controls establish the rewards, debits and endpoints of the tested actions. They cannot establish autonomous navigation, real-world timing, shared-market carrying capacity or player-like long-term progression.

The isolated planner received one allowed skill at a time. It evaluated each legal starting-to-98 boundary and rejected the cap for all 2,400 actor and skill pairs. Its supplied levels, inventories and world state are eligibility fixtures. None contribute to the earned totals.

## Best individual results

The original end-level and XP columns reflect the primary cohort. The best-observed and max-observed columns include independent trials recorded in these legacy reports. They select one result per name and skill. No values are added across copies. The supplemental combat rows refer to the matching JSON files in the supplementary evidence. Dedicated integration demonstrations outside these cohorts are reported separately.

| Skill | Actors with any gain | Actors at 99 | Highest individual level |
| --- | ---: | ---: | ---: |
| Attack | 100 | 0 | 15 |
| Defence | 100 | 0 | 15 |
| Strength | 100 | 0 | 59 |
| Hitpoints | 100 | 0 | 48 |
| Ranged | 100 | 0 | 1 |
| Prayer | 100 | 1 | 99 |
| Magic | 100 | 0 | 2 |
| Cooking | 100 | 100 | 99 |
| Woodcutting | 100 | 100 | 99 |
| Fletching | 100 | 1 | 99 |
| Fishing | 100 | 100 | 99 |
| Firemaking | 100 | 100 | 99 |
| Crafting | 100 | 1 | 99 |
| Smithing | 100 | 1 | 99 |
| Mining | 100 | 100 | 99 |
| Herblore | 100 | 0 | 3 |
| Agility | 100 | 1 | 99 |
| Thieving | 100 | 1 | 99 |
| Slayer | 100 | 0 | 2 |
| Farming | 100 | 0 | 1 |
| Runecrafting | 100 | 1 | 99 |
| Hunter | 100 | 1 | 99 |
| Construction | 100 | 0 | 1 |
| Summoning | 100 | 0 | 4 |

The table excludes a separate Construction market recovery trial in another disposable copy. Jade 1015 built 145 chairs, earned 12,209 XP at 1x and reached level 29. See reports/Construction/Construction.md in the package.
