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
