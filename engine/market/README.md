# Shared Grand Exchange market

This change applies to the exact Living World V12.9 `server.jar` (SHA-256 `81281c4e…`).

`Market17.js` holds the exchange catalogue, recipes, stock targets, customer demand, worker rules and pricing. The server loads it from the JAR at `local/livingworld/Market17.js`. The optional fast-forward reads the same file from the installed server, so the two cannot drift apart. The script stops without changing the world if the module is missing or has a different version.

## What changes

- **Workers run off-screen.** V12.9 retired the 40 walking workers, which left most products without a supplier. They now trade every 10 minutes of world time. Ingredients leave the market and products enter it in the same database transaction. Each product still needs its real ingredients, shelf space and treasury funds.
- **Customers have a finite fund.** Workers with more than 60,000 GP (250,000 for merchants) put at least 2,000 GP per round, or a tenth of the surplus if that is more, into the existing customer fund, which holds at most 180,000 GP. In a fast-forward, residents also spend a quarter of anything above 500 GP after each session. Live residents do their own shopping. Customers pay the treasury and leave at least half a shelf for players. If the treasury falls below 1,000,000 GP, customers pay ahead so it can keep buying stock. Spare customer money also rebuilds it to 2,000,000 GP.
- **Prices settle.** The old formula could only push a well-used item toward its upper limit. Scarcity is now measured from a three-quarters-full shelf, with a gentle pull toward the item's base price. The existing upper and lower limits are unchanged.
- **Older fast-forwarded worlds are repaired once.** A processing worker with under 10,000 GP is topped up to 50,000 GP from the treasury. The treasury keeps at least 500,000 GP. The save records the repair as `market17.repair`.
- **Residents can sell the cooked fish they make.**
- **Basic supplies no longer say "Unlimited".** The exchange window shows current stock "+ daily supply".

Every GP movement comes from an existing balance and respects the 100 trillion GP limit. Player orders are only filled by the normal exchange code.

## Build and test

The game later adds early 2009 prices and a fixed supply of discontinued items to this file. [current/Market17.js](../current/Market17.js) includes them.

```
node tests/market.cjs engine/market/Market17.js
python -B engine/market/build.py path/to/V12.9/server.jar path/to/new/server.jar
```

`build.py` only reads the source JAR and refuses any other build. It changes three entries, adds one, and checks that every other entry is identical. After changing `Market17.js`, rebuild and put the new JAR hash in `$expectedJar` in `Living-World-Fast-Forward.cmd`.

## Items without a simulated supplier

Big bones, dragon bones, green dragonhide, blood runes, soul runes, bailing buckets and the prayer, super, ranging, antipoison and magic potions have no worker or fast-forward recipe. They appear when a player or a live resident sells them. Nothing creates them automatically.
