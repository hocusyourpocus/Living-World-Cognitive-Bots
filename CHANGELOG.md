# Changelog

Versions of the resident engine inside Living World. The [game changelog](https://github.com/hocusyourpocus/2009Scape-Living-World/blob/main/CHANGELOG.md) lists which release includes each one.

## 1.8

In [game 12.10](https://github.com/hocusyourpocus/2009Scape-Living-World/releases/tag/lw-game-12.10), 28 December 2026.

- **Gossip.** Residents pass on deaths, levels, drops and price news they saw or heard, and can say who told them.
- **Memories of players.** Each resident keeps notes on up to three players, two facts each.
- **Together.** Residents can follow, wait, train, join a nearby minigame, or help in a fight where several players may attack.
- **Clans and money habits.** Residents form clans, and differ in how they save and spend.
- **Income.** Residents pick up loot, use High Alchemy and sell to shops. This is slow in live play and shows mostly over long fast-forwards. [Source and limits](living-world/Source/Income)
- **Words match actions.** "brb" and "gtg" are followed by a break or a logout.

Notes are limited to 900 bytes per resident. `-Dlivingworld.society18=off` turns off everything except income, which has its own switch, `-Dlivingworld.income19=off`. 1.7 can load a world that was closed normally. [Source and limits](living-world/Source/Society)

## 1.7

Also first released in game 12.10.

- **Conversation.** Everyday remarks, opinions, advice and stories from recorded events.
- **Dream items.** Most residents save for one item and buy it from market stock with their own GP.
- **Reactions and habits.** Reactions to levels, deaths and purchases, and activities that rotate with boredom.
- **Trade wording.** Residents no longer explain menus and commands.
- **Shared market.** Off-screen workers supply the Grand Exchange, customers have limited money, and prices settle.

It is limited to 1,000 bytes per resident. `-Dlivingworld.realism17=off` turns the conversation and habit changes off. [Source by version](living-world/Source/README.md)

## 1.6

Individual decisions, learning, social experience, personal history and money safeguards. The [portable kit](portable/README.md) uses these four decision modules. [How it works](docs/LIVING-WORLD.md)

## 1.3 to 1.5

Friendships and conversation (1.3), activities, markets and travel (1.4), and the language engine (1.5) are in [earlier](earlier) and [living-world](living-world).
