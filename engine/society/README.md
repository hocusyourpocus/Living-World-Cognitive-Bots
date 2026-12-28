# Cognitive Bots 1.8

Local rules only, no AI model. One new script, `Society18.js`, plus small hooks in `Autonomy11.js` and five helper names shared by `Realism17.js`.

## Build
`python3 -B build.py path/to/server.jar path/to/output.jar`

The input must already contain Cognitive Bots 1.7 and the natural wording fix. The build stops if any line it edits is not found exactly once, never changes the input and never moves a line. Place it after wording, V10.10 and mouse fixes.

After a rebuild, update the fast-forward's `$expectedJar`.

**Switch off:** `-Dlivingworld.society18=off`. **Go back:** 1.7 loads the same world, if it was closed normally, and ignores the extra notes.

## Fast-forward
One changed line is inside the ranges the fast-forward reads: 2904. It gains `if(typeof lw18!=='undefined')o.utility+=lw18.run('pull',0,v.r11,k);`, which does nothing there because `lw18` does not exist. `ff.py` for 24 hours on the same saved world gave the same statistics with and without 1.8, kept the notes and clan, and the result loaded in the server. The Windows script itself was not run.

## What is saved
- `r.soc18` per resident, only when there is something to keep. At most 900 bytes, about 95 on average in the 500-bot run. Damaged notes are dropped, the resident is kept.
- `last.ai11.town18`: up to 40 clans of 25, 8 news items, 19 watched prices.

## Tests
Live scenarios are in [tests/live](../../tests/live). Results, performance and what is still untested are in the [testing guide](../../docs/TESTING.md#versions-17-and-18).

## Limits
- "Fight a boss" means a bot walks with you and helps only where several players may attack the same monster. It will not enter the Wilderness, and it does not travel to a far boss by itself.
- A bot accepts a minigame only if it could already go there from where it stands.
- Each bot keeps notes on three players, two facts each.
