# Living World Cognitive Bots

**What happens when three characters see the same choices but remember different experiences?** This project started with residents who fish, trade, train together and answer questions in Living World. The same decision code also runs in a small space-station simulation you can take apart and adapt.

**Current version: 1.8.** Residents now gossip, remember players, form clans, save for items, earn their own GP and talk more like players. Play it in [game 12.10](https://github.com/hocusyourpocus/2009Scape-Living-World/releases/tag/lw-game-12.10). See [what changed](CHANGELOG.md).

[**Download the portable kit · 90 KiB ZIP**](https://github.com/hocusyourpocus/Living-World-Cognitive-Bots/raw/refs/heads/main/downloads/living-world-portable-1.6.zip) · [Adapt it to your game](portable/README.md) · [Explore the original integration](docs/LIVING-WORLD.md) · [Inspect the results](docs/TESTING.md)

## Try it in two minutes

1. Extract the ZIP and open **portable/index.html** in a current browser. Everything runs locally. You can also run `node portable/relay.js` from the repository root.
2. Switch between **Sol**, **Ivo** and **Nia**. With the same initial resources the engineer prioritizes repairs, the surveyor explores and the medic helps the crew. The demo gives each a strong preference so you can see the effect.
3. Start a solar storm. A safety rule overrides all three preferences. Clear the storm, report a failed repair and watch the route become temporarily unavailable. Expand the score breakdown to see what changed.

The example needs no game client, API key, model download or package installation. To embed the engine, copy [living-world.js](portable/living-world.js) and [its license](portable/LICENSE). Use [relay.js](portable/relay.js) as a working example of how to supply actions and record outcomes.

## What runs where

| | Living World game | Portable kit |
| --- | --- | --- |
| Version | **1.8** | **1.6** |
| Decisions, goals, mood, history and groups | Yes | Yes, the same four modules |
| Conversation, gossip, clans, dream items, income and market | Yes | No |
| Runs in | The game's Java server | Any browser or Node.js |

Versions 1.7 and 1.8 did not change the four decision modules, so the kit stays at 1.6. The new behavior depends on the game server.

## How the bots make decisions

The host supplies the legal actions and a snapshot of the world. Each resident has stable motives, a short list of goals, changing moods and a limited memory. The engine rejects unsafe, unavailable or unaffordable options, then scores the remaining choices. It returns a proposal with reasons. The host checks again, executes an action and supplies a verified result.

A failed trip can discourage a route. A successful collaboration can affect a later invitation. A sale can be remembered even after the item has left the inventory. Decisions use rules, weighted scores and repeatable variation. The built-in learning updates the resident’s own observations. No neural network or online inference is involved.

| I want to… | Start here |
| --- | --- |
| Add decisions to my own simulation | [Portable API, fields and event examples](portable/README.md) |
| See how social behavior and dialogue work | [Game integration walkthrough](docs/LIVING-WORLD.md) and [language source](engine/language) |
| Read the current game scripts | [Current scripts](engine/current) and [source by version](engine/README.md) |
| Inspect the exact v1.6 build | [Original modules](archive/v1.6/Source/Integration/input/core), [host adapters and server scripts](archive/v1.6/Source/Integration) |
| Verify a claim or repeat a comparison | [Testing guide](docs/TESTING.md), [92-row register](archive/v1.6/Test%20register.csv) and [recorded outputs](archive/v1.6/reports) |
| Play Living World | [Game and launcher repository](https://github.com/hocusyourpocus/2009Scape-Living-World) |

## Folders

| Folder | What it holds |
| --- | --- |
| [engine](engine/README.md) | The bots the game runs now, with the source of each feature |
| [portable](portable/README.md) | The kit for your own project |
| [tests](tests/README.md) | Every current test, offline and in a live server |
| [docs](docs) | How the bots work, test results and limits |
| [archive](archive/README.md) | Versions 1.3 to 1.6 as they were, with their original reports |
| `tools` | Checks, and the scripts that build the kit and refresh `engine/current` |

## What the tests found

These are v1.6 results. Versions 1.7 and 1.8 have [their own tests](docs/TESTING.md#versions-17-and-18). The recognition tests have not been repeated on them.

| Measurement | Recorded result |
| --- | --- |
| Match the same resident across two sessions from skill choices alone | **26.2% in v1.5 → 78.3% in v1.6** across 1,000 five-way matches per build |
| Separate five-way test with richer behavior signals | **97.6%** with personal preferences, **20.3%** with uniform preferences, **20.7%** with random choices |
| Independent v1.6 automated checks | **74/74** in the original qualification run |
| Full v1.6 register | **86 passed, 4 partial, 2 pending** out of 92 |

Recognition measures how distinctive an agent’s behavior stays across sessions. **Human believability and sustainable live capacity remain open questions.** The [testing guide](docs/TESTING.md) covers the controls, slow updates, progression gaps and checks that can be repeated from this public export.

## Show us what you build

Could a colony remember who arrived to help? Could a shopkeeper change suppliers after repeated shortages? Try your own setting and [share a project or experiment](https://github.com/hocusyourpocus/Living-World-Cognitive-Bots/issues/new?template=showcase.md). A short account of one unexpected decision is welcome.

## Reuse

The **[portable kit](portable/)**, including its code, examples, tests and guide, is released under the [MIT License](portable/LICENSE). The standalone ZIP contains just that kit. Keep the license notice with copies. The grant is limited to the portable kit.

The game scripts run inside the 2009Scape-based server and use its classes. The code in `engine`, `tests`, `tools` and `archive`, including the older versions, is provided under the [GNU AGPL v3](LICENSE), like the [game source](https://github.com/hocusyourpocus/2009Scape-Living-World/tree/main/source). The four decision modules are also available under MIT, as part of the portable kit.

Neither license covers RuneScape names, trademarks or game assets, which belong to Jagex, or other third-party material.
