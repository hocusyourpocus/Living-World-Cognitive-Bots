# Living World · Cognitive Bots 1.5

**Independent conversation build · 36,000-entry dictionary | 26 December 2026**  
Phases 0–7 cover offline development and automated qualification. This archive contains source, a playable chat preview, test tools and evidence. Keep it separate from your installation. It has no patch installer, game client, game world or launcher changes.

## Try the conversation room

Extract the ZIP to a new folder and open **Conversation-Room.html** in a browser. Everything runs locally. Pick a scene, choose public chat or a name, then click a suggested line or type your own. Wait for the answer before asking a follow-up. The speed control changes the simulation clock. Select normal timing to judge pauses.

| Scene | Try it | What to watch for |
|---|---|---|
| Fishing spot, private with Mira | “fishing lvl?” → “going for 99?” → “why 76?” → “no i meant your cooking lvl” | She can carry the subject across turns, then answer for Cooking. The supplied levels are 73 and 66. |
| Bank counter, public | “anyone selling lobs?” → “100” → “raw btw” | Kit has only 80 raw lobsters. A different resident has cooked ones. Watch for a change of speaker or a withdrawn draft. |
| Bank counter, normal timing | “buying 100 raw lobs” then immediately “nvm got some” | The unsent offer should disappear. Expand the explanation below the input to see the cancellation. |
| Team lobby, private with Mira | “wanna cw?” | Mira already accepted and plans to bank first. Compare with an undecided resident. No invitation is actually sent. |

Switching scenes or recipients clears the room. The preview uses the exact tested dictionary and conversation code with three example residents. It keeps temporary conversation history in memory and performs no gameplay, account changes or long-term training. The browser can still provide its own input history.

## Explore the expanded dictionary

Choose **Check the dictionary** below the chat input. Look up “pc”, “rune 2h”, “wtb raw sharks” and “howdy”. You can see the matching topic and whether it is restricted to input or to a particular channel. Use **Vocabulary.tsv** for the complete sorted list, with one row per distinct form. Open it as a tab-separated file in a spreadsheet or text editor.

Try “any advice on fly fishing?” with Mira. Ask “pc rune scim?” and “wtb 3 rune 2h swords” at the bank. Rowan has a synthetic quote for a rune scimitar and four two-handed swords. The responses depend on those facts. The example prices and stock are private simulation data.

## What changed

- The dictionary grew from 1,974 to **36,000 distinct active forms** across **3,360 meanings**. It has 12,950 names, words and aliases plus 23,050 short constructions. Of the total, 14,954 are eligible for output in at least one channel and 21,046 are input only. The speech planner uses appropriate subsets based on facts, audience and intent.
- Current coverage includes 24 skills, 316 skill actions, 1,792 items, 397 locations and 20 quests. A known name does not grant a resident knowledge of a quest, price, route or recipe.
- The parser keeps threads separate, resolves follow-ups and repairs, and asks for missing details. It can leave unsupported prompts unanswered.
- The reply planner uses known facts, a limited grammar and weighted phrases. Residents vary in brevity, tone, timing and willingness to speak. They can still sound repetitive outside the tested situations.
- A room arbitrates who replies, defers speech while busy and rechecks unsent lines. A confirmed event can change vocabulary preferences gradually. Only reviewed tokens qualify. Raw message text is excluded from learned profiles.

There is no external AI, inference service or internet dependency. The design is intentionally limited to supported English in-game conversation.

## Read the evidence

1. Start with **RESULTS.md**. Detailed measurements are in `evidence/results.json`. The project roadmap in `docs/` preserves its original planning language.
2. Open the HTML test register in `docs/`. Choose **Load results** and select `evidence/register-results.json`. The 69 automated entries have recorded outcomes. P7.09 and the ten P8 checks remain unrun.
3. See `evidence/bank-pilot.json` for sample exchanges and traces. The code and host boundaries are described in **HANDOFF.md**. The dictionary ledger is `language/SOURCES.md`.
4. For the outstanding human comparison, give one reader `review/review-1.html` and a second reader `review/review-2.html`. Share only the assigned page. Keep the answer key and source away from reviewers until both finish. See the handoff for scoring.

## Run locally with Node.js

From the extracted folder, use Node.js 24 for the same runtime family as the recorded run. No package installation is needed. The first four commands work without Java.

```powershell
node demo.cjs only-raw
node demo.cjs cancel-due
node tools/reproduce.cjs
node tools/dictionary.cjs
```

The complete automated run also needs a Java 11 distribution with Nashorn's `jjs.exe`. Substitute the path to that interpreter. The runner launches it separately for the comparison. Do not point it at a game executable.

```powershell
node --max-old-space-size=256 --expose-gc test.cjs --jjs "C:\path\to\java11\bin\jjs.exe"
```

The runner prints its private output directory under the system temporary folder. To resume saved batches, add `--resume "C:\path\to\LW15-run-xxxxxx"` to the same command with identical sources and suite selection. Short suites may repeat. A change to a tested input requires a fresh run. Check `outcome` and the recorded IDs before treating any run as complete.

The independent build is ready for human evaluation. Connecting it to the accepted combined release is a separate phase.
