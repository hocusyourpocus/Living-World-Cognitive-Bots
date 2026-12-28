# Reproduction

Use a spare working copy of this whole Integration folder in a short writable path. Never point a development harness at an installed world. The installer and the tests are separate. The game runs offline without Python, Node or a development kit.

## Script and compiler checks

The qualification environment used 64-bit Windows, Java 11.0.33.1, Node.js v24.24.0 and Python 3. The archived builds and fixtures were isolated from launcher registration, normal character files and live sessions. Keep free memory above 4 GiB. All routine commands below run from the copied Integration folder.

- `python -B replay.py` verifies the four script fingerprints, checks exact embedded copies of the four independent modules, materializes disabled and observational script variants and runs the adapter checks. No game files are needed.
- Running `node matching.cjs` measures the skill-only identification probe after replay. Its anonymous scores are machine results only.
- `python -B replay.py --full` also runs the matched review scenes, the 1,095-day active time model, ordinary and burst conversations at all seven tiers and a v1.6 personal-dialogue workload. It writes new reports in the working copy. The test replaces only the actor, inventory, clock, eligibility and transport dependencies described in host.cjs. No world receives items or XP.
- From PowerShell run `powershell.exe -NoProfile -ExecutionPolicy Bypass -File .\input\Qualify.ps1 -Jjs "$env:JAVA_HOME\bin\jjs.exe"` with JAVA_HOME set to a full JDK 11. The independent suite verifies 73 functional rows, re-extracts clean source and verifies all 74 rows including reproduction. Retain both result folders. The integration freeze matched every embedded module to the input before running these checks.
- `python -B rebuild.py "X:\TestCopy\server.jar"` requires the exact V3 qualification reference fingerprint in Development.md. Use a read-only private copy of the accepted v1.5 JAR. Set LW_JAVA11_BIN to the matching JDK 11 bin directory. The builder checks the reference, compiles the money service and native guards, assembles the four independent modules in order, installs the host adapters and checks every changed entry against freeze.json. It writes only beneath the working copy. Never deploy its development JAR by hand. Use the paired installer.

## Source guide

- Autonomy11.js and controller.js are the complete enabled server script and controller. The accepted script and original controller are A/Autonomy11.js and verified-A.js.
- build.py inserts guarded hooks into the accepted owners. mind-host.js, social-host.js, outing-host.js and voice-host.js implement the new behavior. The core files in input remain byte-identical to the independent package.
- gp contains the checked native Java service, class integration, controller scripts, GP lab and report generator. Source/Client16 contains the paired installer and client changes.
- fixtures/soak.js supplies the earlier actor doubles. bridge-tests.cjs, host.cjs, seasons.cjs, ladder.cjs and review.cjs exercise the actual extracted script functions. The stored baseline and observation clocks are active-world seconds.
- native.py, native16.js, catherby.js, native15 and legacy retain development harness sources. These reference the private versioned development tree, including the prior RuntimeLab, sanitized test world, client and server archives, cache, legacy harnesses and JDK. They are not standalone launchers. The patch deliberately omits game archives, caches, real accounts and personal backups. Source paths under work/i13, work/v13, work/i14, work/i15 and work/i16 denote those private dependencies. Use the portable harness above for self-contained script testing.

The old acceptance plans inside input are historical. The current evidence and statuses appear in the top-level test register. No reviewer scores, player sessions or production performance figures are inferred from these tools.

## Timing and additional trials

The development-only native driver uses the flags intro, refill, fixed500 and histogram for the fixed 500-seat diagnostic. WarmStats.java samples frames on that test thread only. The two sampled runs and procedure are in reports/Native16. No network listener is required. The scheduler tests use accelerated world ticks and report CPU and elapsed time separately.

Construction and Supplement contain the separate handler trials and verification scripts. These rely on the original private test fixture directories, not a game installation. The Construction pilot used different market conditions on each attempt. Only the clean attempt is counted. Totals in its checks are tied to this capture and may vary on a repeat. The archived output verifies the fresh C3 build hash and source hashes. The matrices in reports/Legacy index overlaps and partial endpoints across trials.
