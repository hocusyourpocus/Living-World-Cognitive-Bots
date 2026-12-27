# Paired software test results

The tables below are generated from the accompanying machine-readable assertions. All clocks are host elapsed seconds during shared development use. They are unsuitable for gameplay capacity estimates.

## Six upgrade and rollback routes

| Starting pair | Check | Install | Repeat | Full restore | Entries checked | Restored tree |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| V3 with Cognitive Bots 1.5 | 20.48 | 64.50 | 19.25 | 20.88 | 21,802 | Exact |
| Client V4 first testing build with 1.5 | 9.58 | 64.86 | 16.77 | 45.64 | 21,824 | Exact |
| Client V4 R2 with 1.5 | 10.59 | 41.03 | 16.95 | 16.72 | 21,832 | Exact |
| Client V4 R2 with 1.4 | 9.16 | 27.12 | 12.55 | 21.58 | 21,832 | Exact |
| Client V4 R2 built over 1.2.2 | 16.02 | 27.75 | 11.41 | 38.86 | 21,832 | Exact |
| V3 with Cognitive Bots 1.4 | 6.66 | 47.94 | 17.61 | 26.41 | 21,802 | Exact |

Independent save restoration took 34.94 s. A deliberately corrupted backup was refused before replacement. The safety fixture also verified 7 rejection and recovery actions. See matrix.json for individual timings and tree hashes.

## Java 11 checks against installed JARs

| Family | Private F6 | Pairing and command buffer | Overlay | V4 host | Movement and appearance | Native chat rows | Native replay lines |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| V3 | 194 | 13 | - | - | 50 | 2,048 | 23 |
| V4R1 | 194 | 13 | 42 | 78 | 50 | 2,048 | 23 |
| V4R2 | 194 | 13 | 42 | 78 | 50 | 2,048 | 23 |

The private F6 tests include 10,000 near-cap values per family. Each V4 legacy decoder also passes four additional tests. All three legacy clients lack the F6 request path. Dashes indicate branch-specific suites.

| Additional suites | Chat | Skills | Bank | Tabs | Expanded pouch layout |
| --- | ---: | ---: | ---: | ---: | ---: |
| V4R1 | 1,139 | 442 | 22 | - | - |
| V4R2 | 1,415 | 642 | 55 | 902 | 2,881 |

The larger R2 chat number includes the formatter extension. Layout assertions span 640 R2 frames. Counts are workload or assertion counts inside broader register items.

## Native server initialization and restart

| Pair | Default startup | Same save with new behavior disabled | SQLite |
| --- | ---: | ---: | --- |
| V3 | 137.55 | 73.92 | Passed twice |
| V4R1 | 205.28 | 125.69 | Passed twice |
| V4R2 | 160.20 | 82.75 | Passed twice |

Each process performs world initialization and 39 native pulses. No network connection or live player is involved. For the remaining manual acceptance tasks, see Compatibility.md and the release assessment.
