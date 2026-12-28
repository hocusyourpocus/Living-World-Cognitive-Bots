# Test results and reproduction

## Versions 1.7 and 1.8

`node tools/check.cjs --current` checks the [current scripts](../engine/current) without a game. It verifies the fingerprints, confirms that the four v1.6 decision modules and five v1.5 language modules are still embedded unchanged, and runs 12 conversation and habit tests and 15 market tests.

The live scenarios in [tests/live](../tests/live) ran on 28 December 2026 on the published [game 12.10](https://github.com/hocusyourpocus/2009Scape-Living-World/releases/tag/lw-game-12.10) server, under Linux and Java 11, with 20 residents, a synthetic player and 20 ms ticks.

| Scenario | Ticks | Passed | Failed |
| --- | ---: | ---: | ---: |
| `society` | 1500 | 48 | 0 in two of four runs |
| `society`, shopping only | 700 | 21 | 0 |
| `acts` | 900 | 11 | 0 |
| `persist`, then `restart` | 100 each | 2, then 4 | 0 |
| `older`, v1.8 switched off | 100 | 7 | 0 |
| `older`, on a server without v1.8 | 100 | 6 | 0 |
| `income` | 900 | 11 | 0 |
| `save19`, then `restart` | 100 each | 4, then 5 | 0 |
| `dream` | 900 | 22 | 0 |
| `wording` | 900 | 16 | 0 |
| `steps` | 900 | 6 | 0 |

The other two `society` runs each missed one step. In one, no resident was free for a minigame in time. In the other, the test resident bought nothing before the step ended. `steps` can miss its random "gz" in the same way.

An earlier v1.8 build was compared with the same server without v1.8, with 500 residents over 400 ticks. It was not repeated on this server.

| 500 residents | Without 1.8 | With 1.8 |
| --- | ---: | ---: |
| Memory after collection | 1270 MB | 1281 MB |
| Script time per tick, median | 12.3 ms | 13.8 ms |
| 95th percentile | 36.4 ms | 46.9 ms |
| Worst single tick | 297 ms | 674 ms |

A normal tick lasts 600 ms. The worst tick came soon after a cold start and was not traced to one cause. Play lasting hours, thousands of residents and human ratings have not been tested for 1.8.

## Version 1.6

These records describe the Cognitive Bots v1.6 C3 qualification build. The [original report](../archive/v1.6/Testing%20results.md), [CSV register](../archive/v1.6/Test%20register.csv) and [defect history](../archive/v1.6/Defects.md) preserve the evidence and release assessment from that time. The rows overlap. Adding assertions, scenarios and acceptance criteria would double count work.

### Reproduce from a clean checkout

Use Node.js 24 with no package installation. Run the commands below from the repository root. Use a local machine with more than 4 GiB of free memory for the larger comparisons. The script tests use synthetic actors and write new reports to temporary folders.

```sh
node portable/relay.js
node tools/check.cjs
node tools/demo-smoke.cjs
node tools/check.cjs --host
node tools/check.cjs --core
```

| Command | Expected result |
| --- | --- |
| `relay.js` | Repair, survey and assist. After a storm all three reject the stale proposal and choose shelter. |
| `check.cjs` | Checks fingerprints, verifies the four exact source modules in the portable build, executes eight kit tests, identifies all six embedded v1.5 language files and checks key figures against saved outputs. |
| `demo-smoke.cjs` | Exercises the page’s event handlers with a simulated DOM. This check does not render pixels. |
| `--host` | Builds temporary versions A, B, O and C from the archived scripts. Runs 23 adapter checks and the skill matcher. Compares both new JSON reports byte for byte to the archive. |
| `--core` | Runs 72 public independent checks including 63 combinations of population, seed and conditions. The original runner reports 72 of 74 because two checks are intentionally outside this public run. |

The public export excludes reviewer packets, keys, held-out material and scripts that recreate the pending evaluations. **P7.09** tested the preparation of masked packets. **P7.08** checked a full clean replay against a prior run and the Java 11 Nashorn runtime. Their original results remain in the [74-check archive](../archive/v1.6/reports/Qualification/rebuild/results.json). The public input fingerprint consequently differs from the complete private handoff. The four engine modules are byte-identical. Use the commands above in place of historical instructions that assume a full development directory.

At publication, the original source passed 73 checks locally without the final Java parity step. The public copy passed all 72 selected checks. The 23 host checks and both 1,000-case matching results reproduced byte for byte with Node 24.22.1. The standalone ZIP also passed the eight kit tests after extraction. The native Java game runs, client tests and long simulations below are historical results.

To regenerate the single-file distribution from the unmodified archived modules, run `node tools/build.cjs --write`. To rebuild the standalone ZIP, run `python tools/package.py` using Python 3. The [packaging script](../tools/package.py) includes only the seven portable files and checks every entry.

### How distinctive are the residents?

**Skill choices in the integrated script.** [matching.cjs](../archive/v1.6/Source/Integration/matching.cjs) puts residents in groups of five. Each gets two sessions of twelve choices, common starting interests and matched skill exclusions. For each later session, the program picks the closest earlier profile by skill frequencies and switching rate. It cannot see dialogue, names, location or gear. It shuffles slots to break ties.

| Build | Correct | Rate |
| --- | ---: | ---: |
| A · accepted v1.5 | 262 / 1,000 | 26.2% |
| C · v1.6 enabled | 783 / 1,000 | 78.3% |

That is a **52.1 percentage point increase** on the same task. [Anonymous per-case choices and distances](../archive/v1.6/reports/Integration/matching.json) allow an independent recount.

**Independent model.** The [P7.02 test](../archive/v1.6/Source/Integration/input/tests/scale.cjs) also uses five candidates, but observes activity and route frequencies, average trip length, switching and time with others. On 1,000 trials per condition it recorded 976 correct with personal preferences, 203 with uniform preferences and 207 with random choices. The richer inputs make this a different experiment. See [matching logic](../archive/v1.6/Source/Integration/input/tools/qualification.js), [thresholds and comparison rules](../archive/v1.6/Source/Integration/input/fixtures/plan.json) and [recorded checks](../archive/v1.6/reports/Qualification/rebuild/results.json).

These are automated identification tasks. A distinctive, repetitive agent could be easy to identify and still be unconvincing to a player. Neither percentage is a human rating.

### What else was tested?

| Area | Recorded observation | Evidence |
| --- | --- | --- |
| Social interactions in v1.3 | A two-hour loopback run with a scripted client averaged 499.8 artificial actors. It recorded zero client disconnects. The longer run was deferred. | [v1.3 report](../archive/v1.3/integration/Test-Results.txt) |
| v1.4 skills and economy | 233,800 eligible level cases, 2,400 at-cap cases and a 250,000-order synthetic market. Legal selection and paid XP are tracked separately. | [v1.4 log](../archive/v1.4/reports/verified-run.txt) |
| v1.5 conversation | 69/69 independent automated checks. The vocabulary covered 36,000 input forms and 3,360 concepts. The audit checked 144,000 channel permissions. These counts do not indicate unique replies. | [Language results](../archive/v1.5/RESULTS.md), [embedded run](../archive/v1.6/reports/Legacy/v15-C/results.json) |
| v1.6 model | 10,000 profiles, 5 million decisions, 100,000 goal histories, 500,000 mood events, a million learning observations and 10,000 reloads. | [Plan](../archive/v1.6/Source/Integration/input/fixtures/plan.json), [qualification](../archive/v1.6/reports/Qualification/rebuild/results.json) |
| Host behavior | 23 dedicated checks. A, B and O matched on controlled choices and dialogue. B disables individuality. O observes without publishing changes. C enables the new behavior. | [Bridge results](../archive/v1.6/reports/Integration/bridge-results.json) |
| Activity and persistence | A staged three-resident outing exercised Fishing, Cooking, trading and group preferences. A separate six-day closed-world replay preserved state. | [Case study](LIVING-WORLD.md), [replay](../archive/v1.6/reports/Legacy/Six-day-replay.json) |
| Earned progression | All 100 controlled residents earned some XP in each of 24 skills. Across separate trials, 508 of 2,400 distinct resident/skill pairs reached level 99. No single resident completed all 24 to 99. | [Individual rows](../archive/v1.6/reports/Legacy/progression-100x24.csv), [method](../archive/v1.6/reports/Legacy/Native-progression.md) |
| Native currency | 106/106 assertions, including recovery and the 100 trillion GP ceiling. The portable ledger is a separate fixture. | [Java results](../archive/v1.6/reports/Money/GP-native.json) |

### Capacity and outstanding checks

The independent scale run used seven tiers from 500 to 2,000, three seeds and three conditions. The separate 2,000-actor script fixture answered 72 of 72 ordinary prompts and 39 of 72 burst prompts. **33 overflowed** during the deliberate burst. [Queue measurements](../archive/v1.6/reports/Integration/ladder-C.json) and native server timings cover different workloads.

| Fixed native population, v1.6 | Timed updates | Median | 95th percentile | Worst | Over 600 ms |
| --- | ---: | ---: | ---: | ---: | ---: |
| [50 actors](../archive/v1.6/reports/Native16/occupied-C.json) | 200 | 9.0 ms | 137.9 ms | 1,305.0 ms | 2 |
| [500 actors](../archive/v1.6/reports/Native16/large-C.json) | 200 | 48.7 ms | 443.6 ms | 2,093.4 ms | 6 |

These short fixed-occupancy runs used staged admissions, some deferred autonomous work and no real connected clients. They cannot establish sustainable live capacity. See [timing investigation](../archive/v1.6/reports/Native16/Timing%20investigation.md).

The 92-item register contains **86 passed, four partial and two pending**. Partial checks cover continuous travel and invitations (P8.04), unassisted progression (P8.06), physical clients and simultaneous recipients (P8.08), and representative live load (P8.09). Human review rounds P7.10 and P8.12 are pending in this record. No human scores are claimed.

### Build identity

The original integrated ZIP had SHA-256 `8ba5b2d98268c9edd7cf969982cc2386a4ca0e68b03c1fe29308c78c5f7efd3b`. The [frozen build record](../archive/v1.6/Source/Integration/freeze.json) identifies the embedded modules, controllers and host scripts. The [development record](../archive/v1.6/Development.md) explains their relationship to earlier packages. Historical references to installers, full manifests and private review files describe the original package and may point outside this public subset.
