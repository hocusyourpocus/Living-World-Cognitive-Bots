# Timing investigation at 500 occupied seats

The main fixed-population trials, without sampling overhead, gave 117.5 ms p95 on A, 181.2 ms on B and 443.6 ms on C. There were 2, 4 and 6 updates over the 600 ms budget, respectively. The 500-start test without replacements had more severe startup spikes. The disabled build also had a measurable cost. Short shared-machine samples cannot attribute the whole difference to individuality.

## What ran during the spikes

We repeated C and A in fresh disposable hosts. A test-only Java thread sampled the current fixture thread roughly every nine milliseconds. Stack-samples.csv lists the 32 most frequently sampled frames per category for each stage. Script and native rows are inclusive, so a stack may appear in multiple rows. The nearest script category counts the innermost observed script call. Engine labels reflect matching frames in the stack, including ordinary Java method handles. A method outside the top 32 is not evidence of zero cost.

| Build and stage | Samples | Code generation or bytecode assembly on stack | Nearest script was serialize | Nearest script was capture |
|---|---:|---:|---:|---:|
| A updates 0–59 | 595 | 180 | 14 | 29 |
| C updates 0–59 | 1068 | 399 | 97 | 24 |
| A updates 60–209 | 584 | 55 | 43 | 43 |
| C updates 60–209 | 938 | 129 | 114 | 73 |

During C's first 60 updates, 180 of 1068 samples included the new behavior bridge and 155 included group organization. The early work also included existing local social searches. Later samples repeatedly reached snapshot serialization, state capture, player records and the pulse runner. This makes cold compilation, initial group discovery and ongoing per-actor snapshot work priorities for profiling on a dedicated host. The observations can overlap. They do not establish individual causes for all long ticks.

We kept the scheduled game checks in place. Skipping eligibility checks, reducing persistence, or trimming the number of updates would change the workload. The instrumented runs are diagnostic only and are excluded from main timings. See profile-A.json, profile-C.json, Stack-samples.csv and Source/Integration/WarmStats.java. No sampler is installed in the game.
