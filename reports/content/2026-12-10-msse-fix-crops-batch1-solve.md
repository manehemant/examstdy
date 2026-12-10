# msse-fix-crops-batch1: blind solve (2026-12-10)

> Recorded verbatim by the operator from the xp-item-solver's returned text (Bash was denied in its session; its rules forbid it writing report files). Keyless copies were made by the operator with `tools/strip-keys.js` (`%TEMP%\strip-keys\crops-b1-*.jsonl`).

**Tree:** `C:\Users\anoop\Projects\SATPrep\.claude\worktrees\crops-b1` (msse-fix-crops-batch1 @ e85a50b2)
**Counts:** 12 items. 9 agree with no issues; 2 agree on the key but have defects; 1 is a blind miss that I can't settle.

- **Answers matching the key:** 11 of 12.
- **Blind miss:** 08cpmyb19f. I picked (1); the key is (4). I'm marking it `ambiguous` on resolution grounds.
- **Defects on agreed items:**
  - is34mpwipm (`style`, medium): the crop removed the only instruction for the task.
  - 1bfot1qlsz (minor): the alt text is inaccurate.
- **Level notes:** aui2lmzf17 and c55s8dhgu5 are labelled hard but play like medium. This isn't caused by the crop. The four MSCE-easy items fall under the owner's documented "medium, toughness 1" rule; I'm only noting that, not filing it.
- **Ink loss on the four whitened strips:** none found.
- **Whole-paper checks:** every crop includes the whole figure, and all the (1) to (4) labels are kept. No alt text names a key.

## Per item

| id | Q | My answer | Key | Verdict | Figure enough / cut-offs | Alt | Hint (+options) | Explanation | Level |
|---|---|---|---|---|---|---|---|---|---|
| msse-intel:aui2lmzf17 | PSS P2 Q26 | (4) | (4) | agree; level-mismatch (low) | Enough; nothing cut (only the printed "26." and the border were removed) | True, no leak (a neutral transcription) | Method only; doesn't settle the key | True | Hard label, plays medium-hard: one period-4 rotation |
| msse-intel:is34mpwipm | PSS P2 Q34 | (3) | (3) | agree; **style (medium)** | Figure complete, **but the crop removed the printed line "Choose the correct alternative to complete the question figure."** The stem is only "Question Figures and Answer Figures (shown in the figure)." Nothing on screen now says what to do | No leak. "Half-oval" is wrong: three quarters of the oval are drawn. Option (4) has no upright line, so "arrangements of … an upright line" is loose | Method only | True on lines and options. "Half-oval" is wrong here too | Hard is fine. (1) vs (3) turns on a small detail (does the curve reach the upright line?), still visible at the served size |
| msse-intel:c55s8dhgu5 | PSS P2 Q49 | (3) | (3) | agree; level-mismatch (low) | Enough; the stem stays in the item text | True, no leak (describes every option alike) | Method only | True | Hard label, plays medium: (1), (2) and (4) each fail on one visible feature |
| msse-intel:fj7ev3iaw4 | PSS P2 Q57 | (2) | (2) | agree | Enough | True, no leak. Directions checked; (1), (3) and (4) turn clockwise and (2) turns anticlockwise | Generic | True; matches my turn-direction working | Medium-hard is fine |
| msse-intel:1bfot1qlsz | PSS P2 Q60 | (2) | (2) | agree; alt inaccuracy (minor) | Enough | No leak, but it leaves out the bottom horizontal line and ties the "short upright line" to the small shape. In the figure that line hangs from the bottom horizontal line, under the small shape | Method only | True (diagonal, bottom line with upright stub, wing curves) | Hard is fine |
| msse-intel:btsjxm7wq9 | PSS P2 Q65 | (1) | (1) | agree | Enough | True, no leak | Method only | True | Hard is fine |
| msse-intel:08cpmyb19f | PSS P2 Q67 | (1) blind | (4) | **ambiguous (resolution)** | Native pixels, so no detail was lost against the old crop. But at the served size I couldn't see the deciding difference: the explanation says figure 1's flame dip runs down to the round shape's edge. I ruled out (2) (curved base) and (3) (bulge under the cross) on sight | No leak | Method only | Can't confirm the figure-1 flame claim at the served size; the (2) and (3) claims are true | Hard is fine |
| msse-en:r2w2cfc6oj | PUP P1 Q15 | (3) e, a | (3) | agree | Enough. **Whitened strip:** the grid's top border and the "l" cell are intact, same as the old crop. No ink lost | True, no leak (capitals; the grid is lower case) | Method only | True (leader / eagle / east) | Medium, toughness 2 is fine for msse-4 |
| msse-en:nat2pxw02b | PUP P2 Q5 | (1) Cone | (1) | agree | Enough. **Whitened strip:** the frame's top edge is intact; in the old crop the stem text sat on it. No ink lost | True. It describes the solid without naming it (acceptable) | Doesn't settle the key: a cube also has a base and top | True | MSCE-easy; documented exception |
| msse-en:klao4wnqfg | PUP P2 Q6 | (3) under | (3) | agree | Enough; the frame is complete | True, no leak ("by its trunk" avoids "under") | Points to the branches; needs the figure | True | MSCE-easy; documented exception |
| msse-en:pw0y638mv9 | PUP P2 Q15 | (4) Water | (4) | agree | Enough. **Whitened strip (right of frame):** the frame's right edge and all picture ink are intact; same size as the old box (343x323). No ink lost | True. "Hose pointed at plants" is what a sighted student sees; borderline but OK | Needs the figure | True | MSCE-easy; documented exception |
| msse-en:vwsla6xeqe | PSS P1 Q15 | (3) Veterinarian | (3) | agree | Enough. **Whitened strip:** "Doctors treating humans" is fully intact (ascenders included). No ink lost | True, no leak | Method only. The stem's own "treating humans" settles it, as intended | True | MSCE-easy; documented exception |

