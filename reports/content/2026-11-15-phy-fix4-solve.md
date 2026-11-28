# phy fix round 4: blind solve, hint check, template sweep (2026-11-15)

Scope: origin/phase-4c at 7d22f86; the main checkout matches, and `emit.js --check` passes 20/20. I made no content edits and ran no git operations. Per-item lines: `2026-11-15-phy-fix4-solve.jsonl`.

Blindness: this time the keyless copy stripped key, explanation, why, hint, answer(s), correct, solution, notes, revisions, review and provenance at every level, including `content.en`, and shuffled the options. I checked the copy with a grep and found none of those fields. I solved from that copy before opening the keys.

## Counts

| part | agree / ok | disagree | flagged |
|---|---|---|---|
| 1. regenerated items (5) | 5 | 0 | 0 (minor notes only) |
| 2. hint-only items (12) | 11 | 0 | 1 (y6bq6vf836, structural) |
| 3. unchanged hints (2) | 1 acceptable | - | 1 not acceptable (lift) |

## 1. Regenerated items

| id | my answer | key | rank (0 = lowest) | verdict |
|---|---|---|---|---|
| prvs26ywan height (25 m/s, 53 deg) | 20 m | 20 m | 0 | agree |
| e3bh1wqqlb Atwood 5/3 kg | 2.5 m/s^2 | 2.5 | 0 | agree |
| vx7sboby3a rain, numeric | 5 | 5 | n/a | agree |
| 3wd2tlueij river drift | 52.5 m | 52.5 | 3 | agree |
| 2hcxgymj7z range (hint only) | 21.6 m | 21.6 | 3 | agree |

- **prvs26ywan:** the distractors are real mistakes: sin for sin^2 gives 25, full speed gives 31.25, and dropping the 2 gives 40. The options are not evenly spaced. Minor: the bound H < u^2/2g = 31.25 rules out 31.25 and 40, leaving 20 against 25. That elimination is real physics, so I accept it. Across the template, 402/1641 height draws leave two or fewer options under the bound.
- **e3bh1wqqlb:** the distractors are (m1-m2)g/m1 = 4, relative acceleration 2a = 5, and the lighter weight left out = 6.25. All are plausible, and no bound eliminates any of them. The hint is a generic start.
- **vx7sboby3a:** as a numeric item, the hypotenuse elimination no longer applies. It is correctly jee-main only and easy.
- **3wd2tlueij:** the distractors are v_b+v_r (30), width over resultant speed (42), and 0 m. The 0 m option is weak but named; it is used only when rank 3 needs a third slip below the key. No option exceeds 3.5x the key.
- **2hcxgymj7z:** the question is unchanged; seed 2046 draws it identically. The new hint is a neutral question.

No-solve rules for the five: no evenly spaced options, no fraction ladders, no implausible magnitudes, and no single-survivor bound.

## 2. Hint-only items (against 2ec7350)

For all 12, stem, options, key, explanation and why are unchanged. I re-derived every key. The only other change is y6bq6vf836's recorded seed (13 to 590), and `--print lom-dynamics atwood 590` reproduces the identical item. All 12 new hints are neutral: none states a formula or method step, and none rules out a specific distractor.

**Flag: y6bq6vf836 (Atwood tension, 3 kg / 2 kg).** The options are 10/12/20/24 N. The tension must lie strictly between m2g = 20 and m1g = 30, which leaves only 24. This predates this round, but it is the same no-solve pattern as the old rain item. In the template, 1471/2471 tension draws (60%) have a single survivor, and every draw has two or fewer. Fix: drop or limit the slips outside (m2g, m1g). For example, allow at most one of m2g, m1g, (m1-m2)g, and m1m2g/(m1+m2), or add in-range slips such as m2(g+a) computed with the wrong a. Then reseed.

## 3. Hints left unchanged

- **Flight time, "Only the vertical motion decides when the projectile lands." (byx8gblnyc): acceptable.** It is a principle every student knows and gives no formula, though it does rule out the horizontal-component slips. Optionally reword it as a question for consistency.
- **Lift, "Work out the direction of the acceleration from how the velocity is changing, not from the direction of motion." (ji1190x67m, lom-dynamics.js:224): not acceptable.** It hands over the single insight the item tests and removes the wrong-sign distractor, the main discriminator. Suggested replacement: "Draw the forces on the person." Move ji1190x67m to draft with the new hint.

## Template sweep (seeds 1-500, confirmed at 5000)

Key-rank counts at 5000 seeds:

| template / question | ranks [0,1,2,3] | weights in code |
|---|---|---|
| flight / height | 582, 543, 347, 169 | 0.35, 0.35, 0.2, 0.1 |
| flight / range | 426, 460, 423, 415 | uniform |
| flight / time | 409, 401, 389, 436 | uniform |
| river-drift | 1576, 1459, 1171, 794 | 0.3, 0.3, 0.24, 0.16 |
| atwood / accel | 992, 898, 389, 250 | 0.4, 0.35, 0.15, 0.1 |
| atwood / tension | 625, 597, 606, 643 | uniform |
| lift | 523, 1524, 1481, 1472 | 0.1, 0.3, 0.3, 0.3 |
| rain | angle: fixed option order; speed: numeric | - |

- **Rank weighting:** the skew is deliberate and passes the validator (2% floor, 90% adjacency), but it is a residual cue. On accel, picking the smallest option wins 40% of the time and picking one of the two smallest 75%. On height those figures are 35% and 69%. On lift, a student who never picks the smallest gets 1 in 3 instead of 1 in 4. Recommendation: keep each weight within 0.15-0.35 at most, e.g. accel [0.35, 0.3, 0.2, 0.15].
- **Lift magnitudes are fixed:** options are capped at 2.2x the key and 1500 N, so no 3750 N-style values remain. The "net force ma" slip is still small (e.g. 70 N against a key of 770, 11x), but it is a classic named error. Accept.
- **Atwood accel still uses weak slips:** "leaves out g" appears in 760/2529 accel draws, centre-of-mass in 905, and "halves" in 761. This happens because ranks 1-3 need slips below the key and none of the strong slips fall there. Example: seed 2 gives 0.2/0.4/2/4 with key 2. Not a blocker for e3bh1wqqlb, but templates should drop "leaves out g".
- **River-drift:** the 3.5x cap holds (largest ratio seen 3.0). A 0 m option appears in 2077/5000 draws.
- **Duplicates:** the bank still has no duplicate stems. Within 500 seeds there are 54-114 duplicate groups per template, so seed selection must keep checking.

## Items that can go back to reviewed

From the solver's side:
- **Regenerated:** prvs26ywan, e3bh1wqqlb, vx7sboby3a, 3wd2tlueij, 2hcxgymj7z.
- **Hint-only:** pp5l535u8u, et9irw02jm, e16mub9thr, xd9f1w3re3, 3op3gfmpx4, xodek90b4y, ltu10ckzng, kaam1nc7b6, i8fnjph7qq, xn3znpqizs, 9sowdpinti.

Hold or change:
- **y6bq6vf836:** hold in draft; the tension can be found from the between-the-weights bound. Fix the template and reseed.
- **ji1190x67m (currently reviewed):** replace the lift hint and move it to draft.
- **byx8gblnyc:** fine as is; optional rewording of the hint.
