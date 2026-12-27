# Native GP integration and operating notes

## Money model

The inclusive ceiling is 100,000,000,000,000 GP per character per world. The human purse remains the existing v1 money-pouch27 saved attribute. A loaded resident uses its existing worker cash record, including any home vault in the ownership calculation. Linking the live bot keeps its profile from becoming a second spendable purse. This patch grants no bootstrap funds and adds no administrator minting command.

The ownership calculation covers the purse, inventory and bank coins, active direct-trade escrow, remaining GE buys at their locked bid, and 995 collections, including earned refunds. It excludes item valuations, banked equipment, other currencies, and undelivered awards at their issuing source. Transfers between stores preserve ownership. Authoritative balance arithmetic uses checked Java long operations. Accepted legacy callers can still request int-sized quotes. They see a saturated availability or room estimate, and all settlements use the real ledger. Loose item stacks, native GE order budgets and per-operation input limits stay at their existing signed-int limits. Split larger physical withdrawals into batches. The 100T limit applies to the purse and combined ownership.

The existing world treasury, GE market makers and exchange stock are economy services. They are distinct from individually linked bot purses. Market sales wait when the seller or its ownership cannot be resolved. The runtime never starts a closed-world simulation. An unlinked worker close to the cap cannot book revenue without its live stores. The inexpensive small-credit check is specific to worker records and reserves room for 4,096 full physical stacks, more than the combined bank, inventory and direct-trade capacities. Human GE balances are queried from authoritative rows.

## Access and recovery

The existing pouch menu remains available. An enhanced client requests its own exact balance and total with a private eight-digit request ID. A transfer is checked against that account, live session, current snapshot, inventory, total, permission gates and previous request. A stale or repeated action cannot spend again. The original PIN, death, combat, activity, teleport, trade and wilderness locks protect pouch access. The inspector conceals locked amounts. Loose coins retain their existing gameplay risks.

Use **::claimcoins** after unlocking the bank and making room. This completes recoverable GE payments and eligible deferred rewards. Repeated command use does not create an extra payment. Ordinary incoming transactions that exceed room are refused. Non-rejectable routed quest, activity, reward, random event and Barrows payments retain source counters in the same save as the owner. The GE coin collection hook changes the expected withdrawal row and the owner's cumulative receipt in the same SQLite transaction. One row per owner replaces an ever-growing per-payment list. Only the outstanding difference between that receipt and the saved acknowledgement can be collected.

Never copy just a character or just a database between worlds. Use the installer backup of the complete matching snapshot. Reopen the earlier backup with its matching server for rollback. An older runtime cannot safely interpret the new balances, receipts and source counters. Keep the enhanced world separate.

## Frozen host results

All **106 native assertions passed** on candidate 10fb680145a075d1dda33d983a1d9c375c6c1f388d7a909500aed7788d557691. The first process ran 101 assertions. A fresh JVM ran five recovery assertions against the same disposable database. SQLite passed its integrity check. The single cumulative receipt contained 502 GP, comprising a 500 GP cancellation refund and 2 GP sale. Before collection the pouch held 99,999,999,999,998 GP with 2 GP pending. After collection it held exactly 100T with zero pending. Restoring the older saved attributes made precisely 2 GP recoverable once.

## Test method and defects

The test fixture boots the host on Java 11 without a client or listening socket. A lab-only command in a disposable copy invokes the installed Java classes and Nashorn bridge. Inputs are synthetic. No test command is shipped in the game jar.

- The original 32-bit pouch stopped at 2,147,483,647. A checked long ledger now accepts the next integer through exactly 100T. Existing saved attributes stay in place.
- A physical credit could bypass a purse-only limit. Native inventory and bank insertion check live ownership and prevent an oversized stack. Resident cash conversion debits cash before placing physical coins and restores failed placements.
- The initial development patch selected only core classes and omitted the two StockMarket guards. A failed native refund exposed the omission. Packaging now requires every expected guard to be present and differ from the input. The corrected path covers actual GE cancellation, pending proceeds, claims and repeat collection.
- Held trade coins must be released on cancellation at capacity. Native acceptance now checks both inventories, both totals and connected participants, then recognizes the return of the same escrow on cancellation. A disconnect after first-stage acceptance is included.
- Old aliases in a synthetic save fixture shared an owner UID. Once a GE receipt existed they represented that same owner's unclaimed GP. An unrelated legacy fixture now gets its own UID. The recovery scenario intentionally preserves the original owner.

## Scope of the evidence

See GP-native.json for the candidate and source fingerprints, check names, handler traces, settlement rows and profile comparisons. The 28 separate bag-slot assertions are counted individually. The shop checks invoke native charge and settlement methods. GE uses persisted orders and a synthetic market counterparty. Native death coverage calls the game's death start and stop handlers and checks retained pouch ownership. It does not include every PvP drop table, minigame, gravestone or recovery path. Rewards use routed payment labels. The restart uses a fresh JVM, the same disposable SQLite database and saved player attributes. Reopening the earlier snapshot models loss of the last character write.

No claim is made that all legacy NPC rewards, administrator scripts, custom server plugins or old direct item mutations are covered by a common transaction service. Cross-character files and world stock persistence still follow existing host save boundaries. Mid-write power loss across those stores, concurrent multi-client races, rare content and live owner UI verification remain separate release checks. A successful handler check does not establish that those independent writes are crash-atomic.

## Reproduction

Use the private development tree with the accepted v1.5 native harness and sanitized v1.3 fixtures, the verified candidate and JDK 11. From the GP source folder, run `python -B probe.py ../candidate.jar fresh --restart`, then `python -B report.py ../candidate.jar fresh`. Use an unused directory name in place of fresh on subsequent runs. The reporting step also verifies the compiled patch classes against the candidate. Build and deploy only through the supplied installer on a disposable clone. No personal world or public release is needed.