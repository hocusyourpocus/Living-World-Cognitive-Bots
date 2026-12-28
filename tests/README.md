# Tests

| Test | Needs | Run from the repository root |
| --- | --- | --- |
| Current scripts, conversation and market | Node.js 24 | `node tools/check.cjs --current` |
| Portable kit and recorded 1.6 figures | Node.js 24 | `node tools/check.cjs` |
| 1.6 comparisons, repeated | Node.js 24 | `node tools/check.cjs --host` and `--core` |
| Live scenarios | Linux, JDK 11, Python 3 and game files | See [live](live/README.md) |

`conversation.cjs` and `market.cjs` read [engine/current](../engine/current) and can also be run alone. `support` holds the stand-in players they use. The kit keeps its own test in [portable](../portable/test.cjs), because the test is part of the download.

Results and limits are in the [testing guide](../docs/TESTING.md).
