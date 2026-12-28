# Living World 1.5 · Developer handoff

**Status**  Independent source candidate. The only executable test environment here is a synthetic simulation. No host binary, live chat log, account, save file or active integration branch was used as a data source. The comparison in P7.01 runs the standalone Java 11 scripting interpreter in a separate process.

## Components

| Path | Responsibility |
|---|---|
| `language/entries.txt`, `language/compile.cjs`, `language/runtime.es5` | Vocabulary, validation, generation and lookup code. Use `node language/compile.cjs` to compare a fresh build with `language/lex.js`. |
| `core/parse.js` and `core/speech.js` | Interpret short turns, select a supported fact, rank phrases and enforce line limits. |
| `core/voice.js` and `core/adapt.js` | Create, restore and evolve stable language profiles from trusted events. |
| `core/chat.js` | Coordinate the local audience, keep temporary context and revalidate pending drafts. |
| `demo.cjs`, `tools/runtime.cjs`, `fixtures/` | Synthetic snapshots, deterministic replay and fixed control. The comparison control is a purpose-built script. |
| `test.cjs`, `tests/`, `tools/` | Register-driven accounting, independent assertions, replays, capacity measurements and blinded review. |

## Dictionary revision 2

The runtime contract remains snapshot version 1. The lexicon now reports version 2. `LWLex.lookup(text)` returns the longest matching spans. `LWLex.phrase(LWLex.tokens(text))` identifies an indexed expression by topic, role and preparation. `LWLex.scan(words,context,true)` exposes the underlying vocabulary for compound prompts. A standalone “pc” remains ambiguous. It can be a price check in front of “rune scim” or a minigame when asking a team to play.

The optional fields below extend a resident's permitted facts. Missing facts produce uncertainty, restraint or a clarification. A known noun never grants the planner a quote or an item. These names and values are synthetic until a real adapter verifies them.

| Field | Example | Meaning |
|---|---|---|
| `stock` | `{"rune 2h sword":4,"raw shark":16}` | Verified spare quantities keyed by canonical item name, with preparation where needed. Keep the pilot lobster fields in `inventory.raw` and `inventory.cooked`. |
| `quoteTopic` | `"rune scimitar"` | Exact canonical item for a current quote. Require a valid price, validity flag and expiry. |
| `tips` | `{"fly fishing":"feather"}` | An item the resident knows how to use for the named activity. |
| `sightings` | `{"goblin":"lumbridge"}` | Known creature and place. The reply describes a past observation. |
| `landmarks` | `{"draynor bank":"draynor market"}` | A nearby place the resident knows for a destination. |
| `inviteTopic` | `"castle wars"` | Prevents an accepted invitation from being reused for another activity. Supply it together with host-owned status. |
| `ready` | `false` | Confirmed readiness, separate from willingness or invitation status. |

The compiler combines `language/entries.txt` with `equipment.cjs`, `activities.cjs`, `chatwords.cjs` and `phrases.cjs` in the language directory. See `language/SOURCES.md` for counts and overlap handling. The browser preview embeds the exact six runtime files. For later releases, replace its first inline script with their concatenation in the order given by `tools/runtime.cjs`, then retest it.

## Minimal simulation

Save this example as a separate root-level file called `example.cjs` in a working copy. Use `node example.cjs`. The same engine can run without Node APIs. Load the six scripts in the order listed by `tools/runtime.cjs`, omitting the control in production.

```js
const api = require('./tools/runtime.cjs').load(false)
const room = api.LWChat.create({seed:203, maxQueue:64, lines:2})
const mira = {
  id:'Mira', profile:api.LWVoice.create('Mira',57),
  facts:{area:'catherby', skill:'fishing', levels:{fishing:73,cooking:66},
         goal:76, reason:'sharks', friend:true}
}
const ask = (seq,text) => ({
  id:'q'+seq, seq, thread:'t1', sender:'guest', channel:'private', to:'Mira', text
})
function step(now,events) {
  const r = room.step({version:1, now, residents:[mira], events})
  console.log(now, r.delivered.map(x=>x.text), r.pending, r.trace)
}
step(0,[ask(1,'fishing lvl?')])
step(10,[])
step(11,[ask(2,'going for 99?')])
step(21,[])
```

