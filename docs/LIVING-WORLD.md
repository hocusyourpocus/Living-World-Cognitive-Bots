# From a proposed action to a game event

A resident with eight raw lobsters can sell them, cook them or interrupt the trip to join friends. A preference can change which destination looks attractive. The server still decides if the route is usable, whether a buyer exists and what the resident owns when asked later.

[Game 12.10](https://github.com/hocusyourpocus/2009Scape-Living-World/releases/tag/lw-game-12.10) runs Cognitive Bots 1.8. Its scripts are in [Current](../living-world/Current), and [Source](../living-world/Source/README.md) lists what each version added. The walkthrough below follows the v1.6 decision code, which 1.7 and 1.8 build on.

The [Living World V12.9 release](https://github.com/hocusyourpocus/2009Scape-Living-World/releases/tag/lw-0.2.9-game-12.9) pairs Client V4 R3 with Cognitive Bots 1.6. This archive captures the **v1.6 C3 qualification source** and its earlier comparison builds. The original test reports describe the builds available during qualification. Check the game repository for current packaging and installation instructions.

## Follow one choice through the code

```mermaid
flowchart TD
  A[Server checks eligibility] --> B[Build resident snapshot]
  B --> C[Filter and rank options]
  C -->|No legal action| D[Wait for a new opportunity]
  C -->|Proposal| E{Still allowed?}
  E -->|No| D
  E -->|Yes| F[Game executes action]
  F --> G[Record verified result]
  G --> H[Update goals, memory and habits]
  H --> B
  G --> I[Check facts before speaking]
```

1. **Build the choice set.** In [build.py](../living-world/Source/Integration/build.py), look for the hook just before `LW14Skills.pick`. It passes the eligible skills and existing choice into `lw16.run('pick', ...)`. [mind-host.js](../living-world/Source/Integration/mind-host.js) preserves active team or race commitments and checks health, supply pressure and remaining session time. It can favor gathering when cash is low.
2. **Score alternatives.** In [mind.js](../living-world/Source/Integration/input/core/mind.js), `reason` eliminates invalid choices. `factors` adds base utility, preference, goals, mood, experience, history, cost and other context. `rank` returns a proposal. `check` rejects a stale or changed decision. A protected current action can outrank a higher-scoring interruption. The older skill planner keeps its fairness and eligibility rules.
3. **Let the world act.** [outing-host.js](../living-world/Source/Integration/outing-host.js) handles outing preferences and returns. [social-host.js](../living-world/Source/Integration/social-host.js) connects directed trust, invitations, groups and equipment. The server owns travel, queues, inventory and rewards. Acceptance alone grants neither attendance nor a prize.
4. **Learn from results.** The host records observed gains, trade settlement, travel success and failed attempts. A recent blocked route can fall out of consideration. Knowledge fades with active play. Stored preferences, goals, bounded history and counters survive a valid save. Time spent with the world closed gives no progress.
5. **Answer from evidence.** [voice-host.js](../living-world/Source/Integration/voice-host.js) turns validated facts into inputs to the existing dialogue system. It checks inventory, bank and equipment before describing possession. The [v1.5 language code](../earlier/v1.5/core) and [dictionary](../earlier/v1.5/language/SOURCES.md) handle phrasing and channel rules. An unanswered question is possible. There is no remote model or free-form language service.

## What happened in Catherby

Three staged agents each caught eight lobsters and earned 720 Fishing XP. The test fixed resources, positions and motive weights to make the branches observable.

| Resident | Observed branch | What it shows |
| --- | --- | --- |
| Kit | A blocked sale retained the fish. A later sale paid 1,408 GP. After a 3 GP net purchase, 18,000 GP became 19,405 GP. | The later answer reflected a settled sale and no remaining raw lobsters. |
| Mira | One Cooking action consumed one raw fish. An interruption left seven raw fish and one output. Cooking resumed. | A partial result survives interruption. |
| Rowan | Favored Castle Wars. A separate queue exercise used the existing portal and exit handlers. | Preference, invitation, queue entry and rewards have different requirements. |

Read the [scenario source](../living-world/Source/Integration/catherby.js) and [native capture](../living-world/reports/Native16/Catherby.json). This was a staged exercise with a synthetic player. Continuous travel and play by a human still require separate observation.

## Where each layer came from

| Version | Role | Starting point |
| --- | --- | --- |
| 1.3 | Existing friendships, rivals, conversations and permissions | [Social results](../earlier/v1.3/integration/Test-Results.txt) and [feature map](../living-world/reports/Legacy/P8.06-coverage.csv) |
| 1.4 | Activities, finite supplies, markets, travel, skill selection and community schedules | [Six source modules](../earlier/v1.4/src) and [independent run](../earlier/v1.4/reports/verified-run.txt) |
| 1.5 | Language, context, voice and controlled adaptation | [Dictionary builder](../earlier/v1.5/language/compile.cjs), [tests](../earlier/v1.5/tests) and [accepted baseline](../living-world/Source/Integration/A/Autonomy11.js) |
| 1.6 | Individual decisions, learning, social experience, personal history and financial safeguards | [Portable sources](../living-world/Source/Integration/input/core), [complete enabled script](../living-world/Source/Integration/Autonomy11.js), [controller](../living-world/Source/Integration/controller.js) and [native money service](../living-world/Source/Integration/gp/MoneyPouch.java) |
| 1.7 | Everyday conversation, dream items, reactions, habits, trade wording and a shared market | [Realism](../living-world/Source/Realism), [Wording](../living-world/Source/Wording) and [Market](../living-world/Source/Market) |
| 1.8 | Gossip, memories of players, clans, money habits, shared activities and earned income | [Society](../living-world/Source/Society) and [Income](../living-world/Source/Income) |

The Java-side financial checks remain active when individuality is disabled. The inclusive ceiling of 100 trillion GP applies to combined balances and rights. Individual stacks and orders have their own limits. See [native accounting](../living-world/reports/Money/Native-GP.md).

## Scope of this source archive

The bot scripts and tests are intended for study. Earlier code survives in the composed scripts and comparison harnesses. The paired client installer, patch deltas, caches, server JARs, world data, real accounts, private backup information and pending blind-review material are excluded. Original development notes can mention these dependencies or the release decision at that time. Some archived SHA lists cover the complete private packages. Use [the public checks](TESTING.md) for this export.

Use [the portable folder](../portable/) to build something new. The game integration depends on server classes, asset identifiers and version-specific hooks. Its historical native test scripts expect private, disposable fixtures. Keep them separate from live worlds and saves.
