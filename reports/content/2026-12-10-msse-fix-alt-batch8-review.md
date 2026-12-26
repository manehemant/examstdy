# msse-intel alt-text batch 8: review

- **Date:** 2026-12-10
- **Reviewer:** xp-quality-reviewer (strict change audit, same standard as `2026-12-10-msse-fix-alt-batch7-review.md`)
- **Worktree / branch:** `.claude/worktrees/alt8`, `msse-fix-alt-batch8` @ a0f3aa77 (author round 2). The batch is the diff against `origin/msse-fix-alt-batch7` (ad4389d6).
- **Inputs:**
  - the author report `2026-12-10-msse-fix-alt-batch8-author.md` (rounds 1 and 2);
  - the blind solve `2026-12-10-msse-fix-alt-batch8-solve.md`;
  - `reports/content/feedback/msse-intel-fix-alt-batch8.jsonl` (lines 1 to 4) and batch 7 line 6;
  - the ten item records (read in full) and the eleven PNGs (ten questions plus the two code tables).
- **Scope (10 items, all `draft`):**
  - `pup-pyq-2017.jsonl`: kkzkmd02r9 (Q46), fo8y8eao3p (Q56), gfvgothel6 (Q68).
  - `pup-pyq-2018.jsonl`: z8blkxn0n5 (Q36), imnun8qud1 (Q60).
  - `pup-pyq-2019.jsonl`: vbd5b8381f (Q30), 3fiqf2pngx (Q58), cyeewog8vy (Q72 EN), 2itdfpf0l6 (Q72 MR).
  - `pup-pyq-2020.jsonl`: inc0ud9rbu (Q36).
- **What I did not do:** change anything in `content/`, change a status, or commit.

## Limits of this review (read first)

