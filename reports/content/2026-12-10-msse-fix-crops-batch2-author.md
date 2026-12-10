# Whole-question figure crops, batch 2 (2026 PSS Class 8 Paper 2, msse-intel 14): cropped to the figure only

- **Author:** xp-content-author, 2026-12-10
- **Worktree / branch:** `.claude/worktrees/crops-b2`, `msse-fix-crops-batch2` (base 736adbd6, release 30 candidate, which contains batch 1)
- **Trigger:** `tools/figure-crop-check.js` warnings (wider than 1500 px with ink at an edge) on the 14 items in the operator's brief
- **Method:** batch 1's (`2026-12-10-msse-fix-crops-batch1-{author,solve,review}.md`), with its two lessons applied from the start:
  - **is34mpwipm:** a printed instruction removed by the crop must be restored in the stem.
  - **08cpmyb19f:** where the deciding detail is small, the explanation says where to look.
- **Scratch:** `%TEMP%\crops-b2\`. Scripts: `show.py`, `bands.py`, `bands2.py`, `crop.py`, `install.py`, `edit.py`, `zoom.py`, `diffrows.py`. New crops are in `out\`, old images in `old\`, enlarged views in `z*.png`. All Python ran with `-I`, every write used absolute worktree paths, and the main checkout was not touched.

## Triage and result

All 14 really were whole-question booklet crops, 1593 px wide. Each held the printed question number. Most also held the stem line, and four held the text options (Q30, Q31, Q42, Q75's sets aside). The rest held the booklet's decorative side border or the top rule of the next question's box. **All 14 were changed.** None was a legitimate column-wide figure.

- **Picture options kept:** where the on-screen options are "Figure (1)"–"Figure (4)" or "Set (1)"–"Set (4)", the answer figures stay with their printed (1)–(4) labels.
- **Text options removed:** Q30, Q31 and Q42 have text options, which are on screen, so the crop is the diagram alone.
- **Headings kept:** "Question Figure(s):" and "Answer Figures:" stay wherever they were printed (Q38, Q39, Q47–Q51, Q66, Q71). The on-screen stems either say "Question Figure and Answer Figures (shown in the figure)" or have a question figure to point at.
- **Printed instructions:** none was lost. Each removed stem or group instruction is already, word for word, the start of `content.en.stem`, with the Marathi booklet's wording in `content.mr.stem`:
  - the stem lines of Q30, Q31, Q42, Q44, Q47–Q51 (including Q48's "(Choose 2 correct options)");
  - the group instructions of Q38/39, Q62–66, Q67–71 and Q73–75, which were printed above the question box and were never in the images.
  - So no stem text changed.
- **Unchanged:** file names, stems, options, keys, levels, toughness, hints and provenance. Each file is used by exactly one row (Grep over `content/`). That row carries both `content.en` and `content.mr`, so changing it covers the Marathi and English rows of the "both" figure.

| Item | Image (`msse-intel/img/`) | Before | After | Box in old image (l, t, r, b) | What the new crop contains | Removed |
|---|---|---|---|---|---|---|
| w0bik3bvgf (Q30) | `pss-2026-p2-both-q30.png` | 1593×333 | 285×289 | 1070, 2, 1355, 291 | The tilted quadrilateral diagram with its inner lines | "30.", stem, options (1)–(4), next box's top rule |
| 0xdewj438c (Q31) | `-q31.png` | 1593×378 | 371×322 | 1011, 3, 1382, 325 | The number square (diamond, middle line, eight numbers with "?") | "31.", two-line stem, options, border at right |
| ofwfhf5aj1 (Q38) | `-q38.png` | 1593×387 | 1191×340 | 212, −1, 1403, 339 | Headings, question oval with mirror, four answer ovals with labels | "38.", next box's top rule |
| vj69ssbq7b (Q39) | `-q39.png` | 1593×349 | 1237×313 | 212, −1, 1449, 312 | Headings, question box with mirror, four answer boxes with labels | "39.", border at right |
| ux4uvtq53q (Q42) | `-q42.png` | 1593×604 | 389×389 | 636, 71, 1025, 460 | The two-ring number wheel | "42.", two-line stem, options, next box's top rule |
| hkfefjv7ln (Q44) | `-q44.png` | 1593×377 | 988×307 | 212, 71, 1200, 378 | The four Venn diagrams with labels (1)–(4) | "44.", stem, border at left |
| jh0df7abli (Q47) | `-q47.png` | 1593×374 | 1167×303 | 212, 47, 1379, 350 | Headings, question square, four answer squares with labels | "47.", stem, next box's top rule |
| nr1lbxpcrc (Q48) | `-q48.png` | 1593×374 | 1167×294 | 212, 52, 1379, 346 | Headings, question figure, four answer figures with labels | "48.", stem, border at right |
| rkze7t8u3t (Q49) | `-q49.png` | 1593×391 | 1165×293 | 212, 52, 1377, 345 | Headings, folded square, four unfolded squares with labels | "49.", stem, border at top right |
| dlz59ja4ee (Q50) | `-q50.png` | 1593×747 | 970×608 | 211, 104, 1181, 712 | Both headings, the three folding stages with commas, four answer circles with labels | "50.", two-line stem, next box's top rule |
| kifa19ltkr (Q51) | `-q51.png` | 1593×354 | 1227×301 | 212, 39, 1439, 340 | Headings, question figure, four answer figures with labels | "51.", stem (strip whitened, see below), border at left |
| aktapadxdm (Q66) | `-q66.png` | 1593×614 | 933×584 | 211, 0, 1144, 584 | Headings, three question circles with commas and "?", four answer circles with labels | "66.", border at left |
| whqzf97eac (Q71) | `-q71.png` | 1593×631 | 992×613 | 211, 0, 1203, 613 | Headings, the three question figures with ":" "::" ":" and "?", four answer squares with labels | "71.", border at right |
| tpnww86exi (Q75) | `-q75.png` | 1593×286 | 1155×208 | 212, 2, 1367, 210 | The row of 20 shapes with three "?", the four answer sets with labels (1)–(4) | "75.", next box's top rule |

**Margins:** every crop has exactly 12 px of white around its ink (grey < 230) on all four sides. Three crops needed one added row for this, because their ink sat 11 px from the old image's edge:
- **Q38 and Q39:** the heading starts on old row 11, so one white row was added on top (box t = −1).
- **Q44:** the lowest Venn diagram ends 11 px above the old bottom edge, so one white row was added at the bottom.

The added rows are pure white (255).

**Stem-only mask (one crop).** On Q51 the stem line ends at old row 42 (descenders) and the headings start at row 51, which is closer than the 12 px margin. Old rows 39–46 inside the crop were painted white.
- The mask removed 130 px of stem ink (ink box cols 373–1285, rows 39–42).
- It lies wholly outside the figure's ink box and removes no figure ink.
- The headings' ascenders are whole (checked on the new PNG).

**Sharpness** on a 360 px phone (figure box about 276 px). Every figure was at 0.17 before.
- **Diagram-only crops:** Q30 0.97, Q31 0.74, Q42 0.71.
- **Rows of question and answer figures:** 0.22–0.30. Their width is the printed row, which has to stay together, and the tap-to-enlarge dialog shows them at native size.

## Alt texts, hints, explanations (checked against the new crops)

I read each item's alt, hint and explanation with its options and key, against the new PNG. Ambiguous details were checked on nearest-neighbour enlargements (`zoom.py`): `z38q`, `z38ab`, `z38d`, `z47q`, `z47a`, `z48q`, `z48a`, `z50`, `z50q`, `z51a`, `z51b`, `z51c`, `z71a`, `z71c`, `z71d`.

| Item (key) | Alt | Hint | Explanation |
|---|---|---|---|
| w0bik3bvgf (7) | unchanged: every line in it checked against the diagram | method only | unchanged: the seven convex quadrilaterals and three concave ones re-traced on the crop |
| 0xdewj438c (16) | unchanged: all eight numbers in place | method only | unchanged (59 = 59) |
| ofwfhf5aj1 (Figure 4) | unchanged: generic, true | method only | **rewritten** (below) |
| vj69ssbq7b (Figure 1) | unchanged: batch-7 alt re-checked figure by figure | method only | unchanged, true |
| ux4uvtq53q (30) | unchanged: both rings in place | method only | unchanged: all eight relations recomputed |
| hkfefjv7ln (Figure 4) | **corrected** (below) | method only | unchanged, true |
| jh0df7abli (Figure 4) | **corrected**: "lens-shaped curve" → "upright oval" | method only ("turn it over" matches the new explanation) | **rewritten** (below) |
| nr1lbxpcrc (Figures 2 and 4) | unchanged: generic, true | method only | **rewritten** (below) |
| rkze7t8u3t (Figure 3) | unchanged: true | method only | unchanged: triangles top and bottom on both sides, circles left and right, square at the centre |
| dlz59ja4ee (Figure 1) | unchanged: true | method only | **rewritten** (below) |
| kifa19ltkr (Figure 4) | unchanged: generic, true | method only | **rewritten** (below) |
| aktapadxdm (Figure 3) | unchanged: generic, true | method only | unchanged: arrow UL→LL→LR→UR (anticlockwise), mark LL→UL→UR→LR and inner half-circle right→bottom→left→top (clockwise) |
| whqzf97eac (Figure 2) | unchanged: generic, true | method only | unchanged: checked letter by letter enlarged (below) |
| tpnww86exi (Set 2) | unchanged: generic, true | method only | unchanged: places 6, 9 and 12 checked shape by shape |

**Alt-leak test:** no alt names a key or gives a solving step. The two corrected alts still describe every answer figure alike. **Hint-plus-options test:** no hint changed. None shares a word with its key (all keys are "Figure (n)", "Set (n)" or a number), and none settles an option without the figure.

### msse-intel:ofwfhf5aj1 (Q38): explanation, both languages
- **Old:** "In the mirror on the right, left and right swap: the bird faces the other way and the dot and the bent mark move to the other side, with top and bottom unchanged: figure 4."
- **New (en):** "A mirror on the right swaps left and right and keeps top and bottom. In the question figure the bird's beak points left and the dot is on the right of its head, the short arm of the bent mark on its head points left, and the two straight lines meet at a point on the right. In the mirror image the beak points right, the dot is on the left, the mark's short arm points right, and the straight lines meet at a point on the left: figure 4. Look closely at the small bent mark: in figure 2 its short arm still points left. Figure 1 has a closed four-sided shape instead of the two straight lines, and figure 3 is upside down."
- **Why:** on the enlargements, (2) has the mirrored bird, dot and lines but the bent mark is not mirrored (┐ as in the question figure). That small mark is the detail deciding between (2) and (4). The old text never said why (1) or (2) fail.

### msse-intel:hkfefjv7ln (Q44): alt
- **Old:** "... (2) a circle with a separate circle outside; ..."
- **New:** "... (2) a circle inside a bigger circle, and a third circle separate from both; ..."
- **Why:** the crop shows three circles in (2), with one nested. The old alt left out the inner circle.

### msse-intel:jh0df7abli (Q47): explanation, both languages
- **Old:** "The figure is symmetric about its middle lines. The missing bottom-right square must continue the black centre piece at its top-left corner, the curve and the diagonal: figure 4."
- **New (en):** "The figure is the same on both sides of its upright middle line and of its level middle line, so the blank bottom-right square is the top-right square turned upside down. It needs four things: a black triangle in its top-left corner (the last quarter of the black diamond at the centre); the last quarter of the oval, curving from its top edge down to its left side; a diagonal from its bottom-left corner to its top-right corner; and a short line from its bottom-right corner to the middle of that diagonal. Figure 4 has all four. Figure 1 has a small black square instead of the triangle, figure 2 is turned the wrong way (its black triangle is at the bottom left), and figure 3 has a steep line from the top edge to the bottom edge instead of the diagonal."
- **Why:** checked on `z47q`/`z47a`. Each filled quarter has one diagonal plus a short line from its outer corner to the diagonal's middle, mirrored across both middle lines. The old text did not say what the square needs or why (1)–(3) fail.

### msse-intel:nr1lbxpcrc (Q48): explanation, both languages
- **Old:** "Trace each answer figure inside the question figure: figures 2 and 4 can be traced along its lines; figures 1 and 3 need a line that is not there."
- **New (en):** "Trace each answer figure inside the question figure. Figure 2 is the lower end of the bone with part of its two sides, and part of the lower circle crossing that end. Figure 4 is the left corner and top edge of the hexagon, the part of the lower circle that crosses that edge, and the S-shaped curve above them. Both can be traced. Figures 1 and 3 cannot; look at the S-shaped curve. In figure 1 it leads round into a corner of the hexagon, and in figure 3 the hexagon's top edge crosses it, but in the question figure the S-shaped curve does not touch the hexagon at all."
- **Why:** checked on `z48q`/`z48a`.
  - Figure 1's straight part is the hexagon's bottom edge with its two sides rising outward, at the same 53° slope as the hexagon's sides. The S-curve leads round into its right end.
  - Figure 3's level line is the hexagon's top edge, and it crosses the S-curve.
  - In the question figure the blade-shaped curve never touches the hexagon. In `z48q` coordinates (3× enlargement), the curve's lowest point is about (355, 350). That is right of the hexagon's top edge (x 140–295, y 365) and about 95 px (about 32 native px) above its upper-right side.
  - The old text gave no place to look.

### msse-intel:dlz59ja4ee (Q50): explanation, both languages
- **Old:** "Unfolding the last fold mirrors the cut piece across the fold, then the half fold copies everything to the other half: the black dot stays near the top, two ovals appear on the middle line and the centre cut opens into a four-pointed star: figure 1."
- **New (en):** "Unfold in reverse order. Opening the last fold mirrors the black cut across the upright fold line, and opening the half fold then mirrors everything across the level line. So the cut at the centre corner becomes a four-pointed star whose points go out in the four slanting directions and which is the same on both sides of each fold line; the two half-ovals on the fold become full ovals at the left and right ends of the level line; and the dot, cut before any folding, stays as a single dot at the top left. That is figure 1. In figure 2 the star is turned, so it is not the same on both sides of the fold lines; figure 3 has a diamond in the centre, and figure 4 has the ovals at the top and bottom."
- **Why:** checked on `z50`/`z50q`. Both (1) and (2) have a four-pointed star, and the old text did not separate them. (1)'s star is symmetric about both fold lines, with its points towards the four slanting directions. (2)'s is rotated, with its points at uneven angles.

### msse-intel:kifa19ltkr (Q51): explanation, both languages
- **Old:** "Compare the black crescent, the cut at the top and the lines at the bottom one at a time; only figure 4 matches in every detail."
- **New (en):** "Compare one part at a time across the options. Figure 1 has an extra line running down from the point of the V-shaped cut into the black crescent. Figure 2 has no short line on the left between the two circles, and the inner circle's bottom is rounded instead of cut off by a straight line. Figure 3's black crescent is turned the other way, with its taller tip on the right. Figure 4 matches the question figure in every detail."
- **Why:** checked on `z51a`/`z51b`/`z51c`. These are near-identical figures, so the explanation now says where each wrong one differs. Figure 2's two differences can be seen only enlarged.

### Not changed, checked in detail
- **whqzf97eac (Q71):** checked letter by letter on `z71a`/`z71c`/`z71d`.
  - In the second figure, F (left) and G (top) are flipped upside down: F's stem stays on the left.
  - R (bottom) is turned half round: its stem is on the right and its bowl at the bottom. N (right) is unchanged.
  - Figure 2 is Γ (left), the flipped J (top), p (right) and q (bottom). Figure 1 swaps p and q.
  - The explanation is true, including its last sentence.
- **w0bik3bvgf (Q30):**
  - The alt's eight joins are as drawn.
  - The 7 convex quadrilaterals listed in the explanation are on the crop: TLBR, TLQO, TOPR, OQBP, LOPB, LORB, OQBR.
  - The three concave ones are dented at O or P: TLOR (O lies inside triangle TLR) and TLOS, ORBP.

## Key re-solves (from stem, options and figure only)
Q30 7 (option 3), Q31 16 (1), Q38 4, Q39 1, Q42 30 (4), Q44 4, Q47 4, Q48 2 & 4, Q49 3, Q50 1, Q51 4, Q66 3, Q71 2, Q75 set 2. All 14 agree with the stored key and the official key in the provenance. No key changed.

## Checks
1. **Pixel equality** (`install.py`, run before copying):
   - Inside its box, each new PNG equals the old image pixel for pixel, except Q51's mask strip.
   - The mask strip and the added rows (Q38, Q39, Q44) are pure white.
   - All images are mode L before and after. Files fall from 14–48 kB to 5–36 kB.
2. **Edges clean:** no ink (grey < 230) in the outer 2 px of any crop, and still 0 at the fainter threshold (grey < 245). The ink margin is (12, 12, 12, 12) on all 14.
3. **No foreign ink:** in every padded box, 0 px of ink falls outside the figure's own ink box: no number, stem, option text, border or rule.
4. **Visual check:** I opened all 14 before and after.
   - Every (1)–(4) label, heading, comma, colon and "?" is whole.
   - Nothing of a stem, number, border or rule remains.
   - The Q51 headings are whole under the masked strip.
5. **Rows** (`diffrows.py`, field diff against the main checkout's copy, read only):
   - **Status:** all 14 are draft, each with exactly one new `revisions` entry. The log tail is approved → flagged (examstdy-operator) → draft (xp-content-author).
   - **Fields changed:** `rev`, `review.status`, `review.log`, `revisions` and `content.mr.tr.rev` on all 14. Also `fig.alt` (hkfefjv7ln, jh0df7abli) and `content.en.explanation` + `content.mr.explanation` (ofwfhf5aj1, jh0df7abli, nr1lbxpcrc, dlz59ja4ee, kifa19ltkr).
   - **Main checkout lag:** the main checkout predates 736adbd6. Its only other differences are earlier approved work: vj69ssbq7b's batch-7 fields and the row msse-intel:7s5uyryn6k. So the reviewer should diff against 736adbd6.
   - **Untouched rows:** the other 44 rows of the file are byte-identical.
   - **Edit guards:** `edit.py` asserted that each row was flagged, that `fig.src` matched, and that each replaced alt and explanation equalled the expected old text (en and mr). Rows are written back in the same compact form, with a round-trip check.
6. **Rev:** 12 rows 1 → 2; vj69ssbq7b and tpnww86exi 2 → 3. `content.mr.tr.rev` = rev on all 14. `resetProgress` is not set, because no key, option or meaning changed.
7. **Validator:**
   - `node <tree>/tools/validate-content.js --all`: 0 errors, 1 warning (the known `pyq-accept` on msse-intel:pruaz9g6bl). msse-intel shows 14 draft.
   - `msse-intel --strict --sweep --base 736adbd6`: the same, 0 errors and the 1 known warning.
8. **Crop check:** `node <tree>/tools/figure-crop-check.js` gives 43 warnings (was 57). No `pss-2026-p2` file is listed, and 97 files are still wider than 1500 px (was 111).
9. **Main checkout untouched:** `C:\Users\anoop\Projects\SATPrep\content` has no `msse-fix-crops-batch2` string; the worktree has it on 14 lines of one file. `review.js` ran by its worktree path with `--root <tree>`, after a `--dry-run`.
10. **Not committed:** `git -C <tree>` is refused in this session (don't-ask mode), and a plain `git` would run in the main checkout. Changed files are listed below.

## Item records
- **Flag:** `node <tree>/tools/review.js flag <14 ids> --root <tree> --by examstdy-operator --note "msse-fix-crops-batch2: figure is a whole-question booklet crop (...); re-crop to the figure only. Run by xp-content-author on the operator's brief; <this report>"`. All 14 moved approved → flagged.
- **Then, for each item:** rev +1, one `revisions` entry (before/after size, what was removed, any added row or mask, and the alt/explanation outcome), and a flagged → draft log entry by xp-content-author.
- **Lines:** `content/msse-intel/pss-pyq-2026.jsonl` lines 9, 10, 19, 20, 23, 25, 28, 29, 30, 31, 32, 50, 55, 59.

## Changed files (uncommitted, in the worktree)
- `content/msse-intel/img/pss-2026-p2-both-q30.png`, `-q31`, `-q38`, `-q39`, `-q42`, `-q44`, `-q47`, `-q48`, `-q49`, `-q50`, `-q51`, `-q66`, `-q71`, `-q75` (.png)
- `content/msse-intel/pss-pyq-2026.jsonl`
- `reports/content/2026-12-10-msse-fix-crops-batch2-author.md` (this file), `reports/content/feedback/msse-fix-crops-batch2.jsonl`

## For the Marathi proofread
`content.mr.explanation` was rewritten, with the same content as the English, on:
- ofwfhf5aj1 (line 19)
- jh0df7abli (28)
- nr1lbxpcrc (29)
- dlz59ja4ee (31)
- kifa19ltkr (32)

On the other nine rows only `tr.rev` moved; their Marathi text is unchanged. Feedback row `batch:msse-fix-crops-batch2:proofread` is open for the operator.

## Notes for the solver and reviewer (not changed)
- **Inline size:** Q48's and Q51's deciding details are fine lines. Q51 figure 2 lacks the short left-hand line and has a rounded inner bottom. They can be seen at native size in the tap-to-enlarge dialog but are hard at the inline phone width (about 0.22–0.24), so a blind solve should use the enlarged view, as in 08cpmyb19f.
- **Q38 layout (printed):** answer figure (1) is printed right next to the mirror, so it can look like part of the question figure. The "(1)" label under it and the "Answer Figures:" heading are kept, and the new explanation treats it as an answer.
- **Levels:** left as they are.
  - hkfefjv7ln (Q44, medium-hard / 3) is a stock Venn relation that a level pass might call medium.
  - 0xdewj438c (Q31, hard / 4) needs the corner-sum rule found with no hint in the figure, so hard stands.
- **Release step:** content-dist is not rebuilt. The images ship under content-hashed names, so `node tools/build-content.js` must run in the release step.
- **Feedback:** no open feedback line addressed to the author or generator concerns these 14 items (grep over `reports/content/feedback/`).

## Round 2 (solver feedback, 2026-12-10)

Source: `2026-12-10-msse-fix-crops-batch2-solve.md` (12 agree, 2 level-mismatch, 0 disagree) and its six solver→author rows (feedback rows 17-22). All six fixed; none disputed.

**Rules applied:**
- All six items stay draft.
- Each item's existing batch `revisions` entry gets a "Round 2" sentence; no rev bump, so `content.mr.tr.rev` = rev = 2 still holds.
- No stem, option, key, hint, image or provenance change.

| Item | Change | Checked against |
|---|---|---|
| whqzf97eac (Q71) | Explanation (en, mr): "Look at N to see this: it is unchanged. Flipped upside down, N would show as И; only a half turn leaves it as N, so the bottom row is turned, not flipped." This replaces "(... N looks the same)". | crop: N in the second figure reads as N |
| nr1lbxpcrc (Q48) | Explanation (en, mr): "the lower circle" → "the circle" (twice); the last sentence now reads "In the question figure the S-shaped curve does not meet the hexagon: it stays above the hexagon's top edge, and its lowest point is to the right of the hexagon's top right corner with a clear gap between them (easiest to see enlarged)." | `z48q` (3×), below |
| 0xdewj438c (Q31) | Alt: "A square cut by its middle vertical line, an inner diamond and a level line across the diamond." | crop: the level line joins the diamond's left and right corners and, with the upright line, makes the four inner parts |
| ux4uvtq53q (Q42) | Alt adds: "Each inner sector sits between two neighbouring outer sectors: 28 between 21 and 35, 19 between 35 and 16, and so on round the wheel." | crop: all eight inner sectors straddle an outer boundary (3 between 24 and 21) |
| hkfefjv7ln (Q44) | Level medium-hard / 3 → **medium / 1** (packs.msse-7.level and difficulty). Notes end with the bank's MSCE-easy sentence, word for word. | below |
| rkze7t8u3t (Q49) | Level hard / 4 → **medium-hard / 3**. Explanation (en, mr) adds why each wrong figure fails: figure 1 has the triangles on the side edges, figure 2 a diamond (a square standing on a corner) in the centre, figure 4 four circles instead of two. The centre square is now described as "with its sides level and upright". | crop |

**Q48, enlarged.** The S-shaped curve is the lower edge of the blade shape. It runs from the blade's left point down to its lowest point, then back up to the bone.
- It stays above the hexagon's top edge throughout.
- Its lowest point lies to the right of the hexagon's top right corner.
- At its nearest it is roughly 15-20 native px from that corner (40-60 px on the 3× view, estimated by eye; Bash was unavailable this round, so this was not measured).
- So "does not touch the hexagon at all" was true, but it suggested a wider gap than there is. The new wording says what is there and points to the enlarged view.
- Figures 1 and 3 are as described in round 1 (`z48a`).
- There is one circle; the upper arc belongs to the blade shape.

**Level decisions (the reviewer rules):**
- **Q44 → medium / 1, MSCE-easy.**
  - Writer, doctor and lecturer have no subset or exclusion relation to work out: any person can be any mix. So the key is the one-step "all overlap" picture.
  - Each distractor needs a nesting or a separation that is plainly false.
  - The solver played it easy, and I had flagged it in round 1.
  - Toughness 1 takes it out of practice under the no-easy rule. It stays in full papers. Sentence: "MSCE-easy: an easy question in MSCE's own mix, recorded at the lowest served level (medium, toughness 1) under the owner's no-easy rule."
- **Q49 → medium-hard / 3, not MSCE-easy.**
  - Each wrong figure fails on one visible feature, and in the solver's consensus check the key is the majority choice on every feature.
  - The closest call (square or diamond at the centre) is one mirror step, short of the multi-step reasoning hard needs.
  - It is still a genuine unfolding task with three cuts to track, which is exam-medium work, not easy.

**Not changed (noted by the solver as minor, not addressed to me as a row):**
- Q44's explanation does not say why figures 1-3 fail.
- Q50's alt says the dot is "near the top" (it is top left).
- Q51's alt does not mention the side ticks.
- Q75's alt is generic.
- I left these alone to keep the Marathi proofread small; any can be done on request.

**Marathi proofread:** feedback row `batch:msse-fix-crops-batch2:proofread-r2` (open, to the operator).
- It adds whqzf97eac and rkze7t8u3t to the queue.
- nr1lbxpcrc's Marathi changed again, so the proofread should use the current text.
- With round 1's five rows, seven Marathi explanations now await proofreading.

**Checks this round:**
- Every edit was an exact-string replacement on the six rows. The only JSON escape added is `\"Lower circle\"` inside Q48's revisions note.
- A field grep shows the right values:
  - packs and difficulty: line 25 medium / 1, line 30 medium-hard / 3;
  - rev and tr.rev unchanged: 2 and 2 on all six.
- **Not run:** `node <tree>/tools/validate-content.js msse-intel --strict --sweep --base 736adbd6` and the commit. Bash is denied in this session (don't-ask mode), so the operator needs to run the validator and commit.

**Changed files (round 2, uncommitted):**
- `content/msse-intel/pss-pyq-2026.jsonl` (lines 10, 23, 25, 29, 30, 55)
- `reports/content/feedback/msse-fix-crops-batch2.jsonl` (7 rows appended)
- `reports/content/2026-12-10-msse-fix-crops-batch2-author.md` (this section)
