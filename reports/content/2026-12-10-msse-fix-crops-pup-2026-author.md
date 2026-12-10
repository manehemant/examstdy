# 2026 PUP figures P1 Q1, Q17, Q18 and P2 Q1, Q6, Q10, Q19, Q23: cropped to the figure only

- **Author:** xp-content-author, 2026-12-10
- **Worktree / branch:** `.claude/worktrees/crops-pup`, `msse-fix-crops-pup-2026` (base afcb2990, release 27 candidate)
- **Finding addressed:** the "Not done" list in `reports/content/2026-12-10-msse-fix-crops-2026-author.md` (feedback row `batch:msse-en-pup-2026-crops`) and the reviewer's PUP 2026 follow-up in `-review.md`
- **Scratch:** `%TEMP%\crops-pup\` (`show.py`, `crop.py`, `probe.py`, `install.py`, `edit.py`, `jsoncheck.py`, `scan.py`, new crops in `out\`). All Python was run with `-I`. Every write used absolute worktree paths; the main checkout was not touched (checked below).

## Result

All eight figures now show the figure only. The printed question number, the stem, any text options (1)–(4) and the booklet's decorative side border are gone. Where the options are pictures, the options stay in the figure with their printed (1)–(4) labels, because the on-screen options refer to them: P1 Q1 (on-screen options are the four mark sequences, read from the 2 by 2 boxes) and P2 Q23 (on-screen options are "Picture (1)" to "Picture (4)"). File names are unchanged. Stems, options, keys, levels, toughness, explanations, hints, provenance and `_pyq-keys` are unchanged. `fig` stores no dimensions. No other bank row uses these files (content-dist hits are built output).

| Item | Image | Before (w×h) | After (w×h) | Box in the old crop (l, t, r, b) | What the new crop contains | Removed |
|---|---|---|---|---|---|---|
| msse-en:9p8jwqznbo (P1 Q1) | `pup-2026-p1-en-q1.png` | 1580×431 | 898×246 | 204, 172, 1102, 418 | The four 2 by 2 punctuation boxes with their labels (1)–(4) (these are the options) | "01.", the three-line stem ("Identify ... / John said I will meet you at the park"), the cross-stitch border at the left |
| msse-en:3dsv8t5yf2 (P1 Q17) | `pup-2026-p1-en-q17.png` | 1580×414 | 748×178 | 449, 50, 1197, 228 | The tree: Over at the top, arrows to Overlook, Overcook, Overall and the "?" box | "17.", stem, options (1) Overtook to (4) None of these, the top edge of the next box (old row ~400) |
| msse-en:7ojhoegiic (P1 Q18) | `pup-2026-p1-en-q18.png` | 1580×408 | 337×400 | 959, 3, 1296, 403 | The whole crossword grid: B column with C_T, GR_PE, H_T across | "18.", stem, options H/O/I/A, the border at the right |
| msse-en:mjuab43a4e (P2 Q1) | `pup-2026-p2-mr-q1.png` | 1593×386 | 716×346 | 722, 2, 1438, 348 | The web: Always circle, arrows to "?", tell the truth, finish homework, eat vegetables | "01.", stem, options (1)–(4), the border at the left |
| msse-en:nxft4gp7dt (P2 Q6) | `pup-2026-p2-mr-q6.png` | 1593×286 | 460×260 | 931, 12, 1391, 272 | The logo: G2, the globe in a lotus, "भारत 2023 INDIA" | "06.", stem, the four slogan options, the border at the right |
| msse-en:v31gebe8qc (P2 Q10) | `pup-2026-p2-mr-q10.png` | 1593×399 | 395×376 | 277, 5, 672, 381 | The speech bubble with A's and B's lines, including its tail | "10.", stem, options Clumsy/Excellent/Untidy/Shabby, the border at the left |
| msse-en:15pgejdyss (P2 Q19) | `pup-2026-p2-mr-q19.png` | 1593×499 | 502×230 | 416, 54, 918, 284 | The clock and the N sign | "19.", both stem lines (including "'The arrow of the minute hand shows the ___ direction.'", which is in the on-screen stem), options (1)–(4), the border at the left |
| msse-en:nqyyoqmgue (P2 Q23) | `pup-2026-p2-mr-q23.png` | 1593×568 | 891×471 | 210, 72, 1101, 543 | The four pictures with their labels (1)–(4) (these are the options) | "23.", stem line 1, the stem's 'Sift' line (masked, see below), the border at the right |

**Margins:** every crop has a full 12 px white margin around its ink (grey < 230) on all four sides.

**P2 Q23 mask (the one non-rectangular step):** the stem's last line 'Sift' sits at old rows 62–87, cols 222–284. That is the same column range as the (1) and (3) labels, and its rows overlap the top of picture (2), whose ink starts at row 84. No rectangle keeps the labels and picture (2) whole without 'Sift'. I painted the stem-only rectangle (old cols 210–299, rows 55–92) white. The checks: all ink in that rectangle lies inside the 'Sift' glyph box; a 6 px ring around the rectangle has no ink, so it cuts nothing else; the masked area in the new PNG is pure white (255). Inside the crop it covers rows 72–92 of the left label column only.

**Sharpness:** native pixels, no resampling. On a 360 px phone (figure box ~276 px): P1 Q18 (337 px) goes from scale 0.17 to 0.82, P2 Q10 to 0.70, Q6 to 0.60, Q19 to 0.55, P2 Q1 to 0.39, P1 Q17 to 0.37, P1 Q1 to 0.31 and P2 Q23 to 0.31 (all were 0.17–0.18). The two widest (P1 Q1, P2 Q23) are the picture-option figures, where the 2×2 layout of the booklet has to stay; the zoom button covers them.

## Source

- **No re-render.** As last time, the only renderer is poppler's `pdftoppm`, which the allow-list refuses; I didn't route around it.
- **Cropped from the existing PNGs**, the booklet's own ~200 dpi render (1580/1593 px column width). In each case the figure's ink lies wholly inside the old crop with white space on all sides (the search window never touches ink), so the crop gives the same pixels a fresh render at that dpi would.
- **Byte check:** `install.py` confirms each new PNG equals the old crop inside its box, pixel for pixel (outside the Q23 mask, which is checked to be pure white). All images are mode L before and after. File sizes fall from 24–132 kB to 3–108 kB.

## Alt texts (alt-leak test against each key, plus a match to the new crop)

Each alt was read with the item's options and key, and against the new PNG. None of the rows has a `tr` or `mr` block (`content` holds `en` only), so there is no Marathi alt to keep in step.

| Item (key) | Verdict | Reason |
|---|---|---|
| P1 Q1 9p8jwqznbo (", “ . ”", option 1) | unchanged | Lists all four boxes alike, row by row; each matches its box in the crop. It marks none as right. |
| P1 Q17 3dsv8t5yf2 (Overtook; Overbook also accepted) | unchanged | "Tree diagram: the word Over at the top with arrows to Overlook, Overcook, Overall and a box with a question mark." No option word. |
| P1 Q18 7ojhoegiic (A) | unchanged | Gives blanks as "blank" and the printed letters only; no completed word (cat, grape, hat, banana) and no A. Checked cell by cell. |
| P2 Q1 mjuab43a4e (disobey parents) | unchanged | Describes the web exactly; no option word. |
| P2 Q6 nxft4gp7dt (One Earth, One family, One future) | unchanged | "G2 followed by a globe inside a lotus, with 'भारत 2023 INDIA' below." Does not name G20's theme or any slogan; recognising the logo is still the task. |
| P2 Q10 v31gebe8qc (Excellent) | unchanged | It is the bubble's text, which the item needs; no option word. |
| P2 Q19 15pgejdyss (North West) | **rewritten** | Not a key leak, but untrue to the figure and slightly interpreting: see below. |
| P2 Q23 nqyyoqmgue (Picture (4)) | **rewritten** | Leak: "shaking it" names the action of the key word "sift". See below. |

**msse-en:15pgejdyss (P2 Q19)**
- Old: `A clock showing about 5 o'clock: the long minute hand points to 10 and the short hand to 5. Beside it, a direction sign with N at the top.`
- New: `A clock face numbered 1 to 12: the long minute hand, with an arrowhead, points to 10, and the short thick hour hand points down towards 6. Beside it, a cross of four lines with a circled N where they meet and an arrowhead on the line going up.`
- Why: the hour hand points towards 6 (the time is about 5:50), not to 5, and the sign prints N in a circle at the centre with an arrowhead on the upward line, not "N at the top" (reading the arrow as "north is up" is the student's step). The new alt says neither "north-west" nor any direction word; the student still has to place 10 against the sign.

**msse-en:nqyyoqmgue (P2 Q23)**
- Old: `Four pictures: (1) chopped vegetables being put into a pan; (2) a hand stirring food in a pot on a stove; (3) a pot with steam rising; (4) two hands holding a round, flat kitchen utensil and shaking it.`
- New: `Four pictures labelled (1) to (4): (1) chopped pieces sliding off a tilted board into a pan; (2) a hand held above a pan of food on a stove, with a small arrow pointing down beside the fingers; (3) a bowl of food with a spoon in it and steam rising; (4) two hands holding the rim of a round, shallow utensil with a speckled surface, and short curved lines beside it.`
- Why: "shaking" is the meaning of "sift" that the item tests, so a screen-reader user was told the action while a sighted student has to read it from the motion lines. The new (4) describes the motion lines as drawn and names neither the action nor the utensil (no sieve, sift, shake, flour). (2) no longer says "stirring": the drawing shows a hand above the pan with a small downward arrow, not a spoon or stirring.

## Checks

1. **Edges clean:** no ink (grey < 230) in the outer 2 rows and columns of any new crop. With a fainter threshold (grey < 245), only P2 Q6 (9 px) and P2 Q23 (10 px) show anything at the edge: the scanned photo's light grey background, not drawing ink.
2. **No foreign ink:** no ink inside any padded box falls outside the figure's own ink box (0 px for all eight), so no stem, option, number, border or neighbouring-box ink.
3. **Visual check:** I opened all eight PNGs before and after.
   - P1 Q1: all four boxes with every mark and the (1)–(4) labels; nothing of the stem.
   - P1 Q17: Over, the bracket, four arrows, three words and the "?" box complete.
   - P1 Q18: all 14 cells and letters complete.
   - P2 Q1: all five boxes/circle and four arrows complete.
   - P2 Q6: the whole logo including "भारत 2023 INDIA".
   - P2 Q10: the whole bubble and its tail.
   - P2 Q19: the whole clock (all 12 numerals, both hands) and the whole N sign.
   - P2 Q23: all four pictures and labels; picture (2)'s top (the arm and arrow) is whole; no trace of 'Sift'.
4. **Main checkout untouched:** `C:\Users\anoop\Projects\SATPrep\content` has no `msse-fix-crops-pup-2026` string; the worktree's `pup-pyq-2026.jsonl` has 8. `review.js` was run by its worktree path with `--root <tree>` as well, after a `--dry-run`. A plain `git status --short` (which ran in the main checkout because the shell's working directory resets) printed nothing, so the main checkout is clean.
7. **Not committed:** Bash refused `git -C <tree> ...` and `cd <tree> && git ...`, so the changes are uncommitted in the worktree for the operator to commit.
5. **Rows:** a parse of `pup-pyq-2026.jsonl` (56 rows, all round-trip byte-identical through the edit script) shows the eight edited rows at draft, each with exactly one new `revisions` entry and the log tail approved → flagged (examstdy-operator) → draft (xp-content-author). The edit script asserted each row was flagged, its `fig.src` matched, and (Q19, Q23) the old alt matched before replacing it.
6. **Validator:** `node <tree>/tools/validate-content.js --all` gives 0 errors and 1 warning, the known `pyq-accept` on msse-intel:pruaz9g6bl (2018). msse-en: 0 errors, 0 warnings, 1179 items, 8 draft (these eight), 10 flagged (unchanged from before).

## Item records (house process for approved items)

- **Flag:** `node <tree>/tools/review.js flag <8 ids> --root <tree> --by examstdy-operator --note "msse-fix-crops-pup-2026: ... Run by xp-content-author on the operator's brief; <this report>"`. All eight moved approved → flagged.
- **Then, for each item:** rev +1 (P1 Q1 1 → 2, P1 Q17 2 → 3, P1 Q18 1 → 2, P2 Q1 2 → 3, P2 Q6 2 → 3, P2 Q10 3 → 4, P2 Q19 1 → 2, P2 Q23 2 → 3); one `revisions` entry giving the before/after size, what was removed and the alt outcome (the two rev-1 items had no `revisions` array, so it was created); a flagged → draft log entry by xp-content-author.
- **Not set:** `resetProgress` (figure and alt only; key and meaning unchanged).
- **Line numbers:** `content/msse-en/pup-pyq-2026.jsonl` lines 5, 21, 22, 32, 37, 41, 50, 54.

## Feedback

- `reports/content/feedback/msse-en-fix-crops-2026.jsonl` row 5 (`batch:msse-en-pup-2026-crops`, open) → fixed, with `fixedIn` and a note.
- New file `reports/content/feedback/msse-en-fix-crops-pup-2026.jsonl`: a batch row and eight item rows (author → reviewer, fixed), plus two open rows to the operator (below).

## Not done / for the operator

- **content-dist is not rebuilt.** The images ship under content-hashed names, so `node tools/build-content.js` must run in the release step.
- **P2 Q23 explanation (not in this brief, not changed):** it says the other pictures "show cutting, stirring and boiling". Picture (1) shows chopped pieces going into a pan and picture (2) a hand above a pan with a downward arrow (sprinkling or adding). The key is unaffected. The item is draft in this branch, so an explanation-only fix could go in this round without a new flag if wanted.
- **Other wide figures with edge ink:** a scan of `content/msse-en/img` for figures ≥ 1500 px wide with ink in the outer 2 px now lists only 2023 ones: `pss-2023-p1-en-q15`, `pup-2023-p1-en-q15`, `pup-2023-p2-mr-q5`, `-q6`, `-q15` (1636 px). Not opened; they may be whole-question crops. Other banks were not scanned.
- **The reviewer's automatic check** (flag any figure wider than 1500 px whose ink touches an edge) is a tools change and needs a code branch; not done here.

## Round 2 (after the blind solve, `2026-12-10-msse-fix-crops-pup-2026-solve.md`)

All eight items were already draft, so there was no new flag and no rev bump. Each change is recorded as a "Round 2" sentence added to the item's existing `revisions` entry from this batch. Keys, options, stems, `optionMarks`, levels and `_pyq-keys` are unchanged, and `resetProgress` is not set.

| Item | Finding | Outcome |
|---|---|---|
| msse-en:nqyyoqmgue (P2 Q23), line 54 | Explanation: "The others show cutting, stirring and boiling" (medium) | **Fixed.** I checked each picture in the crop: (1) chopped pieces tipped off a board into a pan on a stove; (2) fingers sprinkling a pinch over a pan, with a down-arrow; (3) a steaming bowl of food with a spoon in it. The new text is "The others show chopped vegetables being tipped into a pan, a pinch of something being sprinkled over a pan, and a steaming bowl of food with a spoon in it." I didn't use the solver's "stirring hot food", because nothing is drawn being stirred. The item has no `tr` block, so there is nothing for the Marathi proofread. This also closes round 1's open operator row. |
| msse-en:3dsv8t5yf2 (P1 Q17), line 21 | `correct:[0]` only, so Overbook is graded wrong (high) | **Disputed; no scoring change needed.** The read-only key file `content/_pyq-keys/msce-pup-2026-p1-english-medium.json` records MSCE's printed final key as `"17": "1OR2"`. The item already has `provenance.pyq.optionMarks: [2,2,0,0]`, the house mechanism for a single-answer PYQ where MSCE accepts more than one option (`content/PYQ.md`; `acceptSets` applies only to mcq-multi and select-two). `core/scoring.js` gives Overbook full marks, and `core/qtypes.js accepted()` counts every top-marks option as right, in practice and in full papers. The solver saw only `key.correct`. `key_disputed` is not set, because both are real "over-" words and MSCE accepts both. Two-way accepts with both answers sound carry `optionMarks` alone (msse-intel `pup-pyq-2025.jsonl` lines 49 and 60). `key_disputed` is kept for a defensible answer MSCE did not accept (lines 29, 43, 54 there), an accepted answer we cannot defend (msse-en `pup-pyq-2017` line 31), or three or more accepted options (msse-intel `pup-pyq-2025` line 17). The only edit: the explanation now says "... accepts either, and either is marked right here." No key-file change is needed, so there is nothing for the owner to change. `resetProgress` is not needed because the scoring of every answer is unchanged. Caveat: I couldn't re-read MSCE's PDF here (no PDF renderer), so this relies on the key file's 2026-12-06 reading. |
| msse-en:15pgejdyss (P2 Q19), line 50 | Alt omits the hour hand's arrowhead (low) | **Fixed.** The crop confirms it. Alt: "... and the short thick hour hand, also with an arrowhead, points down towards 6." No direction word was added. |
| msse-en:mjuab43a4e (P2 Q1), line 32 | Plays easy | **No change.** Already toughness 1 (checked), so out of practice. |
| msse-en:v31gebe8qc (P2 Q10), line 41 | Plays easy | **No change.** Already toughness 1 (checked), so out of practice. |

