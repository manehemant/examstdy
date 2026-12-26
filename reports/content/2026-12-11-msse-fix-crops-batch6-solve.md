# Crop batch 6: blind solve (13 msse-intel items, PSS 2017 and 2018 Paper 2)

- **Solver:** independent blind solver, 2026-12-11
- **Branch:** `msse-fix-crops-batch6-solve` (from `origin/msse-fix-crops-batch6` a93d7c3b)
- **Input:** the operator's keyless copy `%TEMP%\strip-keys\crops6-keyless.jsonl`. Each figure was opened at full size, and zoomed crops were made where needed (q72, q58, q71).
- **Blindness:** answers were written to a scratch file before any row, key, author report or feedback file was opened. Options are picture or fixed-order (`fixedOrder: true`), so no shuffle was applied.
- **Per-item lines:** `reports/content/solver/msse-intel-crops6-2026-12-11.jsonl`. Feedback was appended to `reports/content/feedback/msse-fix-crops-batch6.jsonl` (7 lines, solver → author). No open lines there were addressed to the solver.

## Summary

| Verdict | Count | Items |
|---|---|---|
| agree | 7 | s4ppnmg417, 8sfz9dzp1s, zikcve4gms, drqhiawoco, bslrvka2td, 3yuel38ptj, aov3apmu3a |
| level-mismatch (answer agrees) | 3 | fo0pa63gtm, vsji01frz6, dsyczf4p5s |
| style (answer agrees) | 1 | 0clu08tjc1 (booklet labels kept in figure) |
| ambiguous | 1 | 4u7fnqxorh |
| disagree (pre-existing, already key_disputed) | 1 | jzekgpgh9s |

**Answer agreement:** 11 of 13 match the stored key.

**Crop check:** all 13 figures keep everything needed to solve. Nothing is cut, and every picture option and (1)–(4) label survives. No printed question number, stem line or text option is left. The one remaining piece of booklet text is the pair of labels on 0clu08tjc1, kept on purpose.

## Item table

| Id | Q | My answer | Key | Verdict | Working / note |
|---|---|---|---|---|---|
| fo0pa63gtm | 2018 Q38 | (1) | (1) | level-mismatch | Marks move one cell clockwise and invert their shading, giving a white circle top-left and a black square bottom-left. Labelled hard, plays medium. |
| s4ppnmg417 | 2018 Q44 | ✶卐 | ✶卐 | agree | The block ✶卐∗+× drops its 1st, 2nd, then 3rd symbol, so the next block is ✶卐+×. The image is now only the series. |
| vsji01frz6 | 2018 Q52 | (4) | (4) | level-mismatch | The 6-cycle ○ △ □ ⊕ divided-△ ⊞ fills the blanks as △ ⊕ ○ □ ⊞. Labelled hard, plays medium. |
| 8sfz9dzp1s | 2018 Q63 | 220 | 220 | agree | Apex + lower corners: 77+49+94. The explanation's four-number rule is the same, since 36+63=99. |
| jzekgpgh9s | 2018 Q69 | 50 | 48 | disagree (known) | L+R+T−B = 50. A brute search over ±1/±2 linear rules gives nothing for 48. key_disputed and optionMarks [2,2,0,0] already record this; not crop-related. |
| 4u7fnqxorh | 2018 Q72 | (2) | (4) | ambiguous | See below. |
| zikcve4gms | 2017 Q56 | (3) | (3) | agree | Water image: corners top-left/bottom-right, plant inverted, knob still on the right. |
| drqhiawoco | 2017 Q57 | (1) | (1) | agree | Mirror: S and R swap sides, letters reversed, T leans the other way. |
| bslrvka2td | 2017 Q58 | (2) | (2) | agree | Label upright, all three digits mirrored. |
| 3yuel38ptj | 2017 Q61 | 15 | 15 | agree | Prism of a 13-edge profile: 13 + 2. |
| aov3apmu3a | 2017 Q64 | 32 | 32 | agree | L×R + T + B, the only rule a brute search found. |
| dsyczf4p5s | 2017 Q69 | (2) | (2) | level-mismatch | The earthworm is inside invertebrates; the snake is outside. A one-step classification, so it plays easy against its medium-hard label. |
| 0clu08tjc1 | 2017 Q71 | (2) | (2) | style | The bottom half mirrors left to right like the top: the line runs to the bottom-right corner, the arrowhead sits at the centre end and the heart is upright. The labels प्रश्नाकृती / उत्तराकृत्या remain. |

## Non-agree details

**4u7fnqxorh (ambiguous, major).**
- **What the missing quarter needs:**
  - the tilted square's edge, from about 0.55 along the top edge to about 0.57 down the left edge;
  - the diagonal from the bottom-right corner, stopping on that edge.
- **(2) and (4) both supply exactly these lines,** at the same ~0.6 positions (checked on a 2× zoom).
- **The only difference:** (4) leaves out the corner triangle's outline. In the question figure, the horizontal and vertical dividing lines run on through the tilted square in every quarter, so the big figure already draws that outline.
- **Result:** dropped in, (2) and (4) give the same completed figure.
- **Keys:** the official MSCE key and the stored key say (4). The 2026-12-07 solver agreed with (4), citing "edge cuts the corner, diagonal stops at it", but (2) has those features too.
- **Recommendation:** an owner call. Either set key_disputed, or have the explanation say why the cut-corner piece is meant.
- **Alt:** "four small squares with different diagonal lines; (4) has a corner cut" is too thin to solve from. It leaks nothing, but it should describe each option.

**jzekgpgh9s (disagree on key.correct, minor, pre-existing).**
- The stored key is option 1 (48); the explanation and every rule found give 50.
- The row already carries `key_disputed: true`, optionMarks [2,2,0,0] and MSCE's "1 OR 2", so a student answering 50 is credited.
- Nothing changed in this batch.

**Level (minor):**
- fo0pa63gtm and vsji01frz6 are labelled hard and play medium.
- dsyczf4p5s is labelled medium-hard and plays easy.

**0clu08tjc1 (figure, info).**
- The booklet labels "प्रश्नाकृती" and "उत्तराकृत्या" are still printed in the image. They give nothing away, and other msse figures keep "Question Figure" headings.
- Removing them is an owner call: the 2-line change the author offered.

## Alt text review

- **No alt states the answer.**
- **bslrvka2td and 0clu08tjc1:** the alts name each distractor's flaw (for example, "the 4 is normal" or "arrowhead beside the line, not on it"). That is somewhat more direct than the picture, but it is what a non-visual solver needs. Borderline, not flagged.
- **8sfz9dzp1s:** the alt (and explanation) put 36/63, 24/42 and 16/61 at the triangle's "upper corners". They actually sit outside the triangle in the circle. Wording only; the answer is unaffected.
- **4u7fnqxorh:** the alt is too vague (see above).
- **s4ppnmg417:** the alt was correctly updated, so it no longer mentions answer pairs.

## Hint check (hint + options)

No hint, read with the options, leaves only the key. All hints suggest a method.

On 4u7fnqxorh, "Extend every line that reaches the edge" does not separate (2) from (4), which is the same ambiguity as above.

No other no-solve cues were seen: no option is the odd one out, and there are no doubles or near-twins apart from the (2)/(4) pair on 4u7fnqxorh.
