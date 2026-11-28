# Chem fix round 2: blind solve (2026-11-15)

Scope: 11 items changed in commit 221d1c4 (content/chem/basic-concepts.jsonl, chemical-bonding.jsonl), plus a sweep of content/chem/generators/mole-concept.js over seeds 1-500.
Method: keyless copy with shuffled options (key, explanation, why, hint removed); solved blind; then compared with the key. Per-item lines: `2026-11-15-chem-fix2-solve.jsonl`.

## Counts

| verdict | n |
|---|---|
| agree | 7 |
| disagree | 0 |
| flag | 4 (style 3, level-mismatch 1) |

All 11 keys match my blind answers. `--check` reproduces all 18 generated items (0 differ).

## Items that need changes

1. **72hku9aa2f** (style, hint gives the answer away). The hint "Molarity uses the volume of the solution" states the C-row match outright, and C-III occurs only in the key (so does B-IV). To fix, reword the hint or put C-III into one distractor.
2. **pjginrea2a** (level mismatch). Each row is a one-step n = m/M calculation, always 0.5 mol. The trivial row B (22 g CO2 = 0.5 mol) settles the item by itself, because B-I is unique to the key. This is NEET/JEE Main easy, not JEE Advanced medium. Either relabel it or make the rows harder.
3. **enp83ep64k** (style, distractors). The key, 160 g, is the largest option, and all three distractors are under-yields. The core misconception for limiting reagents (taking Mg as limiting, 200 g) is missing, and so is the "both used up" sum (184 g). 128 g (moles x M of O2) is a weak slip.
4. **jl80dfybvf** (style, distractors). The wrong-limiting-reagent value (O2 limiting, 135 g) is missing. 66 g ("mass of limiting reagent as product") is weak.

Items 3 and 4 have one generator cause. `chooseRanked` draws the target rank first, so the wrong-limiting-reagent value ("assumes X is used up") is dropped whenever it is on the wrong side of the key. Over seeds 1-500 it appears in only about 49% of draws (246 of 1500 distractor slots). It should always be included, with rank balance applied to the other two distractors.

## Per-item notes

| id | blind answer | verdict | notes |
|---|---|---|---|
| u2nvf7dfwb | 3.61e24 (0.25 mol x 24 x NA) | agree | Key rank 0. The 4.06e25 distractor (dividing by Ar of O = 16) is an unnatural slip. Same answer value as zrsc2677mb. |
| zrsc2677mb | 3.61e24 (2 mol x 3 x NA) | agree | Rank 1. The distractors are plausible. |
| enp83ep64k | 160 g | style | See above. |
| jl80dfybvf | 108 g | style | See above. |
| y3skn2xyga | 1.2 M | agree | Rank 1. 12 M (250 mL read as 0.025 L) is the weak "10 times" slip the author flagged. 67.2 M is physically absurd for KOH, so it is easy to eliminate. 0.0012 M (mL not converted) is good. |
| 9q98cc1xx3 | 0.35 M | agree | Rank 3. Mild precision cue: 0.1944 is the only 4-dp option. The hint does not give the answer. |
| 72hku9aa2f | A-II, B-IV, C-III, D-I | style | The row modes (A tied, B-II, C-I, D-I) are not the key. The problem is the hint, see above. |
| pjginrea2a | A-IV, B-I, C-II, D-III | level-mismatch | The row modes (A tied, B-II, C-I, D-III) are not the key. The unused 3.5 is all the atoms in the H2SO4 sample, a good spare. |
| nubvj07w5d | A-IV, B-I, C-III, D-II | agree | The row modes (A-II, B-I, C-III, D-IV) are not the key. A-IV or D-II alone decides; the hint points at ICl4- but VSEPR is still needed. The whys match their options. |
| vkn0637y2g | 20 (C6H10O4) | agree | The data are self-consistent: the sample is 0.73 g, which is 0.005 mol at M = 146. The answer is unique. The hint gives the method only. Fits jee-adv medium. |
| k89ahd0bc5 | SF6 | agree | The NO2 replacement is correct (odd-electron molecule, N has fewer than 8). The hint "count the bonds" nearly hands over SF6, which is acceptable at toughness 1. |

Match-list consensus: in none of the three match-lists does the per-row vote give the key. In each one, at least one row's correct pair appears only in the key, so knowing that row decides the item. This is normal for 4-option match-lists, but in pjginrea2a the deciding row is the trivial one.

## Generator sweep (seeds 1-500, MCQ variants)

| template | key rank 0/1/2/3 | duplicates | invalid | options within 5% |
|---|---|---|---|---|
| atoms-in-mass:mcq | 127/123/112/138 | 0 | 0 | 0 |
| limiting-reagent:mcq | 122/143/127/108 | 0 | 0 | 35 |
| molarity:mcq | 120/125/131/124 | 0 | 0 | 124 |
| mixing:mcq | **91**/142/132/135 | 0 | 0 | 67 |

- No duplicate or invalid (non-positive or NaN) options occurred, and no draw threw an error. Options were always in ascending order, and every distractor had a why.
- Rank balance: atoms-in-mass, limiting-reagent and molarity are within chance (chi-square 2.8, 5.0 and 0.5, df 3). **mixing:mcq is skewed**: rank 0 (key smallest) occurs in only 18% of draws (chi-square about 12.8, p about 0.005). It needs a weights vector like `LR_RANK_WEIGHTS`.
- mixture-decomposition:mcq and empirical-formula:mcq return numeric items (no options), so they have no rank to check.
- **Precision cue (molarity, mixing).** The key never prints with 4 decimals, but the wrong-molar-mass slips (for example 0.4103 next to 0.4, or 1.2218 next to 1.2) and the volumes-added slip (0.1944) do. Striking out the 4-dp options and guessing among the rest scores 0.345 (molarity) and 0.319 (mixing), against 0.25 for a blind guess. The fix is to round all options to the key's precision, or to 3 significant figures.
- **Near-duplicates.** In 124 of 500 molarity draws, two options are within 5% of each other (the "left out H" slip next to the key, about 2% apart). The answer is still unambiguous with the given atomic masses, but this reinforces the precision cue.
- **Weak slips.** "NaCl as 23" appears in only 9 of 500 molarity draws, so it costs little. The "10 times" slip appears in 250 of 500 draws and is the more important one to replace (for example with "uses the volume of solvent" or "mass in mg"). In atoms-in-mass, "divides by the heaviest atomic mass" (254 of 1500 distractor slots) is also unnatural.
