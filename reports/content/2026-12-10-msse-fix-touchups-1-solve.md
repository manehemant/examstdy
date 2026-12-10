# msse-fix-touchups-1: blind solve

Solver: `xp-item-solver`, on 5709910f. The solver returned this report as text, and the operator recorded it verbatim.

**Result:** keys agree on 8 of 8. m6m0cazra0 and bx7q7zmoki are `ambiguous`, and both already carry a key dispute. t3ch84850f is a `level-mismatch`: it is medium t1, and the operator notes that t1 is the house label for MSCE-easy items, which practice excludes, so it needs no change. Nothing in this round blocks.

**Method:** keyless copies made with `tools/strip-keys.js` (`%TEMP%\strip-keys\touchups1-*.jsonl`). The figures were viewed and the habjtw237l figure was measured pixel by pixel. The options were not shuffled, because these are `fixedOrder` items.

## Per-item results

| id | My answer | Key | Verdict |
|---|---|---|---|
| habjtw237l (PSE 2026 Q74, water image) | (1) | (1) | agree |
| 9dx202nfwk (PUP 2023 Q57, odd figure) | (2) | (2) | agree |
| m6m0cazra0 (UPS 2026 Q48, figure analogy) | (4) by place, (3) by colour | (4), key_disputed | ambiguous (known) |
| bx7q7zmoki (PUP 2022 Q56, Marathi words) | (2) बेलभांडार | (2), key_disputed | ambiguous (known) |
| t3ch84850f (PUP 2022 Q57, synonyms) | (4) Difficult / रिपू | (4) | agree on key; level-mismatch |
| toh5wmlvx6 (PUP 2022 Q58) | (1) 341 = 7³ − 2 | (1) | agree |
| xft1bewk1z (PUP 2022 Q59) | (3) 243, the only option divisible by 3 | (3) | agree |
| ann2hodhb4 (PUP 2022 Q60) | (4) octagon, all sides but one lined | (4) | agree |

## Notes per item

- **habjtw237l:** The flip of the question figure is (1). Option (3) is the unflipped figure; (4) and (2) get the black band wrong.
  - The pixel scan confirms the new clause for option 2: the ring is about 4 px below the knob and 5 px above the hatched point, so "almost touching both" is accurate.
  - In (1) and (4) the ring is nearer the knob: about 6 px from it, against 18–24 px from the hatched part. The question figure matches (4 px against 22 px).
  - Option (1)'s white strip is about 15 px, against 13 px in the question figure.
  - No clause stands out by length or position. The hint only rules out (3).
- **9dx202nfwk:** Figures (1), (3) and (4) are the same arrangement turned by quarter turns; figure (2) is that arrangement mirrored in a diagonal.
  - Every claim in the explanation checks out, including the half-turn counterfactual. "turns" → "changes" makes the opening true of all four figures.
  - Non-blocking: the alt describes (1)'s star as between the slanting and upright lines, and the other three as between the slanting and level lines. That is true, but the different wording draws attention to (1), a wrong answer. It doesn't point to the key.
- **m6m0cazra0:** Moving each shape by its place gives (4); following colour (the black shape on top in each filled cell) gives (3). Both are defensible, as the explanation and the dispute note say.
  - "each filled cell" is accurate, since two cells are empty. The claims about the wrong options are correct.
  - Non-blocking: "the usual reading in these papers" has no source behind it.
- **bx7q7zmoki:** (2), the key. The dispute note says "no rule was found that keeps option 3 out", but there is a candidate rule, though a speculative one.
  - In बोलभांड, लग्नकार्य, शेतीवाडी and बेलभांडार the second part starts with a letter carrying ा, so the third akshar has ा in every case. कामचुकार (चु), पुर्नभरण and जर-तर all fail this.
  - The rule is orthographic, not grammatical, so the item is still ambiguous. Consider recording it in `key_dispute` as unconfirmed.
  - The hint narrows the options to (2) and (3) and doesn't settle between them.
- **t3ch84850f:** easy content (Hard, Challenging, Testing → Difficult; शत्रू → रिपू). It is labelled medium t1, marked MSCE-easy on purpose.
- **toh5wmlvx6, xft1bewk1z, ann2hodhb4:** the explanations are correct. The ann2hodhb4 alt matches the figure (the pentagon has 3 lined sides; upper-right and lower-right are bare).

## The Marathi misprint note (all five 2022 items)

"छपाईतील चूक: पुस्तिकेतील सूचनेत ‘होतो’ ऐवजी ‘हातो’ असे छापले आहे; प्रश्न छापल्याप्रमाणेच ठेवला आहे."

- **Accurate.** The stems print हातो. The text layer `hmVmo` splits as ह + ा, then त + ो, which renders as हातो.
- **Placement:** it is only in the Marathi explanations (in content.en for bx7q7zmoki, which holds only Marathi text). It sits last and gives nothing away.
- **Optional:** the same instruction prints सुरूवातीला (standard spelling: सुरुवातीला). Consider mentioning it in `notes`.

## Findings for the author (non-blocking)
1. bx7q7zmoki: consider adding the ा-pattern rule to `key_dispute`, marked as unconfirmed.
2. t3ch84850f: level mismatch. It is already medium t1, so it stays out of practice.
3. The m6m0cazra0 "usual reading" claim and the 9dx202nfwk star wording are optional tidy-ups.

**Counts:** 5 agree (one of them also a level mismatch), 2 ambiguous (both already disputed), 0 disagree, 0 factual or notation errors.
