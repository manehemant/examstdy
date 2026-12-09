# MSCE 2017 old-format PYQ: owner spot checks (audit3 section 6)

- **Date:** 2026-12-09
- **Reviewer:** xp-quality-reviewer (strict final audit)
- **Scope:** the two checks listed in `reports/content/2026-12-08-msse-pyq-old-2017-audit3.md` section 6, which go with the owner-approved 2017–2021 release (e37ee908).
- **Files read:** branch `msse-pyq-1721-release` (worktree `pyq1721`). I read the items as they are in `content/`, changed nothing, and made no status changes.

| # | Item(s) | Verdict |
|---|---|---|
| 1 | msse-intel:n40yyisu9j (figure alt text) | **FIX** (alt text only; key and explanation are right) |
| 2 | msse-mr:2t7cuc76rz, msse-mr:qzzpiqojo8 (‘1962’) | **PASS** |

## 1. msse-intel:n40yyisu9j: alt text against the figure

- **The item.** `content/msse-intel/pup-pyq-2017.jsonl`, rev 4, PUP 2017 Paper 2 Q64.
  - Figure: `content/msse-intel/img/pup-2017-p2-both-q64.png` (918 × 451 px).
  - Key: index 2 (‘4’), which agrees with the official key (option 3).
- **Method.** I looked at the image, then measured the outlines with a pixel scan: a scratch script reading dark-pixel runs along rows and columns.

### Measurements (pixels; y grows downward)

| Feature | Measured |
|---|---|
| Circle | top edge y ≈ 17, bottom edge y ≈ 300, left edge x ≈ 212, right edge x ≈ 495. So the centre is about (354, 159) and the radius about 142. |
| Trapezium top edge | y ≈ 103, from x ≈ 128 to x ≈ 356 |
| Trapezium right side | x ≈ 355–356, from y ≈ 103 down to y ≈ 413. This is the circle's vertical centre line to within about 2 px. |
| **Top-right corner** | **(356, 103)**. It is about 56 px from the centre (under 0.4 of the radius), so it lies inside the circle and about 56 px **above** the centre, in the upper half. |
| Triangle apex / vertical side | x ≈ 212, starting at y ≈ 135 and running down to the base at y ≈ 437. At y = 150 the circle's arc is at x ≈ 217–223, and the triangle's side is a separate run at x ≈ 211–213. So the side lies just outside the circle and touches it only near y ≈ 157, at the circle's leftmost point. |
| Slanting side | from the apex through (300, 184), (400, 226) and (494, 265) to (903, 437). It crosses the circle and leaves it near (460, 250). |

### Findings

- **The alt text misplaces the trapezium's top-right corner (fault).**
  - The alt text says the right side is ‘a vertical line passing through the lower part of the circle’.
  - In the image, that side starts *inside* the circle, above its centre, and runs down the circle's vertical centre line, through the bottom of the circle and out below it.
  - So the alt text's own description of where the trapezium sits is wrong. This is the same slip audit3 section 3 recorded as a minor flag.
- **Why it now counts as FIX and not only a flag.** A student who uses the alt text can solve the item only from the geometry it gives.
  - Read as written, the trapezium starts in the circle's lower part, which is below 2. That student would place 2 outside the quadrilateral.
  - The key (‘4’) survives, but the region map the student builds is wrong. The explanation also says ‘6 is outside the quadrilateral’ and calls 2 a near miss on the triangle only, which no longer matches that wrong map.
  - Owner check 1 asked for exactly this point, and the image settles it.
- **Second, smaller error.** ‘whose vertical side starts inside the circle’ is also wrong. The apex is just outside the circle's left edge, and the side only touches the circle there. It changes no region membership, but it should be fixed in the same edit.
- **Checked and correct.**
  - The circle is ‘in the upper middle’, and the slanting side runs ‘across the circle, down to the far bottom right’.
  - All seven number positions are right: 1 upper right; 2 near the top of the triangle's vertical side; 4 below 2; 3 far left; 5 below 4; 6 right of 4 and lower; 7 lower right.
- **Key re-solved from the image.**
  - 4 at about (295, 240) is inside the circle, inside the trapezium (x < 355, y > 103) and below the slant (y = 205 there), so it is inside the triangle.
  - 2 at about (308, 150) is above the slant (y ≈ 186 there), so it is not in the triangle.
  - 5 at about (272, 345) is below the circle's bottom.
  - 6 at about (393, 270) is right of x = 355, so it is not in the trapezium.
  - Exactly one answer, 4. The key and the en/mr explanations are correct.

