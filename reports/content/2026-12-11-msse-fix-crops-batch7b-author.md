# Crop sweep 7b: figures cut at an edge, and stray booklet ink

- **Author:** xp-content-author, 2026-12-11
- **Branch:** `msse-fix-crops-batch7b` (base `origin/msse-fix-crops-batch7a-held` 681d133c)
- **Input:** `reports/content/2026-12-11-msse-fix-crops-batch6-author.md`, "Cut-off content at an edge" rows 29–49 and "Stray booklet ink" rows 50–56, plus the two items deferred from 7a (`2026-12-11-msse-fix-crops-batch7-author.md`, "Not fixed"): msse-intel:34qpcqqo5s and msse-intel:d187r4ez94.
- **Not touched:** `content/_pyq-keys/*`, earlier review-log entries (`tools/review.js flag` wrote the flag entries; the flagged → draft entries are appended), content-dist, and the five items in review (piqm5jjrdk, rtb5620njz, e60md0yaqq, nk7yu0zyvf, a3t77nuij7). No key, option, stem, explanation, hint, level or provenance changed. `resetProgress` is not set.
- **Scratch:** `%TEMP%\crops7b\`. Each booklet is in its own folder `pdf\<name>\`. Python ran with `-I`. The scripts are `ids.json`, `rows.js`, `urls.js`, `edges.py`, `bands.py`, `rowink.py`, `dl.js`, `rlib.py`, `render4.py` (copy, patched as noted below), `find.py`/`findall.py`, `rend.py`, `overlay.py`, `crop2.py`, `cropold.py`, `sheet.py`, `install.py`, `edit.js`, `feedback.js` and `openfb.js`. Renders are in `rend\`, new crops in `out\<bank>\`, old images in `old\<bank>\`, and old-vs-new contact sheets in `sheets\`.

## Outcome

| Group | Listed | Changed | Not changed |
|---|---|---|---|
| Cut-off content (rows 29–49) | 21 | 18 | n4qympqdv2 (retired, skipped); p760ar7clk (already fixed in touch-ups 3c); trux7r9qy3 counted below |
| Stray ink (rows 50–56) | 7 | 5 | 1kuo6fvmwm and 59v30c3vma (retired, skipped) |
| Batch-7a deferrals | 2 | 2 | none |
| **Total** | **30** | **26** | **4** |

(trux7r9qy3, row 49, is among the 18: it got white margin rows only, see below.)

- **Changed (26):** msse-intel cj8uuz4xje, 1n3siof5t4, 7npaex9nna, 7m2555v1tv, zhzli130g3, rb60t3hxca, ejbn17fmzd, pinn3hjzjq, trux7r9qy3, 34qpcqqo5s, d187r4ez94, 3619sbjxxl, vcorwvmuc8; msse-math mdzromc36k, a0y3jwj82v, eb8dms2ikj, 4n7j87n1st, 7hpg6exdum, 106nx25h1q, t9e5tahz31, 6cupnkixk2; msse-mr 9hglv2yg8r, wktot8gq9p, vlmweduzou, dy136w5szr; msse-en ejzy9l4t08.
- **Skipped, retired (3):** msse-intel:n4qympqdv2 (row 32), msse-intel:1kuo6fvmwm (row 50), msse-math:59v30c3vma (row 56).
- **No change needed (1):** msse-intel:p760ar7clk (row 31). Touch-ups round 3c already re-rendered it (`msse-fix-touchups-3.jsonl` line 30, rev 2). On this branch the image is 1116×238 with ink at 12..1103 × 12..225, so it has a 12 px margin on every side, and figure (4)'s striped half-disc is whole. The batch-6 sweep ran on an older base. The row stays draft for its pending re-review. Touch-ups line 26 (to operator, still open) is answered by line 30 there and by the row in this batch's feedback file.
- **Remaining:** none.

## Method

**Renderer.** `pdftoppm` is refused on this PC, so I used the previous author's `render4.py` (copied to `%TEMP%\crops7b\`, run with `python -I`). I patched the copy in two places:
- **Inverted scans.** The PUP 2018 P2 booklet's figures are scanned rasters in a one-colorant `[/DeviceN [/Black] …]` colour space. render4 read them as CMYK, so it drew them white on black and crashed on one page. The copy now treats one-colorant DeviceN/Separation images as ink amount and inverts them.
- **Component count.** If the colour space gives the wrong component count, the copy now falls back to the data size.
- The original in `%TEMP%\touchups3b\` is untouched. This is feedback row `batch:msse-fix-crops-batch7b:renderer`.

**Booklets.** For each row, I downloaded the booklet from the row's own provenance URL into a new empty folder (`dl.js`).
- I used the English-medium booklet where the image's labels are English, and otherwise the booklet the row names.
- The UPS 2026 Venn and the PUP 2023 pictograph come from the single booklet their set row cites.
- PUP 2019 P2 (`mar_p2-A.pdf`) was added for ejzy9l4t08 once its bottom rule turned out to be cut (below).

**Locating the old crop** (`findall.py`, then `rend.py`):
- Every page was rendered at 40 dpi and matched against the old crop by normalised cross-correlation. The region was then rendered at 200 dpi with 30 pt of padding, and the old crop was matched again at full resolution.
- The full-resolution match scored 0.90–0.98, and the mean grey difference over the old crop's area was 1.0–5.7, for every item except the UPS 2026 Venn.
- The Venn's old crop matched poorly at both scales (0.27). I read its box off a 60-dpi page view (page 8). The old crop's geometry differs: it is cut off at the top, through the rectangle's top-right corner.

**Cutting.** There are two paths.
- **R (`crop2.py`, 19 items): a fresh render.**
  - The script keeps the ink inside one or two keep rectangles in render pixels and cuts to the ink box plus a 12 px white margin.
  - It asserts two things. First, no ink lies on the boundary row or column of any keep rectangle, so nothing is sliced. Second, the outer 2 px of the output are ink-free.
  - It reports the gap to the nearest ink outside each side, the ink the new image adds outside the old crop (the restored part), and the old ink it leaves out (number, stem, stray marks).
- **O (`cropold.py`, 7 items): the approved image's own pixels.** This is batch 7a's method.
  - Ink outside the keep box is painted white, and the image is cut to the ink box plus a 12 px margin. White rows or columns are added where the old image had no margin.
  - The checks are the growth test, pixel equality inside the keep box, and a clean outer 2 px.
  - I used this path where the render showed nothing was actually lost (trux7r9qy3, t9e5tahz31, eb8dms2ikj), and for the stray-ink-only items. The approved pixels stay untouched there.

**Line weight.**
- Two figures are the booklets' own scanned rasters: PSS 2019 Q74 (placed as image strips) and PUP 2018 Q50. Those pixels are only rescaled, so thick and thin lines keep their weight.
- The rest are vector figures. On the old-vs-new contact sheets (`sheets\sheet0–8.png`), the renderer's strokes match the old crops' weights. Examples: the bold triangle in PSS 2025 Q67, the heavy arrowheads in PSS 2024 Q59, and the thin hatching in PUP 2021 Q46.
- Antialiasing differs a little: the mean grey difference on ink pixels is 23–56 of 255, edge pixels only. I found no figure where the render changes how it reads, so no item fell back to "extend the old crop".

**Install** (`install.py`). Each old image was saved first and checked byte-identical to the repo file before it was overwritten. All 26 images are mode L. ejbn17fmzd was RGB with grey content before.

**Rows** (`edit.js`):
- **Flag.** `node tools/review.js flag <26 ids> --by xp-content-author --note "msse-fix-crops-batch7b: …"`, after a `--dry-run`. All 26 moved approved → flagged.
- **Edit.** For each row:
  - rev +1, and `content.mr.tr.rev` = rev where the row has a `tr` (20 rows). `tr.status` is unchanged;
  - one `revisions` entry giving what was wrong, the method (booklet file and page for R), the result, the alt outcome and the old → new size;
  - one appended flagged → draft log entry.
- **Guards.** Each row round-tripped byte for byte. Key, options, stems, hints, explanations, stimulus, packs, difficulty, syllabus and provenance are unchanged. `fig` changed only in d187r4ez94's alt. Each image is referenced by exactly one row.

## Per item

"Row" is the file in `content/<bank>/` and its line. Sizes are W×H in pixels; file sizes are in bytes.

| Bank:id | Row | Image (`img/`) | What was wrong | How | Before → after | Alt |
|---|---|---|---|---|---|---|
| msse-intel:cj8uuz4xje | pss-pyq-2019 L57 | `pss-2019-p2-both-q74.png` | "Question figure" heading sliced at the top | R, eng_p2A.pdf (PSS 2019 P2 English) p23 | 1125×542 (44125) → 1076×576 (52111) | unchanged |
| msse-intel:1n3siof5t4 | pss-pyq-2022 L36 | `pss-2022-p2-both-q52.png` | (1)–(4) labels sliced at the bottom | R, 0522_VIII_English_II_A.pdf p10 | 977×476 (15739) → 977×499 (27971) | unchanged |
| msse-intel:7npaex9nna | pss-pyq-2023 L43 | `pss-2023-p2-both-q58.png` | three triangle apexes cut at the top | R, CCC_0522_VIII_English-II_A.pdf p12 | 800×188 (7794) → 775×194 (14234) | unchanged |
| msse-intel:7m2555v1tv | pup-pyq-2021 L47 | `pup-2021-p2-both-q68.png` | circle bottom cut; apex at the top edge | R, CCC_0502_V-std_2021_A.pdf p14 | 351×252 (5337) → 346×276 (9039) | unchanged |
| msse-intel:zhzli130g3 | pup-pyq-2021 L52 | `pup-2021-p2-both-q73.png` | all four circles cut top and bottom | R, same booklet p15 | 1161×107 (5589) → 1155×140 (12066) | unchanged |
| msse-intel:rb60t3hxca | pup-pyq-2024 L12 | `pup-2024-p2-both-q39.png` | Dance circle top cut; last letters of four stem lines down the left edge | R, CCC_0502_V_English-II_A.pdf p9 | 657×349 (11851) → 596×366 (18291) | unchanged |
| msse-intel:ejbn17fmzd | pup-pyq-2025 L27 | `pup-2025-p2-both-q45.png` | circle top cut | R, CCC_0502_V_English_II_25_A.pdf p11 | 215×192 RGB (11065) → 210×208 L (9794) | unchanged |
| msse-intel:pinn3hjzjq | ups-pyq-2026 L1 (set) | `ups-2026-p2-both-set-venn.png` | rectangle's top-right corner cut off at the top; circle top and triangle corner on the edges | R, CCC_0122_7th_Marathi-II-26_-_A.pdf p8 | 367×244 (7176) → 412×337 (16224) | unchanged (re-checked region by region, see notes) |
| msse-intel:trux7r9qy3 | pse-pyq-2026 L29 | `pse-2026-p2-both-q50.png` | "36" circle on the last row, no margin | O: render (p11 of the English booklet) shows no ink below, so white rows only | 341×313 (7566) → 322×332 (7517) | unchanged |
| msse-intel:34qpcqqo5s | pup-pyq-2018 L30 | `pup-2018-p2-both-q50.png` | printed "50."; option (4)'s bottom side cut | R, eng_p2A.pdf (PUP 2018 P2 English) p20, scanned rasters | 1087×772 (44912) → 947×762 (56757) | unchanged ("Question Figure" label kept, as in 7a) |
| msse-intel:d187r4ez94 | pup-pyq-2024 L52 | `pup-2024-p2-mr-q49.png` | printed "49.", the two Marathi stem lines and the printed symbol options (all typed); table's top rule cut | R, CCC_0102_V_Marathi-II_A.pdf p19 | 1387×369 (25014) → 1241×152 (12468) | **changed:** "पर्याय: (1) … (4) …" dropped; the alt now describes the table only |
| msse-intel:3619sbjxxl | pup-pyq-2021 L30 | `pup-2021-p2-both-q51.png` | stem descender fragments on row 0 | O, keep rows 5+ | 1032×240 (14573) → 1021×233 (14474) | unchanged |
| msse-intel:vcorwvmuc8 | pup-pyq-2023 L16 | `pup-2023-p2-both-q40.png` | stem descender fragments on row 0 | O, keep rows 5+ | 1102×212 (11051) → 886×225 (10984) | unchanged |
| msse-math:mdzromc36k | pss-pyq-2024 L29 | `pss-2024-p1-both-q54.png` | denominator 8 of "−3/8" cut | R, CCC_0511_VIII_English-I_A.pdf p12 (second keep box around the fraction only, since the text options start 2 px below it) | 1173×120 (2726) → 1167×142 (5699) | unchanged |
| msse-math:a0y3jwj82v | pss-pyq-2024 L34 | `pss-2024-p1-both-q59.png` | arrowheads at B and D cut | R, same booklet p13 | 418×361 (7418) → 433×351 (13537) | unchanged |
| msse-math:eb8dms2ikj | pss-pyq-2024 L47 | `pss-2024-p1-both-q72.png` | stem descenders across the top; F at x 0 | O: render (p15) shows nothing left of F, so descenders painted out and white columns added | 489×285 (3415) → 495×285 (3335) | unchanged |
| msse-math:4n7j87n1st | pss-pyq-2025 L43 | `pss-2025-p1-both-q67.png` | label A and the line's left arrowhead cut | R, CCC_0511_VIII_English_I_A.pdf p14 | 585×303 (6263) → 607×295 (10560) | unchanged |
| msse-math:7hpg6exdum | pup-pyq-2021 L22 | `pup-2021-p1-both-q46.png` | option (2)'s circle top cut; stem fraction fragment above it | R, CCC_0501_V-std_2021_A.pdf p11 | 1188×312 (13316) → 919×308 (21418) | unchanged |
| msse-math:106nx25h1q | pup-pyq-2023 L1 (set) | `pup-2023-p1-both-set-pict.png` | table top rule cut; "Scale : 1 picture = 10 students" cut at the bottom | R, CCC_0101_V_Marathi-I_A.pdf p20 | 1049×444 (25855) → 1010×476 (44062) | unchanged |
| msse-math:t9e5tahz31 | pup-pyq-2024 L4 | `pup-2024-p1-both-q28.png` | "4 cm" with no bottom margin | O: render (p8 of the English booklet) shows no ink below, so white rows only | 424×408 (4005) → 398×406 (3638) | unchanged |
| msse-math:6cupnkixk2 | ups-pyq-2026 L49 | `ups-2026-p1-both-q72.png` | label C cut at the bottom | R, CCC_0511_7th_English_-P-1_26_A.pdf p15 (second keep box around C, since the next question's text starts beside it) | 316×282 (3242) → 299×297 (4861) | unchanged |
| msse-mr:9hglv2yg8r | ups-pyq-2026 L30 | `ups-2026-p2-en-q1.png` | star's bottom tip cut | R, CCC_0522_7th_English-II-26_A.pdf p2 | 451×295 (6886) → 457×347 (12551) | unchanged |
| msse-mr:wktot8gq9p | pup-pyq-2024 L4 | `pup-2024-p1-mr-q1.png` | top petal "बा" cut | R, CCC_0101_V_Marathi-I_A.pdf (PUP 2024 P1 Marathi) p2 | 450×385 (15673) → 413×408 (24962) | unchanged |
| msse-mr:vlmweduzou | pup-pyq-2024 L54 | `pup-2024-p2-en-q24.png` | stem word "वाक्प्रचाराचा" at the top left; **also the circle's top was cut** (not in the batch-6 note) | R, CCC_0502_V_English-II_A.pdf p6 | 485×392 (8645) → 395×395 (14277) | unchanged |
| msse-mr:dy136w5szr | pup-pyq-2019 L20 | `pup-2019-p1-mr-q17.png` | stem descender fragments (rows 0–6) | O, keep rows 10+ | 1323×152 (7275) → 955×148 (6734) | unchanged |
| msse-en:ejzy9l4t08 | pup-pyq-2019 L34 | `pup-2019-p2-mr-q4.png` | stray fragment at the top right; **also the box's bottom rule was cut** (2 of its 4 rows) | R, mar_p2-A.pdf (PUP 2019 P2 Marathi) p2 | 314×299 (2320) → 308×308 (3543) | unchanged |

**Rev changes.** cj8uuz4xje, pinn3hjzjq, trux7r9qy3, d187r4ez94, 3619sbjxxl, eb8dms2ikj, 4n7j87n1st, 106nx25h1q, 6cupnkixk2 and 9hglv2yg8r went 1→2. rb60t3hxca and vcorwvmuc8 went 3→4. The other 14 went 2→3.

## Checks

- **Restored ink.** For every R item, `crop2.py` found no ink on any keep-rectangle boundary.
  - The restored ink outside the old crop is where the batch-6 note says it should be. For example: cj8uuz4xje 1242 px at the top (the heading), 34qpcqqo5s 40 px at the bottom (option (4)'s side), 106nx25h1q 1978 px at the top and 27 at the bottom, 4n7j87n1st 87 px at the left, a0y3jwj82v 83 px at the right.
  - The only old ink left out is the printed number, stem or stray marks: 34qpcqqo5s "50." (old x 6–54, rows 103–132), d187r4ez94 the "49.", stem and option lines, rb60t3hxca old x 0–13, vlmweduzou old x 0–77, rows 0–20, and ejzy9l4t08 old x 301–310, rows 0–6.
- **Margins.** All 26 installed images have their ink box at exactly 12 px from every edge (`edges.py`), with no ink in the outer 4 px.
- `node tools/validate-content.js --all`: 0 errors. 1 warning, the allowed msse-intel:pruaz9g6bl `pyq-accept`.
- `node tools/figure-crop-check.js`: "697 figure files, 53 wider than 1500 px, 0 warning(s), 0 skipped".
- `git diff --stat`: 26 images, plus one changed line per edited row across 20 content jsonl files. Also this report and the new feedback file.

## Feedback

**New file `reports/content/feedback/msse-fix-crops-batch7b.jsonl`:**
- 26 `fixed` rows, author → reviewer, one per id. They cite `msse-fix-crops-batch6.jsonl` line 14, or `msse-fix-crops-batch7.jsonl` line 31 for the two deferrals.
- 1 `fixed` row on msse-intel:p760ar7clk (to operator), saying touch-ups line 26 is already answered by touch-ups line 30.
- `batch:msse-fix-crops-batch7b:skipped` (to operator, `fixed`): lists the three retired items.
- `batch:msse-fix-crops-batch7b:renderer` (to operator, `open`): the render4 patch.

**Open lines elsewhere on these ids:** no line is addressed to the author.
- `msse-pyq-old-2023.jsonl` line 177 (7npaex9nna) and `msse-pyq-old-2024.jsonl` line 126 (mentions rb60t3hxca) are to the solver, about hints. This crop does not touch them.
- `msse-fix-crops-batch7.jsonl` line 31 and `msse-fix-touchups-3.jsonl` line 26 are to the operator. They are answered by this batch's rows and were not edited.

## Notes for the solver and reviewer

- **Re-review is image-only** for 25 of the 26. d187r4ez94 also has the shorter alt.
  - None of the keys depends on anything removed. Everything removed is either typed in the row (d187r4ez94's stem and options) or is booklet text: question numbers, stem fragments, and the "12/60" fraction fragment above 7hpg6exdum.
- **pinn3hjzjq (UPS 2026 Venn, a set stimulus).** The new image is the booklet's figure. The old crop matched it poorly (it was cut through the rectangle's corner, and its proportions differ slightly), so please compare the regions once.
  - I re-checked the alt region by region against the new image. 9 is inside the circle, right of the triangle and below the rectangle; 3 is inside all three shapes; 7 is in the rectangle and triangle but outside the circle; 5 and 8 are in the rectangle only; 4 is in the circle and rectangle only; 1 and 2 are in the triangle only. The alt still holds.
- **34qpcqqo5s.** Option (4)'s bottom side is now whole. Thick vs thin strokes are the booklet's scan pixels, unchanged.
- **d187r4ez94.** This row has only `content.en`, Marathi text, and no `tr`. The image is now just the two-row symbol table, and the stem types the same table as a line of text.
- **Two cuts the batch-6 note missed.** vlmweduzou's circle top was cut, and ejzy9l4t08's box bottom rule was cut. Both are now whole.
- **Release step.** content-dist is not rebuilt. Run `node tools/build-content.js` after promotion.
