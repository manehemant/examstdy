# 2017 PSS Paper 2 figure re-crops: review

- **Reviewer:** xp-quality-reviewer, 2026-12-10
- **Worktree / branch:** `.claude/worktrees/crops`, `msse-fix-crops-2017` (head a52d33b7)
- **Under review:** seven PNGs in `content/msse-intel/img/`, `pss-2017-p2-mr-q{56,57,58,61,64,69,71}.png`, re-cropped from MSCE booklet 0122-A (author report `reports/content/2026-12-10-msse-fix-crops-author.md`, round 2). No item JSON changed.

## Verdict: PASS

All seven images may ship. Each new crop holds the item's whole figure with a clean margin and no material from a neighbouring question. Nothing changes meaning, except that q64 gets back its top row of numbers. That row is printed in the booklet, and the item's stem and alt text already listed it. Each item's figure, stem, options, key and explanation agree. The items stay `approved`; this is an image-only change.

## Method

- **Old images.** The Bash tool was denied in this session (don't-ask mode), so I could not run `git show origin/production:...`. Instead I used the tracked, not-yet-rebuilt `content-dist/msse-intel/img/pss-2017-p2-mr-q*.<hash>.png`. These are the hashed copies that production serves; `content-dist/q/<id>.json` and the chapter chunks still reference those hashes. I compared each old copy with the new PNG side by side, at full resolution.
- **Source.** For q64 I checked the booklet page render `%TEMP%\crops\pages5\p26.png` from the author's render of `0122-A.pdf`. As a separate check, the stem text was typed from the page image on 2026-12-07, before this change, and it already lists the top row.
- **Item check.** For each image I grepped its name in `content/msse-intel/*.jsonl`. Each image belongs to exactly one item, all in `content/msse-intel/pss-pyq-2017.jsonl`, and no other bank references these files. I read each item's stem, options, key, explanation and alt text against the new figure, and re-solved each key from the figure.
- **Not run (Bash denied):** `node tools/validate-content.js msse-intel` and the pixel measurements. The image sizes and the edge-ink results below are the author's, from `verify.py`. Everything I could see agrees with them: aspect ratios, clean edges, and nothing clipped at the margins. The operator should run `node tools/validate-content.js msse-intel --strict` before committing. The author reports 0 errors and 4 existing `pyq-accept` warnings.

## Per image

| Image | Item (Q) | Old → new (w×h) | Removed / added | Own figure complete | Neighbour material left | Item text agrees | Verdict |
|---|---|---|---|---|---|---|---|
| q56 | `msse-intel:zikcve4gms` (56) | 1564×674 → 1314×669 | removed: bottom line of the alphabet header box | yes: stem line, question figure, water line, answers (1)–(4) and labels | none | yes; key 3 re-solved (vertical flip, the corner diagonals move to TL/BR, the bud stays on the right) | **PASS** |
| q57 | `msse-intel:drqhiawoco` (57) | 1428×594 → 1315×585 | removed: top edge of the Rough Work box | yes: N/S/T/R card, mirror line, answers (1)–(4) | none | yes; key 1 re-solved (S and R swap sides and are reversed, N and T stay) | **PASS** |
| q58 | `msse-intel:bslrvka2td` (58) | 1564×654 → 1314×603 | removed: tops of the stray "3" and "4" at the bottom edge | yes: 425 label, mirror line, answers (1)–(4) | none | yes; key 2 (official) consistent | **PASS** |
| q61 | `msse-intel:3yuel38ptj` (61) | 1564×589 → 1140×570 | removed: bottom line of the alphabet header box | yes: stem line including the "?", the block, options 15/13/16/11 | none | yes; options match the JSON in order; key 1 = 15, matching the explanation | **PASS** |
| q64 | `msse-intel:aov3apmu3a` (64) | 1564×361 → 1164×365 | **added: top row 7, 4, 1, 7 and a margin above the boxes** | yes: all 16 numbers around the boxes, 20/27/22/?, options (1)–(4) | none | yes, now fully (see below) | **PASS** |
| q69 | `msse-intel:dsyczf4p5s` (69) | 1564×429 → 1318×406 | removed: bottom line of the alphabet header box | yes: stem line, four Venn figures, labels | none | yes; key 2 (the earthworm circle inside the invertebrate circle, the snake circle outside) | **PASS** (minor alt note below) |
| q71 | `msse-intel:0clu08tjc1` (71) | 1564×492 → 1318×464 | removed: bottoms of Q70's "(3)" and "(4)" | yes: Q71/72 instruction lines, question figure, answers (1)–(4) | none | yes; the alt text's "bottom-right square is blank" matches | **PASS** |

The faint grey panels behind the q56, q58 and q71 figures are part of the booklet scan, and the old crops have them too. They are not defects.

## q64: the restored row

- **The booklet prints the row.** Page 26 shows the top numbers 7, 4, 1, 7 above the four boxes. The new crop matches the page.
- **The item is now correct as printed.** The stem lists the numbers in the order top, left, right, bottom: `7,4,2,5 → 20`, `4,7,3,2 → 27`, `1,5,3,6 → 22`, `7,2,8,9 → ?`. The alt text lists them the same way. The new image matches both entry for entry.
- **The key holds.** The rule is left × right + top + bottom: 4×2+7+5 = 20, 7×3+4+2 = 27, 5×3+1+6 = 22, so 2×8+7+9 = 32. That is option (3), key index 2. The rule fits all three examples and gives none of the other options.
- **Before the fix (for the cycle report):** the shipped image cut off the whole top row. The figure alone was **unanswerable**. Without the top numbers no consistent rule fits: left × right + bottom gives 13, 23 and 21, against 20, 27 and 22. The image also contradicted its own stem text and alt text. A student who read the stem's typed list could still answer, so the item was not unanswerable overall. It was internally inconsistent and could mislead anyone working from the picture.
- **How it got through:** this flaw passed the 2017 audit, the re-review and audit3, and author round 1 called the numbers "intact". None of those checks compared the numbers in the figure with the numbers in the stem. **Process note:** reviewers and the solver should check that every number or label named in the stem or alt text is visible in the figure.

## Alt-text notes (already in the items, not caused by this change, not blocking)

These alt texts were already in the items, and the crop does not affect them. They are follow-ups for the content author:
- **q56 `zikcve4gms`:** the alt says "a triangle cut off one corner". The figure has diagonal lines across **two** opposite corners (top-right and bottom-left), and that is what the key depends on. The alt's summary of the answers ("upright, mirrored, upside down, upside down and mirrored") is also loose: option (1) moves only the bud.
- **q69 `dsyczf4p5s`:** the alt says the outside circle in (2) is "touching" the big circle. In the figure, old and new, there is a clear gap, and the explanation calls it separate (वेगळे). The meaning is the same, since the circles are disjoint either way, but "touching" should read "separate".

## Readability at 360 px (figure box ≈ 276 CSS px): a UI follow-up, not a fail

The tighter side crops increase the scale by about ×1.09 to ×1.37:
- q56, q58, q69, q71: ≈ 0.21
- q57: ≈ 0.21
- q61: ≈ 0.24
- q64: ≈ 0.24

Some figures are still small:
- **q64:** the printed digits are about 25 px tall in the PNG, so about 6 CSS px on screen. The stem repeats them as text, which reduces the impact.
- **q57 and q58:** the reversed letters and digits in the answer boxes are about 8 CSS px.
- **q71:** each answer figure is about 23 CSS px across, with fine line detail.
- **q56:** the bud and the diagonals in the answer figures are small.

A tap-to-enlarge, or splitting the strips into question and answer rows, would help. That is UI work, outside this change.

## For the operator

- **Ship these images, items unchanged and still approved:** `msse-intel:zikcve4gms` (Q56), `msse-intel:drqhiawoco` (Q57), `msse-intel:bslrvka2td` (Q58), `msse-intel:3yuel38ptj` (Q61), `msse-intel:aov3apmu3a` (Q64), `msse-intel:dsyczf4p5s` (Q69), `msse-intel:0clu08tjc1` (Q71).
- **Rebuild before release.** `content-dist/` still serves the old hashed images. Run `node tools/build-content.js` in the release step so the new hashes and the updated chunks ship.
- **Run the validator** that I could not run: `node tools/validate-content.js msse-intel --strict`.
