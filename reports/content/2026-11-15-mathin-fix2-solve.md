# Blind solve: math-in fix 2 (JEE Main and Advanced), 2026-11-15

Solver: independent blind solver. Source: `content/math-in/` (matches 7a4f6c9 on origin/phase-4c; `git diff 7a4f6c9 -- content/math-in` is empty; `run.js --check` passes: the 22 generated items match a fresh build).
Method: a script copied the 19 items into the scratchpad. It removed key, explanation, why, hint, answer, correct, solution, notes, review and provenance at every level, and shuffled the options. I solved every item from that copy, and only then compared with the keys. I also checked each key against an independent sympy solve. Per-item lines: `reports/content/2026-11-15-mathin-fix2-solve.jsonl`.

## Counts (19 items)

| verdict | n |
|---|---|
| agree | 11 |
| disagree | 0 |
| style (answer cue) | 8 |
| ambiguous / factual / notation / level | 0 |

All 19 keys are correct and none is ambiguous (19/19). All six relabels fit their stored levels.

## Items to change

| id | severity | issue |
|---|---|---|
| xb9rputx80, s66156gjd5, 18fp56702a (lim-factor) | major | **Grid-diagonal cue.** The four options form a 2x2 grid: two absolute numerators times two denominators. One corner is the ratio of the stem's x-coefficients (13/14, 13/5, -1/9), and the key is always the corner diagonal to it. This decides all 3 shipped items without doing the limit. |
| agnuwcyy6o, lgz9okmzb0, y2q6sjqebj (lim-sqrt-diff) | moderate | **Difference-hub cue.** Count, for each option, the differences to the other options that equal +-p, +-q, +-p/2 or +-q/2 (the stem's x-coefficients). The key has the highest count, or ties for it. In each shipped item the key ties with one distractor, so this rule gives 50%. |
| sau94ba2sh (authored, relabel) | moderate | 1/6, 1/3, 2/3 are a geometric progression with the key in the middle, and 3 is its reciprocal. The key is the only option linked to all three others by halving, doubling or inverting. Break the progression (replace 2/3 or 1/6 with a slip that is not in ratio 2 to the key). |
| 2s2qakgopd (quad-shift-roots) | minor | Here p = h = -1, so the key x^2 + x + 2 is the stem with the sign of x flipped. Across the family, a mirror option appears in 77 of 500 seeds and is the key 38 times. Fix: reject seeds with abs(p) = abs(h), or at least p = h. |

## Generator sweep, seeds 1-500 (each of the 4 families)

An independent sympy solve, which parses the stems and does not use `check`, matches the key in 2000 of 2000 items. No family produced duplicate options. Numeric options are always in ascending order. Every quad-shift-roots item is a 2x2 coefficient grid.

| family | key rank 0/1/2/3 | cue found | accuracy of the no-maths rule |
|---|---|---|---|
| lim-factor | .23/.26/.25/.26 | 2x2 grid of numerator by denominator in 419 of 500 items. In 414 of them a stem-visible corner (the x-coefficient ratio in 367, the constant-term ratio in 47) is present, and the diagonal corner is the key every time (414 of 414). | **87%** overall (with a random guess otherwise). Major. |
| lim-sqrt-diff | .23/.26/.25/.26 | Difference hub using the visible coefficients p and q (fires in 442 of 500 items) | **62%** when it fires. Moderate. |
| quad-sum-squares | .23/.26/.25/.26 | The option with the odd residue of its numerator mod 2 (174 items) or mod 4 (396 items) is almost never the key (0 and 1.4%). A hub over differences in multiples of ac/a^2 gives 37.5%. | Eliminates one option (about 1/3). Minor, advisory. |
| quad-shift-roots | positions .27/.24/.23/.26 | Sharing a constant or x-coefficient with the stem, sign and size rules: all about 25%. Picking the mirror option, when present, gives 49%. | Minor (15% of seeds). |

Other rules checked with no lift: nearest the mean, largest or smallest absolute value, sign odd-one, majority denominator, and numerator/denominator sharing hub (lim-factor 0.28, the rest 0.25).

### Suggested generator fixes
- **lim-factor:** reject distractor sets in which the absolute numerators and the denominators form a full 2x2 grid. In practice this means never taking all three of (a+b)/(a+c), (a-b)/(a-c) and (a+b)/(a-c), or all three of -b/(a+c), (a-b)/c and -b/c. After the change, re-run the share-hub rule, which is currently 0.28.
- **lim-sqrt-diff:** in `pickDistractors`, reject sets where the key's count of visible-coefficient differences is a strict or tied maximum, or cap the rule at about 30% over the sweep.
- **quad-shift-roots:** skip the case abs(p) = abs(h).
- **quad-sum-squares (optional):** avoid sets where exactly one numerator has a different residue mod 2 or mod 4.

## Per-item notes (working in the jsonl)

- Levels: 1sc7jowbrf (jee-main medium), sau94ba2sh (easy), tgali01ssa (jee-main medium-hard), aw8wy98fy3 and 86fgn791la (jee-adv medium-hard), and su7t3mjkyh (jee-adv medium) all fit. c26h0tn1be at jee-adv medium-hard is defensible; medium would also be defensible (advisory). The quad-shift-roots items at jee-main medium are on the easy side (advisory).
- 1sc7jowbrf's new hint ("what does the graph look like at x = 1?") points the student toward f(1) < 0 but does not state the rule. Acceptable.
- c26h0tn1be: every option is a one-to-one matching, and every row splits 2-2. Rows A and C always move together (A-5 goes with C-2), while B and D vary independently. Each option agrees with the other options in 4 row positions in total, so voting gives nothing, and no single row decides. Two independent rows are needed. The distractors are plausible slips: 1^inf = 1, ln 5, e^{+1/2}, and C = e.
- The other hints (factor x - a, rationalise, the identity, undo the shift) are method prompts, not giveaways. The distractor why-texts describe real slips.
