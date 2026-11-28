# SAT Math new families: blind solve, 2026-11-20

Branch `math-new-families` at 5c2a84a (`/Users/anuppatil/Projects/SATPrep-mnf`, read only), bank `data/v4/math.json`, IDs from `reports/content/2026-11-20-math-new-families.ids.json`. Solver: xp-item-solver.

## Method

- A script made a keyless copy: stem, options and figure only. Dropped: `c`, `a`, `e`, `k` (hint/why kit) and `f`. Options were shuffled with a seeded permutation, which was stored separately. Geometry figures were solved from their labels and alt text. Tables, graphs and box plots were solved from the figure spec.
- Sample: 21 items per family across 36 families, 756 items in all (hard 390, medium 342, easy 24). It is weighted to hard: up to 13 hard and 3 easy per family, medium fills the rest.
- Every item was solved before the key was opened. Arithmetic-heavy items were checked by script: compound and monthly factors, plan differences, IQR under 8 quartile methods, and the SPR equivalents accepted by `spr.js`.
- Figure check by script over the whole family, not just the sample. All 90 box plots were drawn as their alt text states (min, Q1, median, Q3, max). In all 220 special-right and similar-triangle figures, every side label sits on the side the alt text names. No figure/text mismatch was found.
- Cue sweep over every MC item in each family: stored key position, key rank among numeric options, longest option, and concentration of SPR answers. Options are not shuffled at runtime (`script.js` shuffles questions only), so stored position matters.
- Hints (`coach.js` `mn-*`, one per family) were tested with the hint-plus-options test.
- Keys, hints and the cue sweep were taken from the committed blob `git show 5c2a84a:data/v4/math.json` (and `coach.js`). The checkout has uncommitted author edits: 57 of the sampled IDs are already gone from the working-tree `math.json` (mn-rad, mn-spread and others), so those items may change before review. All 756 sampled stems and options matched HEAD exactly.
- There were no open feedback lines addressed to the solver.

## Summary

- **Key agreement: 756/756 (100%).** No wrong keys and no items without a correct answer. One first-pass slip of mine (m0739231d91, IQR) was rechecked; the key is right.
- Clean agree, with no flag of any kind: 691/756 (91.4%). Non-agree verdicts: style 43, level-mismatch 15, ambiguous 5, notation-error 2.
- **Critical / major items:**
  - Four sampled `mn-exp-model` items are *ambiguous*. The decimal-monthly distractor equals the exact monthly factor b^(1/12) rounded to 4 dp. A sweep found a fifth outside the sample, so 5 of 28 monthly-conversion items are affected.
  - Three `mn-radians` items show a *degree-twin cue*: one distractor is the key written in degrees.
  - Seven `mn-boxplot` items (26 in the family) have *wording* that fuses the count into the quantity ("summarizes 80 kilograms of recycling").
  - Five `mn-zeros` items are labelled hard but are medium. They also carry a *constant-answer cue*: 2 in all 31 such items.
- **Family-level cues (sweep):**
  - `mn-zeros`: SPR answer is 2 in 31/31.
  - `mn-disc`: "how many solutions" answer is 2 in 15/20.
  - `mn-spread`: the IQR key is the smallest option in 17/20.
  - `mn-trig`: the key is in the lowest two ranks in 70/74.
  - `mn-lin-model`: the key is the second-smallest option in 47/77.
  - `mn-ratio`: the key is never the smallest option (0/78).
  - `mn-special-rt`: the key is in position C only 14/100 times.
- **Hint-plus-options:**
  - `mn-study`: the hint states the whole rule, so hint plus options leaves only the key (major).
  - `mn-moe` and `mn-boxplot` (percent items): close to the same (minor).
  - Other families: the hints name a method and do not settle the item.
- **Level:**
  - Several hard labels are generous: ramp/slide tangent, sin x = cos y with x given, the two-step inequality comparisons, and `mn-moe`/`mn-study` hard items that share the medium template.
  - Easy items match SAT easy. Medium items match SAT medium except `mn-lin-interp` and `mn-lin-vs-exp`, which read as easy.
- **Style:**
  - Slot-filling grammar: "1 hours", "In the shelf", "7 more students of eighth graders", "LED lights is associated", "of a radio tower", "The amount the amount".
  - Implausible values: 40% sales tax, 18 h of sleep, $1,080 a month for streaming.
  - A g/g notation clash in `c(g(540))`.

