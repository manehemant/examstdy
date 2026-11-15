# phy fix round 5: blind solve and Atwood/lift sweep (2026-11-15)

Scope: origin/phase-4c at bc07aef; the main checkout matches, and `emit.js --check` passes 20/20. I worked in my own scratchpad subfolder (solver-r5), made no edits and ran no git operations. Per-item lines: `2026-11-15-phy-fix5-solve.jsonl`.

Blindness: the keyless copy stripped key, explanation, why, hint, answer(s), correct, solution, notes, revisions, review, provenance and generator at every level, including `content.en`, and shuffled the options. I solved before opening the keys.

## Result

| id | my answer | key | rank | verdict | reviewed? |
|---|---|---|---|---|---|
| phy:y6bq6vf836 Atwood tension 18/12 kg | 144 N | C, 144 N | 2 | agree | yes |
| phy:ji1190x67m lift (hint only) | 680 N | B, 680 N | 1 | agree, hint ok | yes |

Counts: 2 agree, 0 disagree, 0 flagged. **Both items can go to reviewed.**

### y6bq6vf836
- a = 6 x 10 / 30 = 2 m/s^2, so T = 12(10 + 2) = 144 N.
- Bounds rule: 124.8, 144 and 150 lie strictly between m2g = 120 and m1g = 180, so three options survive. 120 is the boundary value and can be eliminated.
- Other no-solve rules: the options are not evenly spaced (gaps 4.8 / 19.2 / 6), the largest is 1.25x the key, and the key is at rank 2.
- Distractors: 120 (lighter block's weight) and 150 (average of the weights) are strong. 124.8 (centre-of-mass acceleration in m2(g + a)) is contrived but looks plausible.
- Informational: T < (m1 + m2)g/2 leaves 124.8 against 144. Using that needs the harmonic-mean result itself, so it is not a shortcut.
- Levels JEE easy / NEET medium fit. The hint is unchanged and neutral.

### ji1190x67m
- Stem, options, key, explanation and why are identical to 7d22f86; only the hint changed (rev 1 to 2).
- The key is 680 N = 80(10 - 1.5): the acceleration is downward because the lift is slowing while moving up.
- "Draw the forces on the person." is neutral: it gives neither the acceleration direction nor a formula.

## Sweep (seeds 1-500, confirmed at 5000)

| template | ranks [0,1,2,3] at 5000 | bounds / magnitudes | weak fillers |
|---|---|---|---|
| atwood / tension | 625, 597, 606, 643 | at least 3 options strictly inside (m2g, m1g) in 2471/2471; none over 3x the key; none evenly spaced | 865/2471, including every rank-3 draw |
| atwood / accel | 878, 776, 489, 386 | every option below g; max 9.6 | 1511/2529 (60%), all at ranks 2-3; with the centre-of-mass slip, 77% |
| lift | 788, 1512, 1488, 1212 | max 1500 N; the "net force ma" option is over 3x below the key in 2929/5000 draws (named slip, accept) | "half the acceleration" in 956/5000, mostly rank 0 (707/788) |

The rank weights now in code are accel [0.35, 0.3, 0.2, 0.15], lift [0.15, 0.3, 0.3, 0.25], height [0.3, 0.3, 0.25, 0.15] and drift [0.3, 0.3, 0.24, 0.16]. All are inside the 0.15-0.35 band.

Non-blocking notes for a later round:
1. **Lift:** 249/5000 draws are evenly spaced with the key second (e.g. 280/420/560/700, when a = 0.4g). Consider rejecting even spacing at every rank.
2. **Atwood accel:** the centre-of-mass slip is not marked weak, yet it is always at least 3x below the key and appears in 40% of draws. Mark it weak, and expect contrived fillers to remain at ranks 2-3.
3. **Tension:** every rank-3 draw relies on a weak filler (half the acceleration, the dropped 2, or the wrong-sign slips).

Duplicates: there are none in the bank. Within 500 seeds there are 52-102 duplicate groups per question, so seed selection must keep checking.
