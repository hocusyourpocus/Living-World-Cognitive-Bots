# Live scenarios

`run.sh` copies a game folder, adds one scenario to a copy of `server.jar`, and starts it with 20 residents and a synthetic player. Ticks last 20 ms instead of 600 ms. Never point it at an installed world, and never play on a test JAR.

You need Linux, JDK 11, Python 3 and an extracted `game.zip` from a [Living World release](https://github.com/hocusyourpocus/2009Scape-Living-World/releases).

Run one at a time. Two servers cannot share the game port, and one that fails to open it does not close its world properly.

```sh
./run.sh server.jar game work/society society 1500
./run.sh server.jar game work/persist persist 100
./run.sh server.jar game work/persist persist 100 restart
```

| Scenario | Ticks | Checks |
| --- | ---: | --- |
| `society` | 1500 | v1.8 rules, player chat, follow, clan, Castle Wars, shopping and "brb" |
| `acts` | 900 | Greetings, witnessed deaths and drops, price news, "gtg" and helping in a fight |
| `persist`, then `restart` | 100 | v1.8 notes and clans survive a restart |
| `older` after `persist`, with `restart` | 100 | The same world with v1.8 off (`-Dlivingworld.society18=off`), or on a server without v1.8 |
| `income` | 900 | Loot, High Alchemy and shop sales, with every coin counted |
| `save19`, then `restart` | 100 | Income notes survive a restart |
| `rates` | 100 | Not a test. Measures drop averages for `engine/income/rates.py`. |
| `dream` | 900 | v1.7 dream items, bought with the resident's own GP |
| `steps` | 900 | v1.7 reactions. "gz" is random, so this can fail once and pass on a repeat. The minigame and shopping steps in `society` also depend on what residents are doing. |
| `wording` | 900 | Trade talk and a two-screen trade |
| `perf` | 400 | Tick times and memory. Use `BOTS=500` and `-Dlab.big=500`. |

The last results are in the [testing guide](../../docs/TESTING.md#versions-17-and-18).
