# Crop sweep 7a: printed question numbers and printed stem lines left in figures

- **Author:** xp-content-author, 2026-12-11
- **Branch:** `msse-fix-crops-batch7` (base `origin/msse-fix-crops-batch6-review` a43f849c)
- **Input:** the batch-7 table in `reports/content/2026-12-11-msse-fix-crops-batch6-author.md`. This round takes the 28 "printed question number" rows (#1–28) and the 4 "stem sentence printed in the image" rows (#57–60), 32 in all.
- **Not touched:** `content/_pyq-keys/*`, review logs (only `tools/review.js flag` wrote the flag entries), content-dist. No key or option changed. `resetProgress` is not set.
- **Scratch:** `%TEMP%\crops-b7\`. Python ran with `-I`.
  - Scripts: `rows.js`, `bands.py`, `rowruns.py`, `strip.py`, `crop.py`, `sheet.py`, `install.py`, `edit.js`, `edit_py.py`, `feedback.js`.
  - New crops are in `out\<bank>\`, old images in `old\<bank>\`, contact sheets in `sheet0.png`…`sheet4.png`.

## Outcome

| Group | Listed | Fixed | Not fixed |
|---|---|---|---|
| Printed question number | 28 | 23 | ff9cobk5ho (retired, skipped); ihp22ty2jj (kept, proposal below); 34qpcqqo5s and d187r4ez94 (need a render: batch 7b) |
| Stem sentence printed in the image | 4 | 4 | none |
| **Total** | **32** | **28** | **4** |

Of the 28 fixed rows, 27 were approved and were flagged first. msse-intel:piqm5jjrdk was already flagged (its import flag is about the key, option 2 vs MSCE's 4). It was not re-flagged, and it stays flagged.

## Method

The method is the same as batch 6. Every image is cut from the existing approved image, and nothing is re-rendered.

- **Measuring.** `bands.py` lists the ink row bands and, inside each band, the column runs. The printed number is always the first run at the left (x ≤ 62 in PUP 2018, x 60–99 in PUP 2025, x 1–38 in PSS 2025), with at least 18 px of white before the next ink. Stem lines and box rules are separate row bands. Where a band was tight, `rowruns.py` checked it at 1 px resolution (pss-2024 q27/q28).
- **Cropping.** `crop.py` keeps the ink inside a stated box, paints everything outside it white, and cuts to the ink box plus a 12 px white margin. Rows or columns needed beyond the old image's edge are added in white.
- **Checks in `crop.py`, all asserted:**
  - **Pixel equality.** Inside the figure box, every new pixel equals the old one.
  - **Growth test.** Growing the keep box by 6 px on any side that lies inside the image does not change the ink box. The two expected exceptions are pss-2024 q27 and q28 (top side): the growth only picks up the stem line that was left out. Its lowest ink is at row 91 (q27) and row 88 (q28), and the options start at rows 104 and 92.
  - **Edges.** No ink (grey < 230) in the outer 2 px of any new image. The darkest margin pixel is grey 237 or lighter.
- **Install.** `install.py` confirmed that each saved old copy was byte-identical to the repo file before overwriting it.
- **Visual check.** I looked at all 28 new images on contact sheets with a grey frame. Every figure, label, mirror or water line, "?", and (1)–(4) label is whole. Picture options and their labels are kept everywhere. The printed "Question Figure (:)" / "Answer Figures :" labels are kept, as batch 6 kept प्रश्नाकृती / उत्तराकृत्या.
- **Modes.** All images were L before and are L after.

## Row records

- **Flag.** I ran `node tools/review.js flag <27 ids> --by xp-content-author --note "msse-fix-crops-batch7: …"`, after a `--dry-run`. All 27 moved approved → flagged.
- **Edit** (`edit.js`; `edit_py.py` for piqm5jjrdk, whose row is stored in Python `json.dumps` style and stays in that style):
  - rev +1;
  - `content.mr.tr.rev` = rev where the row has a `tr` (the 21 PUP/PSS-2025 intel rows). `tr.status` is unchanged;
  - one `revisions` entry giving the old and new size, what was removed, and the alt outcome;
  - one flagged → draft log entry by xp-content-author (not for piqm5jjrdk, which stays flagged).
- **Guards.** Each row round-trips byte for byte. Key, options, stems, hints, explanations (with one exception, below), stimulus, packs, difficulty, syllabus and provenance are unchanged, and each image is referenced by exactly one row. `fig` changed only in oxdfekkcex's alt.
- **Alts.** I re-read all 28 against the new images.
  - **oxdfekkcex** listed the AIR/RAN/TRY symbol codes, which are no longer in the image (the stem types them). The new alt is "The four printed answer options, each three symbols: (1) star, circle with a dot, square; (2) square, black circle, circle with a dot; (3) circle with a dot, triangle, black square; (4) triangle, circle with a dot, black square." I checked it against the image.
  - **718dvn059b** ("Question 28 options: …") still describes exactly what is shown, so it is kept.
  - The other 26 alts describe the figure only and still match.
- **One explanation edit.** msse-intel:mm8wysqs29 had an open reviewer line (`msse-intel-fix-alt-batch5.jsonl` line 5) asking for its EN explanation's first sentence to be split "when the item is next opened". It now reads "… (6, 7, 1 from left). Each is flipped top to bottom: …". This is wording only and no fact changed. The Marathi is unchanged. It is recorded in the same revision entry.

## Fixed items

Sizes are W×H in pixels, with the file size in bytes. "Row" is the file in `content/<bank>/` and its line.

| Bank | Id | Row | File (`img/`) | Before | After | Removed | rev |
|---|---|---|---|---|---|---|---|
| msse-en | leq9o1xjse | `pss-pyq-2017.jsonl` L34 | `pss-2017-p2-mr-q2.png` | 1394×627, 28018 | 920×485, 12953 | "2." and the stem line (typed in the row) | 3→4 |
| msse-en | d20gnvh966 | `pup-pyq-2025.jsonl` L47 | `pup-2025-p2-mr-q17.png` | 1419×597, 20716 | 714×286, 5615 | "17.", the stem line, the text options kbrc / bkrc / rbck / brkc (all typed) and the next box's rule | 2→3 |
| msse-en | b33ltvbqa8 | `pup-pyq-2025.jsonl` L49 | `pup-2025-p2-mr-q19.png` | 1419×650, 14836 | 643×430, 1490 | "19.", the stem line and the text options triangle / rectangle / square / circle (all typed) | 2→3 |
| msse-en | elbiu2mali | `pss-pyq-2017.jsonl` L36 | `pss-2017-p2-mr-q4.png` | 1394×715, 31606 | 956×592, 15702 | the stem sentence "If earthquake occurs … what should you do ?" (typed). The web's box labels (1)–(4) are kept | 2→3 |
| msse-en | xh6ytugw7a | `pup-pyq-2019.jsonl` L48 | `pup-2019-p2-mr-q18.png` | 364×390, 17861 | 341×346, 15706 | the stem line "What time is it ?" (typed). It is typeset booklet text, separate from the hand-drawn clock: 15 px of white lie between them | 2→3 |
| msse-intel | nk7yu0zyvf | `pss-pyq-2025.jsonl` L40 | `pss-2025-p2-both-q58.png` | 1177×298, 11486 | 1089×305, 10853 | "58." | 1→2 |
| msse-intel | l8yy7ljdc0 | `pup-pyq-2018.jsonl` L8 | `pup-2018-p2-both-q30.png` | 1040×640, 19610 | 940×632, 18536 | "30." | 2→3 |
| msse-intel | piqm5jjrdk | `pup-pyq-2018.jsonl` L9 | `pup-2018-p2-both-q31.png` | 1087×639, 53722 | 1000×626, 52856 | "31." (row stays flagged) | 1→2 |
| msse-intel | 5eml1yr506 | `pup-pyq-2018.jsonl` L17 | `pup-2018-p2-both-q38.png` | 1087×1042, 40431 | 962×993, 38901 | "38." ("Question Figure" label kept) | 3→4 |
| msse-intel | 786cn27t1v | `pup-pyq-2018.jsonl` L18 | `pup-2018-p2-both-q39.png` | 1087×992, 44351 | 907×990, 42923 | "39." ("Question Figure" label kept) | 2→3 |
| msse-intel | 7noxqittp7 | `pup-pyq-2018.jsonl` L25 | `pup-2018-p2-both-q45.png` | 1402×573, 30379 | 1219×556, 29326 | "45." | 1→2 |
| msse-intel | 3nlytsmsfi | `pup-pyq-2018.jsonl` L26 | `pup-2018-p2-both-q46.png` | 1244×882, 52937 | 1105×889, 51879 | "46." | 1→2 |
| msse-intel | gb6t98c0h0 | `pup-pyq-2018.jsonl` L29 | `pup-2018-p2-both-q49.png` | 1355×552, 88487 | 1260×528, 87640 | "49." ("Question Figure" label kept) | 2→3 |
| msse-intel | 0czb2xaa4q | `pup-pyq-2018.jsonl` L39 | `pup-2018-p2-both-q59.png` | 1323×452, 22528 | 1188×390, 21313 | "59." | 2→3 |
| msse-intel | imnun8qud1 | `pup-pyq-2018.jsonl` L40 | `pup-2018-p2-both-q60.png` | 1008×727, 44085 | 910×713, 43034 | "60." | 3→4 |
| msse-intel | g0o6q57gk5 | `pup-pyq-2025.jsonl` L9 | `pup-2025-p2-both-q27.png` | 1419×313, 23647 | 1214×318, 23012 | "27." | 2→3 |
| msse-intel | s7ar926nq0 | `pup-pyq-2025.jsonl` L10 | `pup-2025-p2-both-q28.png` | 1419×354, 21189 | 1212×319, 20146 | "28." and the box rule at the bottom | 2→3 |
| msse-intel | strub25ozv | `pup-pyq-2025.jsonl` L11 | `pup-2025-p2-both-q29.png` | 1419×320, 13521 | 1146×306, 12712 | "29." | 2→3 |
| msse-intel | mm8wysqs29 | `pup-pyq-2025.jsonl` L12 | `pup-2025-p2-both-q30.png` | 1419×307, 18416 | 1146×306, 17481 | "30." (plus the EN explanation split above) | 2→3 |
| msse-intel | nekzisjf58 | `pup-pyq-2025.jsonl` L14 | `pup-2025-p2-both-q32.png` | 1419×451, 23191 | 1070×420, 21997 | "32." and the box rule at the bottom | 2→3 |
| msse-intel | p4i81z69f4 | `pup-pyq-2025.jsonl` L15 | `pup-2025-p2-both-q33.png` | 1419×494, 48007 | 1056×491, 45050 | "33." | 1→2 |
| msse-intel | 6s110wvu2e | `pup-pyq-2025.jsonl` L18 | `pup-2025-p2-both-q36.png` | 1419×319, 25577 | 1085×318, 24369 | "36." | 1→2 |
| msse-intel | a3t77nuij7 | `pup-pyq-2025.jsonl` L19 | `pup-2025-p2-both-q37.png` | 1419×296, 26518 | 1077×265, 25190 | "37." and the box rule at the bottom | 1→2 |
| msse-intel | rtb5620njz | `pup-pyq-2025.jsonl` L29 | `pup-2025-p2-both-q48.png` | 1419×478, 25560 | 820×472, 23358 | "48." | 2→3 |
| msse-intel | e60md0yaqq | `pup-pyq-2025.jsonl` L42 | `pup-2025-p2-both-q63.png` | 1419×309, 11791 | 1157×253, 10712 | "63." and the box rule at the bottom | 2→3 |
| msse-intel | x8lgc40upv | `pup-pyq-2025.jsonl` L43 | `pup-2025-p2-both-q64.png` | 1419×349, 38166 | 1063×327, 35876 | "64." | 2→3 |
| msse-intel | oxdfekkcex | `pss-pyq-2024.jsonl` L54 | `pss-2024-p2-en-q27.png` | 1237×152, 19302 | 1158×67, 4786 | the two stem lines with the AIR/RAN/TRY codes (typed). The symbol options are kept, and the alt now describes the options only | 1→2 |
| msse-intel | 718dvn059b | `pss-pyq-2024.jsonl` L56 | `pss-2024-p2-en-q28.png` | 1237×139, 15918 | 1159×66, 5349 | the two stem lines, including "(Select 2 correct options.)" (typed). The symbol options are kept | 1→2 |

The printed labels "Question Figure :" and "Answer Figures :" are kept on the six PUP 2025 P2 images that print them (q27, q28, q29, q30, q36, q37).

## Not fixed (4)

- **msse-intel:ff9cobk5ho** (`pss-2018-p2-both-q35.png`, "35."). Skipped because it is retired.
- **msse-intel:ihp22ty2jj** (`pup-2018-p2-both-q55.png`, 851×331). The image is nothing but the printed stem, "55." included. **Proposal: keep the image as it is.** It is not flagged and not edited.
  - The row types the stem in full in both languages. But the image is the only place the deciding signs appear as printed: ⊗, ●, and the square with a rising diagonal.
  - The row types that last sign as ⧄ (U+29C4). Many system fonts lack it, so without the image some devices would show a tofu box for the sign the sum depends on.
  - This follows batch 6's s4ppnmg417, which kept a printed series the stem also types.
  - If the owner prefers removal: flag, drop `fig`, rev +1. A middle way is to crop only the "55.", which is a 2-line change.
- **msse-intel:34qpcqqo5s** (`pup-2018-p2-both-q50.png`, "50."). Option (4)'s bottom side runs along the image's last row and is still getting thicker there. Ink counts in rows 768–771 are 25, 34, 90 and 109 px; option (3)'s bottom side is about 5 rows thick. So 2–3 rows of that side are cut. A crop cannot restore them. Left approved and untouched for **batch 7b**: one fresh render will remove the number and restore the side.
- **msse-intel:d187r4ez94** (`pup-2024-p2-mr-q49.png`, "49."). The table's top rule is missing: rows 0–4 carry only the 16 px of vertical cell lines at the top edge. Left approved and untouched for **batch 7b**. That render should also drop the Marathi stem lines and the printed symbol options, and remove the "पर्याय: …" part of the alt.

**Checked and fine:**
- **3nlytsmsfi** (q46). Option (4)'s bottom point ends at row 880 of 882, thinning to a tip (9, 8, 6, then 0 ink px), so nothing is cut. 11 white rows were added below.
- **nk7yu0zyvf**. The "58." sat at x 1; the frames start at x 105 and are whole.

## Checks

- `node tools/validate-content.js --all`: 0 errors in every bank, 1 warning (the allowed msse-intel:pruaz9g6bl `pyq-accept`).
- `node tools/figure-crop-check.js`: "697 figure files, 53 wider than 1500 px, 0 warning(s), 0 skipped".
- `git diff --stat`: 28 images, plus one changed line per edited row. The rows are in msse-en `pss-pyq-2017` (2), `pup-pyq-2019` (1), `pup-pyq-2025` (2), and msse-intel `pss-pyq-2024` (2), `pss-pyq-2025` (1), `pup-pyq-2018` (9) and `pup-pyq-2025` (11).

## Feedback

**New file `reports/content/feedback/msse-fix-crops-batch7.jsonl`:**
- 28 `fixed` rows, author → reviewer, one per id;
- 1 `fixed` row on mm8wysqs29 that answers `msse-intel-fix-alt-batch5.jsonl` line 5 (cited in `re`; the original line was not edited);
- `msse-intel:ihp22ty2jj` (to operator, open): the keep-or-remove proposal;
- `batch:msse-fix-crops-batch7:deferred` (to operator, open): 34qpcqqo5s and d187r4ez94 go to 7b, and ff9cobk5ho is retired.

**Other open lines on these ids:** none that this crop affects.
- `msse-intel-fix-alt-batch8.jsonl` lines 6–7 are batch-level rulings, with "no content edit".
- `msse-pyq-old-2025.jsonl` line 175 (coordinator) concerns e60md0yaqq's earlier status.

## Notes for the solver and reviewer

- **Re-review is image-only** for 27 of the 28. The keys do not depend on anything that was removed, apart from the printed text options on b33ltvbqa8 / d20gnvh966, which the rows type as their options.
- **oxdfekkcex / 718dvn059b.** The image is now just the printed symbol options, which the row's "Figure (1)…(4)" options point to. The stem still types the codes.
- **xh6ytugw7a.** "What time is it ?" is set in the booklet's typeface, unlike the hand-drawn numerals, so it is stem text, not part of the picture.
- **piqm5jjrdk** stays flagged for its key question. Promoting it needs a ruling on that, not just on the crop.
- **Release step.** content-dist is not rebuilt. Run `node tools/build-content.js` after promotion.

## Round 2 (fix round after the blind solve)

- **Branch:** `msse-fix-crops-batch7-r2`, based on `origin/msse-fix-crops-batch7-solve` (6bb8de58). Input: `reports/content/2026-12-11-msse-fix-crops-batch7-solve.md`.
- **Rules kept:** no rev bump. Each edited row's existing batch-7 revision entry is extended with a "Round 2 (…)" clause. `content/_pyq-keys/*` was read only, review logs were not touched, and no key or option changed. piqm5jjrdk's row stays in Python `json.dumps` style. Every edited row round-tripped byte for byte before the edit.
- **Scratch:** `%TEMP%\b7r2\` (`old.js`, `sheet.py`, `zoom.py`, `dump.js`, `edit.py`, `fb.js`). Python ran with `-I`.

### 1. Did a crop remove information a question needs?
I put all 28 old approved images (`origin/scholar-r36`) on contact sheets and compared them with the rows.
- In the 21 picture-only crops, only the printed question number and the booklet box rules were removed.
- In the 7 crops that also removed text (leq9o1xjse, d20gnvh966, b33ltvbqa8, elbiu2mali, xh6ytugw7a, oxdfekkcex, 718dvn059b), every removed stem line or text option is typed in the row word for word. These rows have no `tr`.
- **oxdfekkcex** is fine. Its stem types the AIR/RAN/TRY codes exactly as printed. Its alt (options only) matches the image.
- **718dvn059b** was the one real gap, but the crop did not cause it. The old image never showed the code: the booklet prints the code only in Q27. The stem now repeats Q27's code line in brackets: "(Code given in Q. 27: AIR word is written as △□●, RAN word is written as ●△■, TRY word is written as ⊙●☆.)". The explanation and hint no longer point to Q27, and the notes say why the line is there. The item now stands alone.
- **List of items where the crop removed needed information:** none. The 718dvn059b gap existed before the crop and is fixed anyway.

### 2–8. Per item
| Id | Outcome |
|---|---|
| msse-intel:piqm5jjrdk | The cross is the deciding feature. Checked at 8x: (1), (2) and (3) draw a slanted ×, and (4) draws an upright +. The triangles and dashes are drawn alike in all four, and sign and arrow placement splits the figures 2-2. Explanation and hint rewritten in en and mr. The new hint is "Compare the shape of each small sign, not only where it sits." The alt now says how the cross is drawn in each figure. The key (4) is unchanged and the row stays flagged. Open feedback row: the key question is resolved, and the reviewer should rule on clearing `key_disputed`/`key_dispute`, which I left in place. |
| msse-intel:e60md0yaqq | MSCE's final key accepts only 3 (`msce-pup-2025-p2*.json`), and nothing shows the key was contested. So there is no `key_disputed` and no `optionMarks`. The explanation (en, mr) now says why the three-lines reading fails: the line count follows from the outline (three pieces cut from a circle's centre need three radii; a strip, or pieces cut from a corner as in (4), need two), and every figure is three parts. |
| msse-intel:x8lgc40upv | No change (feedback row `disputed`). The striped-bar counts (3, 4, 5, 4) do not single out (1). The explanation already says the item is unsettled, and `key_disputed` keeps it out of practice. |
| msse-intel:rtb5620njz | The rule holds. I re-counted at 4x from the line ends on both sides: rectangle 4 sides/6 lines, triangle 3/5, hexagon 6/8; (2) 5/7 fits, (3) 5/5, (4) 8/9, and (1) is a circle with 8 near-level lines. The explanation (en, mr) now states the rule, and the "more than one defensible answer" text is gone. The alt now gives each figure's line count. Hint unchanged. Open feedback row proposing to clear `key_disputed`/`key_dispute`, left for the reviewer. |
| msse-intel:786cn27t1v | Explanation (en, mr) now says (1)'s bow is not flipped: the notches on the bow's ends stay at the bottom, as in the question figure, while in (3) they are at the top (checked at 4x). |
| msse-en:xh6ytugw7a | The alt and explanation now say the hands are drawn about the same length and read them by position (one on 3, one between 5 and 6). The explanation rules out each wrong option. Level medium-hard/3 → medium/2. |
| msse-en:b33ltvbqa8 | Alt is now "A flat screen on a stand, like a television." |

### 9. Levels
- leq9o1xjse, elbiu2mali and b33ltvbqa8 were already medium/1 with the MSCE-easy note. Unchanged.
- s7ar926nq0 was already medium/1. Its notes now say MSCE-easy.
- gb6t98c0h0: medium/2 → medium/1, and its notes now say MSCE-easy.
- xh6ytugw7a: medium-hard/3 → medium/2.

### Checks
- `node tools/validate-content.js --all`: 0 errors. 1 warning, the allowed msse-intel:pruaz9g6bl `pyq-accept`.
- `node tools/figure-crop-check.js`: "697 figure files, 53 wider than 1500 px, 0 warning(s), 0 skipped".
- `git diff --stat`: 9 rows (one line each) in 5 files, plus this report and the feedback file. No images changed.

### Feedback (appended to `reports/content/feedback/msse-fix-crops-batch7.jsonl`)
- 8 `fixed` rows, one each for 718dvn059b, piqm5jjrdk, e60md0yaqq, rtb5620njz, 786cn27t1v, xh6ytugw7a and b33ltvbqa8, plus a batch row for levels.
- 1 `disputed` row for x8lgc40upv.
- 2 `open` key-question rows to the reviewer, for piqm5jjrdk and rtb5620njz.
