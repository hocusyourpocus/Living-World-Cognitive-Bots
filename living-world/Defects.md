# Correction and retest record

The first candidate and the earlier pilots are superseded. Only the C3 payload described in reports/freeze.json is eligible for installation. The independent development team's original fixes are preserved under Source/Integration/input/evidence/fixes.md. For the GP implementation record, see reports/Money/Native-GP.md. Client and installer evidence is under reports/Clients16.

## Integration corrections

| Finding | Change | Evidence |
|---|---|---|
| Eight controlled residents selected Defence together. All 2,000 profiles in each diagnostic seed had the same random stream. | Removed a second copy of the resident-specific hash that cancelled the first. The world supplies a stable seed. Each resident now contributes its own key once. | reports/Legacy/Seed-regression.json, reports/Native16/C.json and unique streams in bridge-results.json |
| After a sale, “still got it?” was treated as an acknowledgement. | The only exception to the cancellation parser is the exact ownership question in a recent sale or purchase context. The current bag, bank and gear are checked at delivery. Other cancellation forms still cancel. | Catherby.json and bridge-results.json, including stock changing while a response waits |
| A completed human trade could leave the previous purchase or sale as the latest memory. | On confirmed net changes, record one unambiguous coin-for-item trade. Ignore declines and mismatched amounts. Do not assign a price to an arbitrary item in a mixed basket. | Duplicate callback, stale inventory, cancelled trade and mixed-basket adapter probes, plus the full host trade suite |
| A local social encounter had been counted as help before successful cooperation. | Kept basic familiarity with the existing social owner. Positive or negative context now comes from completed teamwork, trade, delivery, competition or an observed breach. | Bridge relationship cases and the matched historical suites |
| The first bank or match recommendation could be discarded at the bank. | Send an approved bank plan to the native handler, defer while moving and recheck minigame eligibility. Admission stays with the existing queue. | Catherby.json and branch decisions in the bridge and gameplay suites |
| Preferred booths, travel effort and local crowding were underused. Purchase and income feedback was constant. | Recheck a nearby known booth, back off after a route attempt, observe local effort and crowding, and scale purchase or sale feedback from verified amounts. An old quote expires. | Bank and effort probe, legal choices, native settlement and route traces |
| Some residents repeatedly attempted paid activities while close to their spending reserve in the daily model. | Recent costs and reserve pressure now increase the relative appeal of legal gathering work. Safety and fairness can still override a preference. | Across three matched seeds the blocked count fell from 26,914 to 12,204 out of 118,260 opportunities. The baseline count was 7,159. See reports/Superseded and Horizon results.csv. |
| Stalled goals could hold the first slot for too long. | Observe verified progress and permit slow goals to expire after a resident-specific number of unproductive choices. A completed level can be mentioned only after comparing observations with the live level. | Long-run active clock model, individual goal and interruption tests |
| At Castle Wars, the map lookup returned nearby bank chest 4484 when a bot requested portal 4387. | While individuality is enabled, verify the actual object ID before selecting a portal or plank. Disabled and observation modes retain the reference path. | Bridge tests with static and layered tiles, wrong IDs, inactive objects, hidden objects, distance bounds, Castle Wars exits, Pest Control tiers and Fishing Trawler. See Native16/Catherby.json and the legacy portal comparisons. |

## Test setup corrections

- Directly changing coordinates left the previous region attached. The fixture loads the region, refreshes the viewport and clears staged walking and pulse state before treating an actor as stationary. The real map contains four nearby bank booths.
- The Cooking handler processes the first lobster at start. Stopping immediately must leave seven raw lobsters plus one cooked or burnt item. The retry now accounts for all eight. No XP or inventory code was changed for this assertion.
- Off-shift actors could pass proximity checks while failing the real attendance scheduler. The demonstration retains a negative case and selects participants from actual open session windows. The fixture controls the opportunity and weights, then uses the original recruitment and admission rules.
- The abbreviated V1.5 script fixture lacked a native minigame eligibility function. The fixture now explicitly disables that unsupported owner. Full Java tests cover the separate native activity path.
- Two legacy test accounts initially shared a UID in a GE receipt exercise. Unrelated fixtures receive distinct UIDs. The interrupted-save case deliberately reuses the original owner.
- A disabled V4 R2 test setup correctly refused to admit bots. The test checks rejection first and adjusts only that disposable process for the positive case.
- The Construction trial used two script scopes. A local helper was unavailable at the last assertion. The clean fixture evaluates both sources together. An extra-catch helper also needed to initialize its counter before tracking a new catch. The repeated trial verified all 145 builds and 144 removals, paid restocks and a second sale when the first market was full. The evidence report verifies the exact executed scripts with their Windows line endings.
- An initial packaging pass copied a local launcher test driver over its portable counterpart. The collector now uses the reviewed test source directory once. The archive check compares all 89 historical source files and 82 legacy evidence files with the originals and accepts both uppercase and lowercase hexadecimal checksum text.
- Diagnostic runs which gathered multiple failure messages are excluded from qualification. Raw counters from different builds are never added to the final pass count.

## Interpretation

The corrected model still had more unsuccessful paid attempts than v1.5 in the test economy. A 100 GP reserve was protected throughout. That model charges every non-gathering activity a synthetic input price. It does not predict a live GE failure rate. Follow economy participation and savings distributions during player tests.

The bot used portal 4387. Its registered handler placed the bot directly into the native waiting room, with no fallback teleport or direct queue edit. The test then invoked the existing exit handler. A real client still needs to confirm visible walking, team selection and game play.