## Input and output contract

- Supply a complete, permitted audience at each step, including when `events` is empty. Pass all events for one timestamp together in authoritative order. Use nonnegative seconds for `now`. Empty steps release due lines. A backward clock or explicit reset clears queued lines and conversational context. Create a fresh room when changing the identity or sequence namespace.
- Give each resident a stable opaque `id` and matching profile. Increase `epoch` when replacing a session. Use explicit eligibility fields such as `online`, `inRange`, `muted`, `optOut`, `blockedPeers`, `busy`, `combat`, `clan`, `allowPrivate` and `allowClan`. The simulator assumes eligibility for many missing flags. A future host adapter must validate permissions before presenting any data.
- Use `facts` for permitted knowledge and `perPeer[sender]` for recipient-specific fields. Supply raw and cooked quantities separately. A priced reply requires a current quote with an expiry. Only supply verified status for invitations, trades and activity outcomes. Stable field order matters because revalidation serializes snapshot data. Unrelated changes may conservatively discard drafts.
- Events require unique `id`, `sender`, `thread` and `channel`. Use 1–72 ASCII letters, numbers, underscores, periods, colons, @ or hyphens in IDs. Chat takes up to 240 characters. Use `public`, `private` with `to`, or `clan` with `clan`. The renderer also tests overhead lines separately. Native overhead delivery still needs host mapping. Mark bot input with `fromBot:true` and supply depth.
- Use increasing integer `seq` per channel, clan, sender, thread and recipient. Keep revision numbers on cancellations. Inject movement, mute, logout, answers and invalidations explicitly. The simulator retains the last 2,048 event IDs and 2,048 sequenced revisions, up to 256 threads and ten recent meanings per retained speaker. Retain durable deduplication and ordering at the host boundary. The room queue defaults to 64 drafts. Drafts expire no later than 25 virtual seconds after creation.
- `step` returns `trace`, `pending` and `delivered`. The last list means the simulation released a line. Each line carries an ID, event, speaker, recipient, thread, channel, timing, meaning, frame and supporting fields. A real host must revalidate against current state and acknowledge delivery. A line cannot grant items, authorize a transaction, join a team or complete an activity.
- Only the event owner can confirm learning. Use the profile returned by `LWAdapt.apply(profile,event)`. The four allowed event kinds are `exposure`, `relationship`, `delivered` and `mood`. See the examples at the top of `core/adapt.js`. Store approved profile data by stable identity only. Never persist raw messages, pending drafts or room traces as profile data.

## Review and next phase

Two independent readers each see 120 paired scenes in six settings. Have them rate both sides, choose A, B or Tie, and flag awkward moments. Export votes before closing a page and reload the export to resume. Keep the packets and key from the same build together. With both finished exports in this folder, run the scorer.

```powershell
node tools/score.cjs evidence/answer-key.json review-1-votes.json review-2-votes.json
```

The proposed threshold is 65% preference overall and 50% in each setting, counting ties at half weight over 240 judgments. Check per-reader ratings and disagreements. Record P7.09 only after genuine reviews. Reserve new scenarios for a subsequent round if this material informs changes. The control does not represent the unfinished v1.3/v1.4 integration.

After the combined release is accepted, identify its exact build and client, work on a separate copy, map real IDs and permissions, then stage a disabled-by-default adapter. Compare proposed replies without sending any. Establish one owner each for chat delivery, relationships, persistence and game actions. Verify opt-out, migration, rollback, client rendering, timing and performance. Use the ten P8 entries in the register and repeat affected independent checks. Repeat the blinded comparison against the accepted unchanged host. Keep the previous integration run under its original owner.