## Agreement by family

| Family | Topic | Sampled (E/M/H) | Key agree | Clean agree | Flags in sample |
|---|---|---|---|---|---|
| mn-lin-model | linear-equations | 0/8/13 | 21/21 (100%) | 20/21 (95%) | style 1 |
| mn-lin-interp | linear-equations | 3/18/0 | 21/21 (100%) | 20/21 (95%) | style 1 |
| mn-ineq-context | linear-equations | 3/18/0 | 21/21 (100%) | 21/21 (100%) | - |
| mn-ineq-compare | linear-equations | 0/8/13 | 21/21 (100%) | 18/21 (86%) | style 1, level-mismatch 2 |
| mn-ineq-system | systems | 0/8/13 | 21/21 (100%) | 21/21 (100%) | - |
| mn-sys-param | systems | 0/8/13 | 21/21 (100%) | 21/21 (100%) | - |
| mn-sys-context | systems | 0/8/13 | 21/21 (100%) | 21/21 (100%) | - |
| mn-lin-count | linear-equations | 0/8/13 | 21/21 (100%) | 21/21 (100%) | - |
| mn-lin-table | line-graphs | 3/18/0 | 21/21 (100%) | 21/21 (100%) | - |
| mn-formula | linear-equations | 0/8/13 | 21/21 (100%) | 19/21 (90%) | style 2 |
| mn-abs | linear-equations | 0/21/0 | 21/21 (100%) | 21/21 (100%) | - |
| mn-lines | line-graphs | 0/8/13 | 21/21 (100%) | 21/21 (100%) | - |
| mn-exp-model | exponents | 3/5/13 | 21/21 (100%) | 16/21 (76%) | style 1, ambiguous 4 |
| mn-lin-vs-exp | functions | 0/21/0 | 21/21 (100%) | 21/21 (100%) | - |
| mn-quad-model | quadratics | 3/5/13 | 21/21 (100%) | 20/21 (95%) | style 1 |
| mn-nonlin-system | quadratics | 0/8/13 | 21/21 (100%) | 21/21 (100%) | - |
| mn-disc | quadratics | 0/8/13 | 21/21 (100%) | 21/21 (100%) | - |
| mn-complete-square | quadratics | 0/8/13 | 21/21 (100%) | 21/21 (100%) | - |
| mn-equiv | algebra | 0/8/13 | 21/21 (100%) | 21/21 (100%) | - |
| mn-zeros | functions | 3/5/13 | 21/21 (100%) | 16/21 (76%) | level-mismatch 5 |
| mn-rad | algebra | 0/8/13 | 21/21 (100%) | 20/21 (95%) | style 1 |
| mn-transform | parabola-graphs | 3/5/13 | 21/21 (100%) | 20/21 (95%) | style 1 |
| mn-fn-notation | functions | 3/18/0 | 21/21 (100%) | 19/21 (90%) | notation-error 2 |
| mn-moe | statistics | 0/8/13 | 21/21 (100%) | 19/21 (90%) | style 2 |
| mn-study | statistics | 0/8/13 | 21/21 (100%) | 14/21 (67%) | style 7 |
| mn-spread | statistics | 0/8/13 | 21/21 (100%) | 19/21 (90%) | style 2 |
| mn-rates | ratios | 0/8/13 | 21/21 (100%) | 21/21 (100%) | - |
| mn-pct2 | percentages | 0/8/13 | 21/21 (100%) | 19/21 (90%) | ambiguous 1, style 1 |
| mn-ratio | ratios | 0/8/13 | 21/21 (100%) | 16/21 (76%) | style 5 |
| mn-circle-eq | geometry | 0/8/13 | 21/21 (100%) | 21/21 (100%) | - |
| mn-radians | geometry | 0/8/13 | 21/21 (100%) | 18/21 (86%) | style 3 |
| mn-trig | geometry | 0/8/13 | 21/21 (100%) | 13/21 (62%) | level-mismatch 8 |
| mn-volume | geometry | 0/8/13 | 21/21 (100%) | 21/21 (100%) | - |
| mn-special-rt | geo-figures | 0/8/13 | 21/21 (100%) | 21/21 (100%) | - |
| mn-similar | geo-figures | 0/8/13 | 21/21 (100%) | 14/21 (67%) | style 7 |
| mn-boxplot | data-displays | 0/8/13 | 21/21 (100%) | 14/21 (67%) | style 7 |

