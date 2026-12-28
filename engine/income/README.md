# Resident income

Residents pick up their own loot, alchemise or sell it, and keep most of what they earn. `Income19.js` holds the behavior. The server and the optional fast-forward both load it from the JAR. It first shipped in game 12.10.

## Where GP comes from

`S.income19` counts every coin. GP enters by monster coin drops, High Alchemy and general store sales, each confirmed by the server first. In the fast-forward, some leaves as shop spending. Exchange sales and rune purchases only move existing GP. Nobody is granted GP, items or XP.

`-Dlivingworld.income19=off` turns it off in the live server. It does not affect the fast-forward.

## Build

```
python3 -B build.py path/to/server.jar path/to/output.jar
python3 -B build.py --fast-forward path/to/fast-forward.cmd path/to/output.cmd path/to/output.jar
```

The server must already contain Cognitive Bots 1.8. The build stops if any line it edits is not found exactly once. `rates.py` refreshes the drop averages from a log of the `rates` scenario in [tests/live](../../tests/live).

## Simulated year

365 days of fast-forward at 5x XP, comparing active residents:

| | New world, before | New world, after | 3-year-old world, before | 3-year-old world, after |
| --- | ---: | ---: | ---: | ---: |
| Median GP | 404 | 47,051 | 321 | 132,445 |
| Richest | 12,894 | 766,509 | 81,414 | 1,042,519 |
| Can afford a rune scimitar | 0% | 61% | 0% | 91% |

Median prices did not move. Total GP was still rising at the end of the year. The share of time spent fighting (20%) and of loot found (70%) are guesses.

## Limits

Nearly all of this gain comes from the fast-forward. In 25 minutes of ordinary play, 170 residents picked up 166 GP in coins and 138 items, because they rarely fight. They also made fewer kills than before in that single comparison, 92 against 192.
