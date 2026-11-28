# Chem fix round 3: blind solve (2026-11-15)

Scope: the 9 chem items changed in a6aaebe, plus a sweep of `content/chem/generators/mole-concept.js` over seeds 1-500.

Method: a script made a keyless copy with options shuffled. It recursively dropped `key`, `explanation`, `why`, `hint`, `answer`, `correct`, `solution` and `notes` at every level, including `content.en`. All items were solved from that copy and the answers recorded before the stored keys were opened. `mole-concept.js --check` reports 18 generated items and 0 differences, so the stored items match the generator.

## Counts

| verdict | n |
|---|---|
| agree | 3 |
| disagree | 0 |
| ambiguous | 0 |
| factual-error | 0 |
| notation-error | 0 |
| level-mismatch | 0 (pjginrea2a noted) |
| style | 6 |

All 9 stored keys match my answers. Each item has exactly one defensible answer.

## Non-agree items

| id | my answer | issue | suggested change |
|---|---|---|---|
| enp83ep64k | O2; 160 g | The core distractor 'Mg; 200 g' is more than the 184 g of reactants, so conservation of mass strikes it | Generator fix (see G1), then regenerate |
| jl80dfybvf | C3H8; 108 g | The other C3H8 option, 6.75 g, is the only decimal and implausibly small; the key mass is always an integer | Generator fix (G2) |
| y3skn2xyga | 1.20 M | 1.22 M (H left out) is 1.8% from the key | Optional: drop the leave-out-H slip when it lands within 3%, or reseed |
| 9q98cc1xx3 | 0.350 M | Awkward hint that half-states the method | Reword, e.g. "Moles add on mixing and stay the same on dilution." |
| 72hku9aa2f | A-II, B-IV, C-III, D-I | A-II appears only in the key, so the easiest row decides; the rows are one-step definitions | Put A-II in at least one distractor |
| pjginrea2a | A-V, B-IV, C-II, D-I | C-II appears only in the key, so the easiest row (NH3 H atoms) decides; jee-adv medium is generous | Put C-II in one distractor; consider jee-main medium |

Match-list voting: neither item can be solved by row voting. In 72hku9aa2f the vote sums pick a wrong option. In pjginrea2a the key ties 7-7 with a wrong option. The weakness in both is a single row that decides.

Hints: none gives the answer away. The 9q98cc1xx3 / mixing-template hint is the only one that needs rewording.

## Generator sweep (seeds 1-500)

| template | built | key position / rank 0-3 | dup options | invalid | near-dup (<3%) | format | distinct stems |
|---|---|---|---|---|---|---|---|
| atoms-in-mass:mcq | 500 | 117/115/131/137 | 0 | 0 | 0 | 3 s.f. sci, all 2000 options | 28 |
| limiting-reagent:mcq | 497 (3 throw) | position 131/137/118/111; key-mass rank 47/277/173/0 | 0 | 0 | n/a | not 3 s.f. (see G3) | 215 |
| molarity:mcq | 500 | 134/115/122/129 | 0 | 0 | 113 | 3 s.f., all 2000 | 187 |
| mixing:mcq | 500 | 134/119/118/129 | 0 | 0 | 4 | 3 s.f., all 2000 | 426 |
| numeric variants (atoms, limiting, molarity, mixing), mixture-decomposition, empirical-formula | 500 each | n/a | n/a | 0 | n/a | keys finite | 28 / 215 / 103 / 426 / 212 / 20 |

Findings:

- **G1 (limiting-reagent:mcq, conservation-of-mass cue).** In 419/497 seeds at least one option's product mass is larger than the total mass of reactants. In 360/497 the struck option is the always-present wrong-limiting option. For the single-product reactions (2H2+O2, N2+3H2, 2Mg+O2, 4Al+3O2) this happens every time, by construction. It never happens for C3H8 and rarely for CH4 (10/84). In 156/497 seeds this strikes the field down to 2 options or fewer. Possible fixes: ask about a product whose mass is only part of the total, or move to a different distractor design.
- **G2 (limiting-reagent:mcq, integer cue).** `mP` is always a whole number, but slips can be decimals (168.75, 3.375, 6.75). 215/497 seeds have at least one decimal option, which can never be the key. In 81/497 the key is the only whole number among the two options that name its reagent.
- **G3 (limiting-reagent:mcq, formatting).** Options use `fmt()`, not `sig3()`, so the commit's 3 s.f. claim does not hold for this template. 123/497 seeds have an option with more than 3 significant digits (168.75, 2448, 688.5, 3.375).
- **G4 (limiting-reagent:mcq, magnitudes and rank).** Options run up to 2550 g from under 400 g of each reactant. The key mass is never the largest of the four (rank 3 = 0/497) and is the smallest only 9.5% of the time. Options ship shuffled, so key position is balanced, but "never pick the largest mass" is a test-wise rule that always works. 3 seeds throw (29, 91, 373) and are skipped.
- **G5 (molarity:mcq).** 113/500 seeds have a distractor within 3% of the key (the NaOH 39 / KOH 55 leave-out-H slips). 114/500 have an option above 10 M (up to 20 M; e.g. 12.5 M glucose, far above glucose's solubility). 128/500 have an option below 0.001 M (the per-mL slip). 260/500 have options more than 100x apart. These are magnitude cues; consider a MAX_M per solute and a minimum relative gap.
- **G6 (atoms-in-mass:mcq).** Options span 6.27e21 to 3.71e28; 126/500 seeds have an option more than 100x the key. There are only 28 distinct stems in 500 seeds. `AIM_RANK_WEIGHTS` is [1,1,1,1], but the comment says the smallest-key rank is weighted up. The balance is fine (117-137); only the comment is stale.
- **G7 (mixing:mcq).** Balanced. 4 seeds have a 0.010 M / 0.005 M gap from the key (158, 242, 412, 484): distinct at 3 s.f. but close. Stems give 1 s.f. data (0.1 M, 1 M) against 3 s.f. options, which is acceptable.

## Items to change

1. enp83ep64k and the limiting-reagent MCQ template (G1-G4); jl80dfybvf will follow from G2.
2. 72hku9aa2f and pjginrea2a: put the one deciding row (A-II and C-II) into a distractor each; review the pjginrea2a level.
3. Optional: y3skn2xyga (near-duplicate) and the mixing hint (9q98cc1xx3).