### Exact correction (to: xp-content-author)

In `fig.alt`, replace the clause from ‘a trapezium’ to ‘bottom right;’ with the following:

> a trapezium (quadrilateral) on the left whose top edge crosses the left side of the circle and whose right side is a vertical line down the middle of the circle: it starts inside the circle, a little above its centre, and runs down through the bottom of the circle and on below it; and a long right triangle whose vertical side starts just at the circle's left edge (touching it) and runs down to the base, whose base runs along the bottom, and whose slanting side runs from the top of the vertical side, across the circle, down to the far bottom right.

- Leave the number-position sentence unchanged.
- The new wording still states no region membership, so it gives nothing away.
- Bump the item to rev 5 with a revision note.
- No other field changes.

**Release impact:** this is an accessibility-text error. The key is not affected. The fix can ship as a follow-up rev, or before release if the coordinator prefers.

## 2. Booklet 0502-A: the ‘1962’ in the peacock passage

- **Evidence used: the official scan itself.**
  - The booklet is not stored in the repo. No PDF, page image or transcription was found under the worktree.
  - Earlier rounds could not render it: the fact-check `reports/content/factcheck/msse-pyq-old-2017-facts.md` says ‘Scans not rendered … no PDF rasteriser’.
  - I downloaded the provenance URL into scratch: `https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2017/PUP_5th/English/Paper_2/0502-A.pdf` (10.1 MB, saved as `C:\Users\anoop\AppData\Local\Temp\pyq-spot\dl\0502-A.pdf`).
  - I rendered PDF pages 1–3 and read them.
- **Page reference.**
  - PDF page 1 (printed ‘(1)’) is the cover and instructions: ‘PRE UPPER PRIMARY SCHOLARSHIP EXAMINATION (Std. 5th), FEBRUARY 2017’, code 0502, Set A, Medium: English, Paper No. II.
  - The passage is on PDF page 2 (printed ‘(2)’), under विभाग I, तृतीय भाषा.
  - The check's ‘page 1’ means the first question page.
- **What the print says.** Line 3 of the passage reads: ‘1962 साली भारताने आपला ‘राष्ट्रीय पक्षी’ म्हणून खूप मानाचे स्थान मिळवून दिले.’
- **msse-mr:2t7cuc76rz** (stimulus):
  - It carries ‘1962 साली’ exactly as printed.
  - I compared the rest of the passage word by word with the scan, and it matches, including the printed hyphen in ‘कारण-मोराचे सौंदर्य’.
  - The instruction line ‘प्र. 1 ते 3 साठी सूचना …’ also matches.
- **msse-mr:qzzpiqojo8** (Q2):
  - **Stem and options:** on PDF page 3 they match the print in the stored order: भारताचा पक्षी, राष्ट्रीय पक्षी, सुंदर पक्षी, सप्तरंगी पक्षी.
  - **Key:** index 1 (राष्ट्रीय पक्षी) matches the official key (option 2) and my own reading of the passage.
  - **Explanation:** ‘(उताऱ्यात 1962 छापले आहे; अधिकृत वर्ष 1963.)’ is consistent with the print.
- **Verdict: PASS.** No content change is needed.
- **Optional housekeeping (not a FIX, nothing blocks).** 2t7cuc76rz's `notes` still hedges ‘(as typed from the booklet page image; not re-read against the scan in this round)’.
  - That hedge is now out of date. At the next rev the author may replace it with ‘(checked against the 0502-A scan, printed page 2, on 2026-12-09)’.
  - The open minor fact-checker feedback line for 2t7cuc76rz (‘Confirm 1962 on the scan’) can be closed by the coordinator on the strength of this check.

## Routing

- **to: xp-content-author.** msse-intel:n40yyisu9j `fig.alt`, the exact replacement given in section 1. Optional: refresh the 2t7cuc76rz notes hedge.
- I did not append to the feedback file; only this report was requested. The coordinator can lift the line above into `reports/content/feedback/msse-pyq-old-2017.jsonl`.
- **No solver line:** the solver had no image for the alt geometry beyond what audit3 already flagged.