- **Bash was refused in this session** (don't-ask mode). So, unlike batch 7:
  - I could not run my crop, mirror or fit scripts, `diff.js`, `cue.js` or the validator.
  - I read every PNG at ×1 with the image viewer, and worked every transform by hand (turn and bend signs by vector).
  - For the three finest details I also looked at the author's plain enlargement sheets in `%TEMP%\alt8\` (q36a/q36b, q60a–q60c, q58a). These are enlargements of the print, not constructed transforms. I used them only to read marks, and every reading agrees with the source PNG at ×1. I confirmed no exact-transform claim from them (batch 7 line 7 (a)); no explanation in this batch makes one apart from inc0ud9rbu's part-by-part quarter turn, which I checked part by part on the source.
  - Lengths were hand-counted (section 7).
- **Bookkeeping was checked on the records, not by a field diff** (section 1).
- **Condition on promotion:** the coordinator must record a clean `node tools/validate-content.js msse-intel --strict --sweep` and a field diff against ad4389d6 before promoting. The author reports 0 errors and 1 old warning (pruaz9g6bl) after round 2; I could not reproduce it.

## Verdict: FAIL (9 of 10 pass; kkzkmd02r9 held for the length cue, one-phrase fix)

| Item | Key | Alt | Explanation | Level | Verdict |
|---|---|---|---|---|---|
| kkzkmd02r9 (2017 Q46, mirror) | (3) agree | true | true (EN, MR) | mh t3 → medium t2: confirmed | **FAIL (length cue, wording-caused; exact fix in section 7)** |
| fo8y8eao3p (2017 Q56, exact copy) | (3) agree | true (round 2 edit loses nothing) | true | mh t3 → medium t1: **endorsed** | PASS |
| gfvgothel6 (2017 Q68, group) | (4) agree | true | true | hard t4 → mh t3: confirmed | PASS |
| z8blkxn0n5 (2018 Q36, mirror) | (4) agree | true | true | mh t3 → medium t1: **endorsed** | PASS |
| imnun8qud1 (2018 Q60, group) | (1) agree (MSCE) | true (every mark checked) | true, round 2 sentence adequate | hard t4 kept: confirmed | PASS (no `key_disputed`; section 4) |
| vbd5b8381f (2019 Q30, odd one out) | (4) agree | true | true | hard t4 kept: confirmed | PASS |
| 3fiqf2pngx (2019 Q58, series) | (3) agree | true | true | mh t3 kept: confirmed, borderline | PASS |
| cyeewog8vy (2019 Q72 EN, coding) | (1) agree | true | true | mh t3 → medium t2: confirmed | PASS |
| 2itdfpf0l6 (2019 Q72 MR, coding) | (1) agree | true | true (Marathi in `content.en`) | mh t3 kept: confirmed | PASS (hint not a giveaway) |
| inc0ud9rbu (2020 Q36, series) | (4) agree | true | true | mh t3 kept: confirmed, borderline | PASS |

## 1. Bookkeeping (from the records)

- **Keys** (0-based `key.correct`) against `key_note`: [2]→3, [2]→3, [3]→4, [3]→4, [0]→1, [3]→4, [2]→3, [0]→1, [0]→1, [3]→4. All ten match MSCE's final key. `fixedOrder: true` on all ten.
- **Revs:** gfvgothel6 4, cyeewog8vy 2, the other eight 3, as the author reports. `content.mr.tr.rev` equals `rev` and `tr.status` is draft on the eight bilingual items. cyeewog8vy and 2itdfpf0l6 have no `content.mr`.
- **Review:** `status` draft on all ten; each log ends approved → flagged (operator, 2026-12-10) → draft (author, 2026-12-10). The earlier log entries are intact.
- **Revisions:** one new entry per item at the new rev. On fo8y8eao3p, gfvgothel6 and imnun8qud1 the round 2 text is appended to that entry's note as "Round 2 (2026-12-10, …)" with no rev bump. That is the batch 7 practice (extend, do not rewrite).
- **Levels:** `difficulty.label`, `difficulty.toughness` and `packs.msse-4.level` agree on all ten. Five relabels, all downward.
- **Hints:** unchanged on all ten, as reported (I compared each with the wording the author quotes; I did not diff).
- **Feedback file:** lines 1 and 2 (solver) were closed `fixed` by the author with `fixedIn` and `note`, and their `issue`/`fix` are as the solver wrote them. Lines 3 and 4 (solver to reviewer) I accept. Batch 7 line 6 was set `fixed` by the author on asks (1) and (2), with ask (3) left to me; I rule on it in section 7.
- **Not verified (Bash refused):** that no other line or path changed, and that `notes`, provenance, stems and options are byte-identical to ad4389d6. The author's `apply.js` and `r2.js` guards claim this; the coordinator's diff must confirm it.

## 2. Keys, solved from the image before reading the alt

All ten agree with the stored key. In each, exactly one option survives on my reading, with imnun8qud1's second reading discussed in section 4.

- **kkzkmd02r9:** a side mirror sends N (top right) to the top left as И and M (bottom left) to the bottom right, unchanged. (3). (1) keeps N, (2) has W, (4) leaves the letters in their old parts.
- **fo8y8eao3p:** the arrows point lower right, lower left, upper right, upper left in (1) to (4). Only (3) matches; (3) also matches part for part.
- **gfvgothel6** (cross products, y up, travelling along the long arm into the corner, then out along the short arm): given figures +1, +1, +1 with the tick +1 again; (4) +1 and +1; (2) −1; (3) −1; (1) has the tick on the long arm. (4).
- **z8blkxn0n5:** strip sections from the top (enlargement): Q black/white/white; (1) white×3; (2) and (3) white/black/white; (4) black/white/white. Raised corner: Q right; (1) right; (2) to (4) left. (4).
- **imnun8qud1:** counts in section 4. (1) on the totals.
- **vbd5b8381f** (clockwise from the dotted arm): (1), (2), (3) read CW, CW, fold-CW, CCW. (4) reads CCW, CW, fold-CCW, CCW, which is exactly the group's sequence mirrored (senses flip and the order reverses: D, B′, F′, A′). (4).
- **3fiqf2pngx:** strokes go top down, left before right; next goes the middle right, leaving the bottom pair with the run-on (enlargement confirms the run-on in (3) and none in (1)). (3).
- **cyeewog8vy:** M △·, A ⊗, Y ||, O =, R ★. (1). (2) EMAOY, (3) MAORY, (4) TSEOR, all confirmed against the table.
- **2itdfpf0l6:** चेहरा = च + े + ह + र + ा; table: च ★, ह ⊗, र ⊙, काना =, मात्रा ||. (1) ★ || ⊗ ⊙ =. (2) swaps काना/मात्रा, (3) ends in ||, (4) swaps ह/र.
- **inc0ud9rbu:** triangle T, R, B, L pointing out; arrow L, U, R, D; band opposite. Fifth = first: (4). (1) triangle points in; (2) arrow down; (3) arrow right.

## 3. Alt text against the print

Every clause of every alt is true to the print, and each alt alone leaves exactly the stored key (imnun8qud1 leaves (1) on the totals and states the free corner evenly; see section 4).

- **Checked clause by clause:** hexagon and mirror line (q46); all five parts in all five circles (q56), including round 2's "dash: under the plain line" for (2) to (4), which is true and loses nothing (for a slanting radius "under" fixes the side, and the arrow decides anyway); corner, arms and tick in all seven figures (q68); face, arcs, band, wings, strip and raised corner (2018 q36); every circle and rectangle in seven figures (q60); every arm, bend and fold (q30); every stroke and run-on (q58); every symbol row (q72 EN and MR); every triangle, arrow and band (2020 q36).
- **Banned and key-cue words** (batch 7 list: reflect, mirror image, water image, correct, same as, match, rule, turned, rotat, half a turn, image, flipped, upside down, reversed, identical): no hit on my read of the ten alts. "Mirror line" names a printed object.
- **Parallel slots:** identical slot labels in the same order for all four answers on all ten.
- **z8blkxn0n5 (2)/(3):** identical slot values, because the print draws them alike on every described part (enlargement). Faithful, and moot for the key.
- **Visibility:** every named mark and label (1) to (4) is visible and unclipped.

## 4. Explanations (EN and MR), and the imnun8qud1 ruling

The test is the batch 1 to 7 one: no clause the print contradicts, and no rule that, applied as written, leads to a wrong option. **All ten pass.**

- **gfvgothel6:** the turn test, the three corner positions and the reasons for (1), (2), (3) are true. "The same kind of bent line … never flipped over" is a fair summary of the sign test.
- **inc0ud9rbu:** "each part moves a quarter of the way round clockwise" holds part by part (triangle, arrow, band); no whole-figure transform is claimed.
- **vbd5b8381f:** the two arms named as different in (4) are exactly the two that differ.
- **kkzkmd02r9:** "(the M stood on its head, which a mirror at the side does not do)" is true of the W.
- **Marathi:** the eight MR explanations match their EN clause by clause; the direction words are the shipped ones.

**imnun8qud1: keep MSCE's key (1) at hard t4, in practice, without `key_disputed`. The round 2 sentence is enough.**

- **Counts confirmed** (×1 and the enlargements, every mark):

  | Figure | Inner lines | Rectangles | Circles | Corner circles | Side circles |
  |---|---|---|---|---|---|
  | Group 1 (up) | 1 | 1 | 3 | 2 | 1 |
  | Group 2 (right) | 3 | 3 | 5 | 2 | 3 |
  | Group 3 (down) | 2 | 2 | 4 | 2 | 2 |
  | **(1)** | **2** | **2** | **4** | 3 | 1 |
  | (2) | 2 | 3 | 5 | 3 | 2 |
  | (3) | 1 | 2 | 4 | 3 | 1 |
  | (4) | 2 | 3 | 2 | 2 | 0 |

- **Why not `key_disputed`:** `content/PYQ.md` defines it as "we believe the official key is wrong, or no option is correct". Neither holds. (1) satisfies two independent count relations, (2) and (3) each fail exactly one count (the setter's design shows), and MSCE's final key, after objections, is (1). (4) shares one positional feature and fails every count, including having no side circles at all. Flagging it would misstate our position to students.
- **Why it can stay in practice:** the explanation now names the free-corner reading, says no answer keeps both, and says why the counts decide. A pupil who picks (4) is told why, not just told "wrong". The `notes` already record that the key is MSCE's.
- **For the record:** the finer reading (two corner circles, side circles = rectangles = inner lines) fits no answer, so the item is not clean. That is a property of the print, now disclosed.

## 5. Levels

- **fo8y8eao3p → medium t1: endorsed.** The arrow alone separates all four answers at a glance, with no lookup or transform. It leaves practice and stays in full papers (`practice.pyq.floor`). Precedent shape: ehms5lunh1 (batch 7).
- **z8blkxn0n5 → medium t1: endorsed.** Only (4) has the black section at the top, so matching the question's strip picks the key without any mirror reasoning, and no distractor tests a wrong transform. It leaves practice.
- **kkzkmd02r9 → medium t2: confirmed.** Three distractors fall on three different glance features; no one feature separates all four.
- **cyeewog8vy → medium t2: confirmed.** In letter order, M removes (2) and (4) and Y removes (3): two discriminating lookups. (The third symbol alone separates all four, but a pupil has no way to know to start there, so it does not play t1.)
- **2itdfpf0l6, mh t3 kept: confirmed.** The split into letters and vowel signs comes first, and the answers separate only at positions 2, 3 and 5 (three checks, two of them the काना/मात्रा trap). The gap to the English twin is real, and a pupil sees one booklet or the other, so the two levels do not conflict.
- **gfvgothel6 → mh t3: confirmed** (fj7ev3iaw4 shape: one handedness check of a plain line, all figures axis-aligned).
- **imnun8qud1 and vbd5b8381f, hard t4 kept: confirmed.** Three counts across seven figures; an irregular four-armed shape at three tilts, two diagonal, with a mirror distractor.
- **3fiqf2pngx and inc0ud9rbu, mh t3 kept: confirmed, borderline,** on the batch 7 relation-plus-one-trap norm. Neither plays easy: each needs the series rule found first.
- **No item is labelled easy. No medium item plays easy except the two t1 items, which are correctly marked. No hard item plays medium.**

## 6. Hints

- **All ten are method-only,** and none changed. The options are "Figure (n)" / "आकृती (n)"; the only shared word is "figure"/"आकृती". **Hint-plus-options test: pass on all ten.**
- **2itdfpf0l6** ("शब्द अक्षरे आणि चिन्हे (काना, मात्रा) यांत फोडा आणि प्रत्येकाचे चिन्ह लिहा."): **not a giveaway.** काना and मात्रा are two printed columns of the table, so naming them adds nothing the table does not show. The hint gives no order and no symbol, and does not say which sign goes where in चेहरा, which is what (2) and (3) test. It is the Marathi counterpart of the English twin's method hint.
- **2itdfpf0l6, `content.en` holding Marathi:** this is the documented single-language precedent (csat.language), and the stem, options, explanation and hint are all Marathi, consistently. One consequence: because there is no `content.mr`, there is no `tr.status` gate, so the changed Marathi explanation is not caught by the usual proofread queue. The author lists it for proofreading (Unsettled 6); the coordinator should add it to the proofread list by id. A proofreader may prefer "कान्याऐवजी" to "काना ऐवजी". Not blocking.

## 7. Answer-cue sweep (n = 10) and the length ruling

**Lengths:** I hand-counted fo8y8eao3p (160/160/161/161), gfvgothel6 (133/134/135/135) and kkzkmd02r9 (88/81/81/81) in full, on the solver's clause basis. All reproduce the author's round 2 figures. The other seven I take from the author's script, which the solver reproduced by hand.

| Item | Lengths (1/2/3/4) | Key | Unique longest | Why that clause is longest |
|---|---|---|---|---|
| kkzkmd02r9 | **88**/81/**81**/81 | 3 | (1) | **wording:** "N written the usual way" (22) against "a backward N (И)" (16) for the same slot |
| fo8y8eao3p | 160/160/**161**/161 | 3 | tie | |
| gfvgothel6 | 133/134/135/**135** | 4 | tie | |
| z8blkxn0n5 | 95/95/95/**95** | 4 | tie | |
| imnun8qud1 | **160**/188/161/169 | 1 | (2) | print: (2) has five circles and three rectangles to place |
| vbd5b8381f | 199/300/206/**291** | 4 | (2) | print: diagonal directions ("to the upper left", "towards the lower right") |
| 3fiqf2pngx | 68/103/**80**/102 | 3 | (2) | print: (2) has strokes where the key has "nothing" |
| cyeewog8vy | **100**/105/100/84 | 1 | (2) | print: symbol names ("cross (×)", order) |
| 2itdfpf0l6 | **98**/98/90/98 | 1 | tie | |
| inc0ud9rbu | 78/79/77/**76** | 4 | (2) | print: direction words ("right", "down" against "top", "up") |

| Rule | Result | Call |
|---|---|---|
| Longest picks the key | 0.58 / 10 | no hit cue |
| **"Never the strictly longest" removes the key** | **0 of 6 unique-longest items; 0 of 18 pooled with batches 6 and 7** (0.75^18 = 0.56%) | **fault (near-zero rules-out); see ruling** |
| Gain from "drop the strictly longest" | 3.0 / 10 (+5.0 points), down from +6.7 | under the 15-point line |
| Shortest; key strictly shortest | 2.58 / 10; 2 of 7 unique, 5 of 23 pooled (21.7%) | no cue |
| Per-slot consensus / medoid | 6.08 (+35.8), rotation-aware 5.83 | print-inherent (ruling below) |
| Near-twin pick | 3.08 (+5.8), rotation-aware 2.83 | under the line |
| Unique closest pairs holding the key | 0 of 2 | no cue |
| "Never the odd one out" removes the key | 0.25 / 10 literal, 1.50 rotation-aware | print-inherent |
| Unigram / bigram share with the question text | 2.08–2.25 / 1.08–2.25 | no cue |
| Key positions | (1)×3, (2)×0, (3)×3, (4)×4 | fixed by the print (`fixedOrder`) |
| Other families (doubles and factor pairs, midpoints, precision, bounds, statement frequency, match lists, magnitudes, stem-readable options) | not applicable: options are figure labels | — |
| Generator 500-seed sweep and `--check` | no generator | not applicable |

(Consensus, medoid, near-twin and word-share figures are the author's script figures, which the solver did not contest; I could not re-run `cue.js`.)

**Ruling on the length cue (batch 7 line 6 ask (3)): the fault stands, and it blocks only where wording, not print, makes a distractor the unique longest. That is kkzkmd02r9 alone.**

- **Why the fault stands:** 0 of 18 pooled is a near-zero "rules an option out" under the standing rule, whatever the size of the gain. The solver's cause (distractors name the changed part, keys describe the plain arrangement) is right for most items, but it does not make the cue go away for an alt reader.
- **Why it does not block five items:** on imnun8qud1, vbd5b8381f, 3fiqf2pngx, cyeewog8vy and inc0ud9rbu the longer distractor clause is longer because the print has more marks, or longer direction words, in that figure. Shortening those clauses would drop print facts, and lengthening the keys would be padding. Both damage the alt more than a +5-point cue for alt readers costs. This is the same basis as the consensus and medoid rulings in batches 3 to 7.
- **Why it blocks kkzkmd02r9:** the slot carries the same fact in two different lengths. "N written the usual way" can say the same thing in the length of its neighbours, so the cue there is manufactured by wording, and the fix costs nothing.
- **Exact least-change fix (kkzkmd02r9, `fig.alt` only):** in answer clause (1), replace "top left: N written the usual way" with "top left: N facing forward". Lengths become 81/81/81/81 (an exact four-way tie). The question-figure sentence ("The letter N, written the usual way, …") stays. No other field changes; extend the rev 3 revisions note with a round 3 sentence (no rev bump), as in batch 7.
- **After that fix:** 0 of 5 unique-longest items in this batch (0 of 17 pooled), gain about +4.2 points. The pooled zero will remain, by cause; I rule it print-inherent for the remaining items and will not hold future items for it unless a slot carries the same fact at two lengths, as here.
- **Round 2 ties (gfvgothel6, fo8y8eao3p):** accepted. Each edit removes a redundant phrase from a distractor or from all three distractors equally, loses no fact, and brings the key to a tie, not to strictly longest or shortest.
- **Consensus and medoid (+35.8):** the highest so far, and still print-inherent. Six of the ten are exact-copy, mirror, coding or series items whose keys sit between one-change distractors by MSCE's design, and the same medoid heuristic works on the images for a sighted pupil. The slots are parallel, in the same order, and each value is a real print feature.

## 8. Validator

- **Not run** (Bash refused). The author reports, after round 2, `node tools/validate-content.js msse-intel --strict --base origin/production`: 0 errors, 1 warning (the old `pyq-accept` on pruaz9g6bl), 1224 items (1163 approved, 10 draft, 31 flagged, 20 retired).
- **The coordinator must run** `node tools/validate-content.js msse-intel --strict --sweep` and record 0 errors before promoting anything from this batch.

## 9. Feedback

I appended four lines (5 to 8) to `msse-intel-fix-alt-batch8.jsonl`; lines 1 to 4 are unchanged. Per-item scorecards are in `2026-12-10-msse-fix-alt-batch8-review.scorecards.jsonl`.

| Line | Item | To | Severity | Rule | Action |
|---|---|---|---|---|---|
| 5 | kkzkmd02r9 | author | **major (blocks)** | cue-length | Alt clause (1): "N written the usual way" → "N facing forward" (81/81/81/81). Extend the rev 3 revisions note. No other field. |
| 6 | batch | author | minor | cue-length / ruling | Batch 7 ask (3) ruled: fault stands; blocks only where a slot carries the same fact at two lengths; the five print-caused items and consensus/medoid ruled print-inherent. No edit beyond line 5. |
| 7 | imnun8qud1, 2itdfpf0l6, batch | author | info | ambiguous / level-norm / proofread | imnun8qud1: no `key_disputed`, stays in practice at hard t4. Both t1 calls endorsed; cyeewog8vy t2 confirmed. 2itdfpf0l6 hint not a giveaway; its Marathi explanation in `content.en` has no `tr` gate, so it goes on the proofread list by id. |
| 8 | batch | solver | minor | missed-cue / checklist | The solve attributed the length cue to print content and cited "N written the usual way" as an example; that slot is wording. Checklist: for each unique-longest distractor, ask whether the same fact could be written at its neighbours' length; if yes, flag it to the author. Also flag single-language items whose changed non-English text sits outside a `tr` gate. |

## 10. Spot-check (for the owner)

- **Sample:** seed 20261210, 2% of the 9 passed items, rounded up to one, plus a second pick because a 1 to 2 item sample was asked for.
- **Pick 1:** the passed ids in sorted order are [2itdfpf0l6, 3fiqf2pngx, cyeewog8vy, fo8y8eao3p, gfvgothel6, imnun8qud1, inc0ud9rbu, vbd5b8381f, z8blkxn0n5]. 20261210 mod 9 = 5, which picks **msse-intel:imnun8qud1 (2018 PUP Q60)**.
- **Pick 2:** from the remaining eight, floor(20261210 / 9) = 2251245, and 2251245 mod 8 = 5, which picks **msse-intel:inc0ud9rbu (2020 PUP Q36)**.
- **imnun8qud1, what to check:** open `content/msse-intel/img/pup-2018-p2-both-q60.png`. Count in each group figure the inner lines, rectangles and circles: 1/1/3, 3/3/5, 2/2/4. (1) should read 2/2/4, and (4) should be the only answer with a corner (the top) without a circle. Read the last sentence of the explanation: it should say no answer keeps both features and the counts decide. Level: hard (toughness 4).
- **inc0ud9rbu, what to check:** open `content/msse-intel/img/pup-2020-p2-both-q36.png`. The triangle goes top, right, bottom, left (pointing out), the arrow left, up, right, down, and the band sits opposite the triangle. (4) should equal the first figure; (1) should have the triangle pointing in, (2) the arrow down, (3) the arrow right. Level: medium-hard (toughness 3).

## Result

**FAIL** (one item held; the other nine pass).

- **Promotable now (9), subject to the coordinator's clean validator and field-diff run (sections 1 and 8):** msse-intel:fo8y8eao3p, msse-intel:gfvgothel6, msse-intel:z8blkxn0n5, msse-intel:imnun8qud1, msse-intel:vbd5b8381f, msse-intel:3fiqf2pngx, msse-intel:cyeewog8vy, msse-intel:2itdfpf0l6, msse-intel:inc0ud9rbu.
  - All are `draft`; the coordinator promotes, the owner approves.
  - `tr.status` stays draft on the bilingual items until the Marathi proofread. 2itdfpf0l6's Marathi explanation (in `content.en`) must be added to the proofread list by id.
  - fo8y8eao3p and z8blkxn0n5 ship at medium t1: out of practice, in full papers.
- **Held (1):** msse-intel:kkzkmd02r9. One author edit (feedback line 5, one alt phrase), then a reviewer check of that item only. Its key, explanation, hint and level are already confirmed.
- **Error rate in scope:** 1 of 10 items with an open blocking fault (95% Clopper-Pearson 0.3% to 44.5%).
  - Key errors: 0 of 10 (0% to 30.8%).
  - Alt-text errors: 0 of 10. Explanation errors: 0 of 10 open (five false explanations were found by the author in round 1 and fixed; I confirmed each against the print).
  - Level errors: 0 of 10 (five relabels, five kept). Hint giveaways: 0 of 10.
  - Cue faults: 1 item-level (kkzkmd02r9, wording-caused length cue); the batch-level remainder ruled print-inherent.
  - Every item was checked in full, so the interval reflects only the small n. The zoom and the validator are the weak points of this review (Bash refused); see "Limits".

## Re-check (round 3): msse-intel:kkzkmd02r9, head 76f24ea2

(Recorded by the operator from the reviewer's reply; the reviewer was briefed read-only.)

**Verdict: PASS.** Feedback line 5 is closed.

1. **True to the print and natural: yes.** Clause (1) now reads "top left: N facing forward; top right: empty; bottom left: empty; bottom right: M". The print fact is unchanged: figure (1)'s N is the normal, unreversed N, matching section 3 and the explanation's "Figure (1) leaves the N facing the usual way". "Facing forward" reads naturally against "a backward N (И)". The question-figure sentence still says "written the usual way".
2. **The alt still leaves only the key: yes.** Key (3) is the only figure with a backward N at top left and M at bottom right; (1) fails on the N, (2) on the W, (4) leaves both letters in place. Lengths 81/81/81/81 (hand count), an exact tie. Pooled over batches 6–8 the remaining "never strictly longest" cases are print-caused (section 7). No new cue.
3. **Only allowed fields changed: yes.** a0f3aa77 → 76f24ea2 changes only this item's line: the `fig.alt` clause (1) phrase and an appended "Round 3" sentence in the rev 3 `revisions` note. rev 3, `tr` draft rev 3, key, explanations, hint, level (medium t2), provenance, review status and log unchanged. Feedback line 5 `fixed`.
4. **Validator:** `node tools/validate-content.js msse-intel --strict --sweep`: 0 errors, 1 warning (existing pruaz9g6bl pyq-accept).

**Promotable now, batch 8 (10 of 10):** msse-intel:fo8y8eao3p, gfvgothel6, z8blkxn0n5, imnun8qud1, vbd5b8381f, 3fiqf2pngx, cyeewog8vy, 2itdfpf0l6, inc0ud9rbu, kkzkmd02r9.

Conditions from the main review: the coordinator records a clean validator run and the field diff, and adds 2itdfpf0l6 (Marathi held in `content.en`, no `tr` gate) to the Marathi proofread list. Lines 6–8 stay open as process notes.

### Operator record (2026-12-10)
- Field diff ad4389d6..76f24ea2 over `content/`: only `content/msse-intel/pup-pyq-2017.jsonl`, `pup-pyq-2018.jsonl`, `pup-pyq-2019.jsonl`, `pup-pyq-2020.jsonl`, on the ten batch-8 lines (see the approval commit's `git diff --stat`).
- Validator before approval: 0 errors (run by the operator; output in the cycle report).
- 2itdfpf0l6 added to the Marathi proofread list in `ops/backlog.md`.
