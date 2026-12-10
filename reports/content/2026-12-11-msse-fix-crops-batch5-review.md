# msse-fix-crops-batch5: quality review

- **Reviewer:** xp-quality-reviewer, 2026-12-11
- **Tree:** detached at `origin/msse-fix-crops-batch5` 13220169 (base a1e69086 = production d3246e3a + deploy report)
- **Scorecards:** `2026-12-11-msse-fix-crops-batch5-review.scorecards.jsonl`
- **Scope:** 17 rows. There are 16 msse-math rows: PSS 2023 Q63; PSS 2026 Q32, Q38, Q39, Q48, Q55, Q60, Q63, Q66 and the bar-graph set n99bfbffzd; PUP 2023 Q26, Q43; PUP 2026 Q62, Q64, Q71 and the pictograph set v048fxm36q. The 17th is msse-intel:x4hbhbdl8q. I re-solved the four set members (ee27ba719r, 2xrm2l0dhg, smm5zwf4f8, c2p8y71w84) against the new stimulus figures and alts. Those rows are unchanged.
- **Method:**
  - **Diff:** I compared every changed row field by field against a1e69086 (script). Each file changes only the rows of this batch. Apart from rev, `tr.rev`, status and log, the only changed fields are the alts, explanations, hints, levels and notes that the author report lists. No stem, option, key or provenance changed, and `resetProgress` is not set.
  - **Keys:** I solved every item from a keyless dump. The dump strips key, explanation, hint, notes, review, revisions and provenance at every level. I solved before reading `key.correct`, then compared with the official key quoted in provenance.
  - **Crops:** I opened all 16 new crops and the x4hbhbdl8q figure. A script measured the margins of each crop and its scale at a 360 px phone width.
  - **Text:** I read every alt, explanation (en and mr) and hint against the crop.
  - **Tools:**
    - `node tools/validate-content.js msse-math --strict --sweep --base a1e69086` gives 0 errors and 0 warnings (16 draft, 4 flagged; the 4 flagged were already flagged at the base).
    - `msse-intel` gives 0 errors and 1 warning, the known `pyq-accept` on pruaz9g6bl (1 draft).
    - `node tools/figure-crop-check.js` gives 697 files and 27 warnings. None is an msse-math file; all 27 are msse-intel PUP 2023/2024/2026, which are out of scope.
    - These are printed papers with no generator, so no `--check` or seed sweep applies.

## Result: FAIL (15 of 17 promotable now, 2 held)

- **May be promoted now (15):**
  - msse-intel:x4hbhbdl8q
  - msse-math:2cqsgmj064
  - msse-math:5hz5rj2zpb
  - msse-math:6dc11rr3bh
  - msse-math:6e31iieos6 (MSCE-easy medium/1; `pyq.floor` keeps it to full papers only)
  - msse-math:7xqqgo0op9
  - msse-math:ccj1ubb9ph
  - msse-math:elz5tqxaqe
  - msse-math:gbj1psq3sv
  - msse-math:m7h20d0k5d
  - msse-math:n99bfbffzd (set stimulus; its members ee27ba719r and 2xrm2l0dhg are approved and unchanged)
  - msse-math:qxgmeeliw2
  - msse-math:v048fxm36q (set stimulus; its members smm5zwf4f8 and c2p8y71w84 are approved and unchanged)
  - msse-math:v81upmmzzy
  - msse-math:wauu9viisk
- **Held for author round 3 (2).** Both are level fixes on printed PYQ options. Keys, crops and alts are right.
  - **msse-math:4kvy4zj7ux.** Labelled medium-hard/3, but it plays easy. One definitional statement decides it.
  - **msse-math:yst1bt8p3q.** Labelled medium/2, but it plays easy. The key can be read from the stem, and the hint plus the options settles it.
- **Spot-check sample for the owner:** 2% of the 15 passed rows, rounded up, is 1. Seed 20261211 mod 15 = 6, and index 6 of the sorted passed ids is **msse-math:ccj1ubb9ph** (PSS 2026 Q60, intercepts on parallel lines; the change is crop-only).
- **Error rates (95% Wilson):**
  - Key errors: 0 of 19 keyed questions (15 batch questions and 4 set members), 0–16.8%.
  - Crop errors (ink, label, scale or heading lost, or foreign ink left): 0 of 16, 0–19.4%.
  - Rows held at review: 2 of 17 = 11.8%, 3.3–34.3%.
- **Release step:** run `node tools/build-content.js` after promotion. The images ship under hashed names.

## Crops (as students see them)

All 16 are right, and the x4hbhbdl8q image (not re-cropped) still matches its new alt.

- **Margins:** every crop has a white margin of exactly 12 px (grey < 245) on all four sides (script). No ink touches an edge, and no foreign ink is left.
- **Phone width:** every crop is the diagram alone.
  - Seven crops are 300–482 px wide and show at 0.75–1.4×.
  - The wide figures are the number line (954 px), the bar graph and the pictograph (976 px), and Q43 and PSS23 Q63 (734–735 px). They show at 0.37–0.49×.
  - The figures themselves are wide, so this is not a crop fault. Before this batch they showed at about 0.23×. Enlarged, every tick, letter, fraction, grid line and face can be read.
- **The four masked crops:**
  - **PSS26 Q48:** the rhombus, hatching and the labels P, Q, R, S, O are whole. No stem ink is left in the margin.
  - **PSS26 Q63:** all letters A–F, both arrowheads, every tick and both fractions 6/7 and 24/7 (numerator, bar and denominator) are whole. No stem descenders or option tops remain.
  - **Pictograph:** the scale line "Scale 1 ☺ = 5 students." is whole, and all 25 faces and 6 subject labels are kept. No instruction descenders remain.
  - **PUP26 Q64:** all eight corner labels are whole. No stem ink remains.
- **The two padded crops:**
  - **Bar graph:** the 12 added white rows sit below the X-axis labels. The scale box, legend, Y labels 0–60, all four bars and the 7th–10th labels are kept. Only squared paper that the old render had already cut below the axis is missing, and no value depends on it.
  - **PSS26 Q55:** the arrowhead of ray OD is whole under the added top rows.
- **Removed and checked gone:** printed question numbers, stems, printed text options (Q26 star, Q43 squares), next-box rules and page-number fragments. The set instructions are word for word in `content.en/mr.stimulus`.
- **Duplication:** gbj1psq3sv's image repeats the subtraction that is also in the stem text. It was like this before. I accept the author's reason: the image shows the column alignment, which the proportional stem font may not. This is not a fault.

## Keys (solved keyless first)

| id | My answer (working) | Stored | Official |
|---|---|---|---|
| 4kvy4zj7ux | A false (line AB = line BA); B true; C true (B is off CD) → "B and C" | 1 | 2 |
| n99bfbffzd (set) | Read off the crop, boys/total: 7th 15/40, 8th 30/45, 9th 25/35, 10th 20/30. Girls 25, 15, 10, 10 | — | — |
| ee27ba719r | 25 : 10 = 5:2 | 3 | 4 |
| 2xrm2l0dhg | 25 + 15 + 10 + 10 = 60 | 1 | 2 |
| 7xqqgo0op9 | ∠LMP = 180 − 129 = 51 (co-interior); ∠PMN = 43 (alternate); total 94° | 1 | 2 |
| v81upmmzzy | MN = √(35² − 28²) = 21; arc = ½ · 22/7 · 35 = 55; 28 + 21 + 55 = 104 cm | 0 | 1 |
| m7h20d0k5d | 693 + 588 + 294 = 1575 sq.cm | 2 | 3 |
| 5hz5rj2zpb | side √(8² + 15²) = 17; PSR = 17 + 17 + 16 = 50 cm | 2 | 3 |
| elz5tqxaqe | one linear pair per ray with AB: 4 | 1 | 2 |
| ccj1ubb9ph | EF = 1.8 × 1.6 / 1.2 = 2.4; DF = 4.2 | 0 | 1 |
| 6dc11rr3bh | Ticks counted on the crop: A 1, B 3, C 6, D 7, E 12, F 18 after 6/7. 18 gaps = 18/7, so 1 gap = 1/7. BE − EF = 9/7 − 6/7 = 3/7 | 0 | 1 |
| qxgmeeliw2 | Join OB; ∠OBC = 15; ∠OBA = 55 = ∠OAB = ∠BAS (O is inside the triangle on the crop) | 0 | 1 |
| 6e31iieos6 | 5 points + 5 inward corners = 10 | 2 | 3 |
| 2cqsgmj064 | 3 groups × 8 outer sides = 24 (they touch only at corners); × 1.5 = 36 cm | 3 | 4 |
| v048fxm36q (set) | faces 7, 2, 4, 4, 6, 2 = 25 → 125 students | — | — |
| smm5zwf4f8 | 13 − 12 = 1 face = 5 | 1 | 2 |
| c2p8y71w84 | 30/125 = 24% | 1 | 2 |
| gbj1psq3sv | units 17 − 9 = 8 (△ = 8); hundreds with a borrow, □ = 0; check 43017 − 13229 = 29788 | 2 | 3 |
| yst1bt8p3q | QKLR is the right end; the face opposite it is PJMS | 0 | 1 |
| wauu9viisk | 7 of 15 hatched (3 + 2 + 2); 27/45 − 6/45 = 21/45 = 7/15. The others give 7/10, 8/15, 8/15 | 1 | 2 |
| x4hbhbdl8q | 2's neighbours across views 1–3 are 4, 1, 6, 3, so 2 is opposite 5 | 0 | 1 |

Every key is single and defensible, and every stored key matches the official key (index + 1). `fixedOrder` is true on all rows, so the stored order is the printed order.

## Per-item findings

### Held

- **4kvy4zj7ux (PSS23 Q63), level (to the author, major).**
  - **Why it plays easy:** the options are A&B, B&C, A&B&C and A&C, so "B and C" is the only option without statement A. Statement A ("line AB and line BA are different lines") is false by definition, a Class 6 fact. Judging A alone removes three options. That is the "one row deciding" and statement-subset cue: one fact, one step, which is the batch-4 almexxv59s case.
  - **Fix:** relabel to medium/1 with the bank's MSCE-easy sentence in `notes` (in `packs.msse-7.level`, `difficulty.label` and `difficulty.toughness`). Or argue medium/2 in the revisions entry. The options are printed and stay as they are.
  - **Already right:** the extended alt (C left of O, D right; A below left, B above right) is true to the crop and settles no statement by itself. The explanation (en, mr) is right.
- **yst1bt8p3q (PUP26 Q64), level and hint (to the author, major).**
  - **Why it plays easy:** the key PJMS is the only option that shares no letter with QKLR. SMLR shares L and R, JKLM shares K and L, and PJKQ shares K and Q. A student who knows only that adjacent faces share an edge (two corner letters) can answer from the stem and options, without reading the drawing. Round 1 itself says "the key is the only option that shares no corner with QKLR". That is a stem-readable, one-marker cue, so medium/2 overstates it.
  - **Hint:** the hint is "The face opposite a face never shares an edge with it". With the options it leaves only PJMS, so it fails the hint-plus-options test.
  - **Fix:**
    - Relabel to medium/1 with the MSCE-easy sentence.
    - Make the hint method-only, en and mr. For example: "First find face QKLR in the drawing, then check each named face against it in the drawing." It must not state the shared-edge rule.
  - **Already right:** the round-1 corner alt is true to the crop (front P, Q, K, J; back S, R, L, M; edges P–S, Q–R, K–L, J–M). It names no face and passes the listener test.

### Passed

