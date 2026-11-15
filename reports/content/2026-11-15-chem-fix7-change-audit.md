# Change audit: chem fix round 7 (7fb446d against a3548f5), 2026-11-15

This audit covers the 4 chem records changed in 7fb446d, "chem fix round 7", plus the `molarity:mcq` rework in `content/chem/generators/mole-concept.js`.

- **Changed records:** x3qf9htw04, y3skn2xyga, 6zljzc68uu, t1ivvz3kq6. y3skn2xyga was reviewed and is now back in draft.
- **Checkout:** the main checkout matches origin/phase-4c.
- **No edits:** I edited no files and ran no git operations.

## Verdict: FAIL

- **No critical faults.** Both regenerated items were solved blind, and both answers agree with the stored keys.
- **Two items have a major fault:** x3qf9htw04 and y3skn2xyga.
  - **What the fault is (P1, precision cue):** this is a regression introduced in round 7. Every molarity MCQ key is a "round" value, meaning at most two significant non-zero digits, because the key is drawn from a fixed list (0.1, 0.2, 0.25, 0.4, 0.5, 0.8, 1.2, 1.5, 2 M).
  - **Why round 7 made it worse:**
    - Round 7 removed the ions slip. That slip was 2 × key, so it was also a round value and diluted the cue.
    - Round 7 added "metal alone", "hydroxide alone" and "chlorine alone". These give three-digit values.
    - The g/mL slip is round too, but it always sits below the key.
  - **The resulting rule:** "take the largest round option". It picks the key as follows:

| Seeds | Applies | Picks the key |
| --- | ---: | ---: |
| 1-500 (in sample) | 474/500 | 417 (88%) |
| 1001-3000 (out of sample) | 1859/2000 | 1595 (86%) |

  - **Compared with earlier versions** (same rule, seeds 1-500):
    - a3548f5 (round 6): 242 of 430 (56%)
    - 8acd9e1 (round 5): 137 of 342 (40%)
  - **In these items:**
    - x3qf9htw04: the round options are 0.0480 and **1.20**.
    - y3skn2xyga: the round options are 0.0160 and **0.400**.
    - In both, the larger round option is the key.
  - **Severity:** at 86-88% the cue is far over the platform's `cue-structure` bar (90% of the draws it applies to, when it applies to a quarter or more, is the strictest form; this rule applies to 93-95% of draws).
- **The two hint-only items pass:** 6zljzc68uu and t1ivvz3kq6.
- **No other reviewed item changed.** Against a3548f5, only the 4 records listed differ. The other 59 reviewed records are byte-identical.
- **Generated items still reproduce:** `node content/chem/generators/mole-concept.js --check` gives 18 of 18. The numeric molarity items (qmgz84zlps, q1s0e1gbb3) reproduce, because the first draw is unchanged.
- **Validator:** `node tools/validate-content.js chem --strict --sweep` and `--strict --base a3548f5` both give 0 errors and 0 warnings. The validator has no precision or "round number" rule, so it cannot see P1.

## Per-item results

| Item | Change | Blind | Result |
| --- | --- | --- | --- |
| x3qf9htw04 | regenerated: 4.8 g NaOH in 100 mL; 0.0480 / 1.20 / 2.09 / 2.82 M | agree (1.20 M) | **flag P1.** All four whys recompute: 4.8/100, 4.8/23/0.1, 4.8/17/0.1. No factor pair, no midpoint, and two whole-number-free options. |
| y3skn2xyga | regenerated at seed 12: 0.0160 / 0.400 / 0.696 / 0.941 M | agree (0.400 M) | **flag P1.** All whys recompute. |
| 6zljzc68uu | hint: "Recall how the mole is defined in the current SI." | n/a | **pass.** The only word shared with the options is "mole", which all four options contain. The hint gives no exactness or direction cue, so hint plus options does not single out the key. |
| t1ivvz3kq6 | hint: "Recall the steps NCERT lists for forming an ionic solid from a metal and a non-metal, and the energy change of each." | n/a | **pass.** No direction is given for any step, and no word overlaps with the conditions. The options stay balanced 2-2. |

Three further notes on the two regenerated items:

- **They are near-siblings.** Both use the same solute (NaOH), the same volume (100 mL) and the same slip set (g/mL, Na alone, OH alone), so both have the key at rank 1. A student who meets one has the pattern for the other. Fix this when they are regenerated.
- **The new slips are weak.** "Hydroxide group alone (17)", like "chlorine alone (35.5)", has low plausibility: students rarely drop the metal from NaOH.
- **The y3skn2xyga record is inconsistent.** Its revision 7 note says "Owner-approved via the coordinator", but its review log says "Approved by the coordinator (Claude), not the owner". The revision note should say what the log says, because a coordinator's approval is not the owner's.

