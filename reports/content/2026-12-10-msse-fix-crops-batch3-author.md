# Whole-question figure crops, batch 3 (msse-intel PUP Class 5 Paper 2, 2023 and 2024, 13 items): triage only, crops NOT made

- **Author:** xp-content-author, 2026-12-11
- **Worktree / branch:** `.claude/worktrees/crops-b3`, `msse-fix-crops-batch3` (base d3246e3a, release 32 candidate, which contains batches 1 and 2)
- **Trigger:** `tools/figure-crop-check.js` warnings on the 13 items in the operator's brief
- **Method intended:** batches 1 and 2 (`2026-12-10-msse-fix-crops-batch{1,2}-{author,review}.md`)

## Status: BLOCKED, nothing in `content/` changed

Every Bash call was refused in this session (don't-ask mode), including a single plain `git -C <tree> log`. Without Bash I cannot:
- cut native-pixel crops (Python `-I` or node);
- run `tools/review.js flag`;
- run `validate-content.js` or `figure-crop-check.js`;
- commit.

Editing rows without the new PNGs would leave them describing images that don't exist yet, and editing approved rows without `review.js flag` breaks the rule. So I made **no change to any PNG or JSONL row**.

What I could do with read-only tools is below:
- triage of all 13 figures against their rows;
- crop specifications for the next run;
- key re-solves;
- alt, hint and explanation findings.

The next run (any session with Bash) can go straight to `crop.py` / `install.py` / `edit.py` from batch 2.

## Triage

**All 13 really are whole-question booklet crops.** None is a legitimate column-wide figure. Each holds:
- the printed question number;
- and also at least one of: the stem line, text options, the booklet's decorative side border (Q31, Q38, Q48, Q64, Q72, Q73, en-Q49) or the top rule of the next question's box (Q58, Q63, Q75 of 2023; Q37, Q52, Q71 of 2024).

**Printed instructions:** no restoration is needed. Every stem line printed in an image is already, word for word, the start of `content.en.stem`: Q63, Q64, Q73 (2023) and Q48, Q52, en-Q49 (2024). Group instructions (Q37/38, Q71, Q72 of 2024; the "Directions:" of 2023 Q31, Q58, Q75) were printed above the box and are already in the stems, with the Marathi booklet's wording in `content.mr.stem`.

**File use:** each file is the `fig.src` of exactly one row (Grep over `content/`; the other hits are revision notes in the same rows). Each "both" row carries `content.en` and `content.mr`, so changing that row covers both mediums. `content.mr.tr.rev` must move with rev. `pup-2024-p2-en-q49.png` is English-only; the Marathi row has its own `-mr-q49.png`, which is not in this batch.

| Item | Image (`msse-intel/img/`) | Line | Options on screen | Keep in crop | Remove | Likely extra step |
|---|---|---|---|---|---|---|
| cgqtc2qf2k (Q31) | `pup-2023-p2-both-q31.png` | 2023 l.7 | Figure (1)-(4) | both headings, question figure, four answer figures, labels (1)-(4) | "31.", side border at right | none expected |
| nqgohhjsku (Q58) | `pup-2023-p2-both-q58.png` | 2023 l.38 | Figure (1)-(4) | the four shaded shapes with labels | "58.", next box's top rule | none expected |
| he0n7atf3l (Q63) | `pup-2023-p2-both-q63.png` | 2023 l.43 | Figure (1)-(4) | "Question Figures :" heading, three figures and "?", "Answer Figures :" heading, four answers with labels | "63.", stem line, next box's top rule | check the gap between the stem's descenders and the heading; mask if under 12 px |
| 1rwwgpqvxq (Q64) | `pup-2023-p2-both-q64.png` | 2023 l.44 | Figure (1)-(4) (symbol groups) | the 20-symbol row and the four labelled groups (they are the picture options) | "64.", two-line stem, side border at right | none expected |
| z6dr8tm66e (Q73) | `pup-2023-p2-both-q73.png` | 2023 l.53 | Figure (1)-(4) | headings, question box with the hatched mirror, four answer boxes, labels | "73.", stem line, side border at right | heading sits close under the stem; mask may be needed |
| 4tujldtlex (Q75) | `pup-2023-p2-both-q75.png` | 2023 l.55 | Figure (1)-(4) | headings, question box with the hatched water line under it, four answer boxes, labels | "75.", next box's top rule | none expected |
| tw06el6jnw (Q37) | `pup-2024-p2-both-q37.png` | 2024 l.10 | Figure (1)-(4) | headings, question hexagon, four answer hexagons, labels | "37.", next box's top rule | none expected |
| sqnl5hd6bl (Q38) | `pup-2024-p2-both-q38.png` | 2024 l.11 | Figure (1)-(4) | headings, question bird, four answer birds, labels | "38.", side border at right | none expected |
| pzzvz76u3k (Q48) | `pup-2024-p2-both-q48.png` | 2024 l.20 | text: 5, 4, 3, 1 | the four number triangles only | "48.", stem, side border, **and the printed option row "(1) 5 (2) 4 (3) 3 (4) 1" under the triangles** | option row sits about 15-25 px under the triangles' bases; bottom-crop or mask it. Today those labels read as if the triangles were the options |
| y1gaht7r4n (Q52) | `pup-2024-p2-both-q52.png` | 2024 l.23 | Figure (1)-(4) (shape groups) | the series row with commas and "?", the four labelled groups | "52.", stem line, next box's top rule | the series row starts right under the stem; a stem-only mask is likely (as Q51 of batch 2) |
| r8xwad5th4 (Q71) | `pup-2024-p2-both-q71.png` | 2024 l.40 | Figure (1)-(4) | both headings, three question squares and the "?" square, four answers with labels | "71.", next box's top rule | none expected |
| znnlnrjvh9 (Q72) | `pup-2024-p2-both-q72.png` | 2024 l.41 | Figure (1)-(4) | headings, question box with the hatched mirror, four answer boxes, labels | "72.", side border at right | none expected |
| zoxvjhbz1q (en Q49) | `pup-2024-p2-en-q49.png` | 2024 l.51 | text: four symbol strings | **the code table only** | "49.", two-line stem, the printed options (1)-(4) on the right, side border | the table's top rule is close under stem line 2; check the gap and mask if needed |

## Key re-solves (from stem, options and the current image)

All 13 agree with the stored key and the official key in the provenance:
- Q31 figure 2;
- Q58 figure 4 (official key; `key_disputed` stays, as already recorded);
- Q63 figure 1;
- Q64 figure 4;
- Q73 figure 2;
- Q75 figure 1;
- Q37 figure 2;
- Q38 figure 4;
- Q48: 5. The centre is (sum of the three corners − 9)²: 2+8+5−9 = 6, 6² = 36; 8+5+6−9 = 10, 10² = 100; 7+4+3−9 = 5, 5² = 25; 9+?+2−9 = 7 gives ? = 5. This was worked by hand; the next run should re-check it with a script.
- Q52 figure 1;
- Q71 figure 3;
- Q72 figure 3;
- en Q49 "□ ∆ +" (BAD).

No key change is proposed.

## Alt, hint and explanation findings (next run to settle on enlargements)

1. **zoxvjhbz1q (en Q49), alt must change with the crop.** It ends "Options: (1) square, triangle, plus; ...". Once the printed options are cropped out, that sentence describes nothing in the image. It also repeats the on-screen options. Proposed alt: "Code table: A triangle, B square, C circle with a cross, D plus, E black dot, F double bar, G backslash." The stem already carries the table as text, so nothing is lost.
2. **cgqtc2qf2k (Q31), explanation is suspect.** It says "Figure 1 changes the arcs". At native size the side arcs of figure 1 look like the question figure's. What differs is the stack of bars in the bulb: the question figure has four, and figure 1 seems to have two plus a short one. The Marathi says "आकृती 1 व 3 मध्ये कमानी बदलल्या". The next run should check this on a nearest-neighbour enlargement and rewrite en + mr to say where to look for each wrong figure:
   - figure 1: the bars in the bulb (to confirm);
   - figure 3: the arcs face inward;
   - figure 4: white circle on top.
   The alt ("Four answer figures differ in the arcs and in the top dot") would then also be incomplete.
3. **pzzvz76u3k (Q48):** the alt is true for a triangles-only crop and needs no change. The explanation was not read in full this session; check it against the crop.
4. **y1gaht7r4n (Q52) and 1rwwgpqvxq (Q64):** the alts list the picture options. Those options stay in the crop with their labels, so the alts stay true. Checked against the current image: Q52's three groups and four options are as described, and so is Q64's 20-symbol row and options.
5. **he0n7atf3l (Q63):** the batch-11 alt and explanation were re-checked against the image and are true, including the third figure's dot (lower right) and answer 1's dot (upper left).
6. **Not read this session (next run to do):** the full alt and explanation of tw06el6jnw, r8xwad5th4, znnlnrjvh9, z6dr8tm66e and 4tujldtlex; all hints for the hint-plus-options test.
7. **Levels:** no change proposed yet.
   - tw06el6jnw (Q37, medium / 2) and znnlnrjvh9 (Q72, medium / 2) are plain match and mirror items. The next run should weigh the MSCE-easy treatment for them on the enlargements.
   - Q37's deciding details are small (the dot or ring above the centre; the half-filled dot in (3)), so it may hold at medium.

## What the next run must do (unchanged method)

1. Crop at native pixels with a 12 px margin. Apply the extra steps in the table: Q48 option row; Q52, Q63, Q73 and en-Q49 stem gaps.
2. Run `install.py` for pixel equality.
3. Run `review.js flag <13 ids> --root <tree> --by examstdy-operator --note "msse-fix-crops-batch3: ..."` after a `--dry-run`.
4. On each row:
   - rev +1, `content.mr.tr.rev` = rev on the 12 "both" rows;
   - one `revisions` entry;
   - flagged → draft;
   - zoxvjhbz1q alt; cgqtc2qf2k explanation (en, mr) if finding 2 holds.
5. Run `validate-content.js --all` and `figure-crop-check.js`, then commit.

## Changed files (uncommitted, in the worktree)

- `reports/content/2026-12-10-msse-fix-crops-batch3-author.md` (this file)
- `reports/content/feedback/msse-fix-crops-batch3.jsonl`

No image, no `content/` row, no `_pyq-keys` file and no content-dist file was touched. The main checkout was not touched.

**Feedback:** no open line addressed to the author or generator concerns these 13 items. Grep over `reports/content/feedback/`: the open author rows in the alt batch 10 and 11 files are for other ids.
