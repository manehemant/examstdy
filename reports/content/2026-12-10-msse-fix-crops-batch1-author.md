# Whole-question figure crops, batch 1 (2023 old format: msse-en 5, msse-intel 7): cropped to the figure only

- **Author:** xp-content-author, 2026-12-10
- **Worktree / branch:** `.claude/worktrees/crops-b1`, `msse-fix-crops-batch1` (base 59e7f8c4, release 28)
- **Trigger:** `tools/figure-crop-check.js` warnings (wider than 1500 px with ink at an edge) on the 12 items in the operator's brief
- **Method:** the one that passed for crops-pup (`2026-12-10-msse-fix-crops-pup-2026-author.md` and `-review.md`, including rounds 2-4) and the alt-leak rule from `2026-12-10-msse-fix-crops-2026-review.md`. Hints and explanations were checked against the new crops, not just the alts.
- **Scratch:** `%TEMP%\crops-b1\`: `show.py`, `bands.py`, `crop.py`, `install.py`, `edit.py`, `zoom.py`, `zoomset.py`, `rt.py`, `diffrows.py`. New crops are in `out\` and the old images are kept in `old\`. All Python was run with `-I`. Every write used absolute worktree paths, and the main checkout was not touched (see Checks).

## Triage and result

All 12 really were whole-question booklet crops. Each image held the printed question number, and most also held the stem line, the text options (1)-(4), the booklet's decorative side border or the top rule of the next question's box. **All 12 were changed.** None was a legitimate column-wide figure.

- **Picture options kept:** where the on-screen options are "Figure (1)" to "Figure (4)", the answer figures stay in the image with their printed (1)-(4) labels.
- **Headings kept:** the printed headings "Question Figure:" / "Answer Figures:" also stay. The on-screen stems say "Question Figures and Answer Figures (shown in the figure)", and the headings tell the question figure apart from the answer row.
- **Unchanged:** file names, stems, options, keys, levels, toughness, hints and provenance. `fig` stores no dimensions. Each file is used by exactly one bank row (Grep over `content/`, built output excluded).

| Item | Image | Verdict | Before (w×h) | After (w×h) | Box in old crop (l, t, r, b) | What the new crop contains | Removed |
|---|---|---|---|---|---|---|---|
| msse-en:vwsla6xeqe (PSS P1 Q15) | `msse-en/img/pss-2023-p1-en-q15.png` | changed | 1636×292 | 932×153 | 384, 35, 1316, 188 | The tree diagram: heading "Doctors treating humans", four arrows, Dentist / Cardiologist / ? / Orthopedic | "15.", the stem line, options (1)-(4), the border at the left; stem strip whitened (mask 1) |
| msse-en:r2w2cfc6oj (PUP P1 Q15) | `msse-en/img/pup-2023-p1-en-q15.png` | changed | 1636×469 | 383×317 | 459, 44, 842, 361 | The word grid (l _ a d e r column; _ a g l e; e _ s t) | "15.", stem, options (1)-(4), the border at the left; one stem descender row whitened (mask 2) |
| msse-en:nat2pxw02b (PUP P2 Q5) | `msse-en/img/pup-2023-p2-mr-q5.png` | changed | 1636×518 | 333×334 | 506, 37, 839, 371 | The framed shape (two straight sides rising from an oval to a point) | "05.", stem, options (1)-(4), the next box's top rule; stem strip whitened (mask 3) |
| msse-en:klao4wnqfg (PUP P2 Q6) | `msse-en/img/pup-2023-p2-mr-q6.png` | changed | 1636×650 | 530×320 | 586, 60, 1116, 380 | The framed picture (hills, sun, tree with the cow, house, car, child on a slide) | "06.", stem, "There is a cow _____ the tree." (in the on-screen stem), options (1)-(4), the border at the right |
| msse-en:pw0y638mv9 (PUP P2 Q15) | `msse-en/img/pup-2023-p2-mr-q15.png` | changed | 1636×604 | 368×348 | 231, 60, 599, 408 | The framed picture (boy with glasses and cap, hose, spray, two plants) | "15.", stem, "_____ the plants regularly." (in the on-screen stem), options (1)-(4), the border at the right; the blank's first 3 px whitened (mask 4) |
| msse-intel:aui2lmzf17 (PSS P2 Q26) | `msse-intel/img/pss-2023-p2-both-q26.png` | changed | 1636×144 | 1188×134 | 231, 0, 1419, 134 | The row of 16 boxes and the four 3-box options with labels (1)-(4) | "26.", the border at the left |
| msse-intel:is34mpwipm (PSS P2 Q34) | `msse-intel/img/pss-2023-p2-both-q34.png` | changed | 1636×453 | 1190×376 | 232, 59, 1422, 435 | Headings, the 2×2 question square, the four answer squares with labels | "34.", the stem line, the border at the right |
| msse-intel:c55s8dhgu5 (PSS P2 Q49) | `msse-intel/img/pss-2023-p2-both-q49.png` | changed | 1636×543 | 1243×355 | 232, 153, 1475, 508 | Headings, the question hexagon, the four answer hexagons with labels | "49.", the three-line stem, the next box's top rule |
| msse-intel:fj7ev3iaw4 (PSS P2 Q57) | `msse-intel/img/pss-2023-p2-both-q57.png` | changed | 1636×331 | 1065×318 | 234, 3, 1299, 321 | The four framed figures with labels (1)-(4) | "57.", the border at the left |
| msse-intel:1bfot1qlsz (PSS P2 Q60) | `msse-intel/img/pss-2023-p2-both-q60.png` | changed | 1636×443 | 1239×352 | 231, 51, 1470, 403 | Headings, the question square, the four answer squares with labels | "60.", the stem line, the next box's top rule |
| msse-intel:btsjxm7wq9 (PSS P2 Q65) | `msse-intel/img/pss-2023-p2-both-q65.png` | changed | 1636×600 | 1000×561 | 233, 3, 1233, 564 | The three question circles, commas and "?", the four answer circles with labels | "65.", the next box's top rule |
| msse-intel:08cpmyb19f (PSS P2 Q67) | `msse-intel/img/pss-2023-p2-both-q67.png` | changed | 1636×368 | 1237×350 | 232, 0, 1469, 350 | Headings, the question figure, the four answer figures with labels | "67.", the border at the left |

**Margins:** every crop has a full 12 px white margin around its ink (grey < 230) on all four sides.

**Stem-only masks.** Four crops have a strip whitened, like 2026 P2 Q23 last time. In each case the stem sits closer to the figure than the 12 px margin, so no plain rectangle can give the full margin without picking up stem ink. Each mask is clipped to the crop box and lies wholly outside the figure's ink box, so it removes no figure ink.
1. **PSS P1 Q15:** old rows 35-44 across the crop. The stem line runs to row 42 (descenders) and the diagram heading starts at row 47. The mask removed 241 px of stem ink (ink box cols 398-1190, rows 35-42).
2. **PUP P1 Q15:** old rows 44-49 across the crop. The mask removed 9 px of one stem descender at row 44. The grid starts at row 56.
3. **PUP P2 Q5:** old rows 37-46 across the crop. The mask removed 92 px of stem ink (rows 37-43). The frame starts at row 49.
4. **PUP P2 Q15:** old cols 589-598 down the crop. The stem's "_____" starts at col 596 on rows 231-232, and the frame's right edge is col 586. The mask removed 6 px.

**Marathi rows.** The msse-intel "both" files are each used by one row that carries `content.en` and `content.mr`. There is no Marathi alt (`fig.alt` is a single field), so no Marathi alt needed changing. `content.mr.tr.rev` was moved with `rev` on all seven rows; per `content/_templates/REVIEW.md`, a new rev otherwise makes the translation stale and stops it shipping. `tr.status` stays `draft`. Two rows have Marathi text edits for the proofread (below).

**Sharpness:** native pixels, no resampling. On a 360 px phone (figure box about 276 px):
- The single-picture figures improve the most: PUP P2 Q5 goes 0.17 → 0.83, PUP P1 Q15 → 0.72, PUP P2 Q15 → 0.75, Q6 → 0.52, PSS P1 Q15 → 0.30.
- The msse-intel figures go 0.17 → 0.22-0.28. Their width is the printed row of question and answer figures, which has to stay together; the tap-to-enlarge button covers them.

## Alt texts, hints, explanations (checked against the new crops)

Each item's alt was read with its options and key and against the new PNG, and so were its hint (hint-plus-options test) and explanation. Ambiguous details were checked on enlarged side-by-side views (`zoom.py`, `zoomset.py`).

| Item (key) | Alt | Hint | Explanation |
|---|---|---|---|
| vwsla6xeqe (Veterinarian) | unchanged: true, names no option | method only ("Recall what each kind of doctor in the options does.") | true |
| r2w2cfc6oj (e, a) | unchanged: lists cells and blanks as printed, no completed word | method only; leaves all four letter pairs open | true (LEADER, EAGLE, EAST) |
| nat2pxw02b (Cone) | unchanged: describes the drawn solid, names no shape | method only | true |
| klao4wnqfg (under) | unchanged: true; "by its trunk" does not give the preposition | see level note | true |
| pw0y638mv9 (Water) | unchanged: true; names no action | method only | true |
| aui2lmzf17 (Figure (4)) | unchanged: checked box by box (16 boxes and all 12 option boxes), lists all options alike | method only | true (groups of four; missing \|, —, —) |
| is34mpwipm (Figure (3)) | unchanged: generic, true | method only | **rewritten** (below) |
| c55s8dhgu5 (Figure (3)) | **corrected** (below) | method only | true |
| fj7ev3iaw4 (Figure (2)) | unchanged: batch-7 alt re-checked figure by figure against the crop | method only | true |
| 1bfot1qlsz (Figure (2)) | unchanged: generic, true | method only | true: checked that (2) holds only the "/" diagonal, the bottom level line from it with the short upright below, and two wing curves |
| btsjxm7wq9 (Figure (1)) | unchanged: batch-7 alt re-checked quarter by quarter, all 7 circles | method only | true |
| 08cpmyb19f (Figure (4)) | unchanged: generic, true | method only | **rewritten** (below) |

**msse-intel:is34mpwipm (PSS P2 Q34): explanation, both languages**
- Old (en): "... the half-oval in the middle continues as a small curve at its top-left corner, the upright line from the quarter above carries on down its left side, and the slanting lines meet the corners as in the other quarters. Answer figure 3 joins up in every place."
- New (en): "The bottom-right quarter is missing, and its lines must join the other three quarters. In the top-right quarter the half-oval ends on the bottom edge at the same point as that quarter's upright line, a little left of the middle. So the empty quarter needs a curve from its left side up to that point on its top edge, and an upright line going down from the same point. As in the other quarters, slanting lines run from the lower end of that upright line to the top-right, bottom-right and bottom-left corners. Answer figure 3 has all of these. In figure 1 the curve is smaller and meets the top edge to the left of the upright line, figure 2 has a level line instead of the upright line, and figure 4 has no upright line and its curve at the right."
- Why:
  - In the crop, the upright line runs at about 0.46 of the quarter's width from the point where the half-oval ends, not "down its left side".
  - The deciding detail between (1) and (3) is the curve. In (3) it meets the top edge where the upright line starts, at about 0.45 of the width. In (1) it meets the top edge at about 0.27, short of the upright line. The old text never said why (1) fails.
- Marathi: `content.mr.explanation` was rewritten to the same content (for the proofread). Hint unchanged.

**msse-intel:08cpmyb19f (PSS P2 Q67): explanation, both languages**
- Old (en): "... Answer figure 4 matches every part; figure 3 has an extra bulge under the cross, and figures 1 and 2 differ in the wavy shape and the cross."
- New (en): "Compare part by part: the corner lines at the top left and bottom right, the wavy shape at the top right, the neck and the flat base of the round shape, and the cross-shaped piece inside. Answer figure 4 matches every part. In figure 1 the dip between the two points of the wavy shape runs right down to the edge of the round shape, figure 2 has a curved bottom instead of the flat base, and figure 3 has an extra bulge under the cross."
- Why: on enlarged side-by-side views, the crosses of (1) and (2) are the same as the question figure's.
  - (1) differs only in the wavy shape: the line between its two points runs down to the round outline, where the question figure's dip stops well above it.
  - (2) differs in the base: it is curved, where the question figure's is flat.
  - The old text gave the wrong differences, which is the "explanation does not match the pictures" fault the crops-pup reviewer held items for.
- Marathi: `content.mr.explanation` was rewritten to the same content (for the proofread). Hint unchanged.

**msse-intel:c55s8dhgu5 (PSS P2 Q49): alt**
- Old: "... a small triangle on the top fold and a small square at the centre. Answer figures: (1) square in the middle with triangles at the corners; (2) circle in the middle with half-circles; (3) square in the middle, triangles at top and bottom, half-circles on the four slanted edges; (4) a diamond in the middle with triangles and half-circles."
- New: "Question figure: a hexagon folded into quarters along dashed lines; in the top-left quarter a half-circle is cut on the slanted edge, a small triangle at the top edge against the upright fold, and a small square at the centre corner. Answer figures: (1) square in the middle, triangles at the top and bottom and on the four slanted edges; (2) circle in the middle, half-circles at the top and bottom and on the four slanted edges; (3) square in the middle, triangles at the top and bottom, half-circles on the four slanted edges; (4) a diamond in the middle, triangles at the top and bottom, half-circles on the four slanted edges."
- Why: (1) has triangles at the top and bottom and on the four slanted edges, not "at the corners". The question figure's triangle is at the top edge against the upright fold. (2) and (4) now list their parts in the same pattern as (3), so no option is described more fully than another.
- Leak test: every answer figure is described alike and none is named as right. The student still has to unfold the cuts (the explanation's steps).

## Checks

1. **Pixel equality:** `install.py` confirms each new PNG equals the old crop inside its box, pixel for pixel, outside the four masks. Each masked area is pure white (255) in the new PNG. All images are mode L before and after. Files fall from 9-133 kB to 3-97 kB.
2. **Edges clean:** no ink (grey < 230) in the outer 2 px of any new crop. With a fainter threshold (grey < 245), all 12 still give 0.
3. **No foreign ink:** in every padded box, 0 px of ink falls outside the figure's own ink box (no stem, option text, number, border or rule).
4. **Visual check:** I opened all 12 before and after.
   - Every label (1)-(4), heading, arrow, cell and box is whole.
   - Nothing of a stem, number or border remains.
   - PUP P2 Q15: the "_____" blank is gone and the frame's right side is whole.
   - PSS P1 Q15: the heading is whole, with no trace of the stem's descenders.
5. **Rows** (`diffrows.py`, field diff against the main checkout's approved rows, read only):
   - All 12 are draft, each with exactly one new `revisions` entry. The log tail is approved → flagged (examstdy-operator) → draft (xp-content-author).
   - Changed fields: `rev`, `review.status`, `review.log`, `revisions`; plus `content.mr.tr.rev` (7 msse-intel rows), `fig.alt` (c55s8dhgu5), and `content.en.explanation` + `content.mr.explanation` (is34mpwipm, 08cpmyb19f).
   - The main checkout predates release 28. The other differences it shows (other rows, and the batch-7 fields on fj7ev3iaw4 and btsjxm7wq9) are earlier approved work, so the reviewer should diff against 59e7f8c4.
   - `edit.py` asserted that each row was flagged, that its `fig.src` matched, and that each replaced alt and explanation equalled the expected old text.
   - Untouched rows are written back verbatim. One unrelated row (msse-en:qyj199xl8g, line 24) is stored with spaced separators and was left byte-identical.
6. **Rev:** msse-en vwsla6xeqe, r2w2cfc6oj, nat2pxw02b, klao4wnqfg, pw0y638mv9 2 → 3. msse-intel aui2lmzf17, is34mpwipm, c55s8dhgu5, 1bfot1qlsz, 08cpmyb19f 1 → 2. fj7ev3iaw4, btsjxm7wq9 2 → 3. `resetProgress` is not set, because no key, option or meaning changed.
7. **Validator:**
   - `node <tree>/tools/validate-content.js --all`: 0 errors, 1 warning (the known `pyq-accept` on msse-intel:pruaz9g6bl).
   - `msse-en --strict --sweep --base 59e7f8c4`: 0/0 (1179 items, 5 draft).
   - `msse-intel --strict --sweep --base 59e7f8c4`: 0 errors, the same 1 known warning (1224 items, 7 draft).
8. **Crop check:** `node <tree>/tools/figure-crop-check.js` gives 57 warnings (was 69). None of the 12 is listed; 111 files are still wider than 1500 px (was 123).
9. **Main checkout untouched:** `C:\Users\anoop\Projects\SATPrep\content` has no `msse-fix-crops-batch1` string; the worktree has 12 (3 files). `review.js` ran by its worktree path with `--root <tree>`, after a `--dry-run`.
10. **Not committed:** `git -C` and `cd && git` are refused, and a plain `git` runs in the main checkout, so I did not commit. Changed files are listed below for the operator.

## Item records

- **Flag:** `node <tree>/tools/review.js flag <12 ids> --root <tree> --by examstdy-operator --note "msse-fix-crops-batch1: figure is a whole-question booklet crop ...; re-crop to the figure only. Run by xp-content-author on the operator's brief; <this report>"`. All 12 moved approved → flagged.
- **Then, for each item:** rev +1, one `revisions` entry (before/after size, what was removed, any mask, and the alt and explanation outcome), and a flagged → draft log entry by xp-content-author.
- **Line numbers:**
  - `content/msse-en/pss-pyq-2023.jsonl` line 20.
  - `content/msse-en/pup-pyq-2023.jsonl` lines 20, 36, 37, 46.
  - `content/msse-intel/pss-pyq-2023.jsonl` lines 4, 13, 31, 42, 45, 50, 52.

## Changed files (uncommitted, in the worktree)

- `content/msse-en/img/pss-2023-p1-en-q15.png`, `pup-2023-p1-en-q15.png`, `pup-2023-p2-mr-q5.png`, `pup-2023-p2-mr-q6.png`, `pup-2023-p2-mr-q15.png`
- `content/msse-intel/img/pss-2023-p2-both-q26.png`, `-q34.png`, `-q49.png`, `-q57.png`, `-q60.png`, `-q65.png`, `-q67.png`
- `content/msse-en/pss-pyq-2023.jsonl`, `content/msse-en/pup-pyq-2023.jsonl`, `content/msse-intel/pss-pyq-2023.jsonl`
- `reports/content/2026-12-10-msse-fix-crops-batch1-author.md` (this file), `reports/content/feedback/msse-fix-crops-batch1.jsonl`

## For the Marathi proofread

- msse-intel:is34mpwipm (`pss-pyq-2023.jsonl` line 13): `content.mr.explanation` rewritten.
- msse-intel:08cpmyb19f (line 52): `content.mr.explanation` rewritten.
- On the other five msse-intel rows, only `tr.rev` moved; the Marathi text is unchanged.

## Notes for the reviewer (not changed)

- **klao4wnqfg (PUP P2 Q6), level:** the stem and options alone point to "under" by world knowledge (a cow is not above, over or into a tree). The hint ("compared with the tree's branches") adds little. It is already MSCE-easy (medium, toughness 1), which keeps it out of practice under `practice.pyq.floor`. The same goes for vwsla6xeqe, nat2pxw02b and pw0y638mv9 (all toughness 1).
- **aui2lmzf17 (PSS P2 Q26), level:** hard / 4. The hint "groups of four" names the method, but the student still has to see the shifted order in each group and fill three gaps. I left it; a level pass could consider medium-hard / 3.
- **content-dist is not rebuilt.** The images ship under content-hashed names, so `node tools/build-content.js` must run in the release step.
- **Remaining crop-check warnings (57):** these are the 2026 PSS/PUP, 2024 PUP and 2023 PUP msse-intel figures and the msse-math list. They were not opened here.
