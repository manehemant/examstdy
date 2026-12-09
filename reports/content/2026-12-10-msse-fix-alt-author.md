# 2017 PSS Paper 2 alt-text fix: author

- **Author:** xp-content-author, 2026-12-10
- **Worktree / branch:** `.claude/worktrees/crops`, `msse-fix-crops-2017` (base f92b911e), not committed
- **Trigger:** alt-text notes in `reports/content/2026-12-10-msse-fix-crops-review.md` on two items, flagged by the operator in f92b911e
- **Changed file:** `content/msse-intel/pss-pyq-2017.jsonl`. Only these two items changed: `fig.alt`, `rev` and a new `revisions` entry. Stem, options, key, explanation, hint, image and review log are unchanged. The items stay `flagged` until re-review; no review-log line was added or edited.

## Method

I read each new PNG in `content/msse-intel/img/` and the booklet page renders `%TEMP%\crops\pages5\p23.png` (Q56, Q57), `p24.png` (Q58), and `p26.png` (Q64, checked by the reviewer). I described only what is printed. The answer figures are described part by part (corners, orientation, knob and dot), which is what a sighted student sees. Nothing says which figure is the reflection or how the circles relate to the animals.

**Languages:** these items have one alt string, `fig.alt`, in English. There is no `content.mr` and no Marathi alt anywhere on them (the Marathi question text sits in `content.en`, see the item notes), so there was no Marathi alt to update. I did not add one: the schema's `fig.alt` is a single string.

## msse-intel:zikcve4gms (Q56), rev 2 → 3

**Before:**
> A question figure in a box: a circle holding a flower with a stem and leaves, a triangle cut off one corner; a hatched water line below. Answer figures (1) to (4): the same picture upright, mirrored, upside down, and upside down and mirrored.

**After:**
> A question figure in a square box: diagonal lines cut across the top-right and bottom-left corners; inside, a circle holds an upright flowering plant with a black dot just above the top flower, two pairs of small leaves, and a wide two-lobed leaf at the bottom with a small round knob at its right tip. A hatched water line runs below the box. Answer figures (1) to (4), each the plant in a circle in a square box with two corners cut by diagonals: (1) top-right and bottom-left corners cut, plant upright, a small open circle above the flower, knob at the left tip of the wide leaf; (2) top-left and bottom-right corners cut, plant upright, a small open circle above the flower, knob at the right tip; (3) top-left and bottom-right corners cut, plant upside down with the wide leaf at the top, knob at its right tip, black dot at the bottom; (4) top-left and bottom-right corners cut, plant upside down with the wide leaf at the top, knob at its left tip, black dot at the bottom.

**Why:** the figure has diagonals across two opposite corners, not one corner cut off, and the key depends on them. The old summary of the answers ("upright, mirrored, upside down, upside down and mirrored") was also wrong for (1) and (2): (1) keeps the question's corners and moves only the knob, and (2) changes the corners but keeps the plant upright.

**Key check from the new alt alone:** a water reflection flips top and bottom. The corners move to top-left and bottom-right, the plant turns upside down, the knob stays on the right, and the dot goes to the bottom. Only (3) fits. That matches key index 2 (MSCE final key: 3) and the explanation.

**Top mark in (1) and (2):** the question's dot is solid black. In (1) and (2), the page render shows a small open circle at the top instead. I described them as printed. The difference does not affect the key.

## msse-intel:dsyczf4p5s (Q69), rev 3 → 4

**Before:**
> Four Venn figures: (1) a big circle containing two separate circles, (2) a big circle containing a small circle, with a separate circle outside touching it, (3) three concentric circles, (4) three overlapping circles.

**After:**
> Four Venn figures: (1) a big circle containing two separate circles, (2) a big circle containing a small circle, with another small circle outside it at its upper right, separate and not touching it, (3) three concentric circles, (4) three overlapping circles.

**Why:** there is a clear gap between the outer small circle and the big circle in (2), and the explanation calls it separate (वेगळे). The alt now agrees with both. Key index 1 (MSCE: 2) is unchanged.

## Re-check of the other five re-cropped items (report only, nothing edited)

| Item (Q) | Alt vs new image | Note |
|---|---|---|
| `3yuel38ptj` (Q61) | matches | Base with notches under both ends, low step on the left, raised middle block sloping down to the right, box-shaped block on the right: all visible. |
| `aov3apmu3a` (Q64) | matches | All 16 numbers agree entry for entry (top row 7, 4, 1, 7 now visible). |
| `drqhiawoco` (Q57) | matches, loosely | "Diamond-shaped card" is fair for the four-pointed curved card. Answer (3) divides the card with a vertical and a horizontal line, not diagonals. "Turned in different ways" covers this, but a stricter alt could say so. Not a mismatch. |
| `bslrvka2td` (Q58) | matches | "425" reads upwards (4 at the bottom). Answer (1)'s label is flipped (rounded end at the top), which "turned in different ways" covers. |
| `0clu08tjc1` (Q71) | minor imprecision | "A square split into four smaller squares with diagonals" suggests every quarter has diagonals. In fact the top two quarters have crossing diagonals, the bottom-left has one diagonal, and the bottom-right is blank (as the alt says). The figure also has two shapes, not one "leaf-like shape": a two-lobed, bow-like shape across the top half, and a lobed, heart-like shape with an arrow in the bottom-left. This doesn't mislead about the missing quarter. It is a candidate follow-up if the item is ever flagged. |

## Self-check

- `node tools/validate-content.js msse-intel --strict --base origin/production`: **0 errors, 4 warnings.** The warnings are the existing `pyq-accept` ones on 2018 Q36, 2021 Q38, 2022 Q50 and 2023 Q44, not touched here. Counts: 1224 items, 1169 approved, 35 flagged, 20 retired.
- Untouched: `content/_pyq-keys/*`, all images, the review logs. No promote or approve was run.
- `git diff` could not be run in this session (Bash denied for git). The edit used exact-string replacement on the two alt strings, plus a node script that rewrote only the two matching lines (rev and revisions). The operator should glance at `git diff --stat` (expected: 1 file, 2 lines changed, plus this report).
