# msse crop batch 7b, fix round 2 (author, 2026-12-11)

Branch `msse-fix-crops-batch7b-r2`, from `origin/msse-fix-crops-batch7b` @ e0c2f710. Input: the blind solve `reports/content/2026-12-11-msse-fix-crops-batch7b-solve.md` (copied into this branch from the operator's checkout; `origin/examstdy-ops` did not have it yet).

Edits are on draft rows only. The round-1 rev stays as it was: each edited row's last `revisions` entry (the batch-7b one) gets a "Round 2 (blind-solve fixes, ...)" sentence, with no new entry and no rev bump. No key, option or stem changes; `content/_pyq-keys/*` untouched. Images unchanged. Feedback: 11 rows appended to `reports/content/feedback/msse-fix-crops-batch7b.jsonl` (lines 30-40). `node tools/validate-content.js --all`: 0 errors, 1 warning (the known msse-intel:pruaz9g6bl `pyq-accept`).

## Per item

| id | Outcome | What changed / why |
|---|---|---|
| msse-intel:cj8uuz4xje | fixed | Zoomed 4x: the cut quarter is the **top-left**. It is drawn solid and the other three dashed, and the cut half-disc sits on the left edge. The alt now lists the four cuts and describes each answer figure at the same three middle positions. The alt is one field, so there is no Marathi alt to fix. Notes: the old unchecked line "(1) and (3) differ only in the size of the middle marks" was wrong, because (3) has no rectangle below the centre. It is replaced by the zoom check. |
| msse-intel:34qpcqqo5s | fixed | Alt rewritten from a 3x zoom. The question figure and each hexagon get the same six facts in the same order: shape, corner-to-corner line, second long line, short line, dot, zigzag. (1) reads the same as the question figure; (2) is turned (a corner points up), (3) is mirrored left to right, and (4) is turned half a turn. Explanation (en and mr): the last sentence said (2)-(4) all move the dot and the zigzag. That is wrong for (3), which keeps the dot on the right, so the sentence now says how each one differs. |
| msse-intel:3619sbjxxl | fixed; key (3) confirmed | Zoomed 5-9x and pixel-diffed each answer against the question figure. The outline, eyes, nose and dot are the same in all five; only the tooth lines differ. The question figure has a slanting line at the far left, a slanting line left of the middle and an upright line right of the middle. (3) has the same three lines (its differences are 1-px raster shifts). (1) has two slanting lines close together and nothing on the right; (2) and (4) have no line at the far left. So the far-left tooth line is what tells them apart, and MSCE's key (3) is the only defensible answer. The alt now gives every figure's tooth lines at the same three places, in the same order. |
| msse-mr:dy136w5szr | fixed | Alt: "five boxes" changed to "five parts separated by vertical lines"; the notes line changed to match. The solver's note that इ or ड is arguable on punctuation needs no change: the key ब is the अचानक/इतक्यात redundancy. |
| msse-en:ejzy9l4t08 | agreed, no edit | Already medium, toughness 1, with the MSCE-easy note (set before this batch). |
| msse-math:7hpg6exdum | agreed, no edit | Same: already medium t1 with the MSCE-easy note. |
| msse-intel:7m2555v1tv | agreed, no edit | Same: already medium t1 with the MSCE-easy note. |
| msse-math:eb8dms2ikj | kept medium-hard t3 | The student has to supply EH ⊥ FG (median of an isosceles triangle; the figure does not mark it), then solve a 45-45-90 triangle with a surd side. Two concepts at Class 7. |
| msse-math:4n7j87n1st | kept hard t4; proposal: medium-hard t3 | I lean to the solver. The chain (linear pairs, angle sum gives 90°, then Pythagoras on a 3-4-5 multiple) is the same length as eb8dms2ikj, which is medium-hard. I did not change it because hard is not clearly wrong; it is the reviewer's call. |
| msse-math:6cupnkixk2 | kept medium-hard t3 | It is one step only if you know the midpoint-square result, and that result is not in the Class 7 textbook. Without it the student has to see that the four corner triangles fold onto the inner square. |
| msse-intel:pinn3hjzjq | printed so, kept | English booklet CCC_0522_7th_English-II-26_A.pdf, page 7, Q26-27 instructions: "Circle denotes the number of boys ... Rectangle denotes the number of students ... the triangle denotes the number of boys". The Marathi text has one मुलांची covering all three. No edit. |

## For the reviewer
- 34qpcqqo5s and 3619sbjxxl: the new alts make the items solvable from text. Because every figure is described with the same facts in the same order, a screen-reader user can match the key's text to the question figure's text. That is inherent to "find the exact match" items, and no option gets a wording cue the others lack.
- The explanation change on 34qpcqqo5s comes from reading the image at zoom. Please check (3) by eye: it is mirrored left to right, but the dot stays on the right.
