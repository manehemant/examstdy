# Chem fix round 4: blind solve (2026-11-15)

Scope: the 9 chem items in ca3f1e0, plus a sweep of `content/chem/generators/mole-concept.js` over seeds 1-500.

Method: a script made a keyless copy with options shuffled. It recursively dropped `key`, `match`, `explanation`, `why`, `hint`, `answer(s)`, `correct`, `solution`, `notes`, `review`, `provenance` and `revisions` at every level, including `content.en`. All answers were recorded before the keys were opened. `mole-concept.js --check` reports 18 generated items, 0 differ. Caveat: the coordinator's brief stated the keys for enp83ep64k and jl80dfybvf. I solved both from the stems anyway, but those two are not strictly blind.

## Counts

| verdict | n |
|---|---|
| agree | 5 |
| style | 4 |
| disagree / ambiguous / factual / notation / level | 0 |

All 9 stored keys match my answers. No item has more than one defensible answer. pjginrea2a at jee-main/neet medium fits its level.

## Non-agree items

| id | issue | change |
|---|---|---|
| jl80dfybvf | Falls to cue G1: the smallest mass (3.00 g) is paired with C2H6, and the other C2H6 option is the key | Template fix G1, then regenerate |
| x3qf9htw04 | 2 of 3 distractors are contrived: 1.51 M (atomic number 11 for Na, despite Na = 23 in the stem) and 1.29 M (molality with the solution taken as 500 g at 1 g/mL) | Replace the atomic-number slip (G3) |
| 72hku9aa2f | Only the molality row decides on its own (fixed), but the easy pairs A-II+B-IV and B-IV+C-III occur together only in the key | Give each easy-row pair a distractor that shares it |
| pjginrea2a | Only the three-step row C decides on its own (fixed), but any two of A, B, D occur together only in the key | As above, e.g. distractors sharing (A,B), (A,D), (B,D) with the key |

Agree, with notes:
- u2nvf7dfwb: the atoms-counted-twice slip, 1.54e25, is weak.
- y3skn2xyga: has the atomic-number slip 0.571 M.
- 9q98cc1xx3: the new hint is fine, but "HCl" is plain text rather than `\ce{}`.
- enp83ep64k: passes every check, including G1.

## No-solve rules from fix 3, re-checked

| rule | fix 3 | fix 4 |
|---|---|---|
| Option above total reactant mass (LR) | 419/497 | 0/500 |
| Key the only whole number (LR) | 13; 81 within its reagent pair | 17; 46 within its pair; key non-integer in 303/500 |
| More than 3 s.f. (any MCQ) | 123 LR seeds | 0 |
| Key mass never largest (LR) | rank 3 = 0/497 | ranks 97/169/134/100 |
| Near-duplicates (<3% / <5%) | molarity 113, mixing 4 | 0 in all MCQ templates (min gap 5.0%) |
| Molarity > 10 M / < 0.001 M | 114 / 128 | 0 / 0 (range 0.004-10 M) |
| Atoms options > 100x key | 126 | max spread 121x between options, cap 12x from the key |
| Match-list voting | did not decide | does not decide (both tie 7-7) |
| One row decides | easiest row | only the hardest row; but two easy rows decide (see above) |

## Generator sweep (seeds 1-500)

| template | built | key rank (or position) 0-3 | dup / invalid | min gap | 3 s.f. | distinct stems |
|---|---|---|---|---|---|---|
| atoms-in-mass:mcq | 500 | 102/145/132/121 | 0/0 | 5.5% | all | 135 |
| limiting-reagent:mcq | 500, 0 throws | mass rank 97/169/134/100; position 126/131/127/116 | 0/0 | 8.3% | all | 355 |
| molarity:mcq | 500 | 121/145/138/96 | 0/0 | 5.0% | all | 187 |
| mixing:mcq | 500 | 106/126/143/125 | 0/0 | 5.1% | all | 426 |
| numeric variants, mixture-decomposition, empirical-formula | 500 each | n/a | 0 invalid | n/a | n/a | 28/215/103/426/212/20 |

Findings:

- **G1 (limiting-reagent:mcq, new cue).** Rule: "take the reagent that goes with the smallest mass, and choose its other option". It hits 242/500 (48%) against 25% chance. The reagent paired with the smallest mass is the limiting one in 339/500 (68%), because the right-reagent slips (ratio upside down, coefficient dropped) tend to be the smallest values. Mass rank 1 is also over-drawn (169/500, 34%). Possible fix: weight slip choice so that the smallest mass belongs to the excess reagent about half the time, or check this rule in the sweep alongside the rank weights.
- **G2 (limiting-reagent:mcq, core misconception).** The wrong-limiting option is present in 395/500. In the 105 without it, 100 have the key as the largest mass, by design. That means students see the core misconception only 79% of the time.
- **G3 (slip plausibility).**
  - Atomic number for the metal (NaOH 28, KOH 36, NaCl 46.5): low plausibility, because the stem prints the atomic masses. It fills 151 distractor slots in 500 molarity items. Suggest replacing it.
  - Molality with water at 1 g/mL: borderline. It needs a density assumption and a subtraction that no student makes when asked for molarity (130 slots).
  - g/mL (mass / mL): plausible. It is the most common slip (250 slots) and always 5.5-25x below the key.
  - Atoms counted twice (n x atoms^2): low plausibility, yet 220 slots, the second most common atoms slip. Suggest replacing it.
- **G4 (minor).**
  - The comment above `AIM_CAP` says slips are capped at 50x, but the code uses 12.
  - `limitingMcq` returns a `cues` object whose first entry is the key mass. It is not written to the items (grep: 0), but any build that copies the generator output whole would ship the key to the client.
  - The LR reaction mix is uneven: NaOH + H2SO4 appears in only 19/500.

## Items to change

1. Limiting-reagent MCQ template: fix the smallest-mass cue (G1), then regenerate jl80dfybvf. enp83ep64k is fine as it stands.
2. 72hku9aa2f and pjginrea2a: rebuild the distractors so that no pair of easy rows singles out the key.
3. Molarity and atoms templates: replace the atomic-number and atoms-counted-twice slips (G3); x3qf9htw04 is the item most affected.
4. Housekeeping: the `AIM_CAP` comment, the `cues` field, and `\ce{HCl}` in the mixing hint.