## Non-agree items (sample)

All keys agree with my blind answer, so this table lists the items that agree on the key but carry a flag.

| ID | Family | Diff | My answer | Key | Verdict | Severity | Issue |
|---|---|---|---|---|---|---|---|
| m3e4da0bd86 | mn-exp-model | hard | B(m) = 4,500(1.02)^(m/12) | B(m) = 4,500(1.02)^(m/12) | ambiguous | major | Distractor (1.0017)^m equals the exact monthly factor 1.02^(1/12) = 1.00165 rounded to 4 dp, so a student who converts exactly can defend it as 'the same quantity'. |
| mfd17e9cbe2 | mn-exp-model | hard | N(m) = 2,500(0.97)^(m/12) | N(m) = 2,500(0.97)^(m/12) | ambiguous | major | Distractor (0.9975)^m equals 0.97^(1/12) = 0.997465 rounded to 4 dp; second defensible answer. |
| mc1c8359643 | mn-exp-model | hard | P(m) = 85,000(1.02)^(m/12) | P(m) = 85,000(1.02)^(m/12) | ambiguous | major | Distractor (1.0017)^m equals the exact monthly factor 1.02^(1/12) = 1.00165 rounded to 4 dp, so a student who converts exactly can defend it as 'the same quantity'. |
| mdb2b089916 | mn-exp-model | hard | P(m) = 60,000(1.04)^(m/12) | P(m) = 60,000(1.04)^(m/12) | ambiguous | major | Distractor (1.0033)^m equals 1.04^(1/12) = 1.003274 rounded to 4 dp; second defensible answer. |
| m87ec37a908 | mn-zeros | hard | 2 | 2 | level-mismatch | major | 'How many distinct real zeros' items are labelled hard but are one-step reads of (x-a)^2(x-b) or (x^2-a^2)(x^2+b); and the answer is 2 in all 31 of the family's such items, so 'enter 2' scores without solving. |
| mbefa34f647 | mn-zeros | hard | 2 | 2 | level-mismatch | major | 'How many distinct real zeros' items are labelled hard but are one-step reads of (x-a)^2(x-b) or (x^2-a^2)(x^2+b); and the answer is 2 in all 31 of the family's such items, so 'enter 2' scores without solving. |
| m487b8dec57 | mn-zeros | hard | 2 | 2 | level-mismatch | major | 'How many distinct real zeros' items are labelled hard but are one-step reads of (x-a)^2(x-b) or (x^2-a^2)(x^2+b); and the answer is 2 in all 31 of the family's such items, so 'enter 2' scores without solving. |
| m2683c20985 | mn-zeros | hard | 2 | 2 | level-mismatch | major | 'How many distinct real zeros' items are labelled hard but are one-step reads of (x-a)^2(x-b) or (x^2-a^2)(x^2+b); and the answer is 2 in all 31 of the family's such items, so 'enter 2' scores without solving. |
| m833a060bc8 | mn-zeros | hard | 2 | 2 | level-mismatch | major | 'How many distinct real zeros' items are labelled hard but are one-step reads of (x-a)^2(x-b) or (x^2-a^2)(x^2+b); and the answer is 2 in all 31 of the family's such items, so 'enter 2' scores without solving. |
| m5ed0366c24 | mn-boxplot | hard | At least 40 of the 80 values are 16 or more. | At least 40 of the 80 values are 16 or more. | style | major | Stem fuses the count into the quantity: 'The box plot summarizes 80 kilograms of recycling collected each week' / '40 monthly rainfall, in millimeters' - reads as a total of 80 kg; the count of values is what the 'At least 40 of the 80 values' option needs. |
| m3d4f32a470 | mn-boxplot | hard | At least 10 of the 20 values are 100 or more. | At least 10 of the 20 values are 100 or more. | style | major | Stem fuses the count into the quantity: 'The box plot summarizes 80 kilograms of recycling collected each week' / '40 monthly rainfall, in millimeters' - reads as a total of 80 kg; the count of values is what the 'At least 40 of the 80 values' option needs. |
| m52f3d61a0f | mn-boxplot | hard | At least 20 of the 40 values are 30 or more. | At least 20 of the 40 values are 30 or more. | style | major | Stem fuses the count into the quantity: 'The box plot summarizes 80 kilograms of recycling collected each week' / '40 monthly rainfall, in millimeters' - reads as a total of 80 kg; the count of values is what the 'At least 40 of the 80 values' option needs. |
| m8c1c993f10 | mn-boxplot | hard | At least 12 of the 24 values are 50 or more. | At least 12 of the 24 values are 50 or more. | style | major | Stem fuses the count into the quantity: 'The box plot summarizes 80 kilograms of recycling collected each week' / '40 monthly rainfall, in millimeters' - reads as a total of 80 kg; the count of values is what the 'At least 40 of the 80 values' option needs. |
| me6dbf5aef9 | mn-boxplot | hard | At least 20 of the 40 values are 100 or more. | At least 20 of the 40 values are 100 or more. | style | major | Stem fuses the count into the quantity: 'The box plot summarizes 80 kilograms of recycling collected each week' / '40 monthly rainfall, in millimeters' - reads as a total of 80 kg; the count of values is what the 'At least 40 of the 80 values' option needs. |
| m3a37fa5106 | mn-boxplot | hard | At least 20 of the 40 values are 12 or more. | At least 20 of the 40 values are 12 or more. | style | major | Stem fuses the count into the quantity: 'The box plot summarizes 80 kilograms of recycling collected each week' / '40 monthly rainfall, in millimeters' - reads as a total of 80 kg; the count of values is what the 'At least 40 of the 80 values' option needs. |
| m928d2a945c | mn-boxplot | hard | At least 20 of the 40 values are 80 or more. | At least 20 of the 40 values are 80 or more. | style | major | Stem fuses the count into the quantity: 'The box plot summarizes 80 kilograms of recycling collected each week' / '40 monthly rainfall, in millimeters' - reads as a total of 80 kg; the count of values is what the 'At least 40 of the 80 values' option needs. |
| m82e2bd6402 | mn-radians | hard | 3π/2 | 3π/2 | style | major | No-solve cue: one distractor is the key written in degrees (270 deg / 240 deg / 210 deg), so converting that option identifies the radian key without using the arc; the degree option is also the same angle (wrong unit only). |
| m4c54309caa | mn-radians | hard | 4π/3 | 4π/3 | style | major | No-solve cue: one distractor is the key written in degrees (270 deg / 240 deg / 210 deg), so converting that option identifies the radian key without using the arc; the degree option is also the same angle (wrong unit only). |
| mfef5e12038 | mn-radians | hard | 7π/6 | 7π/6 | style | major | No-solve cue: one distractor is the key written in degrees (270 deg / 240 deg / 210 deg), so converting that option identifies the radian key without using the arc; the degree option is also the same angle (wrong unit only). |
| md6f7d4e08e | mn-pct2 | hard | 20% | 20% | ambiguous | minor | Charge 50% -> 40%: keyed 20% (relative), but 10% (percentage points) is an option and is a defensible reading for a quantity already in percent. |
| m065e335889 | mn-fn-notation | medium | 64.8 | 64.8 | notation-error | minor | g names the miles->gallons function g(m) and is also the input variable of c(g); 'c(g(540))' mixes the two. |
| md1dc96c89a | mn-fn-notation | medium | 10.8 | 10.8 | notation-error | minor | g names the miles->gallons function g(m) and is also the input variable of c(g); 'c(g(540))' mixes the two. |
| m1a997381bf | mn-ineq-compare | hard | 24 | 24 | level-mismatch | minor | Labelled hard but 7h < 15 + 6h (h < 15) / 5+7h < 30+6h (h < 24) are one-step once written; the 'greatest number of hours' also lacks 'whole'. |
| m0e66ea7de9 | mn-ineq-compare | hard | 14 | 14 | level-mismatch | minor | Labelled hard but 7h < 15 + 6h (h < 15) / 5+7h < 30+6h (h < 24) are one-step once written; the 'greatest number of hours' also lacks 'whole'. |
| mb3c0a4ca02 | mn-trig | hard | 76 | 76 | level-mismatch | minor | sin x = cos y with x given: y = 90 - x is SAT easy/medium, labelled hard. |
| m121cef2258 | mn-trig | hard | 3/4 | 3/4 | level-mismatch | minor | 'Rises a over b, what is the tangent' is a one-step rise/run (SAT easy), labelled hard; trig keys also sit in the two lowest ranks in 70 of 74 family MC items (the reciprocal distractor is always largest). |
| m85e88f9e55 | mn-trig | hard | 7/24 | 7/24 | level-mismatch | minor | 'Rises a over b, what is the tangent' is a one-step rise/run (SAT easy), labelled hard; trig keys also sit in the two lowest ranks in 70 of 74 family MC items (the reciprocal distractor is always largest). |
| m0c9c2df807 | mn-trig | hard | 3/4 | 3/4 | level-mismatch | minor | 'Rises a over b, what is the tangent' is a one-step rise/run (SAT easy), labelled hard; trig keys also sit in the two lowest ranks in 70 of 74 family MC items (the reciprocal distractor is always largest). |
| m2915eb028f | mn-trig | hard | 48 | 48 | level-mismatch | minor | sin x = cos y with x given: y = 90 - x is SAT easy/medium, labelled hard. |
| m8c4b7f832c | mn-trig | hard | 3/4 | 3/4 | level-mismatch | minor | 'Rises a over b, what is the tangent' is a one-step rise/run (SAT easy), labelled hard; trig keys also sit in the two lowest ranks in 70 of 74 family MC items (the reciprocal distractor is always largest). |
| m250796008c | mn-trig | hard | 20/21 | 20/21 | level-mismatch | minor | 'Rises a over b, what is the tangent' is a one-step rise/run (SAT easy), labelled hard; trig keys also sit in the two lowest ranks in 70 of 74 family MC items (the reciprocal distractor is always largest). |
| m9592bb767c | mn-trig | hard | 3/4 | 3/4 | level-mismatch | minor | 'Rises a over b, what is the tangent' is a one-step rise/run (SAT easy), labelled hard; trig keys also sit in the two lowest ranks in 70 of 74 family MC items (the reciprocal distractor is always largest). |
| m87ee3e4254 | mn-exp-model | easy | 1,512.5 | 1,512.5 | style | minor | Model-only variant refers to 'the exhibit' with no antecedent (also 'the car', 'the survey', 'the deposit' in sibling items). |
| m7ac5e9edab | mn-formula | medium | 4 | 4 | style | minor | 'where the first members' costs are covered by a grant' does not say how many (2) - the reader must infer it from M = 7(n - 2) (8 family items). |
| m90819b68cc | mn-formula | hard | p = T/1.4 | p = T/1.4 | style | minor | 'Sales tax' of 40% (T = p + 0.4p) is not a plausible context. |
| mcb1da343e0 | mn-ineq-compare | medium | 9 | 9 | style | minor | 'Greatest number of hours' with no 'whole number' - with continuous hours (h < 10) there is no greatest; the sibling template says 'least whole number of hours'. |
| m083da1d5a2 | mn-lin-interp | medium | The amount of water in the pool when draining starts. | The amount of water in the pool when draining starts. | style | minor | Distractor reads 'The amount the amount of water in the pool decreases each hour' (doubled phrase; 9 family items). |
| m1b2d885116 | mn-lin-model | hard | 3 | 3 | style | minor | Plural with 1: 'After burning for 1 hours' / 'shifted up 1 units' (7 family items). |
| mb207ead036 | mn-moe | hard | The data don't give convincing evidence that the percents differ for all first-time visitors and all returning visitors. | The data don't give convincing evidence that the percents differ for all first-time visitors and all returning visitors. | style | minor | Samples of 'first-time visitors' and 'returning visitors' drawn from 'the commuters in a metro area' - subgroup labels do not fit the population. |
| m28e51316dd | mn-moe | hard | The data don't give convincing evidence that the percents differ for all juniors and all seniors. | The data don't give convincing evidence that the percents differ for all juniors and all seniors. | style | minor | 'Employees ... one of juniors and one of seniors' - school subgroups applied to employees. |
| m684b3d2474 | mn-pct2 | hard | $1,200 | $1,200 | style | minor | Streaming service monthly price of $1,080 - implausible. |
| m8698c00a26 | mn-quad-model | hard | 1.9 | 1.9 | style | minor | The diver is referred to as 'it' ('after it leaves the board'). |
| m4233139dbb | mn-rad | hard | 7 | 7 | style | minor | Asks for 'the sum of all values' when only x = 7 satisfies (x = -7 is extraneous); fine as a trap but the hint-free reader expects two values. |
| m0665fe283f | mn-ratio | hard | 15 | 15 | style | minor | Slot grammar: 'After 7 more students of eighth graders are added', 'How many seats of window seats', 'In the bus' / 'In the shelf' (28 family items). |
| m161dcf0800 | mn-ratio | hard | 40 | 40 | style | minor | Slot grammar: 'After 7 more students of eighth graders are added', 'How many seats of window seats', 'In the bus' / 'In the shelf' (28 family items). |
| m8717cbd91d | mn-ratio | hard | 12 | 12 | style | minor | Slot grammar: 'After 7 more students of eighth graders are added', 'How many seats of window seats', 'In the bus' / 'In the shelf' (28 family items). |
| m01049ed6f2 | mn-ratio | hard | 12 | 12 | style | minor | Slot grammar: 'After 7 more students of eighth graders are added', 'How many seats of window seats', 'In the bus' / 'In the shelf' (28 family items). |
| macba3cf0cf | mn-ratio | hard | 6 | 6 | style | minor | Slot grammar: 'After 7 more students of eighth graders are added', 'How many seats of window seats', 'In the bus' / 'In the shelf' (28 family items). |
| m29d08b4aec | mn-similar | medium | 15 | 15 | style | minor | No-solve cue: AD + DB equals BC, so DE = AD and the key repeats a label already in the figure (15, 18, 9). |
| m866460a7a9 | mn-similar | medium | 18 | 18 | style | minor | No-solve cue: AD + DB equals BC, so DE = AD and the key repeats a label already in the figure (15, 18, 9). |
| m841ff72349 | mn-similar | medium | 9 | 9 | style | minor | No-solve cue: AD + DB equals BC, so DE = AD and the key repeats a label already in the figure (15, 18, 9). |
| m1092e0aef9 | mn-similar | hard | 10 | 10 | style | minor | 'What is the height h, in meters, of a radio tower/flagpole/tree?' should be 'the' (17 family items). |
| m2209a44fc2 | mn-similar | hard | 10 | 10 | style | minor | 'What is the height h, in meters, of a radio tower/flagpole/tree?' should be 'the' (17 family items). |
| m3d2f82c2fd | mn-similar | hard | 21.6 | 21.6 | style | minor | 'What is the height h, in meters, of a radio tower/flagpole/tree?' should be 'the' (17 family items). |
| m69c7d49233 | mn-similar | hard | 12 | 12 | style | minor | 'What is the height h, in meters, of a radio tower/flagpole/tree?' should be 'the' (17 family items). |
| m19410985e6 | mn-spread | medium | 18 | 18 | style | minor | The added night's sleep value is 18 hours - implausible. |
| mb774a18655 | mn-spread | medium | Ms. Ortiz's class, because its values are more spread out from the mean | Ms. Ortiz's class, because its values are more spread out from the mean | style | minor | 'six workers in Ms. Ortiz's class' - workers in a class. |
| m2de14e093d | mn-study | hard | The new fertilizer likely caused a larger harvest for people like the volunteers in the study. | The new fertilizer likely caused a larger harvest for people like the volunteers in the study. | style | minor | Slot-filling grammar: 'LED lights is associated', 'Daily walks likely causes', 'the other half were not', 'all of the lettuce growers in a cooperative', '200 people at random from the tomato farms' and 'for people everywhere' applied to farms. |
| mc0655a00ec | mn-study | hard | LED lights likely caused a higher yield for people like the volunteers in the study. | LED lights likely caused a higher yield for people like the volunteers in the study. | style | minor | Slot-filling grammar: 'LED lights is associated', 'Daily walks likely causes', 'the other half were not', 'all of the lettuce growers in a cooperative', '200 people at random from the tomato farms' and 'for people everywhere' applied to farms. |
| m28c91caeba | mn-study | hard | LED lights likely causes a higher yield for the lettuce growers in a cooperative. | LED lights likely causes a higher yield for the lettuce growers in a cooperative. | style | minor | Slot-filling grammar: 'LED lights is associated', 'Daily walks likely causes', 'the other half were not', 'all of the lettuce growers in a cooperative', '200 people at random from the tomato farms' and 'for people everywhere' applied to farms. |
| m00fb5f8fac | mn-study | hard | Daily walks likely causes a better mood rating for the adults in a town. | Daily walks likely causes a better mood rating for the adults in a town. | style | minor | Slot-filling grammar: 'LED lights is associated', 'Daily walks likely causes', 'the other half were not', 'all of the lettuce growers in a cooperative', '200 people at random from the tomato farms' and 'for people everywhere' applied to farms. |
| m5316cfea4d | mn-study | hard | The new fertilizer likely causes a larger harvest for the tomato farms in a region. | The new fertilizer likely causes a larger harvest for the tomato farms in a region. | style | minor | Slot-filling grammar: 'LED lights is associated', 'Daily walks likely causes', 'the other half were not', 'all of the lettuce growers in a cooperative', '200 people at random from the tomato farms' and 'for people everywhere' applied to farms. |
| mcf3cd30212 | mn-study | hard | LED lights likely causes a higher yield for the lettuce growers in a cooperative. | LED lights likely causes a higher yield for the lettuce growers in a cooperative. | style | minor | Slot-filling grammar: 'LED lights is associated', 'Daily walks likely causes', 'the other half were not', 'all of the lettuce growers in a cooperative', '200 people at random from the tomato farms' and 'for people everywhere' applied to farms. |
| mb1c0ec64b5 | mn-study | hard | Daily walks likely caused a better mood rating for people like the volunteers in the study. | Daily walks likely caused a better mood rating for people like the volunteers in the study. | style | minor | Slot-filling grammar: 'LED lights is associated', 'Daily walks likely causes', 'the other half were not', 'all of the lettuce growers in a cooperative', '200 people at random from the tomato farms' and 'for people everywhere' applied to farms. |
| m0a3ec02ab8 | mn-transform | hard | y = −2^x + 1 | y = −2^x + 1 | style | minor | Plural with 1: 'After burning for 1 hours' / 'shifted up 1 units' (7 family items). |

