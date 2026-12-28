# Client and private GP validation

## Supported clients

The V3 and V4 testing branches retain their existing menus, public speech, private messaging and native stack handling. The same offline owner-only F6 inspector is added to all three clients. Each V4 branch retains its own interface and server hooks, including the original opt-in minimap channel. V4 R2 is pinned to the project testing archive with SHA-256 449C6332E34C93BC3DCD9951347A93FBD345B9898E85FAD6A6EA643E5162CB25. This packaging work used separate copies. It did not modify that project.

F6 works with the matching local server in the client working directory. When open, the client polls privately at approximately four-second intervals. Five-second expiry, a one-use request number and the server's balance check protect stale confirmations. No public chat line or new game opcode is used. During a PIN or lock the server masks both amounts. The client never displays a combined or spendable ownership total. A transfer goes through the existing server permission and inventory paths. The visible pouch updates from the verified response. The submitted amount is capped at one physical coin stack.

## GP.10 evidence

Each installed client is exercised through Java 11 with the actual patched Chat entry point, transfer review and panel rendering. Screens in displays are offscreen captures of native game components and the Swing inspector with synthetic data. They are useful for verifying formatting and dimensions. They are not live-player screenshots. The native command-buffer tests run the F6 key path on paired and legacy server copies and verify private query and withdrawal fields without opening a network connection.

| Pouch GP | Compact amount | Required exact readout |
| ---: | ---: | ---: |
| 2,147,483,648 | 2.1B | 2,147,483,648 GP |
| 99,999,999,999,999 | 99.9T | 99,999,999,999,999 GP |
| 100,000,000,000,000 | 100T | 100,000,000,000,000 GP |

The tests sweep all 10,000 values immediately below the cap in each client, inspect legal and malformed values, reject requests above a physical stack and stale or duplicate confirmations, then check PIN, lock, logout, timeout, replacement actor, reconnect and world-switch behavior. V4 receives supplementary owner-only update tests. The expanded R2 pouch suite exercises 640 paired frames covering fixed, resizable, short-sidebar, collapsed and expanded states. The V4 server tests use actual installed classes and the active economy handler with synthetic players. They check the three boundary balances, repeat suppression, login/logout and opt-in delivery, PIN masking, withdrawal/deposit limits and native controller behavior.

The unmodified V3 client has no opt-in path. Each unmodified V4 decoder is tested with the prior protocol at all three thresholds and in the hidden state. F6 remains inactive on a paired legacy server. A legacy client cannot request the extension through its ordinary interface. The installer rejects cross-family combinations. Old clients should never be substituted manually. A forced combination does not receive the new display guarantees.

## P8.08 evidence

* Gear and movement use five equipment states, teleport resets and all eight movement directions per state. The original and installed clients must agree on the resulting equipment checksums and movement queues.
* Each candidate exercises 2,048 ordered public arrivals against the supplied client cache, checks text widths and renders public chat and overhead captions. Mixed-channel captures add private and clan text. Separate captures replay actual dialogue rows emitted by the isolated version C native fixture. The channel inputs are synthetic, while the words in those native captures are the recorded fixture output.
* The existing V4 chat, skills, guide, tab and bank suites are rerun where available. The R2 skills suite uses a private, read-only test copy of its standard XP plugin. Each client JSON lists executed suites and checks. The formatter count in R2 is cumulative and includes the initial chat assertions. The JSON entries are nested checks and workload rows. They should not be summed as independent release register items.
* One-to-one authorization, timing, cancellation and bot invitations are server behaviors covered separately by the native gameplay and dialogue reports. These cache and command-buffer tests do not establish network recipient behavior by themselves.

## Corrections and limits

The previous compact V4 formatter did not give the required near-cap and 100T readout. The new formatter uses integer division and truncation. The previous 32-bit V4 bridge could not encode the full pouch amount. It now uses the long accessor and protects PIN and interaction-lock states. The receiver clears old values on session and account changes. F6 confirmation verifies a fresh request, exact balance, actor and one physical stack. Invalid, expired and reordered replies do not update the amount. The tests exercise these cases on the installed code.

R2 contains an earlier inactive economy script alongside the live handler. The build preserves R2's own hooks and applies the shared patch to the active handler. Its regression test extracts the live copy. Earlier test expectations at 2,147,483,647 GP and on locked balances were revised to assert correct crossing of the stack boundary and masking. Bytecode generation uses computed frames for client classes and avoids a game classloader dependency for the straight-line server delegates.

The remaining review should include actual player-to-player invitation routing, live reconnects, delayed or lost replies, manually checking 3D gear and walking animations, rapid focus changes, high-DPI and full-screen transitions, V4 minimap interaction, PIN relocking, confirmation usability and launcher behavior. Offscreen Java checks establish component behavior. They do not rate the player experience or replace an endurance run.