# Whole-question figure crops, batch 5 (msse-math, 16 figures) and msse-intel:x4hbhbdl8q

- **Author:** xp-content-author, 2026-12-11
- **Branch:** `msse-fix-crops-batch5` (base `origin/deploy-scholar-r32` a1e69086 = production d3246e3a + r32 deploy report)
- **Trigger:** the 16 `msse-math/img/*` warnings of `tools/figure-crop-check.js` (PSS 2023 P1 Q63; PSS 2026 P1 Q32, Q38, Q39, Q48, Q55, Q60, Q63, Q66 and the Q44-45 bar-graph stimulus; PUP 2023 P1 Q26, Q43; PUP 2026 P1 Q62, Q64, Q71 and the Q26-27 pictograph stimulus), plus the batch-4 reviewer follow-up on msse-intel:x4hbhbdl8q.
- **Not touched:** msse-intel PUP 2023/2024/2026 files and images (release 33), `content/_pyq-keys/*`, content-dist. No key, option, stem or provenance changed; `resetProgress` not set.
- **Method:** batch 4's, with its lessons: no printed instruction may be lost; alts must let a screen-reader user solve without naming the answer or the rule; hints method-only, no option digits; levels honest.
- **Scratch:** `%TEMP%\crops-b5\` (`show.py`, `crop_boxes.py`, `crop.py`, `diag.py`, `install.py`, `edit.py`, `check.py`, `ticks63.py`, `bars.py`, `rows63.py`; new crops in `out\`, old images in `old\`). Python ran with `-I`; crops are taken from the existing renders in the repo (no pdftoppm).

## Triage

All 16 were whole-question booklet crops (1580-1636 px wide) and all 16 were changed. None was a legitimate wide figure.
- Every figure here is a plain diagram; none has picture options, so every crop is the diagram alone.
- **Removed:** printed question numbers, stems, printed text options (all on screen), booklet borders and ornaments, next-box rules, page-number fragments.
- **Printed instructions:** none lost. The two set headings and instructions (bar graph Q44-45, pictograph Q26-27, including the pictograph's closing line "...pictograph indicates the number of students and the subject they like.") are word for word in `content.en.stimulus`, the Marathi booklet's wording in `content.mr.stimulus`. The pictograph's printed scale line ("Scale 1 [face] = 5 students.") and the bar graph's scale box and legend are kept in the crops.
- **PUP 2026 Q62:** the image is the printed subtraction only; the same subtraction is also in the stem text (as before). Kept, since it shows the column layout.
- Each image is used by exactly one row (grep over `content/`).

## Crops

12 px white margin at grey < 245 on every side of every crop (grey < 230: 12-13). All mode L before and after.

| Item | Image (`msse-math/img/`) | Before | After | Box in old image (l, t, r, b) | Kept | Notes |
|---|---|---|---|---|---|---|
| 4kvy4zj7ux (PSS23 Q63) | `pss-2023-p1-both-q63.png` | 1636×473, 39 kB | 735×276, 3.7 kB | 734, 33, 1468, 308 | lines CD and AB with points and labels | |
| n99bfbffzd (PSS26 Q44-45 set) | `pss-2026-p1-both-set-bar.png` | 1580×1066, 456 kB | 976×891, 407 kB | 285, 187, 1260, 1065 | squared paper, axes, scale box, legend, four bars, x labels | 12 white rows added at the bottom: the old render already ended just under the x-axis labels, cutting the squared paper there (not this crop). Large file because of the fine grid. |
| 7xqqgo0op9 (PSS26 Q32) | `pss-2026-p1-both-q32.png` | 1580×379, 20 kB | 474×344, 4.7 kB | 890, 1, 1363, 344 | three parallels, transversals, labels, 129° and 43° | |
| v81upmmzzy (Q38) | `-q38.png` | 1580×359, 24 kB | 303×328, 3.9 kB | 976, 2, 1278, 329 | triangle LMN with right-angle mark, semicircle on LN | |
| m7h20d0k5d (Q39) | `-q39.png` | 1580×371, 36 kB | 328×340, 4.5 kB | 963, 2, 1290, 341 | semicircle, rectangle, triangle, labels, right-angle marks | page-number fragment below excluded |
| 5hz5rj2zpb (Q48) | `-q48.png` | 1580×246, 28 kB | 403×234, 4.6 kB | 1030, 1, 1432, 234 | rhombus, diagonals, hatching, labels | 11 px of the stem's line ends inside the left margin painted white |
| elz5tqxaqe (Q55) | `-q55.png` | 1580×242, 26 kB | 482×225, 4.9 kB | 845, −12, 1326, 212 | line AB, four rays, labels | 12 white rows added at the top: the old render already cut the tip of ray OD's arrowhead at its top edge |
| ccj1ubb9ph (Q60) | `-q60.png` | 1580×423, 23 kB | 476×383, 6.3 kB | 884, 1, 1359, 383 | lines l, m, n, two transversals, labels | |
| 6dc11rr3bh (Q63) | `-q63.png` | 1580×229, 14 kB | 954×123, 2.7 kB | 204, 38, 1157, 160 | number line, letters A-F, 6/7 and 24/7 | 176 px of stem descenders and option tops inside the top/bottom margins painted white (the stem ends 8 px above the letters, the options start 6 px below the 7s) |
| qxgmeeliw2 (Q66) | `-q66.png` | 1580×320, 23 kB | 300×300, 6.6 kB | 1051, 0, 1350, 299 | circle, chords, O, labels | stray marks of the next line excluded |
| 6e31iieos6 (PUP23 Q26) | `pup-2023-p1-both-q26.png` | 1636×551, 24 kB | 479×454, 4.9 kB | 243, 46, 721, 499 | star outline | text options at the right removed |
| 2cqsgmj064 (PUP23 Q43) | `pup-2023-p1-both-q43.png` | 1636×321, 14 kB | 734×151, 0.4 kB | 484, 76, 1217, 226 | nine squares | (0.4 kB: thin lines on white compress well; checked visually) |
| v048fxm36q (PUP26 Q26-27 set) | `pup-2026-p1-both-set-pict.png` | 1580×637, 49 kB | 976×481, 25 kB | 371, 104, 1346, 584 | scale line and pictograph table | 165 px of the instruction line's descenders inside the top margin painted white |
| gbj1psq3sv (PUP26 Q62) | `pup-2026-p1-both-q62.png` | 1580×419, 19 kB | 252×151, 3.1 kB | 202, 62, 453, 212 | the subtraction | |
| yst1bt8p3q (Q64) | `-q64.png` | 1580×406, 21 kB | 697×282, 3.4 kB | 475, 43, 1171, 324 | cuboid with eight labels | 20 px of stem descenders inside the top margin painted white |
| wauu9viisk (Q71) | `-q71.png` | 1580×565, 34 kB | 351×221, 3.8 kB | 648, 114, 998, 334 | 3-by-5 grid | |

**Checks on the images** (`crop.py`, `diag.py`, `install.py`, all before install):
- **Nothing cut:** the ink box found inside each rough figure box does not change when the box is grown by 6 px (except where the growth only picks up the known stem/option ink listed above). Q38's first box clipped the top of the arc by 1 px; it was widened and re-checked.
- **Pixel equality:** inside the figure box every new pixel equals the old one; every pixel outside it is pure white (255), whether added rows or masked foreign ink.
- **No ink in the outer 2 px**, and no foreign ink left.
- **Visual:** all 16 opened before and after; every label, angle mark, tick, fraction, legend entry and face is whole.

## Rows: alts, explanations, hints, levels

Each figure was read on the crop (enlarged where small), and every key re-solved from stem, options and figure only.
- **Bar graph:** `bars.py` read the axis ticks (50 px per 5 units, 0 at row 972) and the bar edges: 7th 15/40, 8th 30/45, 9th 25/35, 10th 20/30, each within 1.5 px of a tick.
- **PSS26 Q63 number line:** `ticks63.py` found 24 ticks 34 px apart; A, B, C, D, E, F sit over ticks 1, 3, 6, 7, 12, 18 after the 6/7 tick, and 24/7 is under tick 18, as the alt says.

| Item (key) | Alt | Explanation | Hint | Level |
|---|---|---|---|---|
| 4kvy4zj7ux (2: B and C) | **extended** (C left of O, D right) | unchanged, checked | unchanged | mh/3 kept |
| n99bfbffzd (set) | **reworded** (axis marks, where each hatched part ends, bar tops) | n/a | n/a | n/a |
| 7xqqgo0op9 (94°) | unchanged | unchanged (51 + 43) | unchanged | **hard/4 → mh/3** |
| v81upmmzzy (104 cm) | unchanged | **corrected** (en, mr) | unchanged | hard/4 kept |
| m7h20d0k5d (1575) | unchanged | unchanged (693 + 588 + 294) | unchanged | hard/4 kept |
| 5hz5rj2zpb (50 cm) | unchanged | unchanged (17 + 17 + 16) | unchanged | hard/4 kept |
| elz5tqxaqe (4) | unchanged | unchanged | **rewritten** (en, mr) | **hard/4 → mh/3** |
| ccj1ubb9ph (4.2) | unchanged | unchanged (EF = 2.4) | unchanged | mh/3 kept |
| 6dc11rr3bh (3/7) | unchanged, pixel-checked | unchanged | **rewritten** (en, mr) | hard/4 kept |
| qxgmeeliw2 (55°) | unchanged | unchanged | unchanged | hard/5 kept |
| 6e31iieos6 (10) | **extended** (inward corners) | unchanged | unchanged | medium/2 kept |
| 2cqsgmj064 (36 cm) | unchanged | unchanged (24 × 1.5) | unchanged | **hard/4 → mh/3** |
| v048fxm36q (set) | unchanged, faces counted | n/a | n/a | n/a |
| gbj1psq3sv (0,8) | unchanged | unchanged | unchanged | mh/3 kept |
| yst1bt8p3q (PJMS) | **rewritten** (it solved the item) | unchanged | unchanged | **mh/3 → medium/2** |
| wauu9viisk (27/45 − 2/15) | **trimmed** (it did the count) | unchanged | unchanged | hard/4 kept |
| x4hbhbdl8q (2) | **rewritten** (face numbers) | unchanged | unchanged | **hard/4 → mh/3** |

### What was wrong, item by item
- **v81upmmzzy, explanation (en, mr).** The English said "The angle in a semicircle is a right angle, so ∠LMN = 90°". M is not on the semicircle; the arc is drawn outward on LN, and the right angle at M is marked in the figure.
  - The new text gives the marked right angle, Pythagoras (√(1225 − 784) = 21), the half circumference (11/7 × 35 = 55), and says LN is inside the figure so it is not counted (the 139 trap is 104 + 35).
  - The Marathi explanation now says the same.
- **yst1bt8p3q, alt.** "front face PJKQ, back face SMLR, right face QKLR, left face PJMS" solves the item, because left and right faces are opposite. The new alt gives the corners as drawn:
  - front rectangle: P top left, Q top right, K bottom right, J bottom left;
  - back rectangle, drawn higher and to the right: S, R, L, M in the same order;
  - slanting edges P–S, Q–R, K–L, J–M.
  - A listener builds the faces from this.
- **wauu9viisk, alt.** It ended "7 of 15 squares shaded", which is the counting step. It now lists the hatched positions only (row 1: columns 1, 3, 5; row 2: 2, 4; row 3: 1, 5), checked on the crop.
- **6e31iieos6, alt.** "A five-pointed star outline drawn with straight sides" does not tell a listener that the inward corners are drawn as corners. It now says "between each two neighbouring points the outline turns at an inward corner". It gives no count.
- **4kvy4zj7ux, alt.** It now places C to the left and D to the right of O. No statement is settled by the alt; statement C still needs the student to see that B is off line CD.
- **n99bfbffzd, alt.** It was "Std 7: boys 15, total 40 …". It now reads like the graph: the Y-axis marked 0 to 60 in steps of 5, then for each bar where the hatched part ends and where the bar tops out. The values are unchanged and pixel-checked. The child questions ee27ba719r (5:2) and 2xrm2l0dhg (60) were re-solved from it and are not changed.
- **elz5tqxaqe, hint (en, mr).** "Each ray on the line AB gives one linear pair" plus the figure gave the key by counting rays. It is now "Supplementary angles together make a straight angle. No angle is measured here, so look only for the pairs whose sum is certain from the drawing itself."
  - The hint is method only and has no digit (the old idea of 180° would have put an 8 and a 1 next to the options 6, 4, 10, 8).
- **6dc11rr3bh, hint (en, mr).** It quoted 6/7 and 24/7, and 7 is every option's denominator. It is now "Work out what one gap between neighbouring marks is worth from the two labelled marks, then count the gaps between the letters."
- **x4hbhbdl8q, alt.** It is now "Four views of one cube, each showing three faces (top, front, right): (1) 4, 2, 1; (2) 2, 6, 3; (3) 1, 2, 3; (4) 6, 5, 3."
  - Read from `msse-intel/img/pup-2022-p2-both-q40.png`, in the same form as t9tgxskdoj.
  - It names neither the answer nor the rule.

### Level decisions
- **7xqqgo0op9: hard/4 → medium-hard/3.** The line PM through M is already drawn, so no auxiliary line has to be found. The work is two standard facts (co-interior angles, alternate angles) and one addition. The 86 trap (129 − 43) keeps it above medium.
- **elz5tqxaqe: hard/4 → medium-hard/3.** It turns on one idea (with no measures, only linear pairs are certain), then a count of four rays. The over-count traps (6, 8, 10) keep it above medium.
- **2cqsgmj064: hard/4 → medium-hard/3.** The work is a count of 24 boundary sides, with one trap (the groups touch only at corners, so no side is shared), and one decimal product. Decimals are outside the Class 4 syllabus, which keeps it above medium, but it is not multi-step.
- **yst1bt8p3q: medium-hard/3 → medium/2.** One fact (adjacent faces share an edge, so two corners) checked against four names; the key is the only option that shares no corner with QKLR. It is not MSCE-easy, because the 3-D drawing has to be read and the fact known.
- **x4hbhbdl8q: hard/4 → medium-hard/3**, consistent with t9tgxskdoj as the reviewer recommended. 3 shows beside 2, 1, 6 and 5, so 3 is opposite 4; then 2 shows beside 4, 1, 6 and 3, so 2 is opposite 5. That is two eliminations of one kind. Cube faces are outside the Class 4 syllabus, which keeps it above medium.
- **Kept, borderline (for the reviewer):**
  - **6dc11rr3bh hard/4:** find the gap value (18 gaps from 6/7 to 24/7), then count 9 and 6 gaps on a crowded line. Medium-hard/3 is defensible.
  - **m7h20d0k5d hard/4:** three standard areas summed. Medium-hard/3 is defensible.
  - **gbj1psq3sv mh/3:** a 5-digit reverse addition for Class 4.
  - **4kvy4zj7ux mh/3:** three statements, one of them the "line AB = line BA" idea.

**Hints:** a script check of all 17 rows finds no digit in any en or mr hint, and no hint shares a word with its key option.

## Key re-solves (from stem, options and figure only)

| Item | Working | Answer |
|---|---|---|
| 4kvy4zj7ux | AB = BA (statement A false); the lines meet at O; B is off CD | B and C (2) |
| 7xqqgo0op9 | 51 + 43 | 94° (2) |
| v81upmmzzy | 28 + 21 + 55 | 104 (1) |
| m7h20d0k5d | 693 + 588 + 294 | 1575 (3) |
| 5hz5rj2zpb | side 17; triangle PSR = 17 + 17 + 16 | 50 (3) |
| elz5tqxaqe | four linear pairs | 4 (2) |
| ccj1ubb9ph | 1.8 + 2.4 | 4.2 (1) |
| 6dc11rr3bh | 9/7 − 6/7 | 3/7 (1) |
| qxgmeeliw2 | ∠BAO = 90° − ∠ACB = 90° − 35° | 55° (1) |
| 6e31iieos6 | 5 points + 5 inner corners | 10 (3) |
| 2cqsgmj064 | 24 × 1.5 | 36 (4) |
| gbj1psq3sv | 29788 + 13229 = 43017 | 0,8 (3) |
| yst1bt8p3q | the face opposite QKLR | PJMS (1) |
| wauu9viisk | shaded fraction 7/15 = 21/45 | 27/45 − 2/15 (2) |
| x4hbhbdl8q | 3 is opposite 4, so 2 is opposite 5 | 2 (1) |

- The children of the two sets re-solved: ee27ba719r 5:2 (4), 2xrm2l0dhg 60 (2), smm5zwf4f8 5 (2), c2p8y71w84 24% (2).
- All agree with `key.correct` and the official key quoted in provenance. No key changed.

## Item records

- **Flag:** `node tools/review.js flag <17 ids> --by examstdy-operator --note "msse-fix-crops-batch5: …"`. A `--dry-run` was run first. All 17 moved approved → flagged.
- **Edit:** `edit.py` asserted for each row that:
  - it was flagged by this batch;
  - every replaced field equalled its expected old value;
  - the row round-trips in the file's compact JSON form.
- **Then, for each row:**
  - rev +1: 15 rows 1 → 2; 6e31iieos6 and 2cqsgmj064 2 → 3;
  - `content.mr.tr.rev` = rev (`tr.status` stays draft);
  - one `revisions` entry, giving the before/after size, box, what was removed, masks and added rows, and the alt, explanation, hint and level outcome with reasons;
  - one flagged → draft log entry by xp-content-author.
- **Untouched:** other rows pass through byte for byte (`git diff --stat`: one line per edited row).
- **Lines:**

  | File | Lines |
  |---|---|
  | `content/msse-math/pss-pyq-2023.jsonl` | 39 |
  | `content/msse-math/pss-pyq-2026.jsonl` | 1, 8, 14, 15, 24, 31, 36, 39, 42 |
  | `content/msse-math/pup-pyq-2023.jsonl` | 2, 19 |
  | `content/msse-math/pup-pyq-2026.jsonl` | 1, 37, 39, 46 |
  | `content/msse-intel/pup-pyq-2022.jsonl` | 17 |

- **Feedback:** grep over `reports/content/feedback/` for the 17 ids finds one earlier line (2cqsgmj064, solver → author, already fixed in 82de8a55). No open author or generator line concerned these items. The reviewer's x4hbhbdl8q follow-up (batch-4 feedback, to the operator) is answered here. New file: `reports/content/feedback/msse-fix-crops-batch5.jsonl`.

## For the Marathi proofread
`tr.status` stays draft on all rows. The proofread queue (feedback row `batch:msse-fix-crops-batch5:proofread`) holds:
- `content.mr.explanation` of v81upmmzzy (pss-pyq-2026 line 14), rewritten to match the English;
- `content.mr.hint` of elz5tqxaqe (line 31);
- `content.mr.hint` of 6dc11rr3bh (line 39).

## Checks
- **Content, msse-math:** `node tools/validate-content.js msse-math --strict --sweep --base origin/deploy-scholar-r32` gives 0 errors and 0 warnings (16 draft, 4 flagged; the 4 flagged were already at the base).
- **Content, msse-intel:** `node tools/validate-content.js msse-intel --strict --sweep --base origin/deploy-scholar-r32` gives 0 errors and 1 warning (the known pruaz9g6bl `pyq-accept`); 1 draft (x4hbhbdl8q).
- **All banks:** `node tools/validate-content.js --all` gives 0 errors in every bank; the only warning is pruaz9g6bl.
- **Crop check:** `node tools/figure-crop-check.js` gives "697 figure files, 81 wider than 1500 px, 27 warning(s)" (was 97 and 43). No msse-math file is listed. The 27 that remain are msse-intel PUP 2023/2024/2026, which batches 3-4 cover in release 33.

## Notes for the blind solver and reviewer
- **Render limits (not crop faults):**
  - The bar graph's squared paper is cut just below the x-axis labels in the old render.
  - Ray OD's arrow tip on PSS26 Q55 touches the old render's top edge.
  - No data or label is lost in either case.
- **Shared English labels:** the bar graph (legend, scale) and the pictograph (subjects, scale) are "both" images with English labels, as before. A Marathi-labelled figure would need the Marathi booklet's render.
- **Masks:** four crops (Q48, PSS26 Q63, pictograph, PUP26 Q64) have neighbouring stem or option ink painted white inside the 12 px margin. It was never part of the figure, and `install.py` proves every pixel inside the figure box is the original.
- **yst1bt8p3q:** the new alt describes corners, not faces. Please test it as a listener would.
- **Out of scope, noticed:** 5hz5rj2zpb's notes already record that the hatched region was read from the figure; the crop confirms triangle PSR.
- **Release step:** content-dist is not rebuilt; run `node tools/build-content.js` after promotion (the images ship under hashed names).

## Changed files
- `content/msse-math/img/`:
  - `pss-2023-p1-both-q63.png`
  - `pss-2026-p1-both-set-bar.png`
  - `pss-2026-p1-both-q32`, `-q38`, `-q39`, `-q48`, `-q55`, `-q60`, `-q63`, `-q66` (.png)
  - `pup-2023-p1-both-q26`, `-q43` (.png)
  - `pup-2026-p1-both-set-pict.png`
  - `pup-2026-p1-both-q62`, `-q64`, `-q71` (.png)
- `content/msse-math/pss-pyq-2023.jsonl`, `pss-pyq-2026.jsonl`, `pup-pyq-2023.jsonl`, `pup-pyq-2026.jsonl`
- `content/msse-intel/pup-pyq-2022.jsonl`
- `reports/content/feedback/msse-fix-crops-batch5.jsonl` (new)
- `reports/content/2026-12-11-msse-fix-crops-batch5-author.md` (this file)

## Round 2 (after the blind solve)

- **Input:** `reports/content/2026-12-11-msse-fix-crops-batch5-solve.md` at 65fc4b8c: 20 AGREE, 1 STYLE, no key in doubt. Four open `to: "author"` lines and one `to: "operator"` line in `reports/content/feedback/msse-fix-crops-batch5.jsonl`.
- **Method:** `%TEMP%\crops-b5r2\edit2.py` checks that each row is draft, that every replaced field equals its expected old value, and that the row round-trips in the file's compact JSON. It then adds a "Round 2 (solver …)" paragraph to the row's batch-5 revisions entry. There is no rev bump and no new log entry; `tr.rev` still equals rev and `tr.status` stays draft. Stems, options, keys, images and provenance are unchanged; `resetProgress` is not set. `content/_pyq-keys/*` is untouched.

| Item | Change | Level |
|---|---|---|
| qxgmeeliw2 (55°) | Explanation rewritten in en and mr along the hint's route, with no inscribed-angle step: join OB; OB = OC gives ∠OBC = 15°; ∠OBA = 70° − 15° = 55°; OA = OB gives ∠OAB = 55°; S lies on ray AO, so ∠BAS = 55°. Each step was checked on the crop: O is inside triangle ABC, so ray BO lies inside ∠ABC; S is beyond O on line AO. As a cross-check, ∠AOB = 70°, ∠BOC = 150°, ∠AOC = 140°, so the angles of triangle ABC are 70, 75, 35. | **hard/5 → hard/4.** OB is not drawn, which keeps it hard. After that the work is two isosceles steps, not a toughness-5 chain |
| wauu9viisk (27/45 − 2/15) | Options kept as printed | **hard/4 → medium-hard/3.** The two 8/15 options drop out together after one simplification |
| m7h20d0k5d (1575) | Alt: "O is the midpoint of SR" replaced by "O is a point on SR". The crop has a tick at M only. The notes record the booklet spelling (below) | hard/4 kept |
| 5hz5rj2zpb (50 cm) | mr hint: second clause added ("…, मग रेखांकित त्रिकोणाच्या बाजूंची बेरीज करा."). It has no digit and shares no word with the key | hard/4 kept |
| 6e31iieos6 (10) | Standard MSCE-easy note added to `notes` | **medium/2 → medium/1.** It is one careful count, and the usual trap (5, the points only) is not among the options 7, 8, 9, 10 |
| 6dc11rr3bh (3/7) | none besides the level | **hard/4 → medium-hard/3.** One idea (one gap = 1/7 from 18 gaps) and two counts. The solver found it plays medium-hard, and I had called it borderline in round 1 |
| v81upmmzzy (104 cm) | Notes record the booklet spelling (below) and that the English "diametre" is also as printed | hard/4 kept |

- **"अर्धवर्तृळाचा" (v81upmmzzy, m7h20d0k5d):** I checked the Marathi-medium booklet (CCC-111 set A, downloaded from the MSCE URL in provenance, page 13, Q38 and Q39).
  - The page image shows the vocalic-r sign in both questions.
  - In the PDF's legacy-font text layer, the word is `AY\251dV\245\251imMm`. Its vowel sign under त is code `\245`, the same code as कृ in "आकृतीत" on the same line (`AmH\245$VrV`). The u-sign in "फुग्याची" (Q37) is `w`.
  - So the misspelling is in the print, not in our conversion. Both stems stay as printed (content/PYQ.md), and each row's `notes` now records this.
  - It is queued for the human proofread.
- **Marathi proofread queue (round 2):** the new feedback row `batch:msse-fix-crops-batch5:proofread-r2` (to operator, open) lists:
  - `content.mr.explanation` of qxgmeeliw2 (pss-pyq-2026 line 42);
  - `content.mr.hint` of 5hz5rj2zpb (line 24);
  - the two printed stem spellings (lines 14, 15).
  - The round-1 queue row stays open.
- **Feedback:** closure rows were appended with status `fixed` (none disputed) for qxgmeeliw2, wauu9viisk, m7h20d0k5d, 5hz5rj2zpb and `batch:msse-fix-crops-batch5:mr-typo` (stems confirmed as printed and queued). The original rows were not edited.
- **Lines changed:**
  - `content/msse-math/pss-pyq-2026.jsonl` lines 14, 15, 24, 39, 42;
  - `pup-pyq-2023.jsonl` line 2;
  - `pup-pyq-2026.jsonl` line 46.
- **Checks:**
  - `node tools/validate-content.js --all` gives 0 errors in every bank; the only warning is the known msse-intel pruaz9g6bl `pyq-accept`.
  - `node tools/validate-content.js msse-math --strict --sweep --base origin/deploy-scholar-r32` gives 0 errors and 0 warnings (16 draft, 4 flagged).
- **For the reviewer:**
  - qxgmeeliw2 stays labelled hard at toughness 4. Medium-hard would also be defensible if the auxiliary OB is not counted as a real step.
  - 6e31iieos6 is now at the MSCE-easy floor.

## Round 3 (after the review)

- **Input:** `reports/content/2026-12-11-msse-fix-crops-batch5-review.md` at e59bd2a5: FAIL, 15 of 17 promotable, 2 held on level. Two open `to: "author"` rows in `reports/content/feedback/msse-fix-crops-batch5.jsonl`.
- **Scope:** only the two held rows. Keys, crops, alts, stems, options, explanations and provenance are unchanged; `resetProgress` is not set; `content/_pyq-keys/*` is untouched. The change is folded into each row's existing rev 2 revisions entry as a "Round 3" paragraph: no rev bump and no new log entry. `tr.rev` = rev = 2 and `tr.status` stays draft.

| Item | Change | Level |
|---|---|---|
| 4kvy4zj7ux (PSS23 Q63) | Standard MSCE-easy sentence added to `notes`, word for word as on the other toughness-1 rows | **medium-hard/3 → medium/1** in `packs.msse-7.level` (medium), `difficulty.label` and `difficulty.toughness`. The key is the only option without statement A, and A is false by definition, so one fact decides it. I accept the ruling; there is no case for medium/2 |
| yst1bt8p3q (PUP26 Q64) | Hint rewritten method-only. en: "Locate the stem's face on the drawing first, then see where each listed face lies relative to it." mr: "आधी प्रश्नातील पृष्ठ आकृतीत शोधा, मग दिलेले प्रत्येक पृष्ठ त्याच्या तुलनेत कुठे आहे ते पाहा." Standard MSCE-easy sentence added to `notes` | **medium/2 → medium/1** (`packs.msse-4.level` stays medium; difficulty medium / 1). The key is the only option sharing no letter with the stem's face |

- **Hint check (yst1bt8p3q):** the new hint names no face, no corner letter and no rule (neither the shared-edge rule nor "opposite"). It shares no word with the key. With the options it leaves all four open; the letter cue that remains is the item's own and is priced into medium/1.
- **Floors:** `packs/msse-4/pack.json` and `packs/msse-7/pack.json` both have `pyq.floor: true`, so both rows are served in full papers only.
- **Marathi proofread:** new row `batch:msse-fix-crops-batch5:proofread-r3` (to operator, open) queues the yst1bt8p3q mr hint. The round-1 and round-2 queue rows stay open. No Marathi changed on 4kvy4zj7ux.
- **Feedback:** closure rows appended with status `fixed` for 4kvy4zj7ux and yst1bt8p3q (none disputed). The original rows were not edited.
- **Lines changed:** `content/msse-math/pss-pyq-2023.jsonl` line 39; `content/msse-math/pup-pyq-2026.jsonl` line 39.
- **Checks:** `node tools/validate-content.js --all` gives 0 errors in every bank; the only warning is the known msse-intel pruaz9g6bl `pyq-accept`. `node tools/validate-content.js msse-math --strict` gives 0 errors and 0 warnings (16 draft, 4 flagged).
