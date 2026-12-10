# Crop sweep 6: msse figures under 1500 px that still carry printed booklet text

- **Author:** xp-content-author, 2026-12-11
- **Branch:** `msse-fix-crops-batch6` (base `origin/msse-fix-touchups-3-review` eabf3b5a)
- **Trigger:** `tools/figure-crop-check.js` only checks figures wider than 1500 px. Reviewers keep finding narrower ones with printed booklet text. The latest is msse-intel:fo0pa63gtm (`msse-fix-touchups-3.jsonl` line 40), which shows the printed "38.".
- **Not touched:** `content/_pyq-keys/*`, review logs (only `tools/review.js flag` wrote the flag entries), content-dist. No key, option, stem, explanation, hint, level or provenance changed. `resetProgress` is not set.
- **Scratch:** `%TEMP%\crops-b6\`. Python ran with `-I`.
  - Scripts: `inventory.js`, `sheets.py`, `edgestrips.py`, `bands.py`, `crop.py`, `install.py`, `edit.js`, `feedback.js`.
  - Contact sheets are in `sheets\`, edge strips in `edges\`, new crops in `out\`, old images in `old\`.

## Sweep method and counts

1. **Inventory** (`inventory.js`). I collected every `img/*.png` that any row in `content/msse-*/*.jsonl` references, then read each PNG's size.
   - 655 figures are referenced and none is missing.
   - **602 are at or under 1500 px wide:** msse-intel 357, msse-math 116, msse-en 113, msse-mr 16. The other 53 are the wider ones the crop check already covers.
2. **Contact sheets** (`sheets.py`). Each of the 51 sheets holds 12 thumbnails, labelled with number, file, size and edge-ink flags. I looked at every sheet and opened suspicious images at full size.
3. **Edge strips** (`edgestrips.py`). 132 edges have ink in their outer 2 px. For each one I tiled the 60 px band along that edge at full scale and checked it.
   - About a third are real cuts.
   - The rest are figures drawn right to the edge with nothing lost, or scanned rasters that end there as printed (adverts, screenshots, maps).
4. **Rows.** For each candidate I read the row (`rows.js`) to see whether it already types the stem, the options or a set heading.
   - Picture options (`Figure (1)`…`(4)`, or options that only exist as pictures) were not flagged.

**Result:** 73 real problems.
- **Fixed here (13):** fo0pa63gtm, plus the 12 clearest, all in the same two papers so the fixes are uniform.
- **Left for batch 7 (60):** listed below.

| Fault | Fixed | Left |
|---|---|---|
| Printed question number (some also with stem, text options or booklet rule) | 13 | 28 |
| Cut-off content at an edge | 0 | 21 |
| Stray booklet ink (stem fragments, descenders) | 0 | 7 |
| Stem sentence that the row types, printed in the image | 0 | 4 |

## Triage table: fixed in this batch

All 13 are msse-intel. Each image is referenced by exactly one row (`edit.js` checks this across `content/`).

| # | Id | Row | Image (`msse-intel/img/`) | What was wrong |
|---|---|---|---|---|
| 141 | fo0pa63gtm | pss-pyq-2018 L17 | `pss-2018-p2-both-q38.png` | printed "38." |
| 142 | s4ppnmg417 | pss-pyq-2018 L24 | `pss-2018-p2-both-q44.png` | "44.", and the four printed answer pairs (the row types them as options) |
| 144 | vsji01frz6 | pss-pyq-2018 L34 | `pss-2018-p2-both-q52.png` | "52." |
| 148 | 8sfz9dzp1s | pss-pyq-2018 L45 | `pss-2018-p2-both-q63.png` | "63." |
| 150 | jzekgpgh9s | pss-pyq-2018 L52 | `pss-2018-p2-both-q69.png` | "69." |
| 153 | 4u7fnqxorh | pss-pyq-2018 L55 | `pss-2018-p2-both-q72.png` | "72." |
| 133 | zikcve4gms | pss-pyq-2017 L32 | `pss-2017-p2-mr-q56.png` | "56." and the stem line (typed) |
| 134 | drqhiawoco | pss-pyq-2017 L33 | `pss-2017-p2-mr-q57.png` | "57." |
| 135 | bslrvka2td | pss-pyq-2017 L34 | `pss-2017-p2-mr-q58.png` | "58." |
| 136 | 3yuel38ptj | pss-pyq-2017 L37 | `pss-2017-p2-mr-q61.png` | "61.", the stem line, and the text options 15, 13, 16, 11 (all typed) |
| 137 | aov3apmu3a | pss-pyq-2017 L40 | `pss-2017-p2-mr-q64.png` | "64.", and the text options 27, 24, 32, 26 (typed) |
| 138 | dsyczf4p5s | pss-pyq-2017 L45 | `pss-2017-p2-mr-q69.png` | "69.", and the stem line "अपृष्ठवंशीय प्राणी, साप, गांडूळ" (typed) |
| 139 | 0clu08tjc1 | pss-pyq-2017 L47 | `pss-2017-p2-mr-q71.png` | the set heading "प्र. 71 व 72 साठी सूचना :" with its instruction line (typed in the stem), and "71." |

The PSS 2018 P2 question booklet also prints "35." on q35, but that row (ff9cobk5ho) is retired. It is in the batch-7 list.

## Fixed items: sizes and source

**Method.** Every fix is cut from the existing approved image. Nothing is re-rendered, so the renderer's single line weight is never involved.
- `crop.py` keeps the ink inside a stated box, paints white anything outside it (and the q71 number box), and cuts to the ink box plus a 12 px white margin.
- Rows or columns needed beyond the old image's edge are added in white.

**Checks**, all run before install:
- **Pixel equality.** Inside the figure box, every new pixel equals the old one (asserted).
- **Growth test.** Growing the keep box by 6 px on any side inside the image does not change the ink box. The two exceptions are expected, because the growth only picks up the ink of the printed line I left out:
  - q56: the stem line;
  - q71: the instruction line.
- **Edges.** No ink in the outer 2 px of any new image. The darkest margin pixel is grey ≥ 231 (faint antialiasing only).
- **Source.** `install.py` confirmed that each saved old copy is byte-identical to the repo file before overwriting it.
- **Visual.** All 13 were opened after the crop: every figure, label, mirror line, answer label and "?" is whole.
- **Modes.** The PSS 2017 images stay RGB and the PSS 2018 images stay L.

Sizes are W×H in pixels, with the file size in bytes:

| Id | Image | Before | After | Ink box kept in old image (l, t, r, b) | Notes |
|---|---|---|---|---|---|
| fo0pa63gtm | `pss-2018-p2-both-q38.png` | 1024×694, 21517 | 921×686, 20388 | 89, 29, 985, 690 | 9 white rows added at the bottom |
| s4ppnmg417 | `pss-2018-p2-both-q44.png` | 930×297, 6139 | 419×54, 1803 | 93, 15, 487, 44 | series line only. Alt "…and the four answer pairs." became "…, ending in two question marks." |
| vsji01frz6 | `pss-2018-p2-both-q52.png` | 1048×486, 14847 | 944×477, 13786 | 97, 27, 1016, 479 | picture options (1)–(4) kept |
| 8sfz9dzp1s | `pss-2018-p2-both-q63.png` | 898×254, 18684 | 774×261, 17788 | 95, 17, 844, 253 | see the note below. 12 white rows added at the bottom |
| jzekgpgh9s | `pss-2018-p2-both-q69.png` | 961×276, 14380 | 837×243, 13273 | 94, 32, 906, 250 | |
| 4u7fnqxorh | `pss-2018-p2-both-q72.png` | 945×529, 8241 | 829×535, 7480 | 73, 10, 877, 520 | 2 white rows at the top and 4 at the bottom |
| zikcve4gms | `pss-2017-p2-mr-q56.png` | 1314×669, 226421 | 1209×620, 195851 | 117, 68, 1301, 663 | the cut starts at row 60, below the stem line's lowest ink |
| drqhiawoco | `pss-2017-p2-mr-q57.png` | 1315×585, 209689 | 1206×588, 205392 | 121, 10, 1302, 573 | |
| bslrvka2td | `pss-2017-p2-mr-q58.png` | 1314×603, 145032 | 1207×603, 141048 | 120, 12, 1302, 590 | |
| 3yuel38ptj | `pss-2017-p2-mr-q61.png` | 1140×570, 93043 | 754×317, 47928 | 295, 118, 1024, 410 | the solid only |
| aov3apmu3a | `pss-2017-p2-mr-q64.png` | 1164×365, 39102 | 1062×170, 19904 | 114, 12, 1151, 157 | the four boxes only |
| dsyczf4p5s | `pss-2017-p2-mr-q69.png` | 1318×406, 95084 | 1216×322, 77046 | 114, 96, 1305, 393 | the four Venn figures with their labels |
| 0clu08tjc1 | `pss-2017-p2-mr-q71.png` | 1318×464, 139973 | 1207×347, 99968 | 123, 129, 1305, 451 | number masked (x 0–100, rows 122–185). The printed labels "प्रश्नाकृती" and "उत्तराकृत्या" are kept, as the "Question Figure" / "Answer Figures" labels are elsewhere |

**Sources.**
- **The repo's own approved crops** (the files in `old\`). These are the imports' 200 dpi renders of the MSCE booklets named in each row's provenance:
  - PSS 2017 P2: the Marathi-medium booklet;
  - PSS 2018 P2: the English and Marathi booklets, `eng_p2A.pdf` / `mar_p2A.pdf`.
- **q63 cross-check.** The three circles touched the old image's bottom edge. I downloaded `eng_p2A.pdf` from the provenance URL into its own folder and rendered page 24 at 200 dpi (`render4.py`, region x 30–345, y 410–525 pt).
  - The render's ink is 237 px tall (rows 53–289), the same as the old crop's (rows 17–253).
  - So the old crop lost nothing at its bottom edge. The new image only adds white below.

**Row records** (`edit.js`):
- **Flag.** `node tools/review.js flag <13 ids> --by xp-content-author --note "msse-fix-crops-batch6 …"`, after a `--dry-run`. All 13 moved approved → flagged.
- **Edit.** For each row:
  - rev +1: fo0pa63gtm and 4u7fnqxorh 1→2; s4ppnmg417, vsji01frz6 and 8sfz9dzp1s 2→3; jzekgpgh9s 3→4; zikcve4gms, drqhiawoco, dsyczf4p5s and 0clu08tjc1 4→5; bslrvka2td 3→4; 3yuel38ptj and aov3apmu3a 2→3;
  - `content.mr.tr.rev` = rev on the six PSS 2018 rows. The PSS 2017 rows are single-language and have no `tr`. `tr.status` is unchanged;
  - one `revisions` entry, giving the old and new size, what was removed, and the alt outcome;
  - one flagged → draft log entry by xp-content-author.
- **Guards.** Each row round-trips byte for byte. Key, options, stems, hints, explanations, stimulus, packs, difficulty, syllabus and provenance are unchanged. `fig` changed only in s4ppnmg417's alt.
- **Alts.** All 13 were re-read against the new images. Only s4ppnmg417's mentioned something that is gone (the answer pairs). The others describe the figure only, and still match.
- **Lines:** `content/msse-intel/pss-pyq-2018.jsonl` 17, 24, 34, 45, 52, 55; `content/msse-intel/pss-pyq-2017.jsonl` 32, 33, 34, 37, 40, 45, 47.

## Left for batch 7 (60)

Status is approved unless marked otherwise. "Row" is file and line in `content/<bank>/`.

**Printed question number, with whatever else the image repeats (28)**

| # | Bank:id | Row | Image | What is wrong |
|---|---|---|---|---|
| 1 | msse-en:leq9o1xjse | pss-pyq-2017 L34 | `pss-2017-p2-mr-q2.png` | "2." and the stem "Choose two correct alternatives to form the web diagram :" |
| 2 | msse-en:d20gnvh966 | pup-pyq-2025 L47 | `pup-2025-p2-mr-q17.png` | "17.", the stem, the text options and the next box's rule (whole-question crop) |
| 3 | msse-en:b33ltvbqa8 | pup-pyq-2025 L49 | `pup-2025-p2-mr-q19.png` | "19.", the stem and the text options (whole-question crop) |
| 4 | msse-intel:ff9cobk5ho (retired) | pss-pyq-2018 L13 | `pss-2018-p2-both-q35.png` | "35." |
| 5 | msse-intel:nk7yu0zyvf | pss-pyq-2025 L40 | `pss-2025-p2-both-q58.png` | "58." at the top left, at the edge |
| 6 | msse-intel:l8yy7ljdc0 | pup-pyq-2018 L8 | `pup-2018-p2-both-q30.png` | "30." |
| 7 | msse-intel:piqm5jjrdk (flagged) | pup-pyq-2018 L9 | `pup-2018-p2-both-q31.png` | "31." |
| 8 | msse-intel:5eml1yr506 | pup-pyq-2018 L17 | `pup-2018-p2-both-q38.png` | "38." before "Question Figure" |
| 9 | msse-intel:786cn27t1v | pup-pyq-2018 L18 | `pup-2018-p2-both-q39.png` | "39." |
| 10 | msse-intel:7noxqittp7 | pup-pyq-2018 L25 | `pup-2018-p2-both-q45.png` | "45." |
| 11 | msse-intel:3nlytsmsfi | pup-pyq-2018 L26 | `pup-2018-p2-both-q46.png` | "46." (option (4) also touches the bottom edge: check it) |
| 12 | msse-intel:gb6t98c0h0 | pup-pyq-2018 L29 | `pup-2018-p2-both-q49.png` | "49." |
| 13 | msse-intel:34qpcqqo5s | pup-pyq-2018 L30 | `pup-2018-p2-both-q50.png` | "50." (option (4) also touches the bottom edge: check it) |
| 14 | msse-intel:ihp22ty2jj | pup-pyq-2018 L35 | `pup-2018-p2-both-q55.png` | "55." and the whole stem, which the row types in full, with text options. The image has no figure left once the text goes: owner call whether to keep it |
| 15 | msse-intel:0czb2xaa4q | pup-pyq-2018 L39 | `pup-2018-p2-both-q59.png` | "59." |
| 16 | msse-intel:imnun8qud1 | pup-pyq-2018 L40 | `pup-2018-p2-both-q60.png` | "60." |
| 17 | msse-intel:d187r4ez94 | pup-pyq-2024 L52 | `pup-2024-p2-mr-q49.png` | "49.", the Marathi stem lines and the printed symbol options. The table must stay. The number touches the top edge |
| 18 | msse-intel:g0o6q57gk5 | pup-pyq-2025 L9 | `pup-2025-p2-both-q27.png` | "27." |
| 19 | msse-intel:s7ar926nq0 | pup-pyq-2025 L10 | `pup-2025-p2-both-q28.png` | "28." and the next box's rule at the bottom |
| 20 | msse-intel:strub25ozv | pup-pyq-2025 L11 | `pup-2025-p2-both-q29.png` | "29." |
| 21 | msse-intel:mm8wysqs29 | pup-pyq-2025 L12 | `pup-2025-p2-both-q30.png` | "30." |
| 22 | msse-intel:nekzisjf58 | pup-pyq-2025 L14 | `pup-2025-p2-both-q32.png` | "32." and the box rule at the bottom |
| 23 | msse-intel:p4i81z69f4 | pup-pyq-2025 L15 | `pup-2025-p2-both-q33.png` | "33." |
| 24 | msse-intel:6s110wvu2e | pup-pyq-2025 L18 | `pup-2025-p2-both-q36.png` | "36." |
| 25 | msse-intel:a3t77nuij7 | pup-pyq-2025 L19 | `pup-2025-p2-both-q37.png` | "37." and the box rule at the bottom |
| 26 | msse-intel:rtb5620njz | pup-pyq-2025 L29 | `pup-2025-p2-both-q48.png` | "48." |
| 27 | msse-intel:e60md0yaqq | pup-pyq-2025 L42 | `pup-2025-p2-both-q63.png` | "63." and the box rule at the bottom |
| 28 | msse-intel:x8lgc40upv | pup-pyq-2025 L43 | `pup-2025-p2-both-q64.png` | "64." |

**Cut-off content at an edge (21).** These need a fresh render from the booklet, not a crop.

| # | Bank:id | Row | Image | What is cut |
|---|---|---|---|---|
| 29 | msse-intel:cj8uuz4xje | pss-pyq-2019 L57 | `pss-2019-p2-both-q74.png` | the "Question figure" heading, sliced at the top |
| 30 | msse-intel:1n3siof5t4 | pss-pyq-2022 L36 | `pss-2022-p2-both-q52.png` | the (1)–(4) labels, sliced at the bottom |
| 31 | msse-intel:p760ar7clk (draft) | pss-pyq-2022 L13 | `pss-2022-p2-both-q34.png` | answer figure (4)'s last half-disc at the right. This is the open row `msse-intel:q34-pss-2022-p2` in `msse-fix-touchups-3.jsonl` |
| 32 | msse-intel:n4qympqdv2 (retired) | pss-pyq-2019 L31 | `pss-2019-p2-both-q49.png` | the tops of the series symbols, at the top edge |
| 33 | msse-intel:7npaex9nna | pss-pyq-2023 L43 | `pss-2023-p2-both-q58.png` | the three triangle apexes, at the top |
| 34 | msse-intel:7m2555v1tv | pup-pyq-2021 L47 | `pup-2021-p2-both-q68.png` | the triangle apex at the top and the circle's bottom |
| 35 | msse-intel:zhzli130g3 | pup-pyq-2021 L52 | `pup-2021-p2-both-q73.png` | all four circles, cut at both the top and the bottom |
| 36 | msse-intel:rb60t3hxca | pup-pyq-2024 L12 | `pup-2024-p2-both-q39.png` | the Dance circle's top, plus stem letters ("g o a t…") down the left edge |
| 37 | msse-intel:ejbn17fmzd | pup-pyq-2025 L27 | `pup-2025-p2-both-q45.png` | the circle's top |
| 38 | msse-intel:pinn3hjzjq | ups-pyq-2026 L1 | `ups-2026-p2-both-set-venn.png` | the circle's top and the triangle's bottom corner touch the edges (minor: check) |
| 39 | msse-math:mdzromc36k | pss-pyq-2024 L29 | `pss-2024-p1-both-q54.png` | the denominator 8 of "−3/8", at the bottom |
| 40 | msse-math:a0y3jwj82v | pss-pyq-2024 L34 | `pss-2024-p1-both-q59.png` | the arrowheads at B and D, at the right |
| 41 | msse-math:eb8dms2ikj | pss-pyq-2024 L47 | `pss-2024-p1-both-q72.png` | stem descenders across the top, and F at the left edge |
| 42 | msse-math:4n7j87n1st | pss-pyq-2025 L43 | `pss-2025-p1-both-q67.png` | the label A, at the left |
| 43 | msse-math:7hpg6exdum | pup-pyq-2021 L22 | `pup-2021-p1-both-q46.png` | option (2)'s circle top, plus stray ink above it |
| 44 | msse-math:106nx25h1q | pup-pyq-2023 L1 | `pup-2023-p1-both-set-pict.png` | the table's top rule, and the "Scale : 1 picture = 10 students" line at the bottom |
| 45 | msse-math:t9e5tahz31 | pup-pyq-2024 L4 | `pup-2024-p1-both-q28.png` | "4 cm", at the bottom |
| 46 | msse-math:6cupnkixk2 | ups-pyq-2026 L49 | `ups-2026-p1-both-q72.png` | the label C, at the bottom |
| 47 | msse-mr:9hglv2yg8r | ups-pyq-2026 L30 | `ups-2026-p2-en-q1.png` | the star's bottom tip |
| 48 | msse-mr:wktot8gq9p | pup-pyq-2024 L4 | `pup-2024-p1-mr-q1.png` | the top petal (minor) |
| 49 | msse-intel:trux7r9qy3 | pse-pyq-2026 L29 | `pse-2026-p2-both-q50.png` | the "36" circle, at the bottom edge (minor: check) |

**Stray booklet ink (7)**

| # | Bank:id | Row | Image | What is there |
|---|---|---|---|---|
| 50 | msse-intel:1kuo6fvmwm (retired) | pup-pyq-2019 L59 | `pup-2019-p2-en-q73.png` | a bold letter fragment at the right edge (the Marathi twin is clean) |
| 51 | msse-mr:vlmweduzou | pup-pyq-2024 L54 | `pup-2024-p2-en-q24.png` | the stem word "वाराचा", at the top left |
| 52 | msse-en:ejzy9l4t08 | pup-pyq-2019 L34 | `pup-2019-p2-mr-q4.png` | a stray mark at the top right |
| 53 | msse-intel:3619sbjxxl | pup-pyq-2021 L30 | `pup-2021-p2-both-q51.png` | descender fragments above the headings |
| 54 | msse-intel:vcorwvmuc8 | pup-pyq-2023 L16 | `pup-2023-p2-both-q40.png` | descender fragments at the top |
| 55 | msse-mr:dy136w5szr | pup-pyq-2019 L20 | `pup-2019-p1-mr-q17.png` | descender fragments at the top |
| 56 | msse-math:59v30c3vma (retired) | pup-pyq-2020 L38 | `pup-2020-p1-en-q60.png` | a stray mark at the top |

**Stem sentence printed in the image, which the row also types (4)**

| # | Bank:id | Row | Image | Text |
|---|---|---|---|---|
| 57 | msse-en:elbiu2mali | pss-pyq-2017 L36 | `pss-2017-p2-mr-q4.png` | "If earthquake occurs and you are in building, what should you do ?" |
| 58 | msse-en:xh6ytugw7a | pup-pyq-2019 L48 | `pup-2019-p2-mr-q18.png` | "What time is it ?" above the clock (check whether it is part of the picture) |
| 59 | msse-intel:oxdfekkcex | pss-pyq-2024 L54 | `pss-2024-p2-en-q27.png` | the "AIR word is written as…" sentence. Keep the symbol options |
| 60 | msse-intel:718dvn059b | pss-pyq-2024 L56 | `pss-2024-p2-en-q28.png` | "From the given code figures… (Select 2 correct options.)". Keep the symbol options |

**Seen and not flagged:**
- **Figures drawn to the edge with nothing lost:** most of the 132 edge bands, for example the PSS 2025 P2 "Question Figure:" headings, whole but at zero margin.
- **Scanned rasters that end at the edge as printed:** the NCERT and Board screenshots, the Mohor map, and the PUP adverts. msse-en:3q83v8kysp was already ruled "as printed" in touch-ups 3b.
- **Printed picture options, which must stay:**
  - pup-2021-p1-en-q10, the signs with names;
  - pup-2020-p1-both-q73 (msse-math:jmhfndzpw5), whose options (1) and (4) are printed alike, so the picture is the option set.
- **msse-intel:7frgq56ijr** (`pup-2019-p2-both-q59.png`, ": [picture] : ?"). It looks odd, but the stem types "⚓ : बंदर : :" and the image is the printed third term.

## Feedback

- **New file `reports/content/feedback/msse-fix-crops-batch6.jsonl`:**
  - 13 `fixed` rows, author → reviewer;
  - `batch:msse-fix-crops-batch6:batch7` (to operator, open): the 60 items above;
  - `batch:msse-fix-crops-batch6:tool` (to operator, info): a suggestion that the crop check also test edge ink and corner number blobs at every width.
- **Earlier rows on these ids:**
  - `msse-fix-touchups-3.jsonl` line 40 (fo0pa63gtm, to operator, open) is answered by the fixed row here, which cites it in `re`. The original line was not edited.
  - `msse-intel-fix-alt-2017.jsonl` has rows on zikcve4gms, drqhiawoco, bslrvka2td and 0clu08tjc1, all already closed by later `fixed` rows. One zikcve4gms row is a "batch note, no change". Nothing there is open against the image.

## Checks

- `node tools/validate-content.js --all`: 0 errors in every bank. The only warning is the known msse-intel:pruaz9g6bl `pyq-accept`. msse-intel now has 31 draft and 30 flagged.
- `node tools/figure-crop-check.js`: "697 figure files, 53 wider than 1500 px, 0 warning(s), 0 skipped".
- `git diff --stat`: 13 images, plus one changed line per edited row (7 in pss-pyq-2017, 6 in pss-pyq-2018).

## Notes for the solver and reviewer

- **s4ppnmg417.** The image is now only the printed series, and the stem also types it. I kept it, as batch 5 kept PUP26 Q62's subtraction, because it shows the printed glyphs. The alt no longer mentions answer pairs.
- **3yuel38ptj / aov3apmu3a.** The printed text options are gone from the image; they are the row's typed options. The aov3apmu3a stem also types the four boxes' numbers.
- **0clu08tjc1.** The labels "प्रश्नाकृती" and "उत्तराकृत्या" stay, as figure labels. If the convention is to drop them too, it is a 2-line change.
- **Faint backgrounds.** q57 and q58 keep the grey scan patches of the old crops. They are not booklet text.
- **Release step.** content-dist is not rebuilt. Run `node tools/build-content.js` after promotion.

## Round 2 (2026-12-11, fix round after the blind solve)

- **Branch:** `msse-fix-crops-batch6-r2`, from `origin/msse-fix-crops-batch6-solve` (98cd1aa3).
- **Input:** `reports/content/2026-12-11-msse-fix-crops-batch6-solve.md` and the 7 open solver → author lines in `reports/content/feedback/msse-fix-crops-batch6.jsonl`.
- **How edits were made:** all items were already flagged and in draft. Each edit extends the item's existing crop-sweep-6 revision entry with a "Round 2" sentence. No rev bump, no `tr.rev` change, no review-log edits, nothing in `content/_pyq-keys/`.

| Id | Q | Outcome |
|---|---|---|
| 4u7fnqxorh | PSS 2018 Q72 | **Case (b): only (4) fits. Key kept, no dispute.** Explanation (en and mr), alt and notes rewritten. |
| fo0pa63gtm | PSS 2018 Q38 | Level hard t4 → medium-hard t3 |
| vsji01frz6 | PSS 2018 Q52 | Level hard t4 → medium-hard t3 |
| dsyczf4p5s | PSS 2017 Q69 | Level medium-hard t3 → medium t1 (MSCE-easy; out of practice, kept in the full paper) |
| 8sfz9dzp1s | PSS 2018 Q63 | Alt and explanation (en and mr): the paired numbers sit outside the triangle, upper left and upper right |
| jzekgpgh9s | PSS 2018 Q69 | Explanation (en and mr): MSCE's key prints 48, the rule gives 50, both earn full marks. Key, optionMarks and key_dispute unchanged. |
| 0clu08tjc1 | PSS 2017 Q71 | No change. The labels प्रश्नाकृती / उत्तराकृत्या stay, as the brief says (feedback line `closed`). |

**4u7fnqxorh in detail.** I enlarged the four options 4× (nearest-neighbour, scratch only) and traced each line.

- Every option has the short tilted edge from about 0.6 along the top side to about 0.6 down the left side.
- (1) adds both full corner-to-corner diagonals.
- (2) adds the bottom-right diagonal stopping at the edge, **plus a full diagonal from bottom-left to top-right**. The solver's reading left this line out.
- (3) adds the top-left to bottom-right diagonal, running through the edge to the corner.
- (4) has only the bottom-right diagonal stopping at the edge. Its top-left corner is cut away along that edge.

In the big figure, each complete quarter has exactly one diagonal: it runs in from the outer corner and stops at the tilted square. No quarter has a second diagonal. That rules out (2), so (2) and (4) do not complete the figure the same way.

The cut corner of (4) is harmless. That small triangle lies inside the tilted square, and its other two sides are the dividing lines the big figure already draws. So MSCE's (4) is the one defensible answer, and `key_disputed` was not set. The explanation now goes through each option, and the old notes sentence "We did not trace every line at pixel level" is replaced by the tracing result.

The new alt describes each option's lines without saying which one fits. Level stays hard t4: the options differ by a single line each, and the solver's own miss shows the trap. The hint is unchanged. It names a method, and read with the options it does not settle the item.

**Level reasoning.**
- **fo0pa63gtm:** two rules are read from one pair (one cell clockwise, shading reversed) and applied to two marks, and the frame changes from a square to a circle. That is more than one step but one concept, so medium-hard t3, not hard.
- **vsji01frz6:** one period-6 cycle, with 5 of 15 places blank and look-alike signs (square vs divided square, triangle vs divided triangle). It needs care, but it is a single rule, so medium-hard t3.
- **dsyczf4p5s:** one fact (an earthworm is an invertebrate, a snake is not) gives the Venn shape directly. That is MSCE-easy, so t1 and level medium, following the house rule that practice excludes t1. Precedent: the existing t1/medium rows in pss-pyq-2018.

**Arithmetic re-checked:**
- 8sfz9dzp1s: 36+63+59+86 = 244, 24+42+37+55 = 158, 16+61+49+94 = 220.
- jzekgpgh9s: 10+30−4 = 36, 16+32−6 = 42, 20+34−4 = 50.

**Checks (round 2):**
- `node tools/validate-content.js --all`: 0 errors, 1 warning (the allowed msse-intel:pruaz9g6bl `pyq-accept`).
- `node tools/figure-crop-check.js`: "697 figure files, 53 wider than 1500 px, 0 warning(s), 0 skipped".
- `git diff`: one changed line per edited row (5 in pss-pyq-2018, 1 in pss-pyq-2017). No image changed.

**For the re-solve:** 4u7fnqxorh should get a second look at (2)'s bottom-left-to-top-right diagonal on an enlarged crop. If a reviewer still reads (2) as having no such line, the item goes to the owner.
