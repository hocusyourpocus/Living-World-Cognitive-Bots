# Legacy probe output

These are controlled regression tests. References to the 1.3 host identify the historical harness. The integration, workflow and social handoff probes use the frozen candidate for their enabled path. Historical policy probes exercise the original 1.4 modules and reference transforms. Engine-side output appears separately from policy models.

Launcher probes use a disposable copy of launcher 0.2.8 build 2 and the isolated Java 11 toolchain. No launcher GUI or network connection is involved. Timing lines count host wall time spent running the probes. Concurrency and scheduling affect those times.

## stageC

```text
PASS outing | two actors, bank + fishing, 15 recipe boundaries, meeting, closure, interruption, restart, cancellation, pulse evidence
PASS skill selection | 100 modeled residents | 2400 resident/skill pairs | 233800 eligible level cases | 2400 at cap | max wait 59 choices
PASS quest access, recency, safety, material fallback, cooldown, restart and clock rollback | no native XP claimed
{"suite":"journey","checks":17718,"referenceHookChecks":53,"budgetCases":25000,"recoveryRuns":1024,"retreatRuns":1024,"status":"PASS"}
PASS transformed host functions with container doubles | {"orders":5184,"faults":14,"transfers":6}
PASS finite supplier model | 500 synthetic accounts, 365 days | {"caught":167750,"used":168420,"bought":18236,"sold":17636,"shortageMisses":14080,"recovered":17263,"snapshots":[{"day":30,"price":99,"stock":70,"missed":0,"imported":0,"treasury":503337},{"day":90,"price":99,"stock":70,"missed":0,"imported":0,"treasury":503637},{"day":120,"price":145,"stock":0,"missed":14080,"imported":600,"treasury":525707},{"day":365,"price":70,"stock":70,"missed":14080,"imported":600,"treasury":695785}]}
PASS market | isolated order model, no live exchanges | reference hooks: pass | finite supplier: pass | {"total":250000,"filled":52124,"cancelled":85096,"expired":85690,"partial":227415,"restarts":90124,"tamperRejected":49983,"replayRejected":450325,"full":27708,"unfunded":12384,"spawned":14706,"fees":61285183,"units":1628899}
PASS community policy | interruption, cooldown, 183 normal and 183 uneven rotations, unavailable games, clock reversal and bounded scans {"cw":81,"trawl":80,"pc":22}
PASS community simulation | 500 initial residents, native intake policy, six samples/day, restarts and wealth checks [{"days":30,"logins":9022,"breaks":441,"away":17,"returns":4,"retirements":0,"replacements":0},{"days":90,"logins":27012,"breaks":1278,"away":61,"returns":50,"retirements":6,"replacements":6},{"days":365,"logins":109103,"breaks":4967,"away":296,"returns":284,"retirements":56,"replacements":56}]
PASS native spotlight ledger | 20/account, 4000/world, partial grant, rejection, exception, two midnights and skipped-day replay
PASS 1.3 host adapter doubles | off/on mid-match, commitments, UID reuse, CW timeout, delayed exit, goal recovery, trawler retry, clock reset, retirement, 500 rounds across five games, 300 bonus units
PASS 1.3 intake function | separate newcomer identity, 500 starting GP, two daily caps
PASS 1.3 staging | 4000 identical disabled choices and profile parity | 36000 enabled selections | 500 profiles reached all unlocked skills | quest recheck, team, bank deficit, exact build rejection
PASS staged workflows | 2400 dispatches across 24 skills with controlled actions | full inventories, delayed and invalid pulses, partner wait, bank arrival, stored tools, bait and quest changes
PASS social handoff | 10 scripted player identities | 1,000 sessions | 125 confirmed completions | 875 non-completions | no cross-credit after reload
PASS independent capacity model | 500 records | 32000 plans | peak serialized test record 2235 bytes | no live TPS or capacity inference
PASS independent capacity model | 750 records | 48000 plans | peak serialized test record 2235 bytes | no live TPS or capacity inference
PASS independent capacity model | 1000 records | 64000 plans | peak serialized test record 2235 bytes | no live TPS or capacity inference
PASS independent capacity model | 1250 records | 80000 plans | peak serialized test record 2236 bytes | no live TPS or capacity inference
PASS independent capacity model | 1500 records | 96000 plans | peak serialized test record 2236 bytes | no live TPS or capacity inference
PASS JS suites including private reference checks
```

