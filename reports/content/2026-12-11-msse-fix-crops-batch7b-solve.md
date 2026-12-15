# Blind solve: msse crop batch 7b (2026-12-11)

Recorded by the operator from the solver's (xp-item-solver) returned report. Bash was refused in the solver's session, so it could not write, commit or zoom. It viewed the images at ×1 in the author's worktree (`msse-fix-crops-batch7b` @ e0c2f710), solved from the keyless file `%TEMP%/strip-keys/crops7b.jsonl` (made with `tools/strip-keys.js`), and locked its answers in `%TEMP%/solve7b/answers-locked.jsonl` before reading the stored keys. It did not open the author report or the feedback file.

## Counts
- 26 items: 24 answerable MCQs, plus 2 set stimuli (nothing to answer).
- **23 agree, 0 disagree, 1 unverified** (msse-intel:3619sbjxxl, counted as ambiguous: faces not distinguishable at ×1, needs a zoomed check).
- **Figure defects: none.** Nothing cut at an edge, no duplicated question numbers, stems or text options, and no stray ink at ×1.
- **Alt:** 1 error (cj8uuz4xje), 2 too thin to solve non-visually (34qpcqqo5s, 3619sbjxxl).
- **Level:** 3 medium items play easy (ejzy9l4t08, 7hpg6exdum, 7m2555v1tv), and 3 play one step lower than labelled (eb8dms2ikj, 4n7j87n1st, 6cupnkixk2).

## Per item
| id | Solver answer (working) | Key | Verdict | Figure / alt / level |
|---|---|---|---|---|
| intel:cj8uuz4xje | Fig (1): quarter-fold, so semicircles on all 4 edges, 2 squares, centre diamond | (1) | agree | Figure is whole. **Alt is wrong:** it says the cuts are on the "top-right quarter", but the solid, cut quarter is the **top-left** (the cut sits on the left edge). Hard is fine. |
| intel:1n3siof5t4 | Fig (3): left↔right mirror; the band stays on the tall arm | (3) | agree | Figure and alt OK. |
| intel:7npaex9nna | 2 (a²−b²: 36−4=32) | 2 | agree | OK |
| intel:7m2555v1tv | 3 (the all-three region) | 3 | agree | Figure OK; alt is thin. **Level: medium plays easy** (one region to read). |
| intel:zhzli130g3 | 112 ((a³+b³)/2) | 112 | agree | OK; hard fits. |
| intel:rb60t3hxca | 59 (12+8+13+26) | 59 | agree | OK |
| intel:ejbn17fmzd | 29 (two alternating series, +3 and +2) | 29 | agree | Small but legible. |
| intel:pinn3hjzjq | set stimulus | n/a | n/a | Alt checked region by region against the new image: it matches. Minor: the stimulus says "students" for the rectangle but "boys" for the circle and triangle. |
| intel:trux7r9qy3 | 31 (opposite = 5n+1) | 31 | agree | Alt positions and opposite pairs correct. |
| intel:34qpcqqo5s | Fig (1) (medium confidence at ×1) | (1) | agree | Figure OK. The alt doesn't describe the answer hexagons, so a screen-reader user can't solve it. |
| intel:d187r4ez94 | + ≠ @ ● × = मेंढी | opt 1 | agree | Table is whole. The alt without "पर्याय: …" is correct: the options are text, not in the image. |
| intel:3619sbjxxl | unresolved | (3) | ambiguous (unverified) | Couldn't tell the four faces apart at ×1; needs a zoomed check. The alt ("nearly identical faces") gives no distinguishing detail. |
| intel:vcorwvmuc8 | 11 (√(top·bottom + left·right) = √121) | 11 | agree | OK |
| math:mdzromc36k | l(RS) (UR 9 ticks − QT 7 ticks = 2) | l(RS) | agree | Tick positions match the alt. |
| math:a0y3jwj82v | 80° (130 − 50; isosceles OEF gives ∠PEA = 50) | 80° | agree | OK |
| math:eb8dms2ikj | 10 | 10 | agree | Medium-hard plays medium. |
| math:4n7j87n1st | 20 cm (∠P = 90°, 3-4-5) | 20 cm | agree | Hard plays medium-hard. |
| math:7hpg6exdum | Fig (2) (1/5) | (2) | agree | **Level: medium plays easy.** |
| math:106nx25h1q | set stimulus | n/a | n/a | Figure and alt match (6/3/2/5 faces, 1 = 10). The figure text is English although the source is the Marathi paper. |
| math:t9e5tahz31 | 36 cm (outline traced: 18 units × 2 cm) | 36 cm | agree | OK |
| math:6cupnkixk2 | 450 | 450 | agree | Plays medium. |
| mr:9hglv2yg8r | मा (पुढच्यास ठेच मागचा शहाणा) | मा | agree | OK |
| mr:wktot8gq9p | मु (बावळी मुद्रा देवळी निद्रा) | मु | agree | OK |
| mr:vlmweduzou | कानाला खडा लावणे → option 1 | opt 1 | agree | OK |
| mr:dy136w5szr | ब (अचानक and इतक्यात say the same thing) | ब | agree | Minor: इ/ड arguable on punctuation ("तो बघ!"). The alt says "boxes" but the figure uses vertical dividers. |
| en:ejzy9l4t08 | ; | ; | agree | **Level: medium plays easy.** The stem repeats the box contents. |

## Routed
- **Author:** cj8uuz4xje alt (top-left); consider fuller alts for 34qpcqqo5s and 3619sbjxxl (describe each option's distinguishing detail equally, no giveaway); dy136w5szr alt "boxes" → dividers (minor).
- **Author / reviewer (levels):** ejzy9l4t08, 7hpg6exdum, 7m2555v1tv play easy. Under the product rule, MSCE-easy past-paper items stay labelled medium with toughness 1 and leave practice; propose t1 if agreed. eb8dms2ikj, 4n7j87n1st, 6cupnkixk2 one step lower: reviewer's call.
- **Reviewer:** zoom-check 3619sbjxxl's key (3).