## Molarity re-sweep (ionic solutes only)

The sweep covered seeds 1-500 (in sample: the template's weights were fitted on seeds 1-1000) and seeds 1001-3000 (out of sample). There were 0 throws in either range. Rates below are out of sample; in-sample rates are close.

| Rule | NaOH | KOH | NaCl |
| --- | --- | --- | --- |
| Draws | 1083 | 760 | 157 |
| Key rank, smallest to largest | 13 / 40 / 33 / 15% | 19 / 32 / 31 / 18% | 17 / 28 / 30 / 25% |
| **Largest round option (P1)** | 827/982 | 641/720 | 127/157 |
| Lone round option is the key | 133/133 | 159/159 | 30/30 |
| Upper end of the largest gap | 483/1083 (45%) | 329/760 (43%) | 44/157 (28%) |
| Lone ×4 pair contains the key | 100/155 | 98/98 | 27/27 |
| Lone ×4 pair, key is the larger end | 80/155 | 84/98 | 27/27 |
| Lone ×5 pair, key is the larger end | 43/43 (4% of draws) | 3/6 | n/a |
| Closest pair, lower end / upper end | 24% / 13% | 26% / 16% | 13% / 26% |
| Lone ×2, ×3 or ×10 pair containing the key; hub | none; hub never the key | none; hub never the key | none |
| Arithmetic midpoint (3%) | 13/58 | 0/60 | 2/19 |
| Geometric midpoint | 10/286 (an anti-cue) | 0/208 | 0/72 |
| Lone whole number | never the key | never the key | never the key |

The minimum gap between options is 5.0%. The largest spread within an option set is 446×, between the g/mL slip and the atomic-mass-alone slips; each option is still within 25× of the key, as the template's cap requires. NaCl yields only 7 distinct stems.

### Is a smallest-key rank of 11-17% acceptable?

- **On its own, yes.** Out of sample the smallest rank is 13-19%. That clears the validator's bars: no rank under 2%, no two adjacent ranks over 90% (NaOH ranks 1-2 together hold 73%), and no single rank at 75% or more.
- **But the skew can be exploited.** The g/mL slip is always far below the key, so "strike the far-low outlier and take the next option up" (the upper end of the largest gap) is right 43-45% of the time for NaOH and KOH, and it applies to every draw. That is close to a halving: at +4/-1 it is worth about +1.2 marks per guess.
- **Recommendation:** treat this as a rank fault to fix with P1. Draw g/mL less often, or pair it with a second low slip.

## To escalate

1. **P1 (template, blocking).** Make the keys stop being the only "round" family. Options:
   - draw data that gives three-digit keys (for example 5.48 g in 250 mL, giving 0.548 M);
   - or require at least two round distractors on both sides of the key.
   - Add a validator rule (suggested code `cue-precision`): warn when "the largest (or smallest) option with the fewest significant digits" picks the key in 60% or more of the draws it applies to.
   - Then regenerate x3qf9htw04 and y3skn2xyga, using different solutes or volumes.
2. **Factor list.** Extend `CHAIN_FACTORS` from 2, 3 and 10 to include 4 and 5. Lone ×4 and ×5 pairs (the "moles only" slip at 250 mL and 200 mL) contain the key every time for KOH and NaCl.
3. **Largest-gap rule.** It is right 43-45% of the time for NaOH and KOH; fix it as part of P1.
4. **Weights.** `MOL_PAIR_WEIGHTS.cat3` mixes values of 200 and 0.001, which is fitted very tightly to seeds 1-1000. I recommend that future sweeps report out-of-sample seeds, as this one did.
5. **Records.** Correct the y3skn2xyga revision note so that it says who approved the change, matching the log.

## Human spot check

- **Drawn:** 1 item, 2% of the 2 passed items rounded up, seed 20261115: chem:t1ivvz3kq6.
- **Miss rate:** no human results from earlier chem spot checks are recorded, so no miss rate can be measured.

## Ready to promote to reviewed (2)

chem:6zljzc68uu, chem:t1ivvz3kq6

## Files and limits

- **Scorecards:** reports/content/2026-11-15-chem-fix7-change-audit.scorecards.jsonl (4 lines).
- **Blind solve:** done from a fully stripped, reshuffled copy in my scratchpad (`r7/`). My answers were recorded before I opened the keys. The second check was an exact recompute, not a second blind hand solve.
- **Not re-checked:** originality, because the two regenerated items are standard molarity data. No web search was available.