## native

```text
PASS Java 11 compilation off

PASS Java 11 compilation on

[2026-12-26T22:04:36-0500]: [Cache] Initializing cache...

[2026-12-26T22:04:38-0500]: [InterfaceConfigParser] Parsed 154 interface configs.

PASS Java recipe comparisons 15

PASS 100 paired native inventory, fishing, cooking, and saved team credit checks | catches 398 | cooked 200 | burnt 198 | Cooking XP 6000 | Fishing XP 3980

PASS native production | 100 detached actors | 100 leather gloves, 100 bronze bars, 500 air runes | inputs, outputs and XP verified

PASS native containers | 174 capacity cases | 155 full round trips | interrupted stock change rolled back | stored net, full bag and 28 Cooking batch sizes

PASS native Fishing and Cooking 1-99 | catches 123245 | cooked 108235 | burnt 15010 | Fishing XP 13034450 | Cooking XP 20952930 | rewards tried 849867 | test messages discarded 1473289 | raw {"317":1380,"321":586,"377":17174,"383":104105}

PASS native recipe actions | all 15 recipes at level 99 with supplied inputs
```

## launcher

```text
Launcher 0.2.8 build 2 89ed78c983271388480edaef000f4e7fb0f1be44f8b519ac15ce1fbef3609f55
Base 7131da562f9693b730fa8e5fc5cfc4f0d1d8b416e07f6d561c70dce32abd80d5 candidate 10fb680145a075d1dda33d983a1d9c375c6c1f388d7a909500aed7788d557691
PASS base 23 assertions including file, network and execution denial. Portable world, V3 client, runtime, config, shutdown and 500 bots / 1.0 XP accepted. 501 and 1800 rejected.
PASS manual candidate 23 assertions including file, network and execution denial. Portable world, V3 client, runtime, config, shutdown and 500 bots / 1.0 XP accepted. 501 and 1800 rejected.
PASS restored base 23 assertions including file, network and execution denial. Portable world, V3 client, runtime, config, shutdown and 500 bots / 1.0 XP accepted. 501 and 1800 rejected.
PASS no other differences in 10 fixture files. Synthetic launcher state, client, settings and save markers byte-identical through manual replacement and restoration.
No GUI, actual startup, port check, server connection, launcher update, production world, installation or launch. Shutdown checked as API compatibility only.
```

## stability

```text
Initial stamp=0 V3 loaded=false
matches=1 bytes=6432
Renderer movement putBits(2,2)
Confirmed gnpov1 on unpatched packet
Initial stamp=1 V3 loaded=true
matches=1 bytes=6432
Renderer movement putBits(3,5)
512 direction/mask/neighbour combinations + next frame passed
400,000 concurrent put/get/remove cycles, 60,000 snapshots, 500 final registrations and removals passed
500 mixed pulses, 250 stopped exactly once, 250 retained, zero errors
```

## marketQA