## Cue sweep (all MC items per family)

Position = stored key index counts A/B/C/D. Rank = key's rank among numeric options, from smallest (0) to largest (3). Longest = key is the unique longest option. SPR top = most common SPR answers.

| Family | MC | Position A/B/C/D | Numeric MC | Rank 0/1/2/3 | Longest | SPR | SPR top |
|---|---|---|---|---|---|---|---|
| mn-lin-model | 140 | 33/39/38/30 | 77 | 7/47/11/12 | 2 | 60 | 40 (3), 3 (2), 4 (2) |
| mn-lin-interp | 160 | 42/40/47/31 | 0 | - | 26 | 0 | - |
| mn-ineq-context | 65 | 23/10/15/17 | 32 | 15/11/6/0 | 0 | 63 | 25 (5), 33 (4), 13 (4) |
| mn-ineq-compare | 52 | 14/9/15/14 | 52 | 0/12/24/16 | 1 | 28 | 9 (6), 15 (2), 16 (2) |
| mn-ineq-system | 106 | 22/28/33/23 | 11 | 0/3/8/0 | 1 | 14 | 27 (2), 47 (1), 33 (1) |
| mn-sys-param | 157 | 47/36/40/34 | 141 | 23/58/33/27 | 4 | 53 | 1 (7), -5 (4), -6 (4) |
| mn-sys-context | 143 | 34/41/37/31 | 74 | 17/24/30/3 | 0 | 77 | 10 (6), 15 (5), 22 (4) |
| mn-lin-count | 84 | 21/22/18/23 | 64 | 11/19/21/13 | 4 | 36 | -8 (5), -7 (4), -6 (3) |
| mn-lin-table | 78 | 19/20/19/20 | 33 | 16/5/7/5 | 5 | 32 | 11 (2), 250 (1), -18 (1) |
| mn-formula | 100 | 28/25/20/27 | 9 | 4/1/3/1 | 2 | 10 | 2 (3), 6 (2), 3 (2) |
| mn-abs | 44 | 9/12/12/11 | 3 | 0/2/1/0 | 0 | 16 | 9 (3), 3 (3), 39 (2) |
| mn-lines | 168 | 43/41/44/40 | 76 | 19/17/15/25 | 25 | 72 | 3 (6), 4 (4), 2 (4) |
| mn-exp-model | 192 | 47/38/57/50 | 50 | 4/15/25/6 | 9 | 68 | 69 (6), 119.7 (4), 72.8 (4) |
| mn-lin-vs-exp | 69 | 18/17/19/15 | 1 | 1/0/0/0 | 14 | 11 | 488 (1), 687 (1), 33 (1) |
| mn-quad-model | 120 | 36/36/22/26 | 105 | 22/39/24/20 | 9 | 64 | 2 (11), 6 (7), 5 (6) |
| mn-nonlin-system | 102 | 29/21/28/24 | 48 | 10/8/25/5 | 0 | 38 | 2 (4), 11 (3), 7 (3) |
| mn-disc | 86 | 21/16/25/24 | 58 | 30/6/7/15 | 4 | 54 | 2 (15), 0 (5), 16 (3) |
| mn-complete-square | 66 | 22/15/17/12 | 52 | 26/19/5/2 | 7 | 44 | 19 (3), -42 (3), 10 (3) |
| mn-equiv | 185 | 43/51/51/40 | 6 | 1/2/2/1 | 9 | 15 | -3 (3), 3 (2), 6 (2) |
| mn-zeros | 163 | 36/41/41/45 | 83 | 21/17/23/22 | 5 | 37 | 2 (32), 3 (2), -8 (1) |
| mn-rad | 98 | 26/25/27/20 | 26 | 0/5/8/13 | 21 | 42 | 6 (7), 3 (4), 4 (4) |
| mn-transform | 135 | 33/24/45/33 | 3 | 1/1/0/1 | 8 | 15 | -1 (3), -5 (2), -4 (2) |
| mn-fn-notation | 118 | 25/26/36/31 | 118 | 34/42/25/17 | 3 | 78 | 1 (5), 5 (3), 4 (3) |
| mn-moe | 121 | 29/27/31/34 | 39 | 0/11/20/8 | 11 | 9 | 972 (1), 13200 (1), 14400 (1) |
| mn-study | 100 | 25/25/21/29 | 0 | - | 50 | 0 | - |
| mn-spread | 89 | 22/29/18/20 | 20 | 17/3/0/0 | 39 | 31 | 3 (3), 29 (3), 15 (2) |
| mn-rates | 36 | 10/6/8/12 | 36 | 6/10/16/4 | 0 | 20 | 3 (2), 8 (2), 96 (1) |
| mn-pct2 | 49 | 10/14/13/12 | 49 | 8/9/10/22 | 1 | 27 | 60 (4), 80 (3), 150 (3) |
| mn-ratio | 78 | 17/18/23/20 | 78 | 0/44/18/16 | 1 | 42 | 56 (4), 42 (3), 12 (3) |
| mn-circle-eq | 100 | 26/23/24/27 | 5 | 4/1/0/0 | 5 | 40 | 9 (6), 6 (6), 8 (5) |
| mn-radians | 68 | 14/23/18/13 | 4 | 0/0/4/0 | 2 | 22 | 30 (3), 72 (2), 100 (2) |
| mn-trig | 74 | 20/14/17/23 | 74 | 35/35/4/0 | 0 | 26 | 3/4 (3), 9/40 (3), 5/13 (2) |
| mn-volume | 88 | 20/27/14/27 | 21 | 5/8/0/8 | 12 | 21 | 5 (2), 384 (2), 1 (2) |
| mn-special-rt | 100 | 36/28/14/22 | 0 | - | 3 | 0 | - |
| mn-similar | 84 | 20/20/22/22 | 84 | 28/12/29/15 | 0 | 36 | 6 (5), 18 (4), 9 (3) |
| mn-boxplot | 77 | 25/13/27/12 | 37 | 6/14/16/1 | 2 | 13 | 20 (3), 100 (2), 8 (1) |

## Files

- Per-item verdicts: `reports/content/solver/math-new-families-2026-11-20.jsonl` (756 lines)
- Feedback: `reports/content/feedback/math-new-families-2026-11-20.jsonl`. It has one line per flagged sampled item, plus one out-of-sample collision (mfe61d3564b) and 11 family-level lines (`math:family/<code>`). All are `open`.

