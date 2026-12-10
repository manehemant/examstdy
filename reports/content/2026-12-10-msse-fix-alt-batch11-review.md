# msse-intel alt-text batch 11: review

- **Date:** 2026-12-10
- **Reviewer:** xp-quality-reviewer. This is a strict change audit to the same standard as the batch 7 to 10 reviews.
- **Worktree / branch:** `.claude/worktrees/alt11`, `msse-fix-alt-batch11` @ 50c813c8. This includes the author rounds 1 and 2 and the blind solve. The batch is the diff against `origin/msse-fix-alt-batch10` (= merge base 06b4ec42).
- **Inputs:**
  - the author report (rounds 1 and 2) and the blind solve;
  - feedback lines 1 to 10 (lines 1, 2 and 6 are addressed to me);
  - the ten records in full and the old records at the base;
  - the ten PNGs, read at ×1 and zoomed;
  - the batch 9 and 10 reviews, for the standing rulings.
- **Scope (10 items, all `draft`):**
  - `ups-pyq-2026` (April 2026 Class 7, reserved for full papers): 8e823x1aaq (Q39), ie3q8ex5qh (Q46), m6m0cazra0 (Q48), 9rb1cbyvxy (Q57), bga15vxht4 (Q68);
  - `pss-pyq-2021`: jeowzi0mge (Q47), 1yskrw9sgr (Q51), 5fk08io75f (Q52);
  - `pup-pyq-2017`: jq9zm32h9i (Q38);
  - `pup-pyq-2023`: he0n7atf3l (Q63).
