# The resident engine

[current](current) holds the scripts exactly as the game runs them. The other folders hold the parts they are made from.

| Folder | Version | What it does |
| --- | --- | --- |
| [decisions](decisions) | 1.6 | Ranks choices and keeps goals, mood, history, groups and spending limits. The [portable kit](../portable/README.md) is built from these four files. |
| [language](language) | 1.5 | Understands chat and phrases replies. Its generated dictionary is in the [archive](../archive/v1.5/language/SOURCES.md). |
| [market](market) | with 1.7 | Off-screen workers, finite customer money and settled prices |
| [realism](realism) | 1.7 | Everyday conversation, dream items, reactions and habits |
| [wording](wording) | with 1.7 | Trade talk in players' words |
| [society](society) | 1.8 | Gossip, memories, clans, money habits and shared activities |
| [income](income) | with 1.8 | Loot, High Alchemy and shop sales |

The code that connects the 1.6 decisions to the server is in the [1.6 archive](../archive/v1.6/Source/Integration).

## Build a server

V12.9 already contains 1.6. Each step below reads one `server.jar`, writes a new one, and stops if a line it edits is not found exactly once. `jar.py` is shared by the build scripts.

```sh
python -B engine/market/build.py V12.9/server.jar step1.jar
python -B engine/realism/build.py step1.jar step2.jar
python -B engine/wording/build.py step2.jar step3.jar
python -B engine/society/build.py step3.jar step4.jar
python -B engine/income/build.py step4.jar step5.jar
```

The game build adds its own fixes between steps 3 and 4, the 2009 prices between 4 and 5, and faster saving and quests at the end, so `step5.jar` is not the released server. The [12.10 game sources](https://github.com/hocusyourpocus/2009Scape-Living-World/releases/tag/lw-game-12.10) contain every step.

## Add a new version

1. Put the feature in its own folder here, with a README and a build script.
2. Build and test the server.
3. Run `python -B tools/import-game.py path/to/server.jar "Cognitive Bots X.Y"` to refresh [current](current).
4. Run `node tools/check.cjs --current` and update the [changelog](../CHANGELOG.md) and [test results](../docs/TESTING.md).
