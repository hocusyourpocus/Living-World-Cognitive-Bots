# Natural trade wording

Residents, market workers and duel opponents no longer explain the interface ("Right-click Trade with me", "Say deal", "Finish both trade screens"). `build.py` lists every old line beside its replacement.

- A plain "yes" or "no" now answers a price the resident just proposed. "Deal" and "no deal" still work.
- "Yes" to a group, training or race invitation goes straight to the existing join checks.
- Greeting settings are shown as a game message, not spoken.
- Prices, limits, trade checks, saved data and the right-click Trade option are unchanged.

`python -B build.py server.jar new-server.jar`

It applies to V12.9, bots v1.7, or a later build in which every old line still occurs once, and stops without writing otherwise. It changes `LocalEconomy.class` and `Autonomy11.js`. No line in `Autonomy11.js` moves. It uses `Integration/gp/build.py` to read and rebuild the controller. The fast-forward's `$expectedJar` needs the new hash.

Test: the `wording` scenario in [Lab](../Lab), 16 checks.
