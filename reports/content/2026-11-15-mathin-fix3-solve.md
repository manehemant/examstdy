# Blind solve: math-in fix 3 (JEE Main), 2026-11-15

**Source.** `content/math-in/` at fc90200, merged as d042b86 on origin/phase-4c. The checkout matches it, and `run.js --check` passes.

**Method.** A script copied the 13 items into a private scratchpad subfolder. It removed key, explanation, why, hint, answer, correct, solution, notes, review and provenance at every level, and shuffled the options. I solved every item from that copy before opening any key.

**Sweep.** 500 seeds of each of the 4 families. I checked the keys independently: sympy parses each stem, then evaluates the cancelled rational function, (p-q)/(2m) (with a sympy limit cross-check on a sample), the roots, or the substitution. I did not use the generator's `check` data.

**Per-item file.** `2026-11-15-mathin-fix3-solve.jsonl`.

## Counts (13 items)

| verdict | n |
|---|---|
| agree | 9 |
| disagree | 0 |
| style (answer cue) | 4: agnuwcyy6o (major), lgz9okmzb0 and sau94ba2sh (moderate), xb9rputx80 (minor) |

- All 13 keys are correct, and none is ambiguous.
- In the 2000-item sweep every key is correct, there are no duplicate options, numeric options are always sorted, and every quad-shift-roots item is a 2x2 coefficient grid.
- rdsqc1qjne and hbuo0kvzbd are unchanged apart from rev and template. I compared stem, options, order and key against 7a4f6c9.
- Levels all still fit (jee-main easy, and medium for quad-shift-roots).

## Can go to reviewed

These are clean at item level and their families have no blocking cue:

- quad-sum-squares: bvvy08kk6g, 03pq6mmmeu, gr3fwkel6p (the mod-a residue note below is advisory only)
- quad-shift-roots: rdsqc1qjne, 2s2qakgopd, hbuo0kvzbd

Two lim-factor items, **s66156gjd5** and **18fp56702a**, are also clean at item level. No rule fires on either one in a way that helps. They could be promoted, but a fix to the lim-factor parity rule would regenerate them, so promote them only if the family seeds will be frozen. **y2q6sjqebj** is the same case for the lim-sqrt-diff fix.

## Hold

| item | cue | fix |
|---|---|---|
| agnuwcyy6o, lgz9okmzb0 and family lim-sqrt-diff | **The difference hub is back, rescaled by m.** Use steps of stem numbers divided by m and 2m; a student reads m off 4x^2 or 9x^2. The key is then the hub in 61% of the draws where the rule fires (392/500), and in 82% where the hub is unique (167/500). In agnuwcyy6o the key is the unique hub; in lgz9okmzb0 it ties (50%). Controls with steps /5 and /7 give 14% and 21%, so the effect is real. v3 holds only the unscaled hub (numbers and halves) at chance, 24.6%. | Add steps n/m and n/(2m) (or n/k for k up to 6) to the hub in `structure-cue.js` and `pickDistractors`. agnuwcyy6o and lgz9okmzb0 also share the same key, -19/4, and the same m; vary that when regenerating. |
| xb9rputx80 and family lim-factor | **Parity elimination.** The numerator with the odd parity is never the key: 0 of 193 draws, firing in 39% of seeds, all with distinct denominators. That is a fault by the tool's own threshold (at most a fifth of a guess, applying to at least a quarter of draws). The residue rule in `structure-cue.js` only runs when all denominators are equal. Here it rules out -8/5. Putting the options on a common denominator gives 6.1% over 362 fires. | Apply the residue rule to numerators whatever the denominators. |
| sau94ba2sh | **A chain is left.** 1/3 is twice 1/6 and a third of 1. Counting x2 and x3 links, the key is the unique hub. | Replace 1 (or 1/6) with a slip that has no x2 or x3 link to 1/3 or to the other options. |

## No-maths rules: sweep results (accuracy when the rule fires; a guess is 25%)

| rule | lim-factor | lim-sqrt-diff | quad-sum-squares | quad-shift-roots |
|---|---|---|---|---|
| grid diagonal | grid never formed (0/500) | none | none | n/a (always a grid, no readable corner) |
| stem-readable option | any readable in 155; avoiding them gives 25% | 32% | readable in 6 only | sharing a coefficient with the stem: 25% |
| hub, stem numbers and halves | fires 6 | 24.6% (240) | 26.5% (245) | n/a |
| **hub, stem numbers / m and /2m** | /1..6: 37% (139) | **61% (392); unique 82% (167)** | /1..6: 31% (349) | n/a |
| doubles / chains (x2, x3, x3/2 hub) | 34% (282) | 14% (109) | 9% (48) | n/a |
| residue mod 2 (odd one) | **0% (193)** | 33% (175) | **0% (112, 2-2 denominators, 22% of draws)** | constant parity: 25% |
| residue mod 4 / mod 5 (odd one) | 11% / 10% | 16% / 11% | 8.5% / **4.5% (134)**; mod a with equal denominators **0/103** | n/a |
| odd numerator out (the others share one numerator) | 7% (150) | fires 6 | fires 10 | n/a |
| mirror option | n/a | n/a | n/a | 0/500 present |
| rank 0/1/2/3 | .23/.26/.25/.26 | same | same | positions .29/.22/.24/.25 |
| nearest / farthest from mean | 28% / 24% | 30% / 23% | 28% / **18%** | n/a |
| sign pair (positive pair) | 25% | single sign | 50% (13 draws) | coefficient signs: 24-26% |
| larger-denominator pair | n/a (all distinct; denominator rank .24/.23/.27/.26) | 27% each (pair covers 54.5%) | 27% (pair covers 54%) | n/a |
| smallest numerator | 31% (431) | 20% | 23% | n/a |

## Developer's residuals

- **55%, larger-denominator pair.** I measured 54.5% for lim-sqrt-diff and 54% for quad-sum-squares. That rule picks two options, so chance is 50%, and it splits evenly between the two options. The lift is about 1.1 times chance: **acceptable**.
- **33%, smallest numerator.** I measured 31% for lim-factor over 431 draws with ties shared. That is about 1.25 times a guess and below the tool's 15-point bar. It is not decisive on any shipped item, though in xb9rputx80 it does land on the key. **Acceptable** as a residual.
- **What the developer's check did not see:** the m-scaled hub in lim-sqrt-diff (major); the parity elimination in lim-factor when denominators differ; and the mod-a, 2-2-denominator parity and mod-5 eliminations in quad-sum-squares. Each quad-sum-squares elimination removes one option (from 1 in 4 to 1 in 3), so they are minor and advisory. The farthest-from-mean rule in quad-sum-squares (18%) is a mild elimination as well.
