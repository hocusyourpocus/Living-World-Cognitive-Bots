# Current resident scripts

These are the scripts as they are inside `server.jar` in [game 12.10](https://github.com/hocusyourpocus/2009Scape-Living-World/releases/tag/lw-game-12.10), with Cognitive Bots 1.8. [manifest.json](manifest.json) records the server and every file's SHA-256.

| File | What it does |
| --- | --- |
| `Autonomy11.js` | The resident script. It contains the four v1.6 decision modules and the v1.5 language code, and loads the three modules below. |
| `Realism17.js` | v1.7: everyday conversation, dream items, reactions and habits |
| `Society18.js` | v1.8: gossip, memories of players, clans, money habits and doing things together |
| `Income19.js` | Resident income: loot, High Alchemy and shop sales |
| `Market17.js` | Grand Exchange catalogue, recipes, stock and prices |
| `controller.js` | Economy and activities, extracted from the server's `LocalEconomy.class` |

Do not edit these copies. Change the parts in [engine](../README.md), build a server, then take a new copy:

```sh
python -B tools/import-game.py path/to/server.jar "Cognitive Bots 1.8"
node tools/check.cjs --current
```

`Autonomy11.js` and `controller.js` also contain changes made outside this project, such as 2009 prices and faster saving. Those belong to the [game repository](https://github.com/hocusyourpocus/2009Scape-Living-World).
