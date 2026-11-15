# Blind solve: math-in fix 4 (JEE Main), 2026-11-15

**Source.** `content/math-in/` at 90e0b7f, merged as c4f7332 on origin/phase-4c. The checkout matches it, and `run.js --check` passes.

**Method.** A script copied the 7 items into a private scratchpad subfolder. It removed key, explanation, why, hint, answer, correct, solution, notes, review and provenance at every level, and shuffled the options. I solved every item from that copy before opening any key.

**Sweep.** Seeds 1-500 of lim-factor v4 and lim-sqrt-diff v4, plus the shipped seeds: 1006 items. I checked every key independently: sympy cancels each lim-factor stem; for lim-sqrt-diff I used (p-q)/(2m), cross-checked by a sympy limit on every 50th seed and on the shipped seeds. I recorded the fallback level each seed reached by wrapping `pickDistractors`. The per-item file is `2026-11-15-mathin-fix4-solve.jsonl`.

## Counts (7 items)

| verdict | n |
|---|---|
| agree | 6 |
| disagree | 0 |
| style (answer cue) | 1: xb9rputx80 (moderate) |

- All 7 keys are correct, and none is ambiguous.
- In the sweep, all 1006 keys are correct, there are no duplicate options, and numeric options are always sorted.
- Levels still fit: jee-main easy.

## Ready for reviewed

s66156gjd5, 18fp56702a, agnuwcyy6o, lgz9okmzb0, y2q6sjqebj, sau94ba2sh.

The advisory notes on 18fp56702a, lgz9okmzb0 and sau94ba2sh are in the jsonl; none of them blocks.

## Hold

| item | cue | fix |
|---|---|---|
| xb9rputx80 and family lim-factor | **Unreduced share hub.** Written as 15/9, the key 5/3 shares its numerator with 15/16 and 15/7 and its denominator with 1/9. Reducing the fraction hides the numerator-by-denominator sharing hub, but scaling each option by k = 1 to 9 brings it back. Family (503 draws): the rule fires in 364 and picks the key 38% of the time. Where there is a unique hub (184 draws) it picks the key 61% of the time. That is below the tool's thresholds (13 points over a guess at 72% application) but well above chance, and it decides xb9rputx80. | Add an unreduced share-hub rule (compare k·n and k·d for k up to 9) to `structure-cue.js` and avoid it in `pickDistractors`. Then regenerate xb9rputx80, or change its seed. |

## No-maths rules: sweep results (accuracy when the rule fires; a guess is 25%, or 50% within a pair)

| rule | lim-factor v4 | lim-sqrt-diff v4 |
|---|---|---|
| rank 0/1/2/3 | .23/.26/.25/.26 | .23/.26/.25/.26 |
| nearest / farthest from mean | 22% / 20% | 25% / 25% |
| largest / smallest abs value | 23% / 20% | 23% / 26% |
| sign pair (positive / negative) | 26% / 24% (142) | single sign |
| denominator pairs (larger / smaller) | all distinct (rank .24-.26) | 26% / 24% (259; pair covers 51%) |
| integer option | 12.7% (251), mild elimination | n/a |
| smallest / largest numerator | 28% / 25% | 29% / 29% |
| odd numerator out (three share one) | **3.4% (118, 23.5% of draws)**, eliminates one | n/a |
| residues mod 2-5, odd one out (reduced numerators / on the LCD) | mod2 n/a / 11%, mod3 12% / 29%, mod4 n/a / 9%, mod5 8% / 25% | mod3 17% (30), mod5 (5) |
| hub, n and n/2 | none | 29% (72) |
| hub, n/1..6 | 41% (34, 7% of draws) | 25% (4) |
| hub, n/m and n/2m (and 4m) | n/a | 27% (97) / 24% (81) |
| chain x2, x3, x3/2 | fires 3 | none |
| chain up to x6, x4/3, x5/2 | 29% (304); unique 36% (64) | 25% (156) |
| stem-readable option / avoid it | 24% / 27% (116) | 22.5% / 30% (289) |
| num-by-den 2x2 grid | 0 of 503 | n/a (denominators 4 equal or 2+2) |
| **unreduced share hub (k up to 9)** | **38% (364); unique 61% (184)** | n/a |
| sum-relation hub | none | none |

## lim-sqrt-diff 2x2 design: can the "both slips" or "neither" corner be found without the maths?

The four options always pair into two diagonals with equal sums (503/503, unique pairing): {key, both slips} and {slip 1 only, slip 2 only}. So a student can find the diagonals, but cannot tell which diagonal holds the key, or which corner of a diagonal is the key:

| rule | accuracy |
|---|---|
| Diagonal containing the min and max, or the wider diagonal | 49% |
| Diagonal without a stem-readable option | 47% (187) |
| Diagonal partner of the lone readable option | 22% (167) |
| Within the key's diagonal: larger value, larger abs value, larger numerator | 51%, 48%, 48% |
| Within the key's diagonal: the readable one | 35% (194), so readable means a slip, a mild hint |
| Within the key's diagonal: larger denominator | 58% (198), mild |

Two rules always find the key: "2m·v = p - q" and "2m·v is built only from p and q". Both are the method itself (rationalising), not a no-maths rule, so they are not cues. **Result: no corner is identifiable without the maths.** The hub (all step sets) is at chance, as designed.

## Fallback seeds

In my instrumentation, the levels reached were:

- **lim-factor:** level 3 in 186 seeds, level 2 in 314.
- **lim-sqrt-diff:** level 3 in 370 seeds, level 2 in 103, level 1 in 27.
- **Shipped seeds:**
  - s66156gjd5 (2108): level 2
  - lgz9okmzb0 (2507): level 2
  - gr3fwkel6p (1113, frozen quad-sum-squares v3, not in scope): level 2
  - xb9rputx80, 18fp56702a, agnuwcyy6o, y2q6sjqebj: level 3

I cannot tell which 5 seeds the developer counted. These are the shipped ones below level 3, and I checked each one:

- **s66156gjd5:** all four numerators are 6, so the relaxed numerator-rank target cannot point anywhere. Clean.
- **lgz9okmzb0:** the key is the largest abs value and the largest numerator. Across the level-2 subset, the key is the largest numerator 40% of the time (41/103), a mild lift. Not blocking.
- **Level-1 sweep seeds (27, none shipped):** the key is an extreme in 25/27 and the largest numerator in 19/27. If future seeds are added, avoid level-1 builds (raise the strictness scale or redraw).
