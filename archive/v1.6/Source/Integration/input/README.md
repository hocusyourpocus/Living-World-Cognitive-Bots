# Living World · Cognitive Bots v1.6

**Independent engineering package for phases 0–7**  
Extract the ZIP to a new folder and open **Start-Here.html**. Everything in the viewer works offline. This package contains original simulation code, synthetic data, tests and evidence. It cannot be installed over a game.

## See the behavior

Open **Catherby-Replay.html** with the names hidden. Compare the three residents' actions and the available alternatives. Reveal their goals, names and sample replies, then switch between the interrupted and successful attempts. Expand the scores and saved facts to see what changes. The examples are written to illustrate permitted facts. The v1.5 chat engine and its dictionary remain separate.

The **docs** directory contains the original planning roadmap and register. The roadmap's planning status describes the starting point. To explore recorded outcomes, open the register locally and load **evidence/register-results.json**. Each row points to the corresponding ID in **evidence/results.json**. For example, GP.04 shows both orders of competing payments. P7.05 shows each measured population tier. No reviewers' decisions are included.

## Run it independently

The example requires Node. The full replay also requires Windows PowerShell and a local Java 11 installation with jjs. The reference build used Node 24 and Java 11.0.15. No downloads, accounts, package installation or server are required. Treat the ZIP contents as source code. Run only a verified, freshly extracted copy.

```powershell
node .\demo.cjs
.\Qualify.ps1 -Jjs 'C:\path\to\java11\bin\jjs.exe'
```

Replace the example runtime path with a local executable. Qualify copies only the declared sources to a new temporary directory, freezes an archive, runs the first 73 checks, extracts the archive into a clean directory, runs them again and verifies the matching outputs in P7.08. Use a fresh working directory for each qualification. Timing and process memory naturally vary across executions. No installed game directory should be a working or output directory.

For a targeted repeat, use `node --max-old-space-size=256 --single-threaded --expose-gc test.cjs --suite isolation,mind,pilot,history`. Tests write exclusively to a new run directory under the system temporary directory. The per-suite checkpoint is replaced after each completed suite. To resume a local interrupted subset, repeat the same command with `--resume` followed by the printed run folder, using the same sources, test selection and unmodified local checkpoint. An incomplete suite restarts from its beginning. Requalify from scratch after code changes.

## Human review

The coordinator keeps **review/coordinator/Key.json**, the source and the results private from both readers. Give each reader only their own **Reviewer-A.html** or **Reviewer-B.html** file. Each person assesses 60 pairs independently. Choose on actions first, reveal the sample dialogue, rate consistency, mark the first implausible moment or select none, and enter a final preference. Ties and silence count. Each reader can save and reopen a draft locally. Collect both final vote files before scoring.

```powershell
node .\tools\score.cjs .\review\coordinator\Key.json .\Votes-A.json .\Votes-B.json
```

A win earns one point, a tie half. The target is at least 65% of 120 judgments and 50% in every setting. This review compares against a synthetic control. The later P8.12 comparison needs fresh scenes and the accepted v1.5 baseline. Never use the action classifier as a substitute for a person's judgment.

## Contents and limits

- **core** holds four dependency-free ES5 modules. **tools**, **fixtures** and **tests** provide the simulator, the common scenarios, the Java checks and the test runner.
- **evidence** contains the two result sets, build hashes, resource measurements, engine comparison, run logs and the fix record. **SHA256SUMS.txt** covers each other packaged file. The source build identifier is a hash of the test inputs and is different from the ZIP checksum.
- **HANDOFF.md** describes the control boundaries, data layout, budget, unresolved decisions and next integration steps.
- The sole clock is active world time. Closing and reopening the world adds no elapsed simulation time. Controller work, offline catch-up, launchers, deployments and live endurance testing remain outside this package.
