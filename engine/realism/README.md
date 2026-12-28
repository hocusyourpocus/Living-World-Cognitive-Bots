# Everyday realism (Cognitive Bots 1.7)

This change makes residents talk and behave more like players. It uses local rules only: no language model, no network and no extra process.

`Realism17.js` holds the behavior. The server loads it from the JAR at `local/livingworld/Realism17.js`. `build.py` adds the file and small guarded hooks to `Autonomy11.js`.

## What changes

- **Conversation.** Residents answer everyday remarks, player news, jokes, insults, opinions, directions, training advice and bot accusations. Unknown remarks get a short human reply when the resident was addressed. Repeated questions are noticed. Passwords, links, private details and commands still get no answer, and residents never repeat text on request.
- **Stories.** Residents only describe deaths, levels and purchases the server recorded.
- **Dream items.** Most residents save for one item. They hold money back from other gear, but not from supplies. They buy only when the item is in market stock, they can use it, and they are at a bank. The purchase goes through the existing `shop12` code, and only its receipt counts. Nothing creates items or GP.
- **Reactions.** Residents may react to their own levels, deaths and purchases, and say "gz" when a nearby player levels. There is a shared cooldown and a personal one.
- **Habits.** Boredom fades in and out, so residents rotate between activities they like. They hesitate for varied times, sometimes drift off for up to 47 seconds, run when they have energy, and use a few emotes.
- **Places.** A resident's favorite place and skill come from what it really does. A place where it died is tried last for a week. It is never blocked if it is the only option.

## Saved data

`r.real17` on residents: at most 1,000 bytes, usually under 300. Damaged notes are dropped without touching the resident. V12.9 and the Grand Exchange build ignore and keep the field, so going back is safe.

`-Dlivingworld.realism17=off` turns the whole change off.

## Build and test

```
python -B engine/realism/build.py path/to/server.jar path/to/new/server.jar
node tests/conversation.cjs
```

The tests read the scripts in [engine/current](../current). To test another server, copy its scripts into an empty folder with `tools/import-game.py` and pass that folder to the test. Live scenarios are in [tests/live](../../tests/live).

`build.py` accepts V12.9 and V12.9 with the Grand Exchange fix. Every hook stays on its original line, because the fast-forward reads `Autonomy11.js` by line number. A new JAR still needs its hash in `$expectedJar` in `Living-World-Fast-Forward.cmd`.
