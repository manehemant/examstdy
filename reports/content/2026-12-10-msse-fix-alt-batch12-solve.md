# Alt-text batch 12: blind solve

> Recorded verbatim by examstdy-operator from xp-item-solver's final answer (the solver did not write the .md report).

All three keys agree with my blind answers, whether I solved from the image or from the alt alone. I found no alt clause that is untrue of the print, and all three explanations are correct for every option.

**How I worked:**
- I solved from the keyless copies in `%TEMP%\strip-keys\alt12-*.jsonl`. Options are in print order (`fixedOrder: true`), so I didn't shuffle them.
- I recorded all three answers before opening `content/*.jsonl`. I never opened the author report.
- `node --version` gave v24.15.0. Loops and multi-command lines in the shell were refused, so I ran one node call at a time.
- My scripts are in `%TEMP%\alt12solve\`: `z.js` makes zoomed crops (using the batch 5 decoder) and `len.js` counts clause lengths. I didn't use the existing `%TEMP%\alt12\` scripts (brief.js, apply.js), since they may hold keys.

| Item | Alt alone | Image | Key | Verdict | Stored level | My view |
|---|---|---|---|---|---|---|
| ann2hodhb4, PUP 2022 Q60, like terms | (4) | (4) | (4) | AGREE | mh t3 | medium t2–3; mh is acceptable |
| habjtw237l, PSE 2026 Q74, water image | (1) | (1) | (1) | AGREE | mh t3 | agree, at the low end of mh |
| uhsvgyzhhf, PSS 2018 Q74, paper folding | (1) | (1) | (1) | AGREE | hard t4 | mh–hard t3–4; hard is defensible by the bank's folding norm |

Verdicts: agree 3. There are no disagree, ambiguous, factual-error, notation-error, level-mismatch or style verdicts. No item is labelled easy, none plays easy, and the hard item doesn't play medium.

## Per item

**1. ann2hodhb4**
- **Rule (checked at ×3):** every question shape has all sides but one lined on the inside. Hexagon: 5 of 6 lined, top bare. Trapezium: 3 of 4 lined, long top side bare. Triangle: 2 of 3 lined, right side bare.
- **Answer:** the octagon has 7 of 8 sides lined with only the top bare, so (4). Checked at ×3.
- **Distractors:** (1), the parallelogram, has only 2 of 4 sides lined (top and left). (3), the pentagon, has 3 of 5 lined (upper-left, left, bottom), so two sides are bare. (2) is two circles with no straight sides.
- **Alt:** every clause is true. On (2), the "inner line: none" clause is honest, because the alt says outright that there is a smaller circle inside. From the alt alone the sides-minus-one rule gives only (4).
- **Explanation:** correct on all four options.
- **Hint:** method only.
- **Level:** the stored mh t3 is acceptable. The pentagon is only a weak trap; one count (how many sides are bare) separates all four, so I'd put it at medium t2–3.

**2. habjtw237l**
- **Transform:** a water image swaps top and bottom only.
- **×6 check of the flip:** the question's hatched part has a lower edge that rises to a point at the middle. In (1), the hatched part is at the bottom and its upper edge dips to a point at the middle, which is exactly the flip.
- **Answer:** in (1) the knob points down, the ring sits below it and nearer the knob, and the band is near the top with a thin white strip above it. That is (1).
- **Distractors:** (2) has the band lowered under a white panel that stops short of the outline, and the ring almost touching the hatched part. (3) is unflipped and looks the same as the question at ×3. (4) has the band against the outline, with no white strip.
- **Alt:** every clause is true at ×3 and ×6, including the ring being nearer the knob in the question and in (1). From the alt alone the answer is only (1).
- **Explanation:** correct on all four options. I did not check left/right preservation at a fine level; the shape is nearly symmetric and the explanation makes no option-specific claim about it.
- **Hint:** "only top and bottom swap" rules out only (3).

**3. uhsvgyzhhf**
- **Fold:** the triangle is one eighth of the square, folded along the upright middle line, the level middle line and a diagonal, so the punch makes 8 holes.
- **Dot (checked at ×6):** it is whole and sits about 1 px inside the bottom edge, which is an outer edge of the paper, not a fold. It is about a third of the way from the upright side to the corner.
- **Answer:** unfolding gives 8 whole dots, two by each side, one either side of its middle. That is (1).
- **Distractors:** (2) and (4) have only four dots, and (2), (3) and (4) all have half dots.
- **Alt:** true. "Up to near the centre" is accurate: at ×6 the upright side ends just below the centre. From the alt alone the answer is only (1). The word overlap between the question's "whole dot" and (1)'s "whole dots" can't be avoided, since whole versus half is the only thing that separates (1) from (3).
- **Explanation:** correct on all four options, including "nearer the middle than the corner", "just below the right side's middle" and the claim that (2), (3) and (4) have half dots.

## Hints and no-solve cues
- **Hints:** all three are method only. With "Figure (n)" options, the hint-plus-options test settles nothing.
- **Clause lengths** (trailing separator dropped, batch 11 feedback line 14). None gives a cue.

| Item | Lengths (1)/(2)/(3)/(4) | Key | Key's position |
|---|---|---|---|
| ann2hodhb4 | 127/116/135/119 | (4) | neither longest nor shortest |
| habjtw237l | 180/196/180/176 | (1) | ties with (3) |
| uhsvgyzhhf | 137/125/139/125 | (1) | neither longest nor shortest |

- **Medoid cue:** on habjtw237l and uhsvgyzhhf the key takes the majority value on the alt's features. This comes from MSCE's one-change distractors, so as in earlier batches I raise no flag.
- **Other cues:** no doubles, rank cues or match lists.

## Feedback
- Earlier lines to the solver: none open. The batch 11 line 14 checklist is applied above.
- This batch: one info line to the reviewer. With no non-agree items, there is nothing for the author.
- Files: `reports/content/solver/msse-intel-fix-alt-batch12-2026-12-10.jsonl`, `reports/content/feedback/msse-intel-fix-alt-batch12.jsonl`.
