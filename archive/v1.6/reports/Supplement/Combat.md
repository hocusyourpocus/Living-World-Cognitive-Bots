# C3 accelerated combat trial

Jade 1005 earned XP in all five skills at 1x. This was one trial, represented by five skill records for indexing. None of the five skills reached level 99. The records contain the same final state and must not be added to one another or combined with the actor's other test worlds.

| Skill | Starting level | Final level | Starting XP | Earned XP | Final XP |
| --- | ---: | ---: | ---: | ---: | ---: |
| Attack | 1 | 15 | 0 | 2,416 | 2,416 |
| Defence | 1 | 15 | 0 | 2,416 | 2,416 |
| Strength | 1 | 59 | 0 | 257,356 | 257,356 |
| Hitpoints | 10 | 48 | 1,154 | 87,177.51 | 88,331.51 |
| Slayer | 1 | 2 | 0 | 102 | 102 |

## Supplies and combat

A first pilot attempted melee with only a bronze sword. The character took seven damage over 116 ticks and reached the safety stop at four HP. That pilot stopped before all styles were exercised and contributed no XP to the fresh trial.

The fresh resident began with 500 GP and empty inventory and equipment. It used the existing supply system and isolated market to purchase a bronze sword and three fishing tools for 34 GP. The final balance was 466 GP. The actor caught 3,000 fish and cooked 2,546 meals with 454 burnt through the game's original handlers. Every meal reconciled with the inventory, the bank and the 74 consumed. The fixture used the game's eating routine and checked transfers out of its own bank.

The native character attacked three existing chicken spawns in the Lumbridge area. The fixture advanced game ticks, active combat pulses, player and NPC updates, native death, timed respawn, and ground item expiry. It invoked ordinary attack and weapon-style methods, without setting HP, awarding XP, forcing damage, overriding attack rolls or shortening respawns. Attack, Strength and Defence each progressed through levels 2, 5 and 15. The trial then focused on Strength. One eligible Birds contract from Turael was selected at setup after testing prerequisites. The server chose the count and awarded three Slayer XP for each of 34 assigned birds. The fixture did not assign another contract or simulate travel to a slayer master.

The native kill database recorded 21,691 kills and passed its SQLite integrity check. The credited damage was 65,547 points at four combined melee XP and 1.33 Hitpoints XP per point. These two independent XP totals matched. The separate per-tick observation of decreases in NPC HP was 65,258. Net decreases across a tick can differ from the game's per-hit credit. Hitpoints began at level 10 with 1,154 XP, which is excluded from the earned XP column.

## Measured throughput and limits

The accelerated combat stage ran for 360.038 seconds. The fixture advanced 254,395 ticks at 706.6 ticks per second, with 60.25 kills per second. Excluding the first 4,000 ticks, throughput was 741.5 ticks and 63.88 kills per second. These are measurements of one isolated, accelerated character fixture in a single Java 11 worker. Server startup, prior supply gathering and shutdown are outside these timings. They do not measure real-time server population capacity.

The trial ended because of the time budget. A level 99 melee route requires approximately 3.26 million credited damage points per skill from zero XP. Sustained play would also require resupply and new assignments. No extrapolated XP, repeated contracts or level 99 completions are included. Initial location, food preparation scenery, target selection, weapon style changes, bank access and the eligible assignment were staged. The evidence does not establish autonomous navigation, sustained training choices, live-world food availability or long-run survival.

## Reproduction

The frozen candidate had SHA-256 10fb680145a075d1dda33d983a1d9c375c6c1f388d7a909500aed7788d557691. The test checked the original combat, skill, Slayer and supply handler class hashes. In the private verification tree with the same sanitized inputs used by the other supplemental trials, run `python -B combat.py freshBattle` then `python -B checkcombat.py freshBattle` from work/i16/release3/supplement. Use a new name on each run. Combat rolls, NPC movement, contract counts, catch success and processor availability can vary.
