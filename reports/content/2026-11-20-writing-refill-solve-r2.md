# SAT Writing refill, round 2: blind solve (2026-11-20)

Branch `origin/writing-refill` at **e63991a** (worktree, read only). 756 items are in revision 2, and 87 first-build IDs are retired: the 64 register items, 22 SV items and 1 pronoun item. I compared each item with its first-build version through `firstBuild`. 329 items changed: 234 in content (text, options or new) and 95 in label only. I solved all 234 content changes blind from a keyless, shuffled copy, checked the 95 relabels, and ran the cue statistics on the full 756.

## Counts

- Re-solved blind: 234 items. **Key match 234/234: 0 disagreements, 0 wrong keys, 0 ambiguous.**
  - SV: 99 (2x2 grids)
  - pronoun: 47 changed (all 70 checked for cues)
  - new "repeats earlier information" items: 46
  - no-punctuation: 10 reworked
  - modifier and parallel: 20
  - fact fixes and other text edits: 12 (redundant-context 7, boundary, concise, finite, precise and redundant-context-hard 1 each)
- Labels: 95/95 are now medium (tense-hard 32, precise 18, finite 13, pron-agree-hard 10, redundant-context-hard 14, concise-hard 8). With the 3 relabels carried in text edits, this covers every round-1 level line.
- The jsonl has 338 lines: the 234 re-solved, the 95 relabels and the 9 reopened lines.
  - agree: 302
  - style (cue): 36
    - 10 major: the reworked no-punctuation items, where the key is the hub
    - 9 major: reopened no-punctuation items, unchanged since round 1
    - 17 minor: truncated modifier and parallel distractors

## Round-1 feedback: is it really fixed?

| Round-1 line group | Lines | Status |
|---|---|---|
| Ambiguous SV (3 retired, 2 rewritten) | 5 | **Fixed.** `w023f085e88` ("Over the past twenty years ... has lost") and `we17749f397` ("Last month ... was able to reach") now have one answer each. |
| Ambiguous modifier `w4fc0f32be1` -> `w253aa9d3c9` | 1 | **Fixed.** B became "workers' lives ... are described in detail", which dangles. The key is now the shortest option, a minor issue. |
| SV number odd-one-out | 90 + 18 retired | **Fixed.** All 99 grids are 2 singular x 2 plural, and the key is the medoid in 0/99. A new tense cue remains (below). |
| Pronoun spelling family | 70 | **Fixed.** 70/70 offer its/it's/their/they're. A minor key imbalance remains (below). |
| No-punctuation shortest | 19 | **Only 10 fixed.** The 10 reworked items no longer have a shortest key. **9 are marked fixed but unchanged**, and each key is still the shortest and the hub (reopened): `w3350d2d55e`, `wcef3930ad1`, `w9f72b4c76f`, `w6d723c6990`, `w812b1e9733`, `wb7f442089c`, `w9c3ceb1201`, `w5624d5a795`, `w1c51f6f415`. |
| Level lines | 88 | **Fixed.** All are now medium, or retired (1). |
| Batch: structure length | 1 | **Partly fixed.** Shortest-key (ties) is down from 52% to 29%. The medoid key is still 16/29 for modifier and 16/25 for parallel, and finite is 14/22 shortest. |
| Batch: register | 1 | **Fixed.** Retired. |
| Batch: SV explanations | 1 | **Fixed.** Each explanation now cites the anchor in the text ("Today", "Currently", "Last month"). |
| Fact fixes | 15 or so | Read and fine: Petra "many of the buildings", eastern monarchs, sea turtles "area", Lascaux "exploring a hole", the symphony with no date, Maltese/English, "almost solid" frogs, blue whale "about thirty meters", honeybees in North America, "invasive", and the rings that "appear" young. |

## Remaining cues: can a student answer without the skill?

- **No-punctuation, reworked 10 (major): yes.** Each distractor is the key plus or minus one mark. The intro comma is in 3 of 4 options, and the key is the only one with nothing more, so it is both the consensus and the hub (10/10). That is a no-solve cue. IDs: `w02bb562dc0`, `w70f8c0991c`, `wd717df2b42`, `wb5b534a799`, `wf324d215a9`, `w611d5abb68`, `w430a826abf`, `w4549168e41`, `w08078e4904`, `wdc00f6b6aa`.
- **SV grids (batch major): not a full giveaway, but the tense axis is inert.** The key is never "was/were ...ing" (98/99), so two options drop on form and the student reaches 50% before checking agreement. The agreement skill is still needed for the last step. This progressive pattern also explains grammar/hard shortest-key at 47% with ties, 44% unique; the author's figure is 41%. In 20 stems the anchors read formulaic ("Today, the minerals dissolved in seawater give..."), filed as minor.
- **Modifier and parallel medoid (minor): mostly no.** The key is the option the passive or possessive rewrites are built from. A student would have to compare whole sentences to use that, which is unlikely. The 17 new short distractors are truncations, though ("the audience rioted", "to be fair", "a safety talk", "its life is spent in trees"), so they drop on sight and the items become 3-option. IDs: `wcf0273d4b4`, `wb5ce9c2252`, `w242985c8aa`, `wb864c51179`, `w5f54d22295`, `wf4e3d3a056`, `w87f50fcc60`, `w28422b5d91`, `we58b1288fb`, `w8f988d7bbb`, `wfbd92366d1`, `wa57c1e2d6c`, `wd70e5a839b`, `w4339b09fd6`, `w9bfab79e02`, `w961c0b1b37`, `w4b0ef140a2`.
- **Pronouns (minor):** the key is "their" in 47/70, so always guessing "their" beats chance.
- **New "repeats earlier information" items (46):** each has one answer. Shortest-key is 13/46 and medoid key 3/46, so there is no length cue. As with the existing groups, the three distractors paraphrase the context, which makes these easy for medium.

## Shortest key by cell (revision 2, ties included)

| cell | n | shortest |
|---|---|---|
| grammar/hard | 34 | 47% |
| grammar/medium | 215 | 31% |
| punctuation/hard | 90 | 26% |
| structure/hard | 80 | 29% |
| structure/medium | 14 | 71% (finite) |
| style/medium | 264 | 27% |
| word-choice/hard | 22 | 18% |
| word-choice/medium | 37 | 35% |

## Files
- `reports/content/2026-11-20-writing-refill-solve-r2.jsonl`: one line per checked item (id, firstBuild, change type, mine, key, verdict, reason)
- `reports/content/feedback/sat-writing-refill-2026-11-20.jsonl`: 40 lines appended, all open. They are 36 item lines (including 9 reopenings) and 4 batch lines: SV progressive (major), SV anchors (minor), pronoun balance (minor) and structure r2 (minor).