- **n99bfbffzd (bar set):** the alt is exact. The Y-axis runs 0–60 in steps of 5, and the hatched tops and bar tops are 15/40, 30/45, 25/35 and 20/30, which I checked on the crop. A listener still has to subtract to get the girls, so no child answer is named.
- **v048fxm36q (pictograph set):** the alt's face counts (7, 2, 4, 4, 6, 2) and its scale match the crop. It names no child answer.
- **7xqqgo0op9: hard/4 → medium-hard/3 accepted.** The PM line is drawn, so the work is two standard angle facts and one sum, with the 86 trap.
- **v81upmmzzy:** the corrected explanation is right in en and mr. M is not on the semicircle, the right angle is marked, and LN is inside the figure, so it is left out. Pythagoras is in the Maharashtra Class 7 syllabus. Hard/4 kept: Pythagoras, then the half circumference, then excluding the diameter (the 139 trap).
- **m7h20d0k5d:** the alt "O is a point on SR" is true to the crop (the tick is at M only). Hard/4 kept. Three areas with 22/7 arithmetic make it hard at the edge. Medium-hard/3 is also defensible, so this is a note only, not a hold.
- **5hz5rj2zpb:** the mr hint now carries both clauses. It is method-only, with no digit and no word shared with the key. Hard/4 kept (diagonal property, then Pythagoras, then picking the hatched triangle).
- **elz5tqxaqe:**
  - The new hint names no ray and no count, and every option is still open after it.
  - Hard/4 → medium-hard/3 accepted. The idea that only linear pairs are certain is the hurdle, and the over-counts 6, 8 and 10 are real traps.
  - The key 4 is the smallest option, and 4 and 8 form a ×2 pair. These come from the printed options and are recorded below.
- **ccj1ubb9ph:** this is a crop-only change; the text and level (medium-hard/3) were re-checked.
- **6dc11rr3bh:**
  - The new hint has no digit and does not quote the labels.
  - **Medium-hard/3 accepted.** The work is the gap value from 18 gaps, then two counts on a crowded line. The tick positions in the alt match the crop. Giving them is needed for a listener, and the listener still has to work out the gap value.
- **qxgmeeliw2:**
  - The round-2 explanation (join OB; two isosceles steps; S on ray AO) is right in en and mr and stays within the Class 7–8 syllabus. No inscribed-angle step is left.
  - **Hard/4 upheld:** the auxiliary OB is not drawn, and finding it is the hard step for this class. The distractors 35, 75 and 70 are the angles a student meets on the wrong routes.
  - **Next touch, minor:** the alt could add "O lies inside triangle ABC". A listener can infer it from the stated positions, and the alternative (85°) is not offered, so this is not a hold.
- **6e31iieos6: medium/2 → medium/1 MSCE-easy accepted.**
  - The item is one careful count.
  - `notes` carries the bank's MSCE-easy sentence word for word, and `packs/msse-4/pack.json` has `pyq.floor: true`.
  - The extended alt describes the shape and gives no count.
- **2cqsgmj064: hard/4 → medium-hard/3 accepted.** The work is a boundary count with the corner-touch trap, then a decimal product (decimals are outside the Class 4 syllabus, as noted).
- **gbj1psq3sv:** medium-hard/3 kept. In the hint-plus-options test, the units digit gives △ = 8, which still leaves "9,8" and "0,8", so the □ needs the borrow chain.
- **wauu9viisk: hard/4 → medium-hard/3 accepted.**
  - The trimmed alt lists the hatched positions and gives no count.
  - The twin 8/15 options drop out together once one of them is simplified. They are printed, so they stay.
- **x4hbhbdl8q: hard/4 → medium-hard/3 accepted.**
  - The alt is exact on the image: (1) 4, 2, 1; (2) 2, 6, 3; (3) 1, 2, 3; (4) 6, 5, 3 (top, front, right). It is solvable and names neither the answer nor the rule.
  - **Correction to my batch-4 note:** it does not need two eliminations. 2's neighbours in views 1–3 (4, 1, 6, 3) settle it alone, and the explanation's 3–4 step is correct but not needed. The trick is to switch from the asked face (5 is seen only beside 6 and 3) to face 2, and cube faces are outside the Class 4 syllabus. Together with family consistency with t9tgxskdoj, that keeps it at medium-hard rather than medium.
