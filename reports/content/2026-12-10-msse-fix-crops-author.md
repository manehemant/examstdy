# 2017 PSS Paper 2 figure crops (tester B4): stopped, source page not on this PC

- **Author:** xp-content-author, 2026-12-10
- **Worktree / branch:** `.claude/worktrees/crops`, `msse-fix-crops-2017` (base 7d993638)
- **Finding addressed:** B4 in `reports/test/2026-12-09-msse-pyq-1721-ea50bca5.md` (on origin/msse-pyq-1721-release)
- **Scratch:** `%TEMP%\crops\` (`dims.py`, `rows.py`, `extent.py`: read-only measurements)

## Result: no image changed

The brief says to re-crop from the source booklet page and to stop if that page can't be found on this PC. It can't be found, so I stopped. No PNG and no item JSON was changed.

**Source needed:** MSCE PSS Std 8, 26 Feb 2017, Paper 2, Marathi medium, set A, booklet `0122-A.pdf`. The items' provenance gives it as `https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2017/PSS_8th/Marathi/Paper_2/0122-A.pdf`.

**Where I looked:**
- `tools/`: no crop or page-render script. Nothing mentions `pss-2017` or `crop`.
- The 2017 import and review reports (`reports/content/*2017*`, solver, factcheck, spot checks). They name the booklet URL but no local copy or page render. The only local booklet is `%TEMP%\pyq-spot\dl\0502-A.pdf`, which is PUP Class 5 English Paper 2, a different booklet.
- `%TEMP%` (whole tree): no `0122*`. The only PDF is that 0502-A. No page renders of this paper, only built copies of the same crops (`satprep-routes-*`, `satprep-msse-real-*`) and solver copies of q71/q72 (`%TEMP%\solve2-2017-recheck\`).
- `C:\tmp` and the repo: no PDFs.

**To proceed, one of these:**
1. Allow downloading the official booklet into `%TEMP%\crops\dl\` and rendering pages 1:1 with the existing crops (the crops are 1,564 px wide, so about 200 dpi on A4). Then I re-crop q64 with a proper margin and the rest from the page.
2. Allow trimming the existing PNGs. This fixes every case below except q64. The trim only removes pieces of neighbouring questions, never part of the question's own figure. It isn't a re-crop from source, so I haven't done it without a go-ahead.

## What the two reported images actually show

| Image | Size (w×h) | Problem (measured ink per pixel row) | Fix | Source needed? |
|---|---|---|---|---|
| `msse-intel/img/pss-2017-p2-mr-q71.png` | 1564×492 | Rows 0–2 hold the bottoms of the previous question's "(3)" and "(4)" option labels: 4 ink px per row, then blank from row 3. Q71's own content (the Q71/72 instructions, the question figure, answer figures (1)–(4)) is complete. | Remove those rows. Trim the top 3 rows plus a white margin: 1564×~489. | No (a trim fixes it) |
| `msse-intel/img/pss-2017-p2-mr-q57.png` | 1428×594 | Rows 585–587 are a full-width line (1,301 px), with 6 px of verticals below it to the bottom edge. That is the top of the next notice box (the Q57/58 instruction box), which belongs to the next block. Q57's figure, mirror line, answer boxes and labels (1)–(4) are complete above row 585. | Trim the bottom from row ~580: 1428×~580. | No |

Neither defect cuts off any of the question's own figure. Each crop has a strip of the neighbouring question at its edge. Removing it doesn't change what the figure shows, so the **alt text is unaffected** for both items:
- msse-intel:drqhiawoco (Q57). Its alt describes the question figure, the mirror and answer figures 1–4, all present.
- msse-intel:0clu08tjc1 (Q71; line 47 of `content/msse-intel/pss-pyq-2017.jsonl`). Same: the alt still matches.

**No JSON edit is needed** for either item, so no flag is needed.

## Siblings checked (same paper, every `pss-2017-p2-*` figure)

For each image I measured the ink in the outer two rows and columns, and opened the flagged ones plus q62, q68, q72 and q73.

| Image | w×h | Edge ink | Verdict |
|---|---|---|---|
| msse-intel q32 | 1564×354 | none | ok |
| msse-intel q40 | 1564×702 | none | ok |
| msse-intel q43 | 1564×660 | none | ok |
| msse-intel q51 | 1564×353 | none | ok |
| msse-intel **q56** | 1564×674 | top rows 0–5 | **Same problem:** the bottom edge of the previous notice box (a 1,201 px line at rows 3–5) sits above "56." Trim the top 6 rows. |
| msse-intel **q57** | 1428×594 | bottom | reported (above) |
| msse-intel **q58** | 1564×654 | bottom rows ~648–653 | **Same problem:** the tops of the next question's "3" and "4" labels at the bottom edge. Trim ~10 rows. |
| msse-intel **q61** | 1564×589 | top rows 0–5 | **Same problem:** the notice-box bottom edge, as in q56. Trim 6 rows. |
| msse-intel q62 | 1564×784 | none | ok |
| msse-intel **q64** | 1564×361 | top rows 0–1: 547 px | **Clipped figure:** the top edges of the four number boxes lie on rows 0–1 with no margin. The box tops may be thinned or partly cut. This one needs the source page to add a top margin. A trim can't fix it. The numbers and "?" are intact, so the meaning and alt are unchanged. |
| msse-intel q68 | 1564×719 | none | ok |
| msse-intel **q69** | 1564×429 | top rows 0–5 | **Same problem:** the notice-box bottom edge. Trim 6 rows. |
| msse-intel q71 | 1564×492 | top | reported (above) |
| msse-intel q72–q75 | 1564×435 / 926 / 917 / 444 | none | ok |
| msse-en q2, q4, q13, q21, set-en-advert | 1394×627, 1394×715, 1564×1250, 1564×1104, 1360×1155 | none | ok |

**English-medium twins:** none exist. There is no 2017 PSS English-medium Paper 2 in the bank. No item cites `PSS_8th/English/Paper_2` for 2017, the review notes the 2017 `en` text is "P1 English medium or P2 Marathi medium", and the tester's past-papers check shows English medium has no 2017 P2. All 48 2017 P2 Intelligence items are `marathi-medium`. The five `msse-en/img/pss-2017-p2-mr-*` figures are from the English-language section of the same Marathi booklet, and all are clean.

Every sibling fix is again a removal of neighbour pieces, with no alt-text change, except q64, which needs the source.

## Phone readability (no UI change; widths only)

At 360 px the figure box is 276 px wide.

| Image | Width now | Scale now | Horizontal ink extent | Width after a tight side crop (12 px margins) | Gain |
|---|---|---|---|---|---|
| q64 | 1564 | 0.176 | x 116–1255 | ~1164 | ×1.34; ~×1.47 if the strip were the boxes only (x ~215–1255, without "64." and the printed options) |
| q57 | 1428 | 0.193 | x 64–1364 | ~1325 | ×1.08 |
| q71 | 1564 | 0.176 | x 112–1407 | ~1320 | ×1.18 |

A tighter crop would help only a little:
- **q64:** the printed numbers would go from ~5 px to ~7 px. That's still small, but the stem already gives the numbers as text.
- **q57:** the mirror letters would go from ~7 px to ~7.5 px, because the four answer boxes fill the width. Only splitting the strip (question figure above, answers in two rows) or a tap-to-enlarge in the UI would make a real difference. Both are outside this task.

Most 2017 P2 crops are full page-column width (1,564 px), so a uniform side trim would gain about ×1.1–1.3 across the paper.

## Round 2: re-cropped from the official booklet (operator's option 1)

### Result

I re-cropped all seven images from the official booklet: q56, q57, q58, q61, q64, q69 and q71. Each now has a small clean margin. No neighbour strips remain and nothing is clipped. File names are unchanged. No item JSON, alt text, UI code or `_pyq-keys` file was touched. `node tools/validate-content.js msse-intel` gives 0 errors, and the 4 warnings are the existing `pyq-accept` ones (2018, 2021, 2022, 2023).

**One correction to round 1, about q64.** The old q64 crop was missing more than the box tops: **the whole top row of numbers (7, 4, 1, 7) was cut off.** Round 1 said the numbers were intact, and that was wrong. The new crop shows them again. This adds a row of numbers to what the image shows, but the item already gives them in two places, and both now match the image:
- The alt text ("box 20 with 7 above … box ? with 7 above").
- The stem's text listing ("7, 4, 2, 5 → 20 …").

So no alt or stem change is needed. Before this crop, the image disagreed with its own alt text. I went ahead because the change makes the image match the item's text rather than changing what the item says. If the operator reads the stop rule more strictly, reverting `pss-2017-p2-mr-q64.png` alone undoes it.

**Two more corrections to round 1:**
- The line at the bottom of the old q57 crop is the top of the **Space for Rough Work box**. It isn't the Q57/58 notice box.
- The "notice-box bottom edge" at the top of q56, q61 and q69 is the bottom of the **page-header alphabet box** (अक्षरमाला : ABCDE …).

Neither changes the fix.

### Source

- **URL:** `https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2017/PSS_8th/Marathi/Paper_2/0122-A.pdf` (the address in the items' provenance). It returned HTTP 200, `application/pdf`, 18,676,123 bytes.
- **SHA-256:** `0bea0f2ec44da2c21182ab880e8708b2f95e334b32bb54f671ad91733bfe8dda`
- **Saved as:** `%TEMP%\crops\dl\0122-A.pdf`, a new folder holding nothing else. All Python was run with `-I`, and the scripts live in `%TEMP%\crops\`.
- **Right booklet:** yes. It has 32 pages, with the alphabet header "अक्षरमाला : ABCDE …" and questions 56–73 on pages 23–29 in the printed order. Each old crop matches the render at its position: the mean absolute grey difference is 0.8 to 4.0 out of 255.
- **Pages used:** 23 (q56, q57), 24 (q58), 25 (q61), 26 (q64) and 28 (q69, q71).

### How the pages were rendered

The PC has no PDF renderer: no PyMuPDF, pdfium, poppler or pdf.js. So I wrote a small renderer, `%TEMP%\crops\render2.py`, using only the standard library plus Pillow and numpy.

- **What it handles:** these pages are scanned raster strips (JPEG image XObjects) plus filled vector outlines (the converted fonts and the circles). It places every image by its transform and fills paths with the PDF nonzero or even-odd rule. It works at 3× and downsamples to **200 dpi (1,700 × 2,200 px per page)**, the same scale as the old crops: q58's boxes measure 235 px in both.
- **What it doesn't draw:** text-show operators, which it reports instead. On these pages they are the footer, four stray glyphs on page 24 and the Q70 grid numbers on page 28 (y ≈ 867–1,153 px). Their positions show that none of them falls inside any new crop box.
- **Clipping:** it ignores clipping. Comparing against the old crops showed no extra ink inside any box apart from q64's restored row, so ignoring it changed nothing visible.

### Crops (page px at 200 dpi; box = left, top, right, bottom, end exclusive)

| Image | Page | New box | Before (w×h) | After (w×h) | Removed / added |
|---|---|---|---|---|---|
| q56 | 23 | 189, 306, 1503, 975 | 1564×674 | 1314×669 | removed: bottom edge of the alphabet box (rows 297–302) |
| q57 | 23 | 189, 1075, 1504, 1660 | 1428×594 | 1315×585 | removed: top of the rough-work box (rows 1663–1671) |
| q58 | 24 | 189, 319, 1503, 922 | 1564×654 | 1314×603 | removed: the stray "3"/"4" glyph tops (rows 957–964) |
| q61 | 25 | 189, 306, 1329, 876 | 1564×589 | 1140×570 | removed: bottom edge of the alphabet box |
| q64 | 26 | 189, 894, 1353, 1259 | 1564×361 | 1164×365 | **added: top-row numbers 7, 4, 1, 7 (rows 906–930) and the box tops (row 937)** |
| q69 | 28 | 189, 306, 1507, 712 | 1564×429 | 1318×406 | removed: bottom edge of the alphabet box |
| q71 | 28 | 186, 1175, 1504, 1639 | 1564×492 | 1318×464 | removed: bottoms of Q70's "(3)"/"(4)" (rows 1169–1171) |

**Margin rule:** 12 px around the question's ink (grey < 160), pulled in where needed to stay at least 4 px clear of neighbouring ink. Where the gap to the neighbour is small, the top margin is 6–11 px: q56 has 6 px at top and bottom, q61 and q69 have 6–7 px at the top, and q71 has 9 px.

**Content kept:** each crop holds the same content as before, including:
- the question number and, where the old crop had it, the printed stem line (q56, q61, q69);
- the Q71/72 instruction lines (q71);
- the option lines (q61, q64).

The sides are now 12 px from the ink instead of full column width, so each figure shows larger on a phone: about ×1.19 for q56, q58, q69 and q71, ×1.09 for q57, ×1.37 for q61 and ×1.34 for q64. This is the gain the round 1 phone-readability table predicted. No UI change.

### Checks per image (`%TEMP%\crops\verify.py`, `locate.py`, `inkruns.py`)

1. **Same pixels as the render:** each new PNG is identical to the page render inside its box.
2. **Clean edges:** the outer 2 rows and columns have zero ink, at grey < 160 and at the fainter grey < 230.
3. **Only neighbour pieces removed:** every ink pixel the old crop had outside the new box is listed in the table's last column. In every case it is neighbour material, never the question's own.
4. **Only q64 gains content:** ink inside the new box that lay outside the old crop occurs only in q64 (its top row of numbers and the box tops).
5. **Visual check:** I opened each new PNG next to the rendered booklet page and the old crop.
   - q56: flower figure, water line and answers (1)–(4) complete.
   - q57: N/S/T/R card, mirror line and answers (1)–(4) complete; the rough-work line is gone.
   - q58: the 425 label, mirror line and answers (1)–(4) complete.
   - q61: stem, block and options complete; the alphabet-box line is gone.
   - q64: all 16 surrounding numbers, 20/27/22/? and the options present.
   - q69: stem, the four Venn figures and labels complete.
   - q71: instructions, question figure and answers (1)–(4) complete; the Q70 fragments are gone.

   The faint grey scan background panels in q56, q58 and q71 are printed in the booklet and appear in the old crops too.

**Rendering artefacts found and fixed before installing:**
- An early pass filled glyph counters solid: "0", "4", "6", "8" and "9" came out as blobs.
- Another left hairline seams in the q69 circles, which are four filled arcs each.

The final renderer uses the PDF fill rules. I checked the q69 and q64 output visually after that fix, and both are clean.

### Not done / for the operator

- **`content-dist/` is tracked and not rebuilt.** The seven images are published under content-hashed names (for example `pss-2017-p2-mr-q61.4ef959019041.png` in `content-dist/q/3yuel38ptj.json`). `node tools/build-content.js` needs to run in the release step so the new hashes and chunk files ship. I left it alone so this change stays images-only.
- **The item records need no flag.** No item JSON changed, the alt texts stand as written, and q64's alt now matches its image.
