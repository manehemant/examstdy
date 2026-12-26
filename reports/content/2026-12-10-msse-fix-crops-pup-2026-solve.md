# msse-fix-crops-pup-2026: blind solve of 8 re-cropped 2026 PUP items

> Recorded verbatim by the operator from the xp-item-solver's returned text (the solver's rules forbid it writing report files; Bash was refused in its session).

- **Tree:** `.claude/worktrees/crops-pup`, branch `msse-fix-crops-pup-2026` @ bea6fbdb
- **Bank / file:** msse-en, `content/msse-en/pup-pyq-2026.jsonl`
- **Solver date:** 2026-12-10
- **Method:** Bash was refused, so `strip-keys.js` was not run. Stem, options and fig/alt were pulled with only-matching Grep, so key, explanation and hint were never shown. All answers were recorded before the key, explanation and hint fields were read. Every cropped PNG in `content/msse-en/img/` was opened. For Q23 the new crop was compared with the previous build `content-dist/msse-en/img/pup-2026-p2-mr-q23.699cec3abf40.png`.

## Summary

| # | id | Line / Q | My answer | Key | Verdict |
|---|----|----------|-----------|-----|---------|
| 1 | 9p8jwqznbo | P1 Q1 punctuation | opt 1 (, “ . ”) | 0 | agree |
| 2 | 3dsv8t5yf2 | P1 Q17 tree "Over" | opt 2 Overbook (Overtook also valid) | 0 only | **ambiguous** |
| 3 | 7ojhoegiic | P1 Q18 crossword | opt 4 (A) | 3 | agree |
| 4 | mjuab43a4e | P2 Q1 web "Always" | opt 3 (disobey parents) | 2 | agree (plays easy) |
| 5 | nxft4gp7dt | P2 Q6 G20 slogan | opt 1 | 0 | agree |
| 6 | v31gebe8qc | P2 Q10 compliment | opt 2 (Excellent) | 1 | agree (plays easy) |
| 7 | 15pgejdyss | P2 Q19 clock/compass | opt 1 (North West) | 0 | agree |
| 8 | nqyyoqmgue | P2 Q23 'Sift' | Picture (4) | 3 | agree on key; **explanation factual-error** |

- **Counts:** agree 6, ambiguous 1, agree but explanation wrong 1. Level notes on 2 items.
- **Crops:** all 8 figures contain everything needed to answer. Nothing printed is cut off.
- **Alt text:** all 8 are true to the figure and none gives away the key or a solving step.

## Per item

**1. 9p8jwqznbo (Q1)**
- **Working:** John said, “I will meet you at the park.” The marks in order are comma, opening quotes, full stop, closing quotes, which is option 1.
- **Figure:** the four 2×2 grids are complete. Read row by row, each grid matches its option text. The figure only repeats the options, which is harmless.
- **Alt:** accurate, including the row-by-row reading. No key.
- **Verdict:** agree. Labelled medium-hard but plays about medium; minor.

**2. 3dsv8t5yf2 (Q17)**
- **Working:** Over + took = Overtook and Over + book = Overbook are both real words. I picked Overbook because, like the other three, it is a base form (look, cook, all), while Overtook is a past tense. Neither choice can be ruled out.
- **Figure:** "Over", the three branches and the "?" box are all present. Nothing cut.
- **Alt:** accurate and neutral.
- **Key:** `correct:[0]` (Overtook) only. The item's own explanation says "MSCE's final key accepts either", but the key lists only option 0, so a student who picks Overbook is marked wrong.
- **Verdict:** ambiguous, severity high. Fix: set `correct:[0,1]` if the schema allows several correct answers for mcq-single, or otherwise retire it or mark it bonus/accept-either the way other dual-key PYQs are handled.

**3. 7ojhoegiic (Q18)**
- **Working:** GR?PE must be GRAPE, so the blank is A. That gives CAT, HAT across and BANANA down. Option 4.
- **Figure:** the full grid is shown, including the B at the top and the H?T row at the bottom.
- **Alt:** correct and neutral.
- **Verdict:** agree. Labelled medium-hard; plays medium (the GRAPE row gives it away at once).

**4. mjuab43a4e (P2 Q1)**
- **Working:** "Always ___": "disobey parents" is the odd one out. Option 3.
- **Figure:** the centre circle and all four boxes are complete.
- **Alt:** accurate.
- **Verdict:** agree. Level: labelled medium but plays easy for Class 5, which the no-easy rule would flag. It is a PYQ, so this is a note only.

