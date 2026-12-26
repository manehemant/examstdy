# Solver report: math-in batch 1 (2026-11-13)

Scope: `content/math-in/quadratic-equations.jsonl` (38 items) and `content/math-in/limits-continuity.jsonl` (38 keyed items + 1 set stimulus `pre3djln1g`). 76 keyed items in total. I solved them blind from a keyless, option-shuffled copy (scratch dir `solver-math-in-1/`) and checked every answer with my own sympy script. I did not use the author's verify.py. Then I compared my answers with the keys. Per-item results are in `math-in-batch1-2026-11-13.jsonl`.

## Counts

| verdict | n |
|---|---|
| agree | 70 |
| disagree | 0 |
| ambiguous | 0 |
| factual-error | 1 |
| notation-error | 0 |
| level-mismatch | 0 |
| style | 5 |

All 76 keys are correct. For every mcq-multi item the key is complete: 51o430d2vb A,B,C; su7t3mjkyh B,C,D; rfbuo8ipi5 A,D; 419oduo1hd A,B (letters are the option labels as written). The keys on the two match-list items are also correct.

## Non-agree items

| id | verdict | issue |
|---|---|---|
| hhp0cqz2aj | factual-error (provenance) | The key 0.16/0.17 is correct. The stem lim (cos(sin x) - cos x)/x^4 is verbatim JEE Main 2022 (26 Jun, Shift 2), and the 2021 (17 Mar, Shift 1) continuity question is built on it. The item is labelled "Original item". Replace it, or set `provenance.pyq`. |
| 3l6ugviatc | style (originality) | Near-clone of AIEEE/JEE Main 2006 Q113: x^2-2mx+m^2-1=0 with both roots in (-2,4) gives -1<m<3. Ours, x^2-2kx+k^2-4 with roots in (-3,5), gives the same interval, and the closed-interval distractor mirrors the original. |
| rfbuo8ipi5 | style (originality) | The core function (x^2-1)\|x^2-3x+2\| is from IIT-JEE 1999, where it appeared with + cos\|x\| in a "not differentiable at" question. It has the same cancellation at x=1. |
| xncoa7y912, yj24gtsr6t | style (cue-rank) | Generator family `lim-one-inf` makes the key the largest option in both items. This matches SCHEMA.md's cue-rank rule ("always at the smallest or largest, 2+ items"). Distractors need to straddle the key. |
| n6o194zc12 | style | The generator prints the constant as "+ (-6k - 5)". It should render as "- 6k - 5". |

## Items you asked about

- **2-decimal keys.** 8vp55ttomt = 8/3 = 2.666…, key lists 2.66 and 2.67. hhp0cqz2aj = 1/6, key lists 0.16 and 0.17. g15jmlc645 = 32√3 = 55.4256…, key lists 55.42 and 55.43. All correct and complete. For the other keys, truncation and rounding give the same value: dty0 0.33, sb9a 1.0545 → 1.05, 86fg 7/12 → 0.58.
- **"1.5" vs "1.50" (wiwn2fc87m).** No change needed. `spr.js` `check` uses `sameValue`, which compares exact rationals, so both entries score. Side note: the SAT 5-character entry cap applies to JEE numeric entry too. Every key in this batch fits.
- **Location of roots against the JEE Main 2027 syllabus.** The Unit 2 text has no "location of roots" clause; I checked the NTA PDF of 24 Oct 2026. All three items still fit. 3l6ugviatc has explicit roots k±2. 1sc7jowbrf and tgali01ssa reduce to sum and product of (r-1), which is a roots-and-coefficients relation, and NTA asks this type regularly. All agree.
- **Series expansions against the syllabus.** Unit 7 says only "Limits, continuity and differentiability". It names neither L'Hospital nor series.
  - 75tywkj5wx can be done with standard limits only.
  - s03cysy256 and posxe359oh need series (or L'Hospital). NTA's own papers set such limits, e.g. 2022 (26 Jun, Shift 2), which is hhp0's source, and 2024 (9 Apr, Shift 2). So I count them as in scope for JEE Main.
  - posxe359oh closely resembles JEE Main 2024 (9 Apr, Shift 2): lim (e-(1+2x)^{1/2x})/x = e. That is a moderate originality risk; it is flagged in the JSONL but the verdict is agree.
- **419oduo1hd (proved).** g = f - x and h = f - x² are both ≥ 0 at 0 and ≤ 0 at 1, so the IVT gives A and B. f ≡ 0 defeats C (value 1/2 on the open interval) and D (would need c = -1/2). The key A,B is complete.
- **su7t3mjkyh (proved).** f is continuous with no real zero and f(1) < 0, so f < 0 everywhere. That gives c = f(0) < 0, f(-2) < 0, and a < 0 (if a > 0, f → +∞). Also f(-1) < 0, so A is false. A random check on 37k (a,b,c) found no counterexample. This is a classic textbook item (Byjus/Allen variants); no past-paper year found.
- **akmdxjt0bl.** k² - 48 = 1 gives k = ±7 (roots 3,4 or -3,-4). The distractor reasoning is right (±√47 gives D = -1). It is textbook-standard. Agree.
- **Generated families.** I verified every generated item (22 items, 9 families, each sampled at least twice): quad-sum-squares ×3, quad-cube-sum ×2, quad-equal-roots-k ×2, quad-shift-roots ×3, lim-factor ×3, lim-trig ×2, lim-one-inf ×2, diff-piecewise-ab ×2, lim-sqrt-diff ×3. All keys are correct. The only issues are the lim-one-inf cue-rank and the n6o1 rendering.

## Originality risks (verdict in brackets)

- hhp0cqz2aj: verbatim JEE Main 2022 (26 Jun, Shift 2) [factual-error]
- 3l6ugviatc: AIEEE 2006 [style]
- rfbuo8ipi5: IIT-JEE 1999 [style]
- posxe359oh: rescaled JEE Main 2024 (9 Apr, Shift 2) [agree, flagged]
- su7t3mjkyh: textbook classic [agree, flagged]

## Minor notes (no verdict change)

- 8vp55ttomt is rated toughness 5 / "hard", but it is a two-line problem; medium-hard at most.
- pyrd2eu318: the `why` texts for the two "distinct" distractors are nearly identical.
- s03cysy256 and 0i3awnjyap mention L'Hospital, which is not in the JEE Main syllabus, but only as an alternative or a distractor explanation. Acceptable.
