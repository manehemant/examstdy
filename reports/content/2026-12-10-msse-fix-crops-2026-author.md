# 2026 PSS Paper 2 figures q14, q15, q22 (tester r26 Bug 1): cropped to the diagram only

- **Author:** xp-content-author, 2026-12-10
- **Worktree / branch:** `.claude/worktrees/crops2026`, `msse-fix-crops-2026` (base e364e9b3, release 26)
- **Finding addressed:** Bug 1 (Low) in `reports/test/2026-12-10-scholar-r26-e364e9b3.md` (on origin/scholar-r26-test)
- **Scratch:** `%TEMP%\crops2026\` (`crop.py`, `install.py`, `edit.py`, `dims.py`, `rows.py`); booklet in `%TEMP%\crops2026\dl\`, a folder holding nothing else. All Python was run with `-I`.

## Result

All three figures now show the diagram only. The printed question number, stem and options (1)–(4) are gone, so none of that text repeats under the on-screen stem and options any more. Q22 has lost the booklet's side border and Q15 the top of the next box. File names are unchanged. Stems, options, keys, levels, toughness, provenance and `_pyq-keys` are unchanged. The alt texts still describe exactly what each new crop shows, so I didn't edit them. `fig` stores no dimensions, so there was nothing to update there.

| Item | Image | Before (w×h) | After (w×h) | Box in the old crop (l, t, r, b) | What the new crop contains | Removed |
|---|---|---|---|---|---|---|
| msse-en:37an265nb4 (Q14) | `pss-2026-p2-mr-q14.png` | 1593×407 | 304×368 | 1057, 14, 1361, 382 | The chef drawing: tall cap, apron with the smiley badge, and the "Increase my salary" sign | "14.", stem, options (1) Joker to (4) Carpenter |
| msse-en:fni3p2wiau (Q15) | `pss-2026-p2-mr-q15.png` | 1593×531 | 622×256 | 518, 102, 1140, 358 | The word web: Back in the centre, joined to Yard, drop, ground and "?" | "15.", the two-line stem, options (1)–(4), the top edge of the next box (old rows ~516–530) |
| msse-en:hxemkmbxf5 (Q22) | `pss-2026-p2-mr-q22.png` | 1593×567 | 685×379 | 290, 49, 975, 428 | The whole crossword grid: Chandrayaan across, L-a-n-d down, M-o-–-n and V-i-k-–-a-m across, and the r-–-v-e-– down column | "22.", stem, options (1)–(4), the decorative border at the right (old cols ~1525–1592) |

**Margins:** each crop has a 12 px white margin around the diagram's ink (grey < 230). The one exception is Q22's top margin, which is 6 px: the stem's descenders end at old row 44 and the grid starts at row 55, so I set the top at row 49 to stay 4 px clear of them.

**Sharpness:** the crops keep native pixels, with no resampling. On a 360 px phone the figure box is about 276 px wide:
- Q22 (the "tiny" one) goes from scale 0.17 to 0.40, so the grid letters are about 2.3× larger than before.
- Q15 goes from 0.17 to 0.44, about 2.6× larger.
- Q14 is 304 px wide, so it shows at about 0.9 scale (about 5× larger).

The aspect ratios are 0.83 (Q14), 2.43 (Q15) and 1.81 (Q22). They are in line with the reference figures `pss-2025-p2-mr-q18.png` (372×214, 1.74) and `ups-2026-p2-mr-q21.png` (473×342, 1.38).

## Source

- **Booklet:** the PDF at the items' provenance URL, `https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2026/PSS_8th/Paper_2/Marathi/CCC-0122_VIII_Marathi_Paper-II_A.pdf`. It returned HTTP 200, `application/pdf`, 1,755,098 bytes, SHA-256 `d694e0d61735251f92a8fe74bd5d3a84da264845d71462e0c16525f97021d271`.
- **I did not re-render it.** The PDF is a vector booklet, and the only renderer on the PC is poppler's `pdftoppm` (WinGet). The Bash allow-list refused to run poppler directly, and I didn't route around that through Python.
- **What I cropped from instead:** the existing PNGs. They are this booklet's own render at about 200 dpi (1,593 px column width). Each diagram lies wholly inside the old crop, with clean white space on all four sides (ink never touches the search window). So cropping the old PNG gives the same pixels that a fresh render at the same dpi would give.
- **The check:** `install.py` confirms that each new PNG is byte-for-byte equal to the old crop inside its box.
- **If the operator wants a fresh render** (for example at a higher dpi for the vector crossword and web), allow `pdftoppm`. The boxes above scale directly.

## Checks

1. **Edges clean:** no ink (grey < 230) in the outer 2 rows and columns of any new crop.
2. **No foreign ink:** no ink inside the padded box falls outside the diagram's own bounding box. That means no stem, option, border or neighbouring-box ink.
3. **Visual check:** I opened each new PNG.
   - Q14: the chef drawing is complete. The bottom is the drawing's own straight edge, as in the booklet.
   - Q15: all five boxes and the four connectors are complete.
   - Q22: every cell and letter is present, including both blanks in M-o-–-n and V-i-k-–-a-m. The crossword alt ("M O _ N", "V I K _ A M", "R _ V E _", "L A N D") matches.
4. **Validator:** `node tools/validate-content.js --all` gives 0 errors and 1 warning. The warning is the known `pyq-accept` on msse-intel:pruaz9g6bl (2018), which isn't part of this change. msse-en shows 0 errors, 0 warnings, and 3 draft (these three items).

## Item records (house process for approved items)

- **Flag:** `tools/review.js flag msse-en:37an265nb4 msse-en:fni3p2wiau msse-en:hxemkmbxf5 --by examstdy-operator --note "..."`. The note says I ran it on the operator's brief. All three moved approved → flagged.
- **Then, for each item:**
  - rev +1: Q14 3 → 4, Q15 2 → 3, Q22 2 → 3;
  - one `revisions` entry giving the before/after size and what was removed;
  - a flagged → draft log entry by xp-content-author.
- **Not set:** `resetProgress`. This is a figure-only change, so the key and meaning are unchanged.
- **Line numbers:** `content/msse-en/pss-pyq-2026.jsonl` lines 46, 47 and 54.

**Process slip, already undone:** my first `review.js flag` call ran from the main checkout. The shell's working directory had reset, so it flagged the three rows in `C:\Users\anoop\Projects\SATPrep\content\msse-en\pss-pyq-2026.jsonl` instead of the worktree. I checked that the main checkout's diff on that file was exactly those 3 lines, ran `git checkout -- content/msse-en/pss-pyq-2026.jsonl` there, and confirmed `git status` shows only the operator's own `ops/backlog.md`. I then re-ran the flag with the worktree's absolute script path. The worktree log has one approved → flagged entry per item.

## Not done / for the operator

- **`content-dist/` is not rebuilt.** The three images ship under content-hashed names, so `node tools/build-content.js` must run in the release step.
- **Same defect on 2026 PUP siblings (not in this brief, not changed).** These `msse-en/img/pup-2026-*` figures are also whole-question booklet crops, 1,580–1,593 px wide, with ink touching an edge:
  - `pup-2026-p1-en-q1` (opened): the "01." stem and options, plus a border at the left.
  - `pup-2026-p2-mr-q23` (opened): the "23." stem, the four picture options, plus a border at the right.
  - Measured only, not opened: `pup-2026-p1-en-q17`; `pup-2026-p1-en-q18`, `pup-2026-p2-mr-q6` (ink reaches the right edge, likely the border); `pup-2026-p2-mr-q1`, `-q10` and `-q19` (ink reaches the left and top edges).

  Several of these are picture-option items (q23 "Sift", q1 punctuation boxes), where the options must stay in the figure. Only the number, stem and border would go. They need their own brief. The PSE and UPS 2026 figures are already diagram-tight (12 px margins, ink clear of the edges).

## Round 2 (alt-text leaks, review `reports/content/2026-12-10-msse-fix-crops-2026-review.md`)

Round 1 checked only that each alt matched its figure. I should also have run the alt-leak test against the key (does the alt, read with the options, give the key or a step the student must do?). Both items were already draft, so this was an alt-only edit. I re-read each alt against its key and its figure (both PNGs opened again).

**msse-en:hxemkmbxf5 (Q22, key "o, r")**
- Old: `Crossword: CHANDRAYAAN across; below it M O _ N (Moon) and V I K _ A M (Vikram) across; down through the R of Chandrayaan: R _ V E _ (rover); down through an A: L A N D.`
- New: `Crossword grid. Across: 'Chandrayaan'; below it 'M o _ n'; at the bottom 'V i k _ am'. Down: 'L a n d' through the second a of Chandrayaan, and 'r _ v e _' from the r of Chandrayaan, with its two blanks in the rows 'M o _ n' and 'V i k _ am'.`
- The three completed words are gone. Letters and blanks are given as printed: lower case as in the booklet, and "am" written together because the booklet prints it in one cell. Where the blanks sit is visible to a sighted student, so stating it is not a solving step. Neither "o" nor "r" appears in the alt as a filled letter in a blank.

**msse-en:37an265nb4 (Q14, key Chef)**
- Old: `A man in a tall white cook's cap and apron holding a sign that reads 'Increase my salary'.`
- New: `A man in a tall, puffy white pleated cap and an apron with a smiley badge, holding a sign that reads 'Increase my salary'.`
- No job word is left (cook, chef, kitchen, baker). The cap, apron, badge and sign are all in the drawing.

**msse-en:fni3p2wiau (Q15, key Less):** the alt-leak test passes, and the alt is unchanged. It reads `Word web with 'Back' in the centre joined to 'Yard', 'drop', 'ground' and a box with a question mark.` It does not contain "backless" or "less". "backless" appears only in the explanation, which is shown after answering.

**Marathi side:** none of these rows has a `tr` or `mr` block (`content` holds `en` only), and no other bank row uses these three images, so there is no other alt to fix.

**Records:** no rev bump. Reviewers asked for one bump per batch, so I extended this batch's existing `revisions` entry on each item instead (Q14 rev 4, Q22 rev 3) with a "Round 2" sentence giving the alt change. The stale "alt text still matches" wording in those entries is replaced. Status stays draft. No stem, option, key, level or toughness change, and `resetProgress` is not set.

**Validator:** `node <tree>/tools/validate-content.js --all` gives 0 errors and 1 warning, the known `pyq-accept` on msse-intel:pruaz9g6bl. msse-en shows 0/0 with 3 draft.

**Main checkout:** Bash refused `git -C … status`. I grepped `C:\Users\anoop\Projects\SATPrep\content` instead: it has neither the new alt text nor any `msse-fix-crops-2026` string. The main checkout's `pss-pyq-2026.jsonl` still has its 57 rows with the old alt. All round-2 edits were made by absolute path in the tree.