```text
Offline market test run1 10FB680145A075D1DDA33D983A1D9C375C6C1F388D7A909500AED7788D557691
MARKET_INIT 0 1 2 true
MARKET_TILES 456
MARKET_LOAD {"active":500,"classified":500,"controlled":500,"sellers":250,"cashBuyers":167,"barterBuyers":83,"visitors":2,"coins":106800,"logs":1250,"essence":83,"local":23}
MARKET_CHECK {"tick":0,"seconds":0,"checks":1,"actors":500,"gp":106800,"logs":1250,"essence":83,"movedLogs":0,"movedEssence":0,"participants":0,"tradeMemories":0,"contacts":0,"meetings":0,"conversations":0,"errors":0,"peer":{"offered":0,"countered":0,"refused":0,"expired":0,"cancelled":0,"paid":0,"barters":0,"gifts":0,"units":0,"gp":0,"errors":0}}
MARKET_CHECK {"tick":500,"seconds":300,"checks":2,"actors":500,"gp":106800,"logs":1250,"essence":83,"movedLogs":15,"movedEssence":1,"participants":10,"tradeMemories":10,"contacts":415,"meetings":380,"conversations":158,"errors":0,"peer":{"offered":7,"countered":6,"refused":0,"expired":0,"cancelled":0,"paid":4,"barters":1,"gifts":0,"units":16,"gp":432,"errors":0}}
MARKET_CHECK {"tick":1000,"seconds":600,"checks":3,"actors":500,"gp":106800,"logs":1250,"essence":83,"movedLogs":39,"movedEssence":6,"participants":26,"tradeMemories":26,"contacts":497,"meetings":759,"conversations":308,"errors":0,"peer":{"offered":13,"countered":7,"refused":0,"expired":0,"cancelled":0,"paid":7,"barters":6,"gifts":0,"units":45,"gp":757,"errors":0}}
MARKET_CHECK {"tick":1500,"seconds":900,"checks":4,"actors":500,"gp":106800,"logs":1250,"essence":83,"movedLogs":60,"movedEssence":11,"participants":40,"tradeMemories":40,"contacts":500,"meetings":1141,"conversations":466,"errors":0,"peer":{"offered":20,"countered":8,"refused":0,"expired":0,"cancelled":0,"paid":9,"barters":11,"gifts":0,"units":71,"gp":974,"errors":0}}
MARKET_CHECK {"tick":2000,"seconds":1200,"checks":5,"actors":500,"gp":106800,"logs":1250,"essence":83,"movedLogs":66,"movedEssence":12,"participants":44,"tradeMemories":44,"contacts":500,"meetings":1517,"conversations":612,"errors":0,"peer":{"offered":23,"countered":10,"refused":0,"expired":0,"cancelled":0,"paid":10,"barters":12,"gifts":0,"units":78,"gp":1082,"errors":0}}
MARKET_CHECK {"tick":2500,"seconds":1500,"checks":6,"actors":500,"gp":106800,"logs":1250,"essence":83,"movedLogs":78,"movedEssence":14,"participants":52,"tradeMemories":52,"contacts":500,"meetings":1898,"conversations":754,"errors":0,"peer":{"offered":29,"countered":13,"refused":2,"expired":0,"cancelled":0,"paid":12,"barters":14,"gifts":0,"units":92,"gp":1299,"errors":0}}
MARKET_CHECK {"tick":3000,"seconds":1800,"checks":7,"actors":500,"gp":106800,"logs":1250,"essence":83,"movedLogs":78,"movedEssence":14,"participants":52,"tradeMemories":52,"contacts":500,"meetings":2275,"conversations":899,"errors":0,"peer":{"offered":31,"countered":15,"refused":5,"expired":0,"cancelled":0,"paid":12,"barters":14,"gifts":0,"units":92,"gp":1299,"errors":0}}
MARKET_CHECK {"tick":3500,"seconds":2100,"checks":8,"actors":500,"gp":106800,"logs":1250,"essence":83,"movedLogs":93,"movedEssence":16,"participants":62,"tradeMemories":62,"contacts":500,"meetings":2658,"conversations":1047,"errors":0,"peer":{"offered":36,"countered":18,"refused":5,"expired":0,"cancelled":0,"paid":15,"barters":16,"gifts":0,"units":109,"gp":1623,"errors":0}}
MARKET_CHECK {"tick":4000,"seconds":2400,"checks":9,"actors":500,"gp":106800,"logs":1250,"essence":83,"movedLogs":108,"movedEssence":17,"participants":72,"tradeMemories":72,"contacts":500,"meetings":3042,"conversations":1214,"errors":0,"peer":{"offered":44,"countered":23,"refused":8,"expired":0,"cancelled":0,"paid":19,"barters":17,"gifts":0,"units":125,"gp":2057,"errors":0}}
MARKET_OK
LAB_FINISHED
Candidate and mirror unchanged 10FB680145A075D1DDA33D983A1D9C375C6C1F388D7A909500AED7788D557691
```

