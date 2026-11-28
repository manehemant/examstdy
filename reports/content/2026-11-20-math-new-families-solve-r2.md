# SAT Math new families: second blind solve (r2), 2026-11-20

Branch `math-new-families` at **fff5af5** (committed blobs only, read with `git show fff5af5:...`; the author's working tree in SATPrep-mnf was not used). Bank `data/v4/math.json`, IDs from `reports/content/2026-11-20-math-new-families.ids.json` at fff5af5 (5,535 IDs, 40 hint codes). Solver: xp-item-solver. Round-1 report: `reports/content/2026-11-20-math-new-families-solve.md`.

## Method

- **Keyless copy.** A script made the copy in a private scratch directory. It kept only the stem, the options and the figure. It dropped `c`, `a`, `e`, `k` (the hint/why kit), `f` and `tol`. Options were reshuffled with a seeded permutation, which was stored apart from the copy. All 800 items were solved from that copy before the key was opened.
- **Sample.** 20 per family across all 40 families, for 800 items: hard 482, medium 318, easy 0. That is 566 MC and 234 SPR. The sample takes up to 14 hard per family, and medium fills the rest. Families with no hard items (lin-interp, ineq-context, lin-table, abs, lin-vs-exp, fn-notation) were sampled 20 medium. Batch-3 families are included: lin-meet, cond-prob, prob2 (prob-context), scat-model. So are the rates-hard and pct-hard templates and the typed-answer supplements.
- **Checks by script.** Arithmetic was checked by script: system combinations, IQR under 9 quantile methods, and box-plot five-number summaries decoded from the drawn pixels (they agree with the alt text). SPR equivalents were checked against the `spr.js` rules.
- **Family sweep.** Run over every served (medium + hard) item. It covers stored key position, key rank among four numeric options, longest/shortest option, and SPR answer concentration. It also re-checks each round-1 issue by regex or computation. Options are still not shuffled at runtime (`script.js` shuffles questions only), so stored position matters.
- **Hints.** The `coach.js` `mn-*` hints were tested with the hint-plus-options test, including the four new batch-3 hints.
- **Feedback.** No open feedback lines were addressed to the solver. The one disputed line (m4233139dbb, sum-of-solutions trap) is accepted as designed and was not reopened.

## Summary

- **Key agreement: 800/800 (100%).** No wrong keys, no items without an answer, no item with two defensible keys.
- Clean agree: 717/800 (89.6%). Non-agree: style 51, level-mismatch 29, factual-error 2, notation-error 1. Severity: 18 major (all no-solve answer cues), 65 minor.
- **Easy items.** None are new. The batch-3 families have 0 easy. The 8 older families keep exactly the same easy counts as round 1; their easy stems were reworded, not added. Whether easy is excluded at serve time was not checked in app code (owner decision).

### Round-1 issues: rechecked

| Round-1 issue | Status at fff5af5 |
|---|---|
| exp-model monthly factor collision | **Fixed.** 0 of 47 monthly items have a decimal option equal to b^(1/12) rounded to 2-5 dp; the distractor is now (1 ± r/12)^m. |
| Radian/degree twin giveaway | **Fixed.** 0 radian-key items carry the key in degrees. |
| Box-plot "summarizes 80 kilograms" wording | **Fixed.** 0 fused count+unit stems ("summarizes 40 commute times, in minutes, of workers"). New minor issue: 10 sleep box plots with implausible values (median 10-11 h, max 14 h). |
| zeros "how many" always 2 | **Fixed.** 18 items, now medium, answers 1/2/3/4 = 4/6/3/5. |
| Hint giveaways (study, moe, boxplot) | **Fixed.** The hints now name a method only. Hint-plus-options settles no item in any family (all 40 pass). |
| Round-1 grammar slips ("1 hours", "In the shelf", "students of eighth graders", "The amount the amount", "of a radio tower", g/g clash) | **Fixed** (0 occurrences each). New slips are listed below; the same function/variable clash now appears with C in 3 items. |
| pct2 percent vs points (50% to 40%) | **Fixed.** Now asks "by what percent of its earlier level". |
| Generous hard labels | **Partly fixed.** moe/study hard now use their own templates (two-sample comparison, MOE change; experiments). The trig "sin x = cos y with x given" and one-step tangent are gone (the slide/ramp items need Pythagoras). Remaining: **all 90 mn-lin-meet items are hard** but are one linear equation; **36 exp-model hard items** are doubling-count items whose template is also served as medium; 3 ineq-compare hard items use a flat season pass (one step). |
| similar: key repeats a figure label | **Fixed except 1** (m2e0e32399a: 1.5 m post with a 1.5 m shadow, so h = shadow = 9). |
| special-rt stored position C 14/100 | **Fixed** (A/B/C/D 25/20/33/22). |
| lin-model rank-2, ratio rank-2, trig low-rank cues (fix note: "key rank now uniform") | **Not fixed.** lin-model rank 2 in 59/86 (worse than 47/77); ratio rank 2 in 44/78; trig rank 1-2 in 59/74. Reopened. |
| spread IQR key smallest 17/20 | **Improved** (IQR key rank 11/4/8/0 of 23; never largest). New: the SD-comparison key is the longest option in 26/26. |
| disc "how many" 2 in 15/20 | **Skew moved:** now 1 in 11/20. "No real solutions" items: key 'k > #' 13/13 with option set {k<, k=, k>, k>} (the author's known boundary). |

### New / still-open findings (family sweep)

- **Major: no-solve answer cues.**
  - mn-study: the observational key is the longest option in 40/40.
  - mn-spread: the "greater standard deviation" key is the longest option in 26/26.
  - mn-prob2: the "both ... without replacement" key is the smallest option in 32/32 (author's known prob-context skew; "or/not" items have the key as the 3rd value in 31/32).
  - mn-quad-model: the "greatest area" key is rank 2 in 19/19.
  - mn-lin-model, mn-trig: rank cues as above.
- **Minor.**
  - Cues:
    - scat-model: the residual key is smallest in 18/28 (known).
    - boxplot: stored position D in 13/77.
    - volume: stored position C in 14/88.
    - moe two-sample: the key is the longest option in 18/35.
    - prob options greater than 1 (33 items).
    - 35 same-stem MC+SPR twins and 24 same-stem MC+MC pairs among served items (e.g. sculptor 4x/40 L; "within 0.1 of 7.3").
  - Figure/text:
    - 5 scat-model items state a point count that the plot does not have ("11 data points" with 9 plotted).
  - Wording:
    - "less than 2 degrees of the setting" (7)
    - typed-answer stems saying "which of the following" (19)
    - "farms who" (5)
    - "volunteers from the apartment buildings" (4)
    - bus vs train commuters asked whether they use public transit (5)
    - "the two amounts are equal" for heights/elevations (39)
    - "a $85" (2)
    - "g(x) = x² ." (5)
    - comma-less 4-5 digit distractors in ineq-context (9)
  - Plausibility:
    - candles 255-493 cm tall (14/14 candle items)
    - student sleep box plots up to 14 h (10)
  - Level: lin-interp and lin-vs-exp medium items still read as SAT easy, and with easy unserved they are the de facto easiest items.
- Checked and **not** flagged:
  - mn-abs "within" with both < and ≤ options (13 items). The SAT treats "within" as inclusive, and the family uses "less than" for strict, consistently.
  - IQR typed answers. The keys use the median-of-halves method (TI-84/Desmos and SAT convention); linear interpolation would give different values for some data sets.
  - mn-rad sum-of-solutions trap (disputed line accepted).

## Agreement by family

| Family | Sampled medium/hard | Key agree | Clean agree | Flags in sample |
|---|---|---|---|---|
| mn-lin-model | 6/14 | 20/20 | 20/20 | - |
| mn-lin-interp | 20/0 | 20/20 | 20/20 | - |
| mn-ineq-context | 20/0 | 20/20 | 16/20 | style 4 |
| mn-ineq-compare | 6/14 | 20/20 | 18/20 | level-mismatch 2 |
| mn-ineq-system | 6/14 | 20/20 | 20/20 | - |
| mn-sys-param | 6/14 | 20/20 | 20/20 | - |
| mn-sys-context | 6/14 | 20/20 | 20/20 | - |
| mn-lin-count | 6/14 | 20/20 | 20/20 | - |
| mn-lin-table | 20/0 | 20/20 | 20/20 | - |
| mn-formula | 6/14 | 20/20 | 20/20 | - |
| mn-abs | 20/0 | 20/20 | 17/20 | style 3 |
| mn-lines | 6/14 | 20/20 | 20/20 | - |
| mn-exp-model | 6/14 | 20/20 | 11/20 | level-mismatch 7, style 2 |
| mn-lin-vs-exp | 20/0 | 20/20 | 20/20 | - |
| mn-quad-model | 6/14 | 20/20 | 20/20 | - |
| mn-nonlin-system | 6/14 | 20/20 | 20/20 | - |
| mn-disc | 6/14 | 20/20 | 20/20 | - |
| mn-complete-square | 6/14 | 20/20 | 20/20 | - |
| mn-equiv | 6/14 | 20/20 | 20/20 | - |
| mn-zeros | 6/14 | 20/20 | 20/20 | - |
| mn-rad | 6/14 | 20/20 | 20/20 | - |
| mn-transform | 6/14 | 20/20 | 20/20 | - |
| mn-fn-notation | 20/0 | 20/20 | 17/20 | style 2, notation-error 1 |
| mn-moe | 6/14 | 20/20 | 17/20 | style 3 |
| mn-study | 6/14 | 20/20 | 7/20 | style 13 |
| mn-spread | 6/14 | 20/20 | 17/20 | style 3 |
| mn-rates | 6/14 | 20/20 | 20/20 | - |
| mn-pct2 | 6/14 | 20/20 | 20/20 | - |
| mn-ratio | 6/14 | 20/20 | 20/20 | - |
| mn-circle-eq | 6/14 | 20/20 | 20/20 | - |
| mn-radians | 6/14 | 20/20 | 20/20 | - |
| mn-trig | 6/14 | 20/20 | 20/20 | - |
| mn-volume | 6/14 | 20/20 | 19/20 | style 1 |
| mn-special-rt | 6/14 | 20/20 | 20/20 | - |
| mn-similar | 6/14 | 20/20 | 19/20 | style 1 |
| mn-boxplot | 6/14 | 20/20 | 15/20 | style 5 |
| mn-lin-meet | 0/20 | 20/20 | 0/20 | level-mismatch 20 |
| mn-cond-prob | 6/14 | 20/20 | 20/20 | - |
| mn-prob2 | 6/14 | 20/20 | 6/20 | style 14 |
| mn-scat-model | 6/14 | 20/20 | 18/20 | factual-error 2 |

## Family cue sweep (all served medium + hard items, fff5af5)

Stored position = index of the key in the committed option order. Key rank = position of the key value among four numeric options, from smallest (1) to largest (4). Key longest/shortest = key is the unique longest/shortest option, out of the items whose options differ in length.

| Family | Served M+H | MC/SPR | Stored pos A-D | Key rank 1-4 (numeric MC) | Key longest | Key shortest | Top SPR answers |
|---|---|---|---|---|---|---|---|
| mn-lin-model | 210 | 140/70 | 39/37/39/25 | 9/59/11/7 | 1/113 | 3/113 | 50 (4), 80 (3), 35 (3) |
| mn-lin-interp | 120 | 120/0 | 35/24/30/31 | 0/0/0/0 | 33/120 | 15/120 |  |
| mn-ineq-context | 90 | 45/45 | 14/13/9/9 | 4/10/6/0 | 0/34 | 1/34 | 33 (7), 38 (3), 31 (3) |
| mn-ineq-compare | 80 | 52/28 | 12/17/10/13 | 0/15/29/8 | 0/37 | 0/37 | 9 (4), 7 (4), 11 (2) |
| mn-ineq-system | 120 | 105/15 | 25/29/28/23 | 0/1/3/1 | 2/48 | 5/48 | 36 (2), 16 (2), 27 (2) |
| mn-sys-param | 220 | 157/63 | 37/40/31/49 | 30/47/37/20 | 7/153 | 43/153 | 4 (6), -3 (6), 5 (6) |
| mn-sys-context | 220 | 144/76 | 29/43/33/39 | 15/33/25/2 | 0/114 | 12/114 | 22 (7), 15 (4), 9 (3) |
| mn-lin-count | 120 | 84/36 | 19/18/25/22 | 18/19/14/16 | 13/80 | 12/80 | -4 (4), -3 (3), -6 (3) |
| mn-lin-table | 80 | 48/32 | 13/12/13/10 | 11/9/8/6 | 1/39 | 7/39 | 150 (2), 25 (2), 250 (2) |
| mn-formula | 110 | 100/10 | 29/22/24/25 | 6/0/1/4 | 4/100 | 7/100 | 3 (3), 5 (3), 2 (2) |
| mn-abs | 60 | 42/18 | 11/10/12/9 | 2/2/0/0 | 0/24 | 0/24 | 7 (2), 29 (2), 41 (2) |
| mn-lines | 240 | 168/72 | 42/42/42/42 | 21/13/15/23 | 33/165 | 20/165 | 1 (4), 6 (4), 2 (4) |
| mn-exp-model | 200 | 149/51 | 31/40/37/41 | 0/11/14/3 | 15/89 | 0/89 | 21 (5), 16000 (4), 1600 (4) |
| mn-lin-vs-exp | 80 | 72/8 | 21/14/18/19 | 0/4/0/0 | 13/72 | 4/72 | 1211 (1), 536 (1), 405 (1) |
| mn-quad-model | 171 | 98/73 | 22/22/29/25 | 17/45/16/20 | 9/88 | 0/88 | 2 (10), 6 (8), 5 (8) |
| mn-nonlin-system | 140 | 102/38 | 33/25/22/22 | 6/11/20/3 | 1/96 | 2/96 | -10 (4), 6 (2), -2 (2) |
| mn-disc | 140 | 88/52 | 18/22/23/25 | 24/6/13/20 | 5/79 | 5/79 | 1 (11), 2 (7), 30 (3) |
| mn-complete-square | 110 | 66/44 | 18/18/12/18 | 21/19/8/7 | 6/64 | 4/64 | 10 (3), -5 (2), -45 (2) |
| mn-equiv | 210 | 185/25 | 49/37/50/49 | 6/5/2/5 | 5/168 | 6/168 | -3 (7), 2 (3), -5 (2) |
| mn-zeros | 168 | 110/58 | 28/25/23/34 | 10/14/18/6 | 1/51 | 8/51 | 2 (11), 4 (10), 1 (4) |
| mn-rad | 140 | 98/42 | 26/29/17/26 | 0/6/10/13 | 16/98 | 9/98 | 0 (5), 3 (4), 6 (4) |
| mn-transform | 120 | 105/15 | 21/31/23/30 | 3/1/2/4 | 3/67 | 4/67 | 2 (3), -2 (2), -4 (2) |
| mn-fn-notation | 96 | 48/48 | 11/15/9/13 | 12/12/12/12 | 3/41 | 4/41 | 5 (7), 2 (5), 7 (4) |
| mn-moe | 140 | 121/19 | 21/27/43/30 | 0/4/14/2 | 24/117 | 0/117 | 832 (1), 1287 (1), 59500 (1) |
| mn-study | 100 | 100/0 | 18/25/29/28 | 0/0/0/0 | 60/100 | 0/100 |  |
| mn-spread | 142 | 90/52 | 21/14/29/26 | 16/4/19/0 | 29/87 | 2/87 | 41 (3), 10 (3), 3 (3) |
| mn-rates | 83 | 51/32 | 10/14/14/13 | 7/15/23/6 | 0/51 | 13/51 | 3 (3), 48 (2), 5 (2) |
| mn-pct2 | 100 | 62/38 | 14/15/17/16 | 8/17/12/20 | 0/52 | 8/52 | 60 (4), 120 (3), 160 (3) |
| mn-ratio | 130 | 78/52 | 18/22/19/19 | 12/44/15/7 | 0/66 | 3/66 | 12 (4), 30 (4), 84 (3) |
| mn-circle-eq | 166 | 99/67 | 21/27/21/30 | 11/1/0/0 | 6/90 | 15/90 | 9 (11), 8 (11), 7 (10) |
| mn-radians | 102 | 70/32 | 15/20/24/11 | 0/0/5/0 | 1/67 | 7/67 | 60 (5), 45 (2), 48 (2) |
| mn-trig | 118 | 74/44 | 19/19/21/15 | 26/33/11/4 | 0/44 | 0/44 | 3/4 (5), 20/21 (3), 8/15 (3) |
| mn-volume | 121 | 88/33 | 29/20/14/25 | 5/10/0/10 | 12/77 | 0/77 | 5 (4), 1024 (2), 13/3 (2) |
| mn-special-rt | 100 | 100/0 | 25/20/33/22 | 0/0/0/0 | 4/100 | 40/100 |  |
| mn-similar | 130 | 84/46 | 14/20/22/28 | 22/8/27/27 | 3/72 | 9/72 | 18 (5), 6 (3), 15 (2) |
| mn-boxplot | 100 | 77/23 | 19/17/28/13 | 2/14/18/3 | 2/54 | 4/54 | 20 (4), 50 (3), 12 (2) |
| mn-lin-meet | 90 | 49/41 | 11/10/15/13 | 3/14/13/19 | 1/49 | 8/49 | 5 (7), 11 (6), 13 (2) |
| mn-cond-prob | 120 | 77/43 | 14/22/20/21 | 13/17/19/28 | 1/68 | 0/68 | 19/90 (2), 3/10 (1), 27/95 (1) |
| mn-prob2 | 100 | 64/36 | 18/17/19/10 | 32/1/31/0 | 4/64 | 1/64 | 5/7 (2), 7 (2), 22/155 (2) |
| mn-scat-model | 70 | 58/12 | 20/14/10/14 | 18/9/1/0 | 1/57 | 20/57 | 3 (3), -1 (3), 2 (2) |

## Non-agree items (sample)

Every key agrees with the blind answer. The items below agree on the key but carry a flag.

| ID | Family | Diff | Verdict | Sev | Issue |
|---|---|---|---|---|---|
| m073e3c5ec9 | mn-ineq-context | medium | style | minor | Distractor printed without a thousands comma (1650 / 21000 / 3150 / 1320) while the bank uses commas; the product-type ones are also implausible throwaways (9 family items). |
| md65d87e2a8 | mn-ineq-context | medium | style | minor | Distractor printed without a thousands comma (1650 / 21000 / 3150 / 1320) while the bank uses commas; the product-type ones are also implausible throwaways (9 family items). |
| mb3d5dc145b | mn-ineq-context | medium | style | minor | Distractor printed without a thousands comma (1650 / 21000 / 3150 / 1320) while the bank uses commas; the product-type ones are also implausible throwaways (9 family items). |
| mf1e50b0255 | mn-ineq-context | medium | style | minor | Distractor printed without a thousands comma (1650 / 21000 / 3150 / 1320) while the bank uses commas; the product-type ones are also implausible throwaways (9 family items). |
| md57d793231 | mn-ineq-compare | hard | level-mismatch | minor | Labelled hard but the flat season pass (no per-swim fee) makes it one inequality, 6.5s > 90 (3 family hard items). |
| mc43887d37c | mn-ineq-compare | hard | level-mismatch | minor | Labelled hard but the flat season pass (no per-swim fee) makes it one inequality, 6.5s > 90 (3 family hard items). |
| m361e86cc16 | mn-abs | medium | style | minor | 'less than 2 degrees/seconds of the setting/target' is ungrammatical (7 family items). |
| m46d8985716 | mn-abs | medium | style | minor | Exact stem twin m826263829d ('within 0.1 of 7.3') with a different distractor set; 24 MC+MC same-stem pairs in the served set. |
| m5a8647d9fb | mn-abs | medium | style | minor | 'less than 2 degrees/seconds of the setting/target' is ungrammatical (7 family items). |
| m0d790d88bb | mn-exp-model | hard | level-mismatch | minor | Doubling every k units, value after a whole number of periods (2-4 doublings) is SAT medium; the same template is also served as medium (36 hard items: video 14, algae 11, bacteria 11). |
| mebb052d5ed | mn-exp-model | hard | level-mismatch | minor | Doubling every k units, value after a whole number of periods (2-4 doublings) is SAT medium; the same template is also served as medium (36 hard items: video 14, algae 11, bacteria 11). |
| m134e5f2cfb | mn-exp-model | hard | level-mismatch | minor | Doubling every k units, value after a whole number of periods (2-4 doublings) is SAT medium; the same template is also served as medium (36 hard items: video 14, algae 11, bacteria 11). |
| m192f74c638 | mn-exp-model | hard | level-mismatch | minor | Doubling every k units, value after a whole number of periods (2-4 doublings) is SAT medium; the same template is also served as medium (36 hard items: video 14, algae 11, bacteria 11). |
| me01085003f | mn-exp-model | hard | level-mismatch | minor | Doubling every k units, value after a whole number of periods (2-4 doublings) is SAT medium; the same template is also served as medium (36 hard items: video 14, algae 11, bacteria 11). |
| m8ba8141989 | mn-exp-model | hard | level-mismatch | minor | Doubling every k units, value after a whole number of periods (2-4 doublings) is SAT medium; the same template is also served as medium (36 hard items: video 14, algae 11, bacteria 11). |
| m421ddb2d1a | mn-exp-model | hard | level-mismatch | minor | Doubling every k units, value after a whole number of periods (2-4 doublings) is SAT medium; the same template is also served as medium (36 hard items: video 14, algae 11, bacteria 11). |
| mbf0fac1ab4 | mn-exp-model | medium | style | minor | Model-only stem slips back to a generic object after a named one ('the number of tickets a museum exhibit sells in its week w + 1', 'the balance of a savings account t years after a deposit is made'). |
| m91bdd20b70 | mn-exp-model | medium | style | minor | Model-only stem slips back to a generic object after a named one ('the number of tickets a museum exhibit sells in its week w + 1', 'the balance of a savings account t years after a deposit is made'). |
| me172c8c6f0 | mn-fn-notation | medium | style | minor | Stray space before the period: 'g(x) = x² .' (5 family items). |
| m59809b9197 | mn-fn-notation | medium | style | minor | Stray space before the period: 'g(x) = x² .' (5 family items). |
| m5123ae636a | mn-fn-notation | medium | notation-error | minor | C names the function C(F) and is also the input variable of K(C); 'K(C(68))' mixes the two (3 items; same pattern as the c(g(540)) clash fixed last round). |
| m7913181dc5 | mn-moe | hard | style | minor | 'Survey 400 farms who volunteer' - farms are not 'who' (5 items). |
| m2ecdfd791a | mn-moe | hard | style | minor | Samples of bus commuters and train commuters are asked whether they 'use public transit most days' - both groups are transit users by definition (5 hard items). |
| mf1fd70a7eb | mn-moe | medium | style | minor | Typed-answer item says 'which of the following is the best estimate' with no choices (19 family SPR items). |
| mc4d988dc45 | mn-study | hard | style | minor | '240 volunteers from the apartment buildings in a city' and 'for buildings like the volunteers' - buildings as volunteers (4 items). |
| m5bc7aae0e6 | mn-study | hard | style | minor | Cue: in random-sample + random-assignment items the key is the longest option in 20 of 28. |
| m4e39f9b247 | mn-study | hard | style | minor | Cue: in random-sample + random-assignment items the key is the longest option in 20 of 28. |
| m4f95009d85 | mn-study | hard | style | minor | '240 volunteers from the apartment buildings in a city' and 'for buildings like the volunteers' - buildings as volunteers (4 items). |
| m1935a64f93 | mn-study | hard | style | minor | Cue: in random-sample + random-assignment items the key is the longest option in 20 of 28. |
| m0f54713adf | mn-study | hard | style | minor | Cue: in random-sample + random-assignment items the key is the longest option in 20 of 28. |
| m44ea5fa873 | mn-study | hard | style | minor | Cue: in random-sample + random-assignment items the key is the longest option in 20 of 28. |
| me151542116 | mn-study | medium | style | major | No-solve cue: in the observational 'which conclusion' items the key ('Among the ..., X is associated with ...') is the longest option in 40 of 40 family items. |
| m75801a0bca | mn-study | medium | style | major | No-solve cue: in the observational 'which conclusion' items the key ('Among the ..., X is associated with ...') is the longest option in 40 of 40 family items. |
| md81edfb64f | mn-study | medium | style | major | No-solve cue: in the observational 'which conclusion' items the key ('Among the ..., X is associated with ...') is the longest option in 40 of 40 family items. |
| m2ec995d681 | mn-study | medium | style | major | No-solve cue: in the observational 'which conclusion' items the key ('Among the ..., X is associated with ...') is the longest option in 40 of 40 family items. |
| m617d7622d3 | mn-study | medium | style | major | No-solve cue: in the observational 'which conclusion' items the key ('Among the ..., X is associated with ...') is the longest option in 40 of 40 family items. |
| m2c174f5f53 | mn-study | medium | style | major | No-solve cue: in the observational 'which conclusion' items the key ('Among the ..., X is associated with ...') is the longest option in 40 of 40 family items. |
| me6d2a6794d | mn-spread | medium | style | major | No-solve cue: 'Which data set has the greater standard deviation?' - the key ('..., because its values are more spread out from the mean') is the longest option in 26 of 26 family items. |
| m76c59dcd21 | mn-spread | medium | style | major | No-solve cue: 'Which data set has the greater standard deviation?' - the key ('..., because its values are more spread out from the mean') is the longest option in 26 of 26 family items. |
| m3b4ab8163a | mn-spread | medium | style | major | No-solve cue: 'Which data set has the greater standard deviation?' - the key ('..., because its values are more spread out from the mean') is the longest option in 26 of 26 family items. |
| m2f50cb4689 | mn-volume | hard | style | minor | Same stem as m00e791ac4e (sculptor, 4x lengths, 40 L) served as both MC and SPR; 35 stem pairs/triples in the served set are MC+SPR or MC+MC twins. |
| m2e0e32399a | mn-similar | hard | style | minor | Key 9 repeats the shadow label 9 (post 1.5 m with a 1.5 m shadow, so h = shadow); the fix note says keys never repeat a label but this item does (1 of 130). |
| m340a09e9df | mn-boxplot | hard | style | minor | Implausible nightly sleep values for students (median 10-11 h, Q3 12-13 h, max 13-14 h); 10 family box plots. |
| m0f432f16ee | mn-boxplot | hard | style | minor | Implausible nightly sleep values for students (median 10-11 h, Q3 12-13 h, max 13-14 h); 10 family box plots. |
| m09b51e90d3 | mn-boxplot | hard | style | minor | Implausible nightly sleep values for students (median 10-11 h, Q3 12-13 h, max 13-14 h); 10 family box plots. |
| m1972c23260 | mn-boxplot | hard | style | minor | Implausible nightly sleep values for students (median 10-11 h, Q3 12-13 h, max 13-14 h); 10 family box plots. |
| m0485490452 | mn-boxplot | medium | style | minor | Implausible nightly sleep values for students (median 10-11 h, Q3 12-13 h, max 13-14 h); 10 family box plots. |
| md4cac90768 | mn-lin-meet | hard | level-mismatch | minor | All 90 mn-lin-meet items are labelled hard but are one linear equation (start ± rate·t equal) - SAT medium. Also: candles 255-493 cm tall (14/14 candle items), 'At some moment the two amounts are equal' for heights/elevations (39 items), 'a $85' (2). |
| m7c409233eb | mn-lin-meet | hard | level-mismatch | minor | All 90 mn-lin-meet items are labelled hard but are one linear equation (start ± rate·t equal) - SAT medium. Also: candles 255-493 cm tall (14/14 candle items), 'At some moment the two amounts are equal' for heights/elevations (39 items), 'a $85' (2). |
| mc3e1f9cfa1 | mn-lin-meet | hard | level-mismatch | minor | All 90 mn-lin-meet items are labelled hard but are one linear equation (start ± rate·t equal) - SAT medium. Also: candles 255-493 cm tall (14/14 candle items), 'At some moment the two amounts are equal' for heights/elevations (39 items), 'a $85' (2). |
| mbf0ca516aa | mn-lin-meet | hard | level-mismatch | minor | All 90 mn-lin-meet items are labelled hard but are one linear equation (start ± rate·t equal) - SAT medium. Also: candles 255-493 cm tall (14/14 candle items), 'At some moment the two amounts are equal' for heights/elevations (39 items), 'a $85' (2). |
| mbffd6fe438 | mn-lin-meet | hard | level-mismatch | minor | All 90 mn-lin-meet items are labelled hard but are one linear equation (start ± rate·t equal) - SAT medium. Also: candles 255-493 cm tall (14/14 candle items), 'At some moment the two amounts are equal' for heights/elevations (39 items), 'a $85' (2). |
| m9c87fc958b | mn-lin-meet | hard | level-mismatch | minor | All 90 mn-lin-meet items are labelled hard but are one linear equation (start ± rate·t equal) - SAT medium. Also: candles 255-493 cm tall (14/14 candle items), 'At some moment the two amounts are equal' for heights/elevations (39 items), 'a $85' (2). |
| m4b04b76f76 | mn-lin-meet | hard | level-mismatch | minor | All 90 mn-lin-meet items are labelled hard but are one linear equation (start ± rate·t equal) - SAT medium. Also: candles 255-493 cm tall (14/14 candle items), 'At some moment the two amounts are equal' for heights/elevations (39 items), 'a $85' (2). |
| m7d3898c70a | mn-lin-meet | hard | level-mismatch | minor | All 90 mn-lin-meet items are labelled hard but are one linear equation (start ± rate·t equal) - SAT medium. Also: candles 255-493 cm tall (14/14 candle items), 'At some moment the two amounts are equal' for heights/elevations (39 items), 'a $85' (2). |
| mb163e92470 | mn-lin-meet | hard | level-mismatch | minor | All 90 mn-lin-meet items are labelled hard but are one linear equation (start ± rate·t equal) - SAT medium. Also: candles 255-493 cm tall (14/14 candle items), 'At some moment the two amounts are equal' for heights/elevations (39 items), 'a $85' (2). |
| mfb29cf7872 | mn-lin-meet | hard | level-mismatch | minor | All 90 mn-lin-meet items are labelled hard but are one linear equation (start ± rate·t equal) - SAT medium. Also: candles 255-493 cm tall (14/14 candle items), 'At some moment the two amounts are equal' for heights/elevations (39 items), 'a $85' (2). |
| m81b1723c59 | mn-lin-meet | hard | level-mismatch | minor | All 90 mn-lin-meet items are labelled hard but are one linear equation (start ± rate·t equal) - SAT medium. Also: candles 255-493 cm tall (14/14 candle items), 'At some moment the two amounts are equal' for heights/elevations (39 items), 'a $85' (2). |
| mde1bf63b6c | mn-lin-meet | hard | level-mismatch | minor | All 90 mn-lin-meet items are labelled hard but are one linear equation (start ± rate·t equal) - SAT medium. Also: candles 255-493 cm tall (14/14 candle items), 'At some moment the two amounts are equal' for heights/elevations (39 items), 'a $85' (2). |
| m248ce30b58 | mn-lin-meet | hard | level-mismatch | minor | All 90 mn-lin-meet items are labelled hard but are one linear equation (start ± rate·t equal) - SAT medium. Also: candles 255-493 cm tall (14/14 candle items), 'At some moment the two amounts are equal' for heights/elevations (39 items), 'a $85' (2). |
| m4a3601b09d | mn-lin-meet | hard | level-mismatch | minor | All 90 mn-lin-meet items are labelled hard but are one linear equation (start ± rate·t equal) - SAT medium. Also: candles 255-493 cm tall (14/14 candle items), 'At some moment the two amounts are equal' for heights/elevations (39 items), 'a $85' (2). |
| mf271d51a75 | mn-lin-meet | hard | level-mismatch | minor | All 90 mn-lin-meet items are labelled hard but are one linear equation (start ± rate·t equal) - SAT medium. Also: candles 255-493 cm tall (14/14 candle items), 'At some moment the two amounts are equal' for heights/elevations (39 items), 'a $85' (2). |
| md82d9522e9 | mn-lin-meet | hard | level-mismatch | minor | All 90 mn-lin-meet items are labelled hard but are one linear equation (start ± rate·t equal) - SAT medium. Also: candles 255-493 cm tall (14/14 candle items), 'At some moment the two amounts are equal' for heights/elevations (39 items), 'a $85' (2). |
| m562b96effd | mn-lin-meet | hard | level-mismatch | minor | All 90 mn-lin-meet items are labelled hard but are one linear equation (start ± rate·t equal) - SAT medium. Also: candles 255-493 cm tall (14/14 candle items), 'At some moment the two amounts are equal' for heights/elevations (39 items), 'a $85' (2). |
| m31bde3a4d6 | mn-lin-meet | hard | level-mismatch | minor | All 90 mn-lin-meet items are labelled hard but are one linear equation (start ± rate·t equal) - SAT medium. Also: candles 255-493 cm tall (14/14 candle items), 'At some moment the two amounts are equal' for heights/elevations (39 items), 'a $85' (2). |
| mdba2f80313 | mn-lin-meet | hard | level-mismatch | minor | All 90 mn-lin-meet items are labelled hard but are one linear equation (start ± rate·t equal) - SAT medium. Also: candles 255-493 cm tall (14/14 candle items), 'At some moment the two amounts are equal' for heights/elevations (39 items), 'a $85' (2). |
| m6c85ff0d1e | mn-lin-meet | hard | level-mismatch | minor | All 90 mn-lin-meet items are labelled hard but are one linear equation (start ± rate·t equal) - SAT medium. Also: candles 255-493 cm tall (14/14 candle items), 'At some moment the two amounts are equal' for heights/elevations (39 items), 'a $85' (2). |
| m014a279f1c | mn-prob2 | hard | style | major | No-solve cue (known skew, still open): 'both ... without replacement' - the key is the smallest option in 32 of 32 family MC items (with-replacement square and the single-pick fraction are always larger). |
| mee8b5b6c09 | mn-prob2 | hard | style | major | No-solve cue (known skew, still open): 'both ... without replacement' - the key is the smallest option in 32 of 32 family MC items (with-replacement square and the single-pick fraction are always larger). |
| m30ca51847c | mn-prob2 | hard | style | major | No-solve cue (known skew, still open): 'both ... without replacement' - the key is the smallest option in 32 of 32 family MC items (with-replacement square and the single-pick fraction are always larger). |
| m9cc36fdb0d | mn-prob2 | hard | style | major | No-solve cue (known skew, still open): 'both ... without replacement' - the key is the smallest option in 32 of 32 family MC items (with-replacement square and the single-pick fraction are always larger). |
| m16e738e779 | mn-prob2 | hard | style | major | No-solve cue (known skew, still open): 'both ... without replacement' - the key is the smallest option in 32 of 32 family MC items (with-replacement square and the single-pick fraction are always larger). |
| m56d49afb18 | mn-prob2 | hard | style | major | No-solve cue (known skew, still open): 'both ... without replacement' - the key is the smallest option in 32 of 32 family MC items (with-replacement square and the single-pick fraction are always larger). |
| m6563582088 | mn-prob2 | hard | style | major | No-solve cue (known skew, still open): 'both ... without replacement' - the key is the smallest option in 32 of 32 family MC items (with-replacement square and the single-pick fraction are always larger). |
| m093ac2957f | mn-prob2 | hard | style | major | No-solve cue (known skew, still open): 'both ... without replacement' - the key is the smallest option in 32 of 32 family MC items (with-replacement square and the single-pick fraction are always larger). |
| mb2bb197d0d | mn-prob2 | hard | style | major | No-solve cue (known skew, still open): 'both ... without replacement' - the key is the smallest option in 32 of 32 family MC items (with-replacement square and the single-pick fraction are always larger). |
| m51fce63128 | mn-prob2 | medium | style | minor | Probability distractor greater than 1 (11/8, 30/13, 7/3, 5/4, 2) can be struck without solving (33 family items). |
| m98a768da88 | mn-prob2 | medium | style | minor | Probability distractor greater than 1 (11/8, 30/13, 7/3, 5/4, 2) can be struck without solving (33 family items). |
| m250db31b59 | mn-prob2 | medium | style | minor | Probability distractor greater than 1 (11/8, 30/13, 7/3, 5/4, 2) can be struck without solving (33 family items). |
| mec2904c344 | mn-prob2 | medium | style | minor | Probability distractor greater than 1 (11/8, 30/13, 7/3, 5/4, 2) can be struck without solving (33 family items). |
| m877adaa0f9 | mn-prob2 | medium | style | minor | Probability distractor greater than 1 (11/8, 30/13, 7/3, 5/4, 2) can be struck without solving (33 family items). |
| m640d55a86d | mn-scat-model | medium | factual-error | minor | Stem says 'shows 11 data points' but the plot has 9 (5 family items: 2 say 11 with 9, 3 say 10 with 9 or 8). |
| mda29e11786 | mn-scat-model | medium | factual-error | minor | Stem says 'shows 11 data points' but the plot has 9 (5 family items: 2 say 11 with 9, 3 say 10 with 9 or 8). |

## Files

- Per-item results (800 lines): `reports/content/solver/math-new-families-r2-2026-11-20.jsonl`
- Feedback: 97 open lines appended to `reports/content/feedback/math-new-families-2026-11-20.jsonl` (83 per item, 14 family-level `math:family/<code>`, all `round: "r2 (fff5af5)"`). The earlier 104 lines are untouched.