- **"अर्धवर्तृळाचा" (v81upmmzzy, m7h20d0k5d): handled right.**
  - `content/PYQ.md` requires the wording exactly as printed.
  - The author checked the Marathi booklet's page image and text layer and found the vocalic-r sign. The text layer uses the same code as कृ in "आकृतीत" on that line, not the u-sign.
  - The stems keep the printed form, both rows' `notes` record it, and our own explanations spell अर्धवर्तुळाचा correctly.
  - The word occurs only on these two lines in `content/`. The English "diametre" is also kept as printed.
  - Queued in `proofread-r2`, where it does not block promotion.
- **Marathi:** I read the rewritten mr explanations (v81upmmzzy, qxgmeeliw2) and mr hints (elz5tqxaqe, 6dc11rr3bh, 5hz5rj2zpb). They match the English point for point (read, not proofread). The proofread rows `batch:msse-fix-crops-batch5:proofread` and `:proofread-r2` stay open.
- **Records:**
  - Rev +1 on all 17 rows: 15 rows go 1→2, and 6e31iieos6 and 2cqsgmj064 go 2→3.
  - `tr.rev` = rev and `tr.status` is draft.
  - Each row's log ends approved → flagged (examstdy-operator) → draft (xp-content-author).
  - Round 2 is folded into the revisions entry, with no extra bump.

## Rulings asked for