**5. nxft4gp7dt (P2 Q6)**
- **Working:** the picture is the G20 India 2023 logo, whose theme is "One Earth, One Family, One Future". Option 1.
- **Figure:** "G20", the lotus-globe and "भारत 2023 INDIA" are all present.
- **Alt:** "the letters G2 followed by a globe inside a lotus" is true, because the globe stands in for the 0. It deliberately avoids naming G20, which is fine.
- **Verdict:** agree. Medium-hard fits, since it needs current-affairs knowledge.

**6. v31gebe8qc (P2 Q10)**
- **Working:** A praises neat, tidy handwriting, so the compliment is "Excellent". Option 2.
- **Figure:** the whole speech bubble is legible.
- **Alt:** a verbatim transcript.
- **Verdict:** agree. Level note: plays easy (the other three options are all negative words).

**7. 15pgejdyss (P2 Q19)**
- **Working:** the compass has N pointing up, so 12 is north. The minute hand points to 10, which is up and to the left, so north-west. Option 1.
  - Strictly, 10 o'clock is 60° west of north, nearer WNW, but NW is clearly the best of the four options.
- **Figure:** the clock and compass are complete.
- **Alt:** true. One small gap: the hour hand also has an arrowhead, and the alt mentions an arrowhead only on the minute hand. Not misleading. Optional fix: "the short thick hour hand, also with an arrowhead, points to 6".
- **Verdict:** agree.

**8. nqyyoqmgue (P2 Q23)**
- **Working:** to sift is to shake through a sieve. Picture (4) shows two hands shaking a round, mesh-surfaced utensil, with motion lines. Answer: Picture (4).
- **Whitening check:** in the previous full crop, the printed word 'Sift' sits at about x 220–285. Picture (1) starts at about x 315, so 'Sift' was left of the picture and did not overlap it. In the new crop:
  - picture (1)'s hand and board top are intact;
  - picture (2)'s down-arrow and fingers are intact.
  - No picture ink was lost.
- **Figure:** sufficient; all four pictures are complete.
- **Alt:** accurate. It describes (4) neutrally as a "round, shallow utensil with a speckled surface", which does not leak "sieve".
- **Explanation:** factual-error, severity medium. It says "The others show cutting, stirring and boiling". The pictures show something else:
  - (1): chopped pieces being tipped from a board into a pan. That is adding or tossing in, not cutting.
  - (2): a hand above a pan on a stove, with a down-arrow. That is sprinkling or seasoning, not stirring.
  - (3): a steaming bowl with a spoon. Stirring or hot food at best; "boiling" is a stretch.
  - Suggested fix: "The others show adding chopped vegetables to a pan, sprinkling salt or spices, and stirring hot food."
- **Verdict:** agree on key. The author's suspicion about the explanation is confirmed.

## Hint test (hint plus options)
- None of the eight hints settles the key on its own.
- Q19's hint ("Put N at 12 on the clock and find where 10 is") hands over the key solving step. It still needs one look at the figure, so I'm leaving it as a note.
- **No-solve cues:**
  - Q10 and P2 Q1 each have three options that clearly don't fit.
  - Q18's GRAPE row decides the answer instantly.
  - Otherwise there are no doubles or near-twin options.

## Feedback lines (for `reports/content/feedback/msse-en-msse-fix-crops-pup-2026.jsonl`; I didn't write them)
```
{"to":"author","id":"msse-en:3dsv8t5yf2","severity":"high","issue":"Key is [0] (Overtook) only, but Overbook is equally valid and the item's own explanation says MSCE accepts either; a correct Overbook answer is graded wrong.","fix":"Set correct to [0,1] if the schema allows, or mark as accept-either/bonus per house PYQ policy."}
{"to":"author","id":"msse-en:nqyyoqmgue","severity":"medium","issue":"Explanation says the other pictures show 'cutting, stirring and boiling'; (1) shows chopped pieces tipped into a pan, (2) shows sprinkling/seasoning over a pan, (3) a steaming bowl with a spoon.","fix":"Replace with: 'The others show adding chopped vegetables to a pan, sprinkling salt or spices, and stirring hot food.'"}
{"to":"author","id":"msse-en:15pgejdyss","severity":"low","issue":"Alt omits that the hour hand also has an arrowhead.","fix":"Optional: 'the short thick hour hand, also with an arrowhead, points to 6'."}
{"to":"author","id":"msse-en:mjuab43a4e","severity":"low","issue":"level-mismatch: labelled medium, plays easy (three options clearly don't fit).","fix":"Note only (PYQ); consider medium floor tagging or exclude from no-easy packs."}
{"to":"author","id":"msse-en:v31gebe8qc","severity":"low","issue":"level-mismatch: labelled medium, plays easy (three options are clearly negative words).","fix":"Note only (PYQ)."}
```

## Crop conclusion
All 8 re-cropped figures are complete and sufficient on their own, and their alt texts are true and leak-free. The only content problems are outside the crops: the Q17 key and the Q23 explanation.