- **Hint and alt checks:** the new Q23 explanation names no picture as the answer beyond what it already said. The Q19 alt still gives no direction.
- **Validator:**
  - `node <tree>/tools/validate-content.js --all`: 0 errors, 1 warning (the known `pyq-accept` on msse-intel:pruaz9g6bl).
  - msse-en: 1179 items, 8 draft, 10 flagged.
  - `validate-content.js msse-en --base master`: 0 errors, 0 warnings.
- **Feedback:** five rows appended to `reports/content/feedback/msse-en-fix-crops-pup-2026.jsonl`: Q23 fixed, Q17 disputed (with reasons), Q19 fixed, and two level notes closed as no change.
- **content-dist** is still not rebuilt.

## Round 3 (after the review, `2026-12-10-msse-fix-crops-pup-2026-review.md`; feedback rows 17-20)

The items were still draft, so there was no new flag and no rev bump. Each change is a "Round 3" sentence added to the item's existing `revisions` entry from this batch. Keys, options, stems, `optionMarks`, levels, toughness and `_pyq-keys` are unchanged, and `resetProgress` is not set.

| Item | Finding | Outcome |
|---|---|---|
| msse-en:15pgejdyss (P2 Q19), line 50 | Hint giveaway (major): "Put N at 12 on the clock and find where 10 is." With the stem and options, this gave North West without the figure | **Fixed.** The hint now reads "Line up the directions on the N sign with the clock face, then see which way the minute hand points from the centre." (the reviewer's wording). I ran the hint-plus-options test with the figure covered. The hint gives no clock number, no position for N and no direction word, so it does not pick out any of the four options. The item has no `tr` block, so there is no Marathi hint and nothing for the proofread. |
| msse-en:3dsv8t5yf2 (P1 Q17), line 21 | The hint did not fit the options (they already begin with "Over"), and the revisions note gave line numbers where it meant question numbers | **Fixed.** The hint now reads "Like the three words in the tree, check which options are real words made by adding a word after ‘over’." It applies to all four options alike and fits both accepted answers. The note now cites "msse-intel pup-pyq-2025 P2 Q70 and Q61, lines 49 and 60". Feedback row 13 has the same mix-up; it is corrected by the new row, because rows are append only. Round 2's table above says "lines 49 and 60", which was already correct. |
| msse-en:7ojhoegiic (P1 Q18), line 22 | The alt did not say where the across words cross the column (optional) | **Fixed.** Alt: "... Three across words cross the column at its blanks: C, blank, T at the 2nd cell; G, R, blank, P, E at the 4th; H, blank, T at the 6th." I checked it against the crop. It still names no letter and no completed word. |
| msse-en:nxft4gp7dt (P2 Q6), msse-en:3dsv8t5yf2 (P1 Q17) | Level notes: consider toughness 3 → 2 | **No change (row status `disputed`, meaning declined for now).** In Q6, all four printed slogans are about the environment, so the globe-to-"Earth" match competes with plausible distractors. In Q17, "overtook" (irregular past) and "overbook" (rare) are still a vocabulary step at this age. The levels were set in the 2026-12-07 audit. `irt` is still a prior (n = 0), so this is left to the next level pass with response data. Toughness 2 or 3 keeps both above the practice floor, so serving would not change. |

- **Validator:** `node <tree>/tools/validate-content.js msse-en --strict --sweep`: 1179 items (1149 approved, 8 draft, 10 flagged, 12 retired), 0 errors, 0 warnings.
- **Feedback:** four rows appended after row 24: Q19 fixed, Q17 fixed, Q18 fixed, level notes disputed. Rows 1-24 are unchanged. Rows 21-23 (to the solver) and 24 (to the operator) are not mine and are left open.
- **Next:** a change audit of lines 21, 22 and 50. content-dist is still not rebuilt.

## Round 4 (after the review's round 2 re-check; feedback row 29)

One item, msse-en:3dsv8t5yf2 (P1 Q17), line 21. It is still draft, so there is no new flag and no rev bump. The change is a "Round 4" sentence added to the item's existing rev-3 `revisions` entry. Stem, options, key [0], `optionMarks` [2,2,0,0], alt, explanation and fig are unchanged, and `resetProgress` is not set.

| Finding | Outcome |
|---|---|
| Hint giveaway (major): the round-3 hint stated the over+word form rule, so with the options it left exactly the accepted set | **Fixed.** The hint now reads "Use each word in the tree in a sentence of your own, then try each option in a sentence too." It is method only. Hint-plus-options test: it states no form rule and no letter or ending. Overtook, Overbook and Over can each be used in a sentence, so three options stay open; "None of these" falls only once some option is judged to fit, which the hint does not decide. No word overlap with either accepted answer ("tree" and "word" are already in the stem). |
| Level mismatch: with both answers accepted and the form shown in the stem's tree, the item plays easy but was served at medium-hard / 3 | **Fixed; my row-28 decline is withdrawn for Q17.** House MSCE-easy treatment, copying P2 Q1 (mjuab43a4e) and P2 Q10 (v31gebe8qc): `difficulty.label` "medium", `difficulty.toughness` 1, `packs.msse-4.level` "medium", and their "MSCE-easy: ... (medium, toughness 1) under the owner's no-easy rule." sentence added to `notes`. `practice.pyq.floor` keeps it out of practice, and it stays in its full paper as printed. |

- **Validator:** `node <tree>/tools/validate-content.js msse-en --strict --sweep`: 1179 items (1149 approved, 8 draft, 10 flagged, 12 retired), 0 errors, 0 warnings.
- **Feedback:** one row (34) appended, closing row 29 as `fixed`. Rows 1-33 are unchanged.
- **Next:** a change audit of line 21. content-dist is still not rebuilt.