- **Not done:** no edit in `content/`, no status change, no commit.
- **Scripts (scratch, `%TEMP%\rev11\`):**
  - `keyless.js`: stem, options and alt, with key, explanation, why, hint, answer, correct, solution, notes, note, review, revisions, provenance and difficulty stripped at every level;
  - `fd.js`: field diff against the base;
  - `text.js`;
  - `zoom.js`: nearest-neighbour crops on batch 5's decoder;
  - `cues.js`: lengths, banned words, per-slot medoid, hint reuse, provenance;
  - `dump.js kd`: every `key_disputed` item in the msse banks, for precedent;
  - `fb.js`: appends to the feedback file only.

## Verdict: PASS (10 of 10)

| Item | Key | Alt | Explanation | Level | Verdict |
|---|---|---|---|---|---|
| 8e823x1aaq (water) | (2) agree | true | true | mh t3 → medium t2: confirmed | PASS |
| ie3q8ex5qh (mirror) | (3) agree | true | true | mh t3 kept: confirmed | PASS |
| m6m0cazra0 (analogy) | (4) MSCE; (3) also defensible | true (two-way, as the print) | fair to both readings; one optional nit | hard t4 kept: confirmed | **PASS as `key_disputed`** (full paper only) |
| 9rb1cbyvxy (exact copy) | (1) agree | true | true; false sentence gone | hard t4 → medium t2: confirmed | PASS |
| bga15vxht4 (hidden) | (1) agree | true (round 2 clauses exact) | true | hard t4 kept: confirmed | PASS |
| jeowzi0mge (hidden) | (1) agree | true | true | hard t4 → mh t3: confirmed | PASS |
| 1yskrw9sgr (fold, eighths) | (3) agree | true; now single-answer | true | hard t4 kept: confirmed | PASS |
| 5fk08io75f (fold, quarters) | (3) agree | true (round 2 clauses exact) | true | hard t4 kept (folding norm) | PASS |
| jq9zm32h9i (series) | (4) agree | true | true | mh t3 → medium t2: confirmed, not t1 | PASS |
| he0n7atf3l (series) | (1) agree | true | true | hard t4 → mh t3: confirmed | PASS |

## 1. Bookkeeping (`fd.js` against `origin/msse-fix-alt-batch10`)

- `git diff --stat` shows four files and ten changed lines. Line counts are unchanged (58/62/56/56), and only the ten batch ids differ.
- **Fields changed (all ten):** `fig.alt`, `rev`, `content.mr.tr.rev`, `review.status` (approved → draft), two appended `review.log` entries (operator flag, then author → draft) and one appended `revisions` entry.
- **Other changes:**
  - EN and MR explanation on all ten. On 1yskrw9sgr only the brackets changed, in round 2.
  - EN and MR hint on ie3q8ex5qh and bga15vxht4.
  - `difficulty.label`/`toughness` and pack level on five items, which agree on all ten.
  - `provenance.pyq.key_disputed` and `key_dispute` on m6m0cazra0.
- **Unchanged:** stems, options, `key`, `fixedOrder`, `fig.src`, `key_note`, `notes`, `_pyq-keys`. `generator` is null (PYQ).
- **Keys against `key_note`:** 2, 3, 4, 1, 1, 1, 3, 3, 4, 1. Each matches MSCE's final key in both media.
- `tr.rev` equals `rev` on all ten. `tr.status` is "reviewed" on the five UPS 2026 items and "draft" on the rest.
- **Round 2 had no rev bump.** The round 2 notes were appended to each item's batch 11 `revisions` entry instead. This is acceptable: the items stayed draft and were never served, and I checked every round 2 string against the print myself.

## 2. Keys, solved from a keyless copy (alt alone, then the image)

I solved all ten from the alt alone before opening any key, then again from the image.

- **8e823x1aaq.** Flipping top to bottom:
  - the star points up, with its upper right-hand point black;
  - the crescent's black half stays by its right-hand point, which becomes the upper one;
  - the leaf's lower-left half becomes its upper half.
  - That gives (2), and only (2).
- **ie3q8ex5qh.** Mirroring left to right: the arrow points up to the right, the ring is at the upper right, the dot at the lower left, and there are three handle lines. That gives (3).
- **m6m0cazra0.** See section 4. Place gives (4) and colour-and-row gives (3).
- **9rb1cbyvxy.** (1). (2) has two parallel lines, (3)'s bottom-right line from the centre stops at the side, and (4) lacks two lines.
- **bga15vxht4.** (1).
  - The V's arms are the question's only slanting lines (45°).
  - (2)'s long line is steeper than 45°, and (4)'s up-right line is much flatter.
  - (3) has two parallel up-right lines that are not in line with each other.
- **jeowzi0mge.** (1). (2)'s curve runs on to the circle, (3) has a level line, and (4) has a long upright line to the top side.
- **1yskrw9sgr.** (3). The triangle's third side is at a right angle to the slanting fold, so it opens into a diamond. The horn touches the slanting fold, so it makes four crescents.
- **5fk08io75f.** (3): notched arrowheads, a 2:1 rectangle that doubles into a square, and a piece on a narrower base that opens into two lobes.
- **jq9zm32h9i.** (4). The fish turns a quarter turn clockwise each step, so the next figure repeats figure 1: head left, dot present, corner to the tail.
- **he0n7atf3l.** (1).
  - The cross-bar goes lower, left, upper, so next it is at the right end.
  - The cloud goes LL, LR, UR, so next it is UL.
  - The bar and the cloud alone pick (1), whatever rule is taken for the dot.

All match the stored key. Every alt leaves exactly one option, except m6m0cazra0, which is two-way because the print is.

## 3. Alt text against the print

Every alt clause I checked is true of the print. Zooms: q57 question and (3) ×3; q68 question and (1) ×3; pss q51 slice ×6; pss q52 quarter ×6; pup 2017 q38 both rows ×2. The other images were read at ×1.

- **1yskrw9sgr (round 2 clause, ×6):**
  - The triangle's vertices are at the centre (655,97), on the level line (445,97) and on the slanting line (550,200), in crop coordinates.
  - The third side's direction is (1,1) and the slanting fold's is (−1,1), so they meet at a right angle.
  - Unfolded across the eight sectors, the triangle makes a square with its corners on the fold lines, a diamond.
  - The horn starts at the circle (110,315) and widens to touch the slanting line at (380–460, 295–375). It joins its reflection, giving four crescents on the diagonals.
  - **The alt alone now gives only (3).** An upright third side, which would give (4), is excluded by the new clause.
- **5fk08io75f (round 2 clauses, ×6):**
  - The rectangle is 137 × 63 px (2.2:1), so "about twice as wide as tall" holds.
  - The rounded piece is about 150 px at its widest and about 110 px at its foot on the line, so "most of a round disc … narrower base than its widest part" holds.
  - The half arrowhead's back meets the upright fold about 100 px above the barb tip, which gives the notched back.
  - The alt alone gives (3): the notch removes (2), "squares" removes (4) (an oval cannot come from a rectangle), and the ratio and the base remove (1).
- **bga15vxht4 (round 2 clauses, ×3):**
  - The middle line is at x 322 and the right upright at x 525. The upper wave is lowest at about x 400, which is 0.38 of the way across, where the V's right arm crosses it. "About two fifths of the way … near the V's right arm" is exact.
  - (1)'s wave is lowest right of the middle line, so the new "dipping to its lowest right of the middle" is true.
  - The side uprights are about 0.70 of the radius out ("about two thirds").
  - The capsule runs from near the circle's top to the bottom level line.
  - The lower wave dips to the middle line and then runs almost level.
- **9rb1cbyvxy (×3):** (3)'s top-right quarter has the question's three parallel lines and the crossing line from the centre. Its only difference is the bottom-right line from the centre, which stops at the square's side. This confirms the author's `q57tr5` and the solver's ×6 count. The alt's "slanting lines in the bottom-left quarter" holds for all four.
- **jq9zm32h9i (×2):**
  - Problem figures: head L/U/R/D, with the corner R/D/L/U (always to the tail).
  - Answers: (1) head right; (2) corner left; (3) no dot; (4) head left, dot, corner right.
  - The old "all facing left" was false for (1), and it is gone.
- **m6m0cazra0 (×1):** the cells hold exactly what the alt says. The third figure's lower shapes are bars with rounded ends, not ovals, so the rewrite is right.
- **8e823x1aaq, ie3q8ex5qh, jeowzi0mge, he0n7atf3l (×1):** every slot is true. ie3q8ex5qh's handle-line counts (3/3/3/4) rest on the author's ×2.5 and the solver's ×3 counts, and they agree with my ×1 read.
- **Banned words** (batch 10 list plus "odd"): 0 hits in the alts.
- **Explanations:** 0 hits for "correct", "बरोबर", "option n", "पर्याय n", "mirror image of", "exact copy" and "same picture".

## 4. m6m0cazra0: ruling on the key dispute

**Two defensible answers: yes.**

- From the first pair alone, two readings fit:
  - **Place:** the BR shape goes over the TL shape into TR, and the TR shape over the BL shape into BL. This gives (4): white bar over black circle, and white circle over black bar.
  - **Colour and row:** each filled cell has the black shape of the other row above the white one. This gives (3): black bar over white circle, and black circle over white bar.
- Both readings keep the shape-type layout (bar over circle in TR, circle over bar in BL). The two readings split because the black shapes sit in the right-hand column in figure 1 but in the left-hand column in figure 3. Nothing in the first pair rules either reading out.
- The colour reading is no stretch: it is arguably the simpler description of figure 2 ("black on top in each cell").
- I reached this from the print before reading lines 1 and 2. The author and the solver also reached it independently of each other.

**`key_disputed` is the right handling.**

- **SCHEMA** defines `key_disputed` as marking "a stored key that is disputed (or a question with no correct option)".
- **PYQ.md** (row `key_disputed`) words it more narrowly: "we believe the official key is wrong, or no option is correct".
- **Bank practice** has long read it to include a second option as defensible as the key. The approved precedents are:
  - figure items x8lgc40upv (pup 2025, "(3) is also defensible") and ycjdluiws8 (pss 2019, "option 1 is as defensible as the key");
  - cfsz8lyjir, n08vbk2y99, e0xvki94ns and 62ds3y38ey in msse-intel;
  - many more in msse-en, msse-mr and msse-math.
- The author's citation, 97twqy3o6q, uses the same pattern but is itself still flagged. The approved items are the stronger precedent.
- **Coordinator note:** the PYQ.md row could be widened to "… or a second option is as defensible" so the doc matches practice. This is a doc note only, with no content change.

**Scoring and serving: confirmed in code.**

- `core/pyq.js` `isDisputed`/`inPractice`: "kept in full papers, scored by the official key, never in practice".
- `tools/build-content.js` writes `kd`/`dn`.
- `disputeHtml` shows the note in the review, followed by "Marked here by the official key."
- `key` (index 3 = figure (4)), `key_note` and `optionMarks` (absent) are unchanged. So the item stays in the April 2026 full paper and is scored by MSCE's (4).
- It is already out of practice as a reserved year (`reservedYears` in `packs/msse-7/pack.json`), and the flag keeps it out after the reserve ends.

**`key_dispute` text:**
- It is true: "black bar above white circle, black circle above white bar" is exactly (3).
- It names MSCE's key and the place reading, and ends with the bank's standard full-paper sentence.

**The explanation is fair to both readings.**
- It derives (4) by place and gives the three option relations ((1) each pair the other way up, (2) the pairs swapped, (3) both).
- Its last sentences then say that (3) fits the first pair under the colour reading, "so the item can be read two ways", and that MSCE's key follows place. They give the column reason why place puts the white shapes on top.
- It no longer suggests that (3) misreads the figure, which was the solver's concern.
- One optional, non-blocking nit (feedback line 12): "each cell of the second figure" / "प्रत्येक कप्प्यात" should be "each **filled** cell" / "प्रत्येक **भरलेल्या** कप्प्यात", since two cells are empty and `key_dispute` already says "filled".

**Hint and level:**
- The hint ("Track where each of the four shapes goes") steers the pupil towards place but settles nothing from "Figure (n)" options.
- Hard t4 is right: there are four shapes in order, plus a reading that fits the first pair.

**Promotable: yes, as a disputed item (full paper only).**

## 5. Other explanations

- **9rb1cbyvxy:** the false "figure (3) has extra lines in the top-right quarter" (MR "वर-उजव्या भागात जास्त रेषा") is gone in both languages. (3)'s real difference (the bottom-right line stops at the square's side) is stated, and the reasons for (2) and (4) are exact.
- **8e823x1aaq:** the old MR "बरोबर" is gone. All three distractor reasons are exact.
- **ie3q8ex5qh:** the old "(4) flips correctly" / "बरोबर उलटली" is gone, and (2) is described exactly (the arrow points down to the left).
- **bga15vxht4:** the placement of (1) is exact, including the two short uprights. The distractor faults are angle and collinearity facts that hold wherever a piece is placed. "The V's arms are the only slanting lines" is true, since the waves and the capsule are curves.
- **jeowzi0mge, 5fk08io75f, jq9zm32h9i, he0n7atf3l:** every clause and every distractor reason holds against the print. he0n7atf3l's clockwise and anticlockwise claims were checked by clock positions (6→9→12 clockwise; 7:30→4:30→1:30 anticlockwise).
- **1yskrw9sgr:** the text is unchanged apart from the brackets, and true.
- No explanation calls a distractor an exact copy or an exact transform.

## 6. Levels (owner norm: nothing easy; medium must not play easy, hard must not play medium)

- **8e823x1aaq → medium t2: confirmed.** The star check removes (3) and (4), and the crescent check removes (1). That is two checks, and no one feature separates all four (the strub25ozv / 89dxa3scom shape).
- **9rb1cbyvxy → medium t2 (two notches): confirmed.**
  - Each distractor fails on its own detail.
  - (3)'s stopped line (about 30 px short at ×1) needs a deliberate look. (2) needs a count.
  - This is the tw06el6jnw shape. It is not t1, and hard was wrong.
- **jeowzi0mge → mh t3: confirmed.** (3) and (4) fall at a glance, and (2) is the one fine trap (the y7jmwzi3sp shape).
- **he0n7atf3l → mh t3: confirmed.** Four parts move in their own ways, and two checks decide (the r8xwad5th4 shape).
- **jq9zm32h9i → medium t2: confirmed at the floor, not t1.**
  - The pupil must find the four-step cycle.
  - (1) falls on the head, but (2), (3) and (4) all face left and differ only by the dot and the corner, two fine-detail traps.
  - It is not decided by one obvious marker.
- **ie3q8ex5qh mh t3 kept: confirmed.** There are two traps, one fine ((4)'s fourth handle line), as on qsxi3ivhwc. The solver's "medium acceptable" is noted, but mh holds.
- **5fk08io75f hard t4 kept: accepted under the bank paper-folding norm** (muaj2on6ty, cj8uuz4xje, kfi0hutb5k, ym70eb6qup). It plays at least medium-hard: two folds, and (1) carries two conceptual traps (a piece on the fold doubles; the rectangle doubles in height). It does not play medium, so I raise no flag.
- **bga15vxht4, 1yskrw9sgr, m6m0cazra0 hard t4 kept: confirmed.**
- **Printed-easy check (one feature separates all four):** no hit. None is labelled easy, none is t1, no medium item plays easy, and no hard item plays medium.

## 7. Hints

- **Replaced:**
  - ie3q8ex5qh now has the shipped mirror hint (13 EN/MR, 12 approved).
  - bga15vxht4 now has the shipped hidden-figure hint (ei8333fmpu; 2, 1 approved).
  - Both are byte-identical to the shipped strings in EN and MR.
  - Both replacements were right. The old hints named the deciding parts (ie3q8ex5qh) or pointed the pupil the wrong way, "inside the circle" (bga15vxht4).
- **Kept:** all eight remaining hints name a method.
- **Hint-plus-options test:** the options are "Figure (n)" / "आकृती (n)". All ten pass, and no hint word overlaps a key option.

## 8. Marathi proofread (required on the five UPS 2026 items, `tr.status` reviewed)

Every changed Marathi string on 8e823x1aaq, ie3q8ex5qh, m6m0cazra0, 9rb1cbyvxy and bga15vxht4 was proofread against its EN.

| Item | Strings | Result |
|---|---|---|
| 8e823x1aaq | explanation | No fix. It matches the EN clause by clause, including "उजवीकडचे वरचे टोक", "उजव्या टोकाकडेच राहतो, जे आधी खालचे टोक होते आणि आता वरचे टोक आहे" and "आकृती (2) हे दाखवते". "चतकोर कंस" (quarter arcs) is colloquial but clear. |
| ie3q8ex5qh | explanation, hint | No fix. "पाते" (blade), "दांडा" (handle) and "बाणाचे टोक खाली डावीकडे" are exact. The hint is the shipped string. |
| m6m0cazra0 | explanation (incl. the new last sentence) | No required fix. The new sentence is grammatical and faithful: "…तर आकृती (3) सुद्धा पहिल्या जोडीशी जुळते, म्हणून हा प्रश्न दोन प्रकारे सोडवता येतो. MSCE ची उत्तरसूची जागेनुसार आहे…" and the column reason. Optional nit: "प्रत्येक कप्प्यात" → "प्रत्येक भरलेल्या कप्प्यात" (with the EN, line 12). |
| 9rb1cbyvxy | explanation | No fix. "तीनऐवजी दोनच रेषा", "वर्तुळापर्यंत न जाता चौरसाच्या बाजूवरच थांबते" are exact. "भाग" for quarter matches the hint. |
| bga15vxht4 | explanation, hint | No fix. "अर्ध्या काटकोनात तिरप्या", "जास्त उभी" (steeper), "खूपच सपाट" (much flatter) and "एका सरळ रेषेत नाहीत" are exact. The hint is the shipped string. |

**Fixes required: none.** The UPS 2026 Marathi may ship as reviewed once the items are approved.

**Draft `tr` on the other five:** no clear errors. Two loose but not wrong terms:
- 1yskrw9sgr's "कोपऱ्यावर उभा चौरस (समभुज चौकोन)": a square on its corner is a rhombus too. This text is unchanged.
- he0n7atf3l's "छोटा दांडा" for the cross-bar matches its shipped hint.

## 9. Answer-cue sweep (n = 10; `cues.js`, clause from "(n) " to the next label, trailing separator dropped)

| Item | Lengths 1/2/3/4 | Key | Unique longest | Unique shortest | Medoid pick |
|---|---|---|---|---|---|
| 8e823x1aaq | 103/103/103/103 | 2 | tie | tie | 1, 2, 4 |
| ie3q8ex5qh | 161/162/161/160 | 3 | (2) "down to the left" | (4) "four" | 3 |
| m6m0cazra0 | 86/86/86/86 | 4 | tie | tie | none (all 0) |
| 9rb1cbyvxy | 164/162/169/158 | 1 | (3) "stops at the square's side" | (4) "none" ×2 | 1 |
| bga15vxht4 | 508/458/517/550 | 1 | (4) | (2) | 2, 4 |
| jeowzi0mge | 332/271/303/409 | 1 | (4) | (2) | 2, 4 |
| 1yskrw9sgr | 86/131/81/75 | 3 | (2) third crescent | (4) "level sides" | 3 |
| 5fk08io75f | 103/137/136/136 | 3 | (2) | (1) | 3 |
| jq9zm32h9i | 99/97/95/98 | 4 | (1) "to the right" | (3) "none" | 4 |
| he0n7atf3l | 94/95/94/95 | 1 | tie | tie | 1, 4 |

| Rule | Hit rate / accuracy | Call |
|---|---|---|
| Longest picks the key | 0 of 7 unique; pooled batches 6–11: 0 of 32 | No hit cue. "Never the strictly longest" stays the standing near-zero rules-out rate. Each unique longest here is a different printed fact (a direction, a stopped line, line counts, a third crescent, shape names), not one fact at two lengths, so it is not blocking under the batch 8 ruling. |
| Key strictly shortest | 0 of 7 unique; pooled 6 of 43 (14%, chance 25%) | No cue. The solver's 1 of 9 (m6m0cazra0) was a trailing "." artefact of the basis; on this basis the four clauses tie at 86. |
| bga15vxht4 after round 2 | 504/454/513/546 (author basis) = 508/458/517/550 | The key is neither longest nor shortest. The round 2 edit to (1) added 4 characters and changed no rank. |
| Same fact at two lengths in one slot | none. 8e823x1aaq "upper/lower right-hand point" and "upper/lower point" are equal; ie3q8ex5qh "up to the right"/"down to the left" are different facts | Pass. |
| Per-slot medoid / per-feature agreement | 6.1 / 10 (+36 points over 25%) | Print-inherent (MSCE one-change distractors: 9rb1cbyvxy, ie3q8ex5qh, 5fk08io75f, 1yskrw9sgr, jq9zm32h9i). The same heuristic works on the images. Ruled as in batches 3–10. On the hidden-figure items the medoid points away from the key; m6m0cazra0 has no medoid. |
| Near-twin / unique closest pair | one-change pairs hold the key (print). On m6m0cazra0, by shape type, (3)–(4) are the closest pair, holding both the key and the disputed alternative | Print-inherent. The item is disputed anyway. |
| Odd-one-out / match lists / statement frequency / numeric families (doubles, factor pairs, midpoints, precision, bounds, magnitudes) | not applicable | — |
| Stem-readable options, word overlap | the options are "Figure (n)" | None. |
| Key positions | (1)×4, (2)×1, (3)×3, (4)×2 | Fixed by the print (`fixedOrder`). |
| Generator 500-seed sweep, out-of-sample range, `--check` | no generator (`generator: null`, PYQ) | Not applicable. |

## 10. Validator

`node tools/validate-content.js msse-intel --strict --sweep` (this worktree, at 50c813c8) gives **0 errors and 1 warning**: the existing `pyq-accept` on pruaz9g6bl. It counts 1224 items: 1163 approved, 10 draft, 31 flagged and 20 retired.

## 11. Feedback (`reports/content/feedback/msse-intel-fix-alt-batch11.jsonl`)

I appended lines 11 to 14. Lines 1 to 10 are untouched.

| Line | Item | To | Severity | Content |
|---|---|---|---|---|
| 11 | m6m0cazra0 | author | info | Ruling: two defensible answers; `key_disputed` is right; the explanation is fair; promotable for the full paper, scored by MSCE (4). Closes lines 1, 2 and 7. |
| 12 | m6m0cazra0 | author | minor, non-blocking | "each cell" → "each filled cell" / "प्रत्येक भरलेल्या कप्प्यात", at the next touch. |
| 13 | batch | author | info | Round 2 verified (lines 8–10), levels confirmed, Marathi proofread with no fix required, cue ruling. |
| 14 | batch | solver | info | Lines 2 and 6 accepted. Checklist: count lengths with the trailing separator dropped. |

The solver missed no giveaway and no leaked field. Its alt-gap call on 1yskrw9sgr was right and is now fixed.

## 12. Spot-check (for the owner)

- **Sample:** seed 20261210. That is 2% of the 10 passed items, rounded up to one, plus a second pick as in batches 8 to 10.
- **Pick 1:** the sorted passed ids are [1yskrw9sgr, 5fk08io75f, 8e823x1aaq, 9rb1cbyvxy, bga15vxht4, he0n7atf3l, ie3q8ex5qh, jeowzi0mge, jq9zm32h9i, m6m0cazra0]. 20261210 mod 10 = 0 → **msse-intel:1yskrw9sgr (2021 PSS Q51)**.
- **Pick 2:** 2026121 mod 9 = 5 over the remaining nine → **msse-intel:ie3q8ex5qh (2026 UPS Q46)**.
- **1yskrw9sgr, what to check** (`img/pss-2021-p2-both-q51.png`):
  - The black triangle at the centre of the slice should have its third side square to the slanting fold, so it opens into a diamond.
  - The horn should touch the slanting fold, so it opens into four crescents.
  - (3) should be the diamond with four crescents. (4) has an upright square, (1) two crescents and (2) three.
  - The alt should say "its third side meeting the slanting line at a right angle".
  - Level hard (t4), pack msse-7.
- **ie3q8ex5qh, what to check** (`img/ups-2026-p2-both-q46.png`):
  - (3) should have the arrow pointing up to the right, the ring at the upper right, the dot at the lower left and three handle lines.
  - (4) has four handle lines, (1) has the ring and dot swapped, and (2)'s arrow points down to the left.
  - The hint is the generic mirror hint.
  - The Marathi explanation and hint will ship as reviewed.
  - Level medium-hard (t3).

## Result

**PASS.**

- **Promotable now (10):** msse-intel:8e823x1aaq, msse-intel:ie3q8ex5qh, **msse-intel:m6m0cazra0** (as `key_disputed`: kept in the 2026 full paper and scored by MSCE's (4), never in practice), msse-intel:9rb1cbyvxy, msse-intel:bga15vxht4, msse-intel:jeowzi0mge, msse-intel:1yskrw9sgr, msse-intel:5fk08io75f, msse-intel:jq9zm32h9i, msse-intel:he0n7atf3l.
  - All are `draft`. The coordinator promotes and the owner approves.
  - The five UPS 2026 items' Marathi has been proofread, and they may ship with `tr.status` reviewed. The other five keep draft `tr`.
- **Error rate in scope:** 0 of 10 items with an open blocking fault (95% Clopper-Pearson 0% to 30.8%).
  - Key errors 0/10. m6m0cazra0 has two defensible answers, which is handled by `key_disputed`; it is not a wrong key.
  - Alt errors 0/10. One alt gap (1yskrw9sgr) and two loose clauses were fixed in round 2 and verified.
  - Explanation errors 0/10 open. One false sentence (9rb1cbyvxy), two "correct" calls on distractors (8e823x1aaq MR, ie3q8ex5qh) and one false alt (jq9zm32h9i) were fixed. One optional nit is logged (m6m0cazra0).
  - Level errors 0/10 (five relabels confirmed). Hint giveaways 0/10 (two replaced). Marathi fixes required 0.
  - Item-level cue faults 0/10. The batch-level medoid and longest-rule cues are ruled print-inherent.