## day

```text
versations":42073,"races":10818,"results":10818,"trades":0,"errors":0,"groupRaces32":594,"groups32":2246,"botGroups32":2246,"ended32":2222} {"started":12198,"peers":12198,"done":12184,"ended":0}
LONG STATS 142000 85200 500 1183 500 500 561910 {"decisions":0,"routeChoices":0,"meetings":89903,"conversations":42384,"races":10885,"results":10885,"trades":0,"errors":0,"groupRaces32":598,"groups32":2260,"botGroups32":2260,"ended32":2236} {"started":12273,"peers":12273,"done":12264,"ended":0}
LONG STATS 143000 85800 500 1191 500 500 567011 {"decisions":0,"routeChoices":0,"meetings":90514,"conversations":42687,"races":10955,"results":10955,"trades":0,"errors":0,"groupRaces32":607,"groups32":2280,"botGroups32":2280,"ended32":2256} {"started":12352,"peers":12352,"done":12338,"ended":0}
LONG STATS 144000 86400 500 1200 500 500 572390 {"decisions":0,"routeChoices":0,"meetings":91146,"conversations":42990,"races":11034,"results":11034,"trades":0,"errors":0,"groupRaces32":611,"groups32":2294,"botGroups32":2294,"ended32":2270} {"started":12426,"peers":12426,"done":12416,"ended":0}
LAB pass sustained 500 actual AI actors
LAB_NATIVE_OK
LAB_FINISHED
```

## direct-C-routing

```text
res484, i am training mining. -> Good luck with Mining!
res484, i like crafting. -> Crafting? Nice choice.
res484, what am i training? -> You said you were training Mining.
res484, what was i training? -> You said you were training Mining.
res484, what do i like training? -> You said you enjoy Crafting.
res484, what did we talk about? -> We talked about how you like Crafting and your Mining training.
res484, what is your goal? -> Aiming for 7 prayer
res484, why? -> could use some prayer xp
res484, how close are you? -> at 1 prayer now, 6 levels to go
res484, what kind of trader are you? -> I enjoy trading. I like to share when I can.
res484, got any jokes? -> I am better at training than telling jokes.
res484, do you remember what i was training? -> You said you were training Mining.
res484, are we trading partners? -> We need a few good trades first.
res484, who do you usually trade with? -> I have no regular trading partner yet.
res484, who are your friends? -> I am still getting to know people.
res484, how long have we known each other? -> We met recently.
{
  count: 500,
  players: 4,
  elapsed: 384,
  mode: 'end',
  greetings: { Clove: 0, Holly: 0, Dill: 0, Rose: 0 },
  peerTargets: 311,
  meetings: 512,
  exchanges: 0,
  peerSamples: 12,
  contacts: 8,
  replies: 64,
  expired: 0,
  overflow: 0,
  faults: 0
}
```

## direct-C-team

```text
PASS 57 team checks
PASS 3 race checks
```

## direct-C-group

```text
PASS 18 social integration cases
```

## direct-C-single

```text
Follow-up questions to one resident 324 public delays [ 6, 8, 10 ]
Agreed private quote records checked 40 trades initiated 0
{
  count: 500,
  players: 4,
  elapsed: 2040,
  mode: 'end',
  greetings: { Clove: 0, Holly: 0, Dill: 0, Rose: 0 },
  peerTargets: 492,
  meetings: 2728,
  exchanges: 0,
  peerSamples: 12,
  contacts: 20,
  replies: 524,
  expired: 0,
  overflow: 0,
  faults: 0
}
```

