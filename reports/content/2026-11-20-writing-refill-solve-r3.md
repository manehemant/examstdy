# SAT Writing refill, round 3: blind solve (2026-11-20)

Branch `origin/writing-refill` at **4e3ea26** (checked; worktree read only). Revision 3 has 737 items. I diffed every item against its `revision2` ID at e63991a.

## Counts

- **66 content-changed items re-solved blind** (keyless and reshuffled): 37 subject-verb (36 stem rewrites + 1 options change, `w29647d8b93`, the "guiding" item), 12 pronoun (including the hospital item `wfd0f97addd`) and 17 modifier/parallel.
- **Key match: 66/66. No disagreements and no wrong keys.**
- Verdicts: **53 agree, 13 ambiguous** (major, all subject-verb).
- **Order-only items: 230/230 keep their keys.** I checked every one, not a sample. Stem and option set are unchanged, and the keyed option text at the new `c` matches the revision-2 key. No key changed anywhere in the diff.

## Ambiguous: the tense anchor does not fix one answer (13)

In these rewritten stems the only time context is a deictic "this week / this summer / this month / tonight's". Both the present and the past progressive of the right number are then grammatical. "This summer, the collection was attracting record crowds" is correct if written after the summer. The stems that add a tensed present verb are fine ("who are tagging", "that researchers are reading", "where the farmers' market is held", "As construction continues", "At this moment").

| id | rule | key | anchor |
|---|---|---|---|
| `w0d7e647932` | sv-intervening | are helping | this week |
| `wbb4c2ea63e` | sv-intervening | is attracting | This summer |
| `wb080afae17` | sv-inverted-collective | is being shown | this month's |
| `we3bf7b407e` | sv-inverted-collective | are watching | this month |
| `wc9a6b42aba` | sv-inverted-collective | hang | tonight's |
| `w206da06c5e` | sv-inverted-collective | is being presented | running this month |
| `w681a06b469` | sv-inverted-collective | is building | This semester |
| `w5bdeb0c057` | sv-inverted-collective | is attracting | This term |
| `wb0697872cd` | sv-inverted-collective | is being lost | This summer |
| `w5506d02261` | sv-inverted-collective | is backing | this month |
| `w5d65b1c185` | sv-inverted-collective | is resting | This week |
| `w38dd14d13f` | sv-hard | is attracting | This spring |
| `w36f354d91c` | sv-hard | is being debated | this week's |

## Round-2 feedback (40 lines, all marked fixed)

| Line | Verified |
|---|---|
| 19 no-punctuation items (10 hub cue + 9 reopened) | **Fixed: retired.** None of the 19 IDs is in `data/v4/writing.json`. The 4 list items remain (`wa1915765ee`, `w8ee6ff2783`, `we88e4bc9f9`, `wc5a5790d71`). |
| 17 truncated modifier/parallel distractors | **Fixed.** All are replaced by full-length wrong options with a real error (dangling or non-parallel), and I found none that can be eliminated on sight. |
| Batch: SV anchors | **Fixed for style.** The bolted-on "Today," is gone. But 13 of the new anchors are ambiguous (above). |
| Batch: pronoun balance | **Fixed.** The keys are its 35 / their 35, and all 70 offer its/it's/their/they're. "its" is always the shortest option (70/70), so "pick the shortest" equals "pick its", which is right 50% of the time. That is no better than choosing between the two possessives at random once the contractions are dropped, and dropping contractions is the tested skill. **Does not matter.** |
| Batch: SV progressive | **Not fixed (reopened, major).** The 26 progressive keys all sit in grids where all 4 options are progressive. In the 47 grids that mix 2 progressive and 2 simple/perfect options, the key is **never** progressive (0/47), so a student drops two options on form there. The SV number axis is still clean: 2 singular × 2 plural, with the key the medoid in 0/99. |
| Batch: structure r2 | **Truncations fixed, but the length cue is back (major).** Restoring padded rewrites puts the key back as the shortest option: structure/hard 39/80 = 49% with ties (modifier 17/29, parallel 15/25). Round 1 was 52%, round 2 was 29%. |

## Shortest-key by cell (revision 3, ties)

grammar/hard 47%, grammar/medium 38%, punctuation/hard 20%, structure/hard 49%, structure/medium 71% (finite), style/medium 27%, word-choice/hard 18%, word-choice/medium 35%.

## Ready for the content reviewer?

**Not yet.** I found no wrong key, but three blockers remain:
- the 13 ambiguous SV anchors (major, to the author)
- the progressive pair, which is always wrong in mixed grids (major, to the generator)
- the structure length cue, which is back (major, to the generator)

Everything else checked out: pronouns, no-punctuation, truncations and order-only keys. Once those three are fixed, a change audit of the affected items (about 13 SV stems, 47 SV grids and about 39 structure items) should be enough.

## Files
- `reports/content/2026-11-20-writing-refill-solve-r3.jsonl` (66 lines)
- `reports/content/feedback/sat-writing-refill-2026-11-20.jsonl`: 15 lines appended, open (13 item lines + 2 batch lines that reopen the SV progressive and structure length lines)