| Row | Change | Ruling |
|---|---|---|
| qxgmeeliw2 | hard/5 → hard/4 | **Upheld.** The undrawn auxiliary line makes it hard, and two isosceles steps fit toughness 4 |
| 6e31iieos6 | → medium/1 | **Upheld** (MSCE-easy, full paper only) |
| 6dc11rr3bh | → medium-hard/3 | **Upheld** |
| wauu9viisk | → medium-hard/3 | **Upheld** |
| x4hbhbdl8q | → medium-hard/3 | **Upheld** (see the correction above) |
| 7xqqgo0op9 | round-1 change | **Upheld** |
| elz5tqxaqe | round-1 change | **Upheld** |
| 2cqsgmj064 | round-1 change | **Upheld** |
| yst1bt8p3q | round-1 change to medium/2 | **Not upheld.** It goes further down, to medium/1 MSCE-easy (held) |
| 4kvy4zj7ux | kept at medium-hard/3 (the author's borderline) | **Not upheld.** Medium/1 MSCE-easy (held) |
| m7h20d0k5d | kept at hard/4 (the author's borderline) | **Upheld** |
| gbj1psq3sv | kept at medium-hard/3 (the author's borderline) | **Upheld** |

## No-solve cues (printed MSCE options: recorded, not faults; no generator)

| Rule | Applies to | Hit rate / accuracy | Note |
|---|---|---|---|
| Key position (19 keyed questions) | 19 | idx0 6, idx1 7, idx2 4, idx3 2 | Top share is 37%, 12 points above a guess. Every position is taken |
| Sorted rank, numeric options (15) | 15 | rank 1: 2, rank 2: 7, rank 3: 3, rank 4: 3 | "Second smallest" is right on 7 of 15 = 47% (95% CI 24.8–69.9%). The CI includes 25% and the options are printed. Recorded |
| Double / factor pair holding the key | 15 | elz5tqxaqe (4, 8); smm5zwf4f8 (1, 5 and 13, 65, not unique) | Printed |
| Supplement / complement pair holding the key | angle items | 7xqqgo0op9 (94 + 86 = 180); qxgmeeliw2 (55 + 35 = 90) | Standard trap pairs |
| Chain from the key (key + a given length) | v81upmmzzy | 139 = 104 + 35 and 159 = 104 + 55, so the key is the base | Printed trap design |
| Bounds rules an option out | x4hbhbdl8q | 6 is impossible (beside 5 in view 4) | One option removed. Normal for cube items |
| Duplicate values | wauu9viisk | two options equal 8/15 | Accounted for in the level |
| Statement subset / one row deciding | 4kvy4zj7ux | the key is the only option without A, and A is a definitional false | **Held (level)** |
| Stem-readable option / odd one out | yst1bt8p3q | the key is the only face sharing no letter with QKLR | **Held (level, hint)** |
| Hint settles the key with the options | 15 hinted questions | yst1bt8p3q | **Held** |
| Hint shares a word or digit with the key | 15 | 0 | — |
| Alt names the key or the rule, or the alt is unsolvable | 17 | 0 (6dc11rr3bh's tick counts are needed and still leave the work) | — |
| Longest option, near-twin, absurd magnitude, lone round number | all | 0 | — |

## Feedback (appended to `reports/content/feedback/msse-fix-crops-batch5.jsonl`)

- **To the author (open):** 4kvy4zj7ux (level); yst1bt8p3q (level and hint).
- **To the author (closed):** rulings and acceptance of rounds 1–2; the qxgmeeliw2 alt next-touch note.
- **To the solver:** the missed statement-subset cue on 4kvy4zj7ux, the missed stem-readable key and hint giveaway on yst1bt8p3q, and the "hint plus options leaves more than one option on every item" claim, which is wrong for yst1bt8p3q.
- **To the operator:** the review row.
- Proofread rows 3 and 14 stay open.

## Re-check (round 3)

- **Reviewer:** xp-quality-reviewer, 2026-12-11
- **Tree:** detached at `origin/msse-fix-crops-batch5` ccd1408f (author round 3), against this review's commit e59bd2a5.
- **Inputs:** the author report's "Round 3 (after the review)" section and the three new rows in `reports/content/feedback/msse-fix-crops-batch5.jsonl` (closure rows for 4kvy4zj7ux and yst1bt8p3q, and the new `proofread-r3` queue row).

### Verdict: PASS (17 of 17 promotable)

- **Scope confirmed:** `git diff e59bd2a5 -- content` touches exactly two rows: `content/msse-math/pss-pyq-2023.jsonl` (4kvy4zj7ux) and `content/msse-math/pup-pyq-2026.jsonl` (yst1bt8p3q). A field-by-field script diff of both files (51 and 52 rows) shows no other row changed, none added and none removed. Outside `content/`, only the author report and the feedback file changed.
- **4kvy4zj7ux (PSS23 Q63): PASS.**
  - The changed fields are `packs.msse-7.level` medium-hard → medium, `difficulty.label` medium-hard → medium, `difficulty.toughness` 3 → 1, a Round 3 paragraph added to the rev 2 revisions note, and `notes`. All three level fields agree: medium/1.
  - `notes` now ends with the bank's standard sentence, word for word: "MSCE-easy: an easy question in MSCE's own mix, recorded at the lowest served level (medium, toughness 1) under the owner's no-easy rule." The same sentence appears 974 times across 75 content files.
  - Stem, options, key (idx 1 = official 2), alt, explanation (en, mr) and hint are unchanged. I re-solved it: A is false, B and C are true, so the answer is "B and C". The hint ("Check each statement against the figure one by one") is method-only.
- **yst1bt8p3q (PUP26 Q64): PASS.**
  - The changed fields are `difficulty.toughness` 2 → 1 (label and `packs.msse-4.level` stay medium), the hint (en, mr), a Round 3 paragraph in the revisions note, and `notes`, which carries the same standard MSCE-easy sentence word for word.
  - **New hint, en:** "Locate the stem's face on the drawing first, then see where each listed face lies relative to it." **mr:** "आधी प्रश्नातील पृष्ठ आकृतीत शोधा, मग दिलेले प्रत्येक पृष्ठ त्याच्या तुलनेत कुठे आहे ते पाहा." The mr hint matches the en hint (read, not proofread).
  - **Hint-plus-options test:** the hint names no face and no corner letter. It states neither the shared-edge rule nor "opposite", and it shares no word or letter group with the key PJMS. With the options it tells a student nothing about which face is the answer, so all four stay open on the hint alone. The letter cue that remains (PJMS is the only option sharing no letter with QKLR) belongs to the printed item. It is priced into medium/1 and is not something the hint adds. The old giveaway is gone.
  - Key (idx 0 = official 1), alt, explanation, stem and options are unchanged. I re-solved it: QKLR is the right end and PJMS is opposite it.
- **Practice floor:** `packs/msse-4/pack.json` and `packs/msse-7/pack.json` both have `practice.pyq.floor: true`. `core/pyq.js` `belowFloor` returns true for `_toughness === 1`, so `inPractice` is false for both rows. They are kept out of topic, daily and mock practice and stay in their full papers (PSS 2023 Paper 1 and PUP 2026 Paper 1, old format) as printed. Neither row is labelled easy.
- **Records:** no rev bump and no new log entry. Round 3 is folded into each row's rev 2 revisions entry, which matches the round-2 precedent in this batch. `tr.rev` = rev = 2 and `tr.status` is draft. Both rows are still `draft`. I changed no status.
- **Tools:** `node tools/validate-content.js msse-math --strict --sweep --base e59bd2a5` reports 1092 items (1053 approved, 16 draft, 4 flagged, 19 retired), 0 errors and 0 warnings. These are printed papers with no generator, so no `--check` or seed sweep applies.
- **No-solve cues:** the round-1 table stands. The two held cue rows (statement subset on 4kvy4zj7ux, stem-readable key on yst1bt8p3q) are now priced in at medium/1 and kept out of practice by the floor. The "hint settles the key with the options" row is now 0 of 15.
- **Minor, no action:** the two author closure rows carry `"from":"xp-quality-reviewer"` (copied from the rows they close), while their notes say xp-content-author appended them. They are traceable, so this does not block anything.

### Final promotable list for the whole batch (17)

- msse-intel:x4hbhbdl8q
- msse-math:2cqsgmj064
- msse-math:4kvy4zj7ux (MSCE-easy medium/1; full papers only under `pyq.floor`)
- msse-math:5hz5rj2zpb
- msse-math:6dc11rr3bh
- msse-math:6e31iieos6 (MSCE-easy medium/1; full papers only under `pyq.floor`)
- msse-math:7xqqgo0op9
- msse-math:ccj1ubb9ph
- msse-math:elz5tqxaqe
- msse-math:gbj1psq3sv
- msse-math:m7h20d0k5d
- msse-math:n99bfbffzd (set stimulus; members ee27ba719r and 2xrm2l0dhg are approved and unchanged)
- msse-math:qxgmeeliw2
- msse-math:v048fxm36q (set stimulus; members smm5zwf4f8 and c2p8y71w84 are approved and unchanged)
- msse-math:v81upmmzzy
- msse-math:wauu9viisk
- msse-math:yst1bt8p3q (MSCE-easy medium/1; full papers only under `pyq.floor`)

### Spot-check and error rates

- **Spot-check:** 2% of the 17 passed rows, rounded up, is 1. Seed 20261211 mod 17 = 16, and index 16 of the sorted passed ids is **msse-math:yst1bt8p3q**. The round-1 sample, msse-math:ccj1ubb9ph, stays in the owner's sample too.
- **Error rates (95% Wilson):**
  - Key errors: 0 of 19 keyed questions, 0–16.8%.
  - Crop errors: 0 of 16, 0–19.4%.
  - Rows still held after round 3: 0 of 17, 0–18.4%.
  - Rows held at the first review: 2 of 17 = 11.8%, 3.3–34.3%.
- **Open but not blocking:** the Marathi proofread queues `batch:msse-fix-crops-batch5:proofread`, `:proofread-r2` and `:proofread-r3` (the yst1bt8p3q mr hint).
- **Release step:** run `node tools/build-content.js` after promotion.