**No-solve cues:** none. In Q57, (2) and (3) are drawn side by side as mirror images, but the author already took that into account when setting medium-hard.

**Open line addressed to the solver** (`reports/content/feedback/msse-fix-old5-2026.jsonl`, a086zmmszv: read the alt text as a keyless solver; fail any alt that counts or classifies what is asked): I applied it. None of the 12 alts does. I didn't mark it fixed because I can't edit files.

## Feedback lines (appended by the operator to `reports/content/feedback/msse-fix-crops-batch1.jsonl`)
```
{"id":"msse-intel:is34mpwipm","from":"solver","to":"author","severity":"medium","issue":"Re-crop removed the printed instruction 'Choose the correct alternative to complete the question figure.'; the stem is only 'Question Figures and Answer Figures (shown in the figure).', so nothing on screen states the task","fix":"Put the instruction in content.en.stem (and the official Marathi line in content.mr.stem) before 'Question Figures and Answer Figures…', as done for Q49/Q60","report":"reports/content/2026-12-10-msse-fix-crops-batch1-solve.md","status":"open"}
{"id":"msse-intel:is34mpwipm","from":"solver","to":"author","severity":"minor","issue":"Alt and explanation call the central curve a 'half-oval'; three quarters of the oval are drawn (top-left, top-right, bottom-left quarters). The alt's option summary implies all four pieces have an upright line; (4) has none","fix":"Say 'an oval with its bottom-right quarter missing' (alt and both explanations); alt option summary: 'a curve and slanting lines, most with an upright line'","report":"reports/content/2026-12-10-msse-fix-crops-batch1-solve.md","status":"open"}
{"id":"msse-intel:1bfot1qlsz","from":"solver","to":"author","severity":"minor","issue":"Alt omits the bottom horizontal line and places the short upright line on the small bottom-centre shape; in the figure the upright line hangs below a horizontal line drawn between the diagonals, beneath the small shape","fix":"Alt: '…wing-shaped curves, a small wavy shape at the bottom centre, and below it a level line between the diagonals with a short upright line under its middle.' (no leak: describes the question figure only)","report":"reports/content/2026-12-10-msse-fix-crops-batch1-solve.md","status":"open"}
{"id":"msse-intel:08cpmyb19f","from":"solver","to":"author","severity":"minor","issue":"Blind solver chose (1) against official key (4); the deciding difference (figure 1's flame dip reaching the round shape's edge) was not discernible at served size. Crop is native pixels, so nothing was lost by the re-crop","fix":"Confirm on an enlarged view that the figure-1 flame difference is visible in the booklet render; if it is at the edge of legibility, say in the explanation exactly where to look (e.g. 'the notch between the two flame tips') so a student can verify with tap-to-enlarge","report":"reports/content/2026-12-10-msse-fix-crops-batch1-solve.md","status":"open"}
{"id":"msse-intel:aui2lmzf17","from":"solver","to":"author","severity":"minor","issue":"Labelled hard (toughness 4) but plays medium-hard: one period-4 rotation, also given as text in the stem","fix":"Consider medium-hard, toughness 3","report":"reports/content/2026-12-10-msse-fix-crops-batch1-solve.md","status":"open"}
{"id":"msse-intel:c55s8dhgu5","from":"solver","to":"author","severity":"minor","issue":"Labelled hard (toughness 4) but plays medium: (1) triangles everywhere, (2) circles, (4) diamond each fail on one visible feature","fix":"Consider medium-hard, toughness 3 (or medium)","report":"reports/content/2026-12-10-msse-fix-crops-batch1-solve.md","status":"open"}
```

## Solver JSONL
```
{"id":"msse-intel:aui2lmzf17","answer":4,"verdict":"level-mismatch","reason":"key agrees; hard plays medium-hard"}
{"id":"msse-intel:is34mpwipm","answer":3,"verdict":"style","reason":"key agrees; crop dropped the only task instruction; 'half-oval' inaccurate"}
{"id":"msse-intel:c55s8dhgu5","answer":3,"verdict":"level-mismatch","reason":"key agrees; hard plays medium"}
{"id":"msse-intel:fj7ev3iaw4","answer":2,"verdict":"agree","reason":"(2) is the mirror image; others are rotations"}
{"id":"msse-intel:1bfot1qlsz","answer":2,"verdict":"agree","reason":"key agrees; alt minor inaccuracy filed"}
{"id":"msse-intel:btsjxm7wq9","answer":1,"verdict":"agree","reason":"arrow cw, star cw, circle acw, mark alternates"}
{"id":"msse-intel:08cpmyb19f","answer":1,"verdict":"ambiguous","reason":"blind miss vs official 4; deciding flame detail not discernible at served size"}
{"id":"msse-en:r2w2cfc6oj","answer":3,"verdict":"agree","reason":"leader/eagle/east"}
{"id":"msse-en:nat2pxw02b","answer":1,"verdict":"agree","reason":"cone; MSCE-easy documented"}
{"id":"msse-en:klao4wnqfg","answer":3,"verdict":"agree","reason":"under; MSCE-easy documented"}
{"id":"msse-en:pw0y638mv9","answer":4,"verdict":"agree","reason":"water; MSCE-easy documented"}
{"id":"msse-en:vwsla6xeqe","answer":3,"verdict":"agree","reason":"veterinarian treats animals; MSCE-easy documented"}
```

**Bottom line:** the crops are good to go, apart from is34mpwipm, which should be held until its instruction is restored in the stem text. 08cpmyb19f needs the author to confirm the flame detail on an enlarged view.
