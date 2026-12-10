# msse-fix-touchups-3b (round 3, part B): author report

- **Author:** xp-content-author, 2026-12-11.
- **Branch:** `msse-fix-touchups-3b` from `origin/msse-fix-touchups-3` (d46afef0).
- **Sources:** `reports/content/2026-12-11-set-figures-review.md` and its 10 feedback lines (`reports/content/feedback/set-figures-review.jsonl`, read from the main checkout because the file is not on any origin branch yet), plus row 6 of `reports/content/feedback/msse-fix-touchups-3.jsonl` (PSS 2022 P2 siblings of q66).
- **Outcome:** 16 items changed (13 msse-intel, 3 msse-en), all flagged first. 1 finding disputed (msse-math:heoq8ixvky). 2 closed without change (msse-en:3q83v8kysp as printed; msse-intel:p2qrx0n023 skipped per brief). 1 new out-of-scope finding left open (msse-intel:p760ar7clk, q34).

## Method

- **Flag:** `node <worktree>/tools/review.js flag … --by xp-content-author --note "Touch-ups round 3b …"`, dry run first. Two runs: 13 items, then 3 more PSS 2022 siblings found while checking row 6. 16 moved approved → flagged, 0 refused.
- **Per item:** `rev` +1; `content.mr.tr.rev` = rev where a `tr` block exists (`tr.status` unchanged; no Marathi text changed this round); one `revisions` entry; `review.status` flagged → draft with one log entry after the flag entry. Scripts `%TEMP%\touchups3b\edit.js` and `edit2.js` (dry run, then `--write`) checked JSON round-trip, the round's own flag entry, exact anchor counts, and that key, options, packs, difficulty, syllabus, provenance, set, stem, hint, `tr.status` and every `fig` field other than the one named stayed the same.
- **Not changed:** keys, options, `optionMarks`, `fixedOrder`, stems, hints, levels, toughness, provenance, `content/_pyq-keys/*`, content-dist, review logs (only appended by the tools/scripts above). No `resetProgress` (no key, option or order change).
- **Renderer:** round 3's `render3.py` (pdftoppm is still refused), wrapped by `%TEMP%\touchups3b\render4.py`. The wrapper loads render3's source unchanged and adds three things:
  - image XObjects (DCT/Flate; Gray/RGB/CMYK/ICC/Indexed; ImageMask), drawn axis-aligned;
  - simple (non-CID) CFF fonts, via the font's own encoding or the PDF `/Differences` plus CFF standard strings 0–91. This was needed for the PUP 2023 triangle-with-line symbol (MMBinary font): render3 left it undrawn and logged `simple-cff-font`. With render4 no notes were logged on any page used;
  - a placement printout for each image.
- **Rendering and cropping:** 200 dpi, as at import. Cropping used round 3's `crop.py`: the ink box inside a search box in PDF points, with zero ink on the search window's edges, grown by 12 px; foreign ink in the margin is painted white and reported. For figures that are a single placed raster, `make_raster.py` resamples the native image to 200 dpi for its placed size (optional native-pixel mask) and cuts to ink + 12 px.
- **Fidelity:** `align3.py` searches each old crop inside the fresh 3× render over integer and 1/3-px offsets. The old crop is first trimmed to its ink columns, so wider old crops still align. Results are in the tables. Difference images (`diff3.py`, `diffviz.py`) show antialiased edges only, unless noted.

## Booklets used (all HTTP 200, re-downloaded into their own empty folders under `%TEMP%\touchups3b\`)