## direct-C-burst

```text
{"count":500,"players":4,"elapsed":3600,"mode":"end","greetings":{"Clove":0,"Holly":0,"Dill":0,"Rose":0},"peerTargets":499,"meetings":4800,"exchanges":0,"peerSamples":12,"contacts":32,"replies":400,"expired":0,"overflow":0,"faults":0,"attempts":400,"counts":[100,100,100,100]}
{"count":500,"players":5,"elapsed":3600,"mode":"end","greetings":{"Clove":0,"Holly":0,"Dill":0,"Rose":0,"Elm":0},"peerTargets":500,"meetings":4800,"exchanges":0,"peerSamples":12,"contacts":32,"replies":500,"expired":0,"overflow":0,"faults":0,"attempts":500,"counts":[100,100,100,100,100]}
{"count":500,"players":6,"elapsed":3600,"mode":"end","greetings":{"Clove":0,"Holly":0,"Dill":0,"Rose":0,"Elm":0,"Pip":0},"peerTargets":497,"meetings":4800,"exchanges":0,"peerSamples":12,"contacts":31,"replies":600,"expired":0,"overflow":0,"faults":0,"attempts":600,"counts":[100,100,100,100,100,100]}
```

## direct-C-crowd

```text
{"count":500,"players":10,"elapsed":4800,"mode":"end","greetings":{"Clove":0,"Holly":0,"Dill":0,"Rose":0,"Elm":0,"Pip":0,"Rowan":0,"Wren":0,"Tulip":0,"Kite":0},"peerTargets":499,"meetings":6400,"exchanges":0,"peerSamples":12,"contacts":32,"replies":1000,"expired":0,"overflow":0,"faults":0,"attempts":1000,"counts":[100,100,100,100,100,100,100,100,100,100]}
```

## direct-C-traffic

```text
{"count":500,"players":4,"elapsed":3600,"mode":"end","greetings":{"Clove":7,"Holly":6,"Dill":6,"Rose":5},"peerTargets":499,"meetings":4777,"exchanges":23,"peerSamples":12,"contacts":32,"replies":0,"expired":0,"overflow":0,"faults":0,"blocked":false}
{"count":500,"players":4,"elapsed":3606,"mode":"end","greetings":{"Clove":0,"Holly":7,"Dill":7,"Rose":9},"peerTargets":499,"meetings":4787,"exchanges":23,"peerSamples":12,"contacts":32,"replies":1,"expired":0,"overflow":0,"faults":0,"blocked":true}
{"count":500,"players":4,"elapsed":3606,"mode":"start","greetings":{"Clove":8,"Holly":8,"Dill":7,"Rose":0},"peerTargets":498,"meetings":4784,"exchanges":23,"peerSamples":12,"contacts":32,"replies":1,"expired":0,"overflow":0,"faults":0,"blocked":true}
{"count":500,"players":4,"elapsed":3600,"mode":"end","greetings":{"Clove":0,"Holly":0,"Dill":0,"Rose":0},"peerTargets":499,"meetings":4800,"exchanges":0,"peerSamples":12,"contacts":32,"replies":300,"expired":0,"overflow":0,"faults":0,"attempts":300,"delivered":300}
```

## direct-C-shortpeer

```text
{"elapsed":3600,"met":500,"targets":491,"exchanged":308,"talk":920,"stats":{"meetings":4390,"conversations":920,"races":179,"results":87,"greetings22":69,"groups32":33,"botGroups32":33,"groupRaces32":7,"finished32":28},"teams":{"started":138,"peers":99,"done":126,"ended":6},"peakTeams":15,"peakRaces":32,"accepted":39,"outcomes":{"complete":126,"timeout":6},"observed":42107,"maxContacts":23,"arrivals":49,"checkpoints":1}
PASS
```
