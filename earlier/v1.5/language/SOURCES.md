# Living World conversation dictionary · revision 2

## Coverage and sources

This build contains **36,000 distinct active input forms** linked to **3,360 concepts**. A form is a normalized word or phrase. Counting ignores changes in case, punctuation and spacing. Ordinary English and game vocabulary were authored for this offline project. No live chat, save data, external corpus or running game was used.

| Source | New distinct forms | How it is used |
|---|---:|---|
| `entries.txt` and the foundation compiler | 1,974 | Preserved original senses and permissions |
| `equipment.cjs` | 6,214 | Supplies, tools, equipment, materials and items with inflections and abbreviations |
| `activities.cjs` | 2,593 | Activities, skill actions, creatures, roles and places |
| `chatwords.cjs` | 2,169 | Social, training, trade, team and combat language |
| `phrases.cjs` | 23,050 | Short, typed constructions combining a topic with a question, request or statement |
| **Total** | **36,000** | **12,950 names, words and aliases plus 23,050 constructions** |

Of the constructions, 20,979 express incoming requests or questions. Another 2,071 supply candidate replies for a verified skill, location or current quest. The remaining entries include nouns, short expressions, shorthand and input-only spellings. The planner combines these with separate grammar and verified facts. These counts do not imply 36,000 different replies. Higher coverage also does not imply open-ended English comprehension.

The 3,360 concepts include 24 skills, 316 skill actions, 91 activities, 397 locations, 1,792 items, 8 resources, 312 creatures or roles, 20 quests, 267 conversational meanings and 133 general concepts. These are language labels. The game adapter will need to confirm actual item IDs, availability, trade permissions, recipes and knowledge. The original raw and cooked lobster fixture IDs remain 377 and 379.

## Counting and access

The compiler excludes retired spellings and blocks reassignment of the original dictionary. Canonical names take priority over new aliases. Source order breaks ties between overlapping new names. Common overlaps include a hunting target and the item of the same name. The first accepted sense is retained for those overlaps. The original “pc” split is preserved, counts once and requires context. Alias retirement, canonical spelling and per-channel checks still apply.

The index allows 14,953 forms as output in each of public, private and overhead chat. Clan chat permits 14,954 including the clan-only greeting. The remaining 21,046 are input only, including incoming questions and “pc”. An output permission is one prerequisite. The speech planner, current facts, audience, history and consent still decide what can actually be said.

The construction list prioritizes common exchanges across topics. A stable ordering selects among additional expressions at the final priority until the 36,000-form budget is met. Phrases have a subject and a role. Variations in player numbers, surrounding greetings, capitalization, punctuation or usernames do not enlarge the generated construction count. Coverage of infrequent expressions varies by topic. The parser can also handle combinations outside this index.

## Reproduce

From the unpacked root, run `node language/compile.cjs` to check an in-memory rebuild. Use `node tools/dictionary.cjs` for the complete lookup and permission audit. The bundled `Vocabulary.tsv` is the sorted inventory. Use `node tools/dictionary.cjs --tsv` to stream a new one. For intentional edits in a private copy, `node language/compile.cjs --write` rebuilds the portable script. Run all tests and regenerate the browser preview and evidence before distributing any change.

P1.06 checks lookup and all four channel permissions for every entry. It also compares every prior entry and inspects the typed prompts and output choices. This is an internal consistency check. P2.07 adds independent examples and missing-knowledge cases. P7.01 compares the 120 original turns and 24 vocabulary probes between Node and Java 11. The synthetic scale tests and the separately blinded human review serve different purposes.