| Booklet | Bytes | SHA-256 | Used for |
|---|---|---|---|
| `Feb_2023/PUP_5th/Marathi/Paper_2/CCC_0102_V_Marathi-II_A.pdf` | 2,053,912 | `bd25d131…3c750` | vyrzqbmm5k (page 18) |
| `Feb_2025/PUP_5th/Marathi/Paper_2/CCC_0102_V_Marathi_II_25_A.pdf` | 1,734,813 | `01560271…93cba` | id6m1avzq7 (page 22) |
| `Feb_2025/PUP_5th/English/Paper_1/CCC_0501_V_English_P_1_25_A.pdf` | 1,107,086 | `e72cdd68…c40cb` | uzv6hzwve3 (page 7, image obj 16) |
| `Feb_2024/PUP_5th/Marathi/Paper_2/CCC_0102_V_Marathi-II_A.pdf` | 1,739,247 | `83b60547…f0989` | 3q83v8kysp check (page 2, image obj 5) |
| `Feb_2024/PSS_8th/English/Paper_1/CCC_0511_VIII_English-I_A.pdf` | 1,210,228 | `692acfeb…4137e` | heoq8ixvky check (page 12) |
| `Jul_2022/PSS_8th/English/Paper_2/0522_VIII_English_II_A.pdf` (round 3's copy) | 701,386 | `1560aa28…6d8b` | PSS 2022 siblings (pages 6, 8, 12, 13, 15) |

## Items changed

### FIX-crop

| # | Item | File:line | rev | Image | Before | After | Booklet / page | Fidelity |
|---|---|---|---|---|---|---|---|---|
| 1 | msse-intel:df3wa44z2m (PUP 2026 P2 mr Q48-49 set) | `content/msse-intel/pup-pyq-2026.jsonl:3` | 1→2 | `img/pup-2026-p2-mr-set-mr-table.png` | 1593×298, 20,468 B: printed heading 'प्रश्न क्र. 48 व 49 साठी सूचना –' and the instruction line above the table | 1054×198, 7,670 B: table only, top rule to bottom rule, 12 px margin (the English twin is 1054×147); 83 px of the instruction line's matras in the top margin painted white | none needed: the same pixels, cut (the table was whole) | identical pixels |
| 2 | msse-intel:vyrzqbmm5k (PUP 2023 P2 Q48-49 set) | `content/msse-intel/pup-pyq-2023.jsonl:1` | 1→2 | `img/pup-2023-p2-both-set-code.png` | 1031×131, 7,876 B: bottom rule cut, vertical rules ran off the bottom | 1002×157, 13,563 B: whole table, four rules, 12 px margin | PUP 2023 P2, page 18 (English facing page); table at x 119.8–471.5, y 705.6–753.1 pt | mean 4.7/255 |
| 3 | msse-intel:id6m1avzq7 (PUP 2025 P2 Q53-54 set) | `content/msse-intel/pup-pyq-2025.jsonl:6` | 1→2 | `img/pup-2025-p2-both-set-table.png` | 1177×116, 6,510 B: top rule cut, about 180 px empty band on the right | 974×149, 11,114 B: whole table, 12 px margin on every side; 56 px of the instruction line's descenders in the top margin painted white | PUP 2025 P2, page 22; rules at y 726.28 / 706.05 / 682.06 pt | mean 12.9/255, see note |
| 4 | msse-en:uzv6hzwve3 (PUP 2025 P1 en Q24-25 set) | `content/msse-en/pup-pyq-2025.jsonl:4` | 1→2 | `img/pup-2025-p1-en-set-en-pict.png` | 813×995, 425,371 B: top cut through the torn border; black tab with a white '16' bottom-left | 759×1010, 436,002 B: torn border whole on all sides; the '16' tab painted white | PUP 2025 P1 en, page 7: one raster 1510×1755 placed at x 110.53–428.28, y 378.93–748.24 pt | mean 2.2/255 (same raster) |

- **id6m1avzq7 (row 3) note:** the high mean comes from the cell text, which sits about 6 px (2 pt) lower relative to the rules in the old crop than in the new one. The new render agrees with the PDF's own coordinates: 'Numbers' baseline 711.60 pt, size 13; cap top lands 16 px below the top rule, as computed. The rules and the symbols' horizontal positions agree. The import may have used another printing of this page. Every cell's content is the same.
- **uzv6hzwve3 (row 4) note:** the '16' is inside MSCE's raster, on a black tab below the picture's bottom border: a page number scanned with the picture from its source, not part of the scene. The masked area is native pixels x 135–191, y 1697–1754, below the border line; 1,689 ink pixels painted white. Nothing in the scene was touched (see the zoom check in scratch `z-16b.png`).

### PSS 2022 Paper 2 siblings of q66 (msse-fix-touchups-3.jsonl row 6)

I opened all 19 PSS 2022 P2 figure files.
- **Cut 'Question Figure:' heading (eight):** q31, q41, q42, q60, q67, q73, q74, q75; q73 also had its (1)–(4) labels cut.
- **Clean:** q27, q39, q45, q52, q57, q64, set-venn, set-cubes, set-pyramid.
- **Different fault:** q34 is cut at the right edge; see "Left open" below.

The eight were re-cut as q66 was. Each new crop has the headings, the question figure(s), the four answer figures and the labels whole, with a 12 px margin. There is no question number, stem or rule, and nothing was painted white. All alts still match; they do not mention the headings.

| Item | File:line | rev | Image | Before | After | Page | Fidelity |
|---|---|---|---|---|---|---|---|
| msse-intel:4jhugb2nbl (Q31) | `pss-pyq-2022.jsonl:10` | 2→3 | `pss-2022-p2-both-q31.png` | 764×452, 23,594 B ('Question Figure:' cut) | 722×482, 39,322 B | 6 | 4.2/255 |
| msse-intel:to1yqk2nlt (Q41) | `:22` | 1→2 | `pss-2022-p2-both-q41.png` | 1244×297, 31,929 B | 1238×334, 63,615 B | 8 | 4.4/255 (stroke-width edges) |
| msse-intel:vc4u07rjyz (Q42) | `:23` | 2→3 | `pss-2022-p2-both-q42.png` | 1244×297, 24,612 B | 1237×335, 49,090 B | 8 | 3.4/255 |
| msse-intel:2jxkn65fuz (Q60) | `:46` | 2→3 | `pss-2022-p2-both-q60.png` | 1244×285, 15,050 B | 1240×325, 33,223 B | 12 | 3.3/255 |
| msse-intel:3zwe407njj (Q67) | `:53` | 1→2 | `pss-2022-p2-both-q67.png` | 1244×285, 14,111 B | 1240×322, 29,373 B | 13 | 3.0/255 |
| msse-intel:8h8gx56n7o (Q73) | `:59` | 1→2 | `pss-2022-p2-both-q73.png` | 1102×356, 18,102 B (labels cut too) | 1095×418, 36,892 B | 15 | 2.1/255 |
| msse-intel:q953e39x8c (Q74) | `:60` | 1→2 | `pss-2022-p2-both-q74.png` | 1244×274, 17,339 B | 1240×311, 31,814 B | 15 | 2.9/255 |
| msse-intel:8u7hgqclvr (Q75) | `:61` | 1→2 | `pss-2022-p2-both-q75.png` | 1244×274, 27,542 B | 1239×315, 50,303 B | 15 | 3.8/255 |

All files are under `content/msse-intel/`.

### FIX-alt

1. **msse-intel:oppr15yc23** (PSS 2022 P2 Q53-54 Venn), `content/msse-intel/pss-pyq-2022.jsonl:1`, rev 1→2. Image unchanged.
   - **Before (tail):** "A number of boys is written in each part; one number in the circle sits outside both the triangle and the hexagon."
   - **After (tail):** "Dabang Delhi only: 7 and 2. Dabang Delhi and U Mumba only: 8. All three: 5. Dabang Delhi and Puneri Paltan only: 6. U Mumba only: 9 and 11. U Mumba and Puneri Paltan only: 7. Puneri Paltan only: 5 and 4."
   - **Checked on the image enlarged 4×:** the 2 is above the triangle's top edge and left of the hexagon; the 11 is left of the hexagon's lower-left edge. The reviewer's reading is confirmed.
   - **Keys follow from the regions:** Q53 = 8 + 6 + 7 = 21; Q54 = 9 + 20 + 9 = 38.
2. **msse-intel:n9n3w6od7b** (PSS 2022 P2 Q61-62 cube stack), `pss-pyq-2022.jsonl:2`, rev 2→3. Image unchanged.
   - **Before:** "A solid stack … Front two rows: 4 cubes high, except the third and fourth columns from the left, which rise to 6 cubes as a tower 2 cubes wide and 2 deep. Middle two rows: 6 cubes high across all six columns. Back two rows: the four left columns 6 cubes high, the two right columns 4 cubes high. Each column reads as solid from the ground up."
   - **After:** "A stack of equal cubes drawn in perspective from the front right, on a square base 6 cubes wide and 6 cubes deep. Across the front is a block 4 cubes high, with a tower 2 cubes wide and 2 cubes deep rising from the middle of its front edge to 6 cubes high. Behind the front block the stack is 6 cubes high, except a lower step, 4 cubes high, at the back right corner."
   - **What changed:** per-row heights and "solid from the ground up" are gone, as the reviewer asked. The children's explanations still give the full reading.
3. **msse-intel:vyrzqbmm5k** alt (alongside the crop in row 2 of the FIX-crop table):
   - 'square with cross' → 'square with a plus' (both times), as the reviewer asked;
   - also 'circle with cross' → 'circle with a plus' (both times). The symbol is ⊕, and this bank's alts use 'circle with a cross' for ⊗ (id6m1avzq7), so the old wording was ambiguous the same way;
   - `notes` likewise: "⊞ (square with a plus), ⊕ (circle with a plus)".

### Text nit

- **msse-en:5h876q60cu** (PSS 2018 P1 Q22-23 inbox), `content/msse-en/pss-pyq-2018.jsonl:5`, rev 2→3.
  - **Change:** `content.en.stimulus` '"Bharat Dage"' → '"Bharat Daga"' (×2).
  - **Evidence:** the screenshot reads "Bharat Daga" in rows 1 and 14 (checked in the PNG).
- **msse-en:c2w3gtectq** (its Q23 child, key 6), same file line 27, rev 2→3.
  - **Change:** the explanation's "Bharat Dage (birthday happiness)" → "Bharat Daga (birthday happiness)".
  - **Why this item too:** it was the only other "Dage" in `content/`. Flagged with the set.

## Not changed

### msse-math:heoq8ixvky (PSS 2024 P1 Q50): disputed

The brief asked me to put the English booklet wording in `content.en.stem`. I did not, and recorded a dispute instead (msse-fix-touchups-3.jsonl row 16). The reasons:

1. **It is a single-medium row by design.**
   - It is the **Marathi-medium** Q50: `provenance.pyq.shift: "marathi-medium"`.
   - Its notes say "Printed in Marathi only … content.en holds the Marathi text". This is the bank's single-language pattern, used by about 1,270 msse/csat rows.
   - `core/pyq.js` `otherMedium()` keeps a shift item out of practice for the other medium. The English-medium paper is built from its own shift plus the shared rows.
   - So English-medium students are not served this row. The reviewer read the raw field, not what is served.
2. **The English-medium Q50 already exists, and it is cancelled.**
   - It is its own row: `msse-math:8y5wb5p65d` (`pss-pyq-2024.jsonl:51`, shift english-medium, retired).
   - I re-downloaded the English booklet (`CCC_0511_VIII_English-I_A.pdf`, page 12). Its Q50 reads "By what percentage the present girl’s attendance is more than the present boy’s attendance?" and names no standard.
   - MSCE cancelled that question in the English-medium final key (printed *).
   - Copying it into heoq8ixvky would put a cancelled, ambiguous question under key 10.
3. **The siblings are fine.**
   - Q51 (`jcxoyhyhjt`) has the English text in `en` and the Marathi in `mr`.
   - The set row (`f9gw91eua6`) has both stimuli.
   - Neither has the problem.

If the owner still wants English shown for the Marathi-medium row, that would be our translation, not booklet text, and needs a policy call.

### msse-en:3q83v8kysp (PUP 2024 P2 advert): as printed

- **What the booklet shows:** PUP 2024 P2 page 2. The advert is one raster (1203×800, placed at x 174.73–463.45, y 241.21–433.21 pt). The cloud is cut at the raster's own left edge, and there is no box border beside it.
- **The current crop:** it has about 15 px of white to the left of its first ink, so it cuts nothing (alignment against the raster: mean 4.2/255). A full-raster re-cut would add about 2 px.
- **Result:** not flagged; feedback row closed `wontfix` (as printed).

### msse-intel:p2qrx0n023

- Skipped per the brief (the heading is as printed). Closed as `wontfix`, no note added.

## Left open (out of scope)

- **msse-intel:p760ar7clk** (PSS 2022 P2 Q34, symbol series): `img/pss-2022-p2-both-q34.png` is cut at its **right** edge, and answer figure (4)'s last half-disc is sliced. The booklet (page 7) is whole.
- **Why not fixed here:** it is not a heading cut, so it is outside this brief's go-ahead, and I did not flag it.
- **Logged:** row 26, `open`, to the operator.

## Checks

- **`node tools/validate-content.js --all`:** 0 errors; the only warning is the known `msse-intel:pruaz9g6bl` `pyq-accept`.
- **`node tools/validate-content.js msse-intel msse-en msse-math --strict --base origin/msse-fix-touchups-3`:**
  - 0 errors, the same 1 warning;
  - drafts: msse-intel 16 (round 3's 3 + this round's 13), msse-en 3 (this round).
- **`node tools/figure-crop-check.js`:** 697 figure files, 53 wider than 1500 px, 0 warnings, 0 skipped. That is one fewer wide file than round 3 because the Marathi table went from 1593 to 1054 px.
- **Visual check:** I opened every new PNG.
- **Image use:** each image is used by exactly one row (grep over `content/`).
- **Keys:** no key, option or stem changed.
  - Venn keys recomputed from the image: 21 and 38.
  - Inbox attachment count recomputed from the screenshot: 6 paper clips.

## Feedback

All rows were appended to `reports/content/feedback/msse-fix-touchups-3.jsonl` (rows 7–26); existing lines were not edited.
- **Rows that close set-figures-review lines 1–10:** each carries `re: ["set-figures-review.jsonl line N"]`.
  - `fixed`: lines 1, 2, 3, 4, 6, 7, 8;
  - `wontfix`: lines 5 (as printed) and 9 (skipped per brief);
  - `disputed`: line 10.
  - They live in this file because `set-figures-review.jsonl` is not on any branch I can append to (it exists only uncommitted in the main checkout). The operator can copy rows 7–16 there when that file is committed.
- **Rows 17–24:** one `fixed` row per PSS 2022 sibling.
- **Row 25:** closes round 3's row 6.
- **Row 26:** the q34 finding, `open`.
- **Marathi proofread queue:** nothing new (no Marathi text changed).

## For the reviewer

1. **Images:** please open the 12 new PNGs. Check especially:
   - the '16' mask (uzv6hzwve3, bottom-left corner);
   - the Marathi table crop (df3wa44z2m);
   - the PUP 2023 table's triangle-with-line symbol, now drawn by render4.
2. **Alts:** oppr15yc23 and n9n3w6od7b. Is the n9n3w6od7b wording enough for a screen-reader user without giving Q62 away?
3. **Disputed item:** heoq8ixvky above.
4. **Release step:** content-dist is not rebuilt. Run `node tools/build-content.js` after promotion.
