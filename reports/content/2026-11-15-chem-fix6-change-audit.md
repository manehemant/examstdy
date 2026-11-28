# Change audit: chem fix round 6 (9789b04 against 8e66a16), 2026-11-15

**Scope.** This audit covers the 14 chem items held by reports/content/2026-11-15-chem-batch1-final-audit.md and changed in 9789b04 ("chem fix round 6"), plus the generator change in `content/chem/generators/mole-concept.js`. The main checkout matches origin/phase-4c. I made no edits and ran no git operations.

## Verdict: FAIL

- **Critical faults:** none. The 9 items whose options changed were solved blind, and all 9 answers agree with the stored keys.
- **Major faults:** 3 of the 14 items. 11 are ready to promote.
  1. **chem:x3qf9htw04: C1 is not fixed (the "doubles" half).** The new chain filter only rejects a key that is linked to two options. The ions slip (2 × key) still sits next to the key.
     - Over seeds 1-500, when exactly one ×2 pair appears among the options, its smaller member is the key in 135 of 144 molarity draws (94%).
     - For the ionic solutes it is 135 of 137: NaOH 71/72, KOH 51/52, NaCl 13/13.
     - This meets the platform's `cue-structure` threshold: the rule applies in 29% of draws and is right 94% of the time.
     - In this item: 2.00 / 4.00 M gives the key away. In addition, 1.13 / 2.00 / 2.87 are evenly spaced around the key, and 2.00 and 4.00 are the only whole numbers.
  2. **chem:6zljzc68uu: H1 is not fixed.** The new hint "Recall what the 2019 SI change made exact" echoes the key ("contains exactly ..."). The carbon-12 option says N_A is "a measured value". Word matching alone therefore leaves only the key.
  3. **chem:t1ivvz3kq6: H1, a new finding that I missed in the final audit.** C3 is fixed: each condition now splits 2-2, every pair of options differs in two conditions, and there is no medoid. But the unchanged hint "Each step should cost little energy or release a lot" maps directly onto low ionisation enthalpy, negative electron gain enthalpy and high lattice enthalpy. With the consensus cue gone, the hint is now the shortcut. This is the same class as 0hy7gtnero's old hint, which I rated major.
- **Reviewed items:** none changed. Against 8e66a16 exactly 14 records differ, all draft before and after; the 49 reviewed records are byte-identical. `mole-concept.js --check` passes 18 of 18, so the reviewed generated items still reproduce under the changed generator. Their numeric variants return before the molarity option pool is built.

## Checks run

- **Validator:**
  - `node tools/validate-content.js chem --strict --sweep`: 0 errors, 0 warnings.
  - `--strict --base 8e66a16`: 0 errors, 0 warnings.
- **Field diff:** each item changed only the fields it should.
  - The 5 hint-only items: hint, notes, rev and revisions; tu9ynec9jv also changed its toughness.
  - The 9 option items: options and why, plus the hint in 0hy7gtnero.
  - No `key.correct` index changed.
  - `resetProgress` is true on all 9 option changes and false on the 5 hint-only changes.
- **Blind solve:**
  - I built a keyless, reshuffled copy in my own scratchpad subfolder (`r6/`). The script dropped key, match, explanation, why, hint, answer(s), correct, solution, notes, review, provenance, revisions and generator at every level; a grep of the copy found 0 of those fields.
  - I recorded my answers before opening the keys.
  - The second check was an exact recompute: x3qf9htw04 2.00 M (slips 1.125, 2.872, 4); y3skn2xyga 0.400 M (0.696, 0.016, 0.04); pjginrea2a 0.9 / 0.5 / 0.3 / 0.1.
- **Rules re-run on all 14 items:**
  - C1 (chains and doubles)
  - C2 (unique near-twin)
  - C3 (per-part consensus and medoid)
  - C4 (single rows and pairs of easy rows)
  - H1 (hint plus options)
  - the original rules: voting, longest option, sorted rank, precision, near-duplicates and magnitudes
- **Molarity re-sweep (seeds 1-500, 0 throws):** printed values, factor tolerance 1%.

## Per-item results

| Item | Change | Blind | Result |
| --- | --- | --- | --- |
| x3qf9htw04 | options | agree | **flag: C1 (doubles)** |
| y3skn2xyga | options | agree | pass. There is no ×2 or ×3 link. The ×10 pair 0.0400 / 0.400 picks the key in only 5 of 17 NaOH draws. Minor: the "sodium alone" slip is weak. |
| 72hku9aa2f | options | agree | pass. The closest pairs tie (the key with its twin, and two distractors with each other). The medoid is a distractor (7 against the key's 8). Only row D decides. |
| pjginrea2a | options | agree | pass. The closest pairs tie, and the medoid is the near-miss. Only row C decides. |
| nubvj07w5d | options | agree | pass. Only the ICl4- row decides; the other rows, alone or in pairs, leave 2 or more options. The closest pairs tie. Minor: the IF5 row is the same in every option, and the hint aims at the one deciding step. |
| ys4haoupqw | options | agree | pass. The options form a 2 × 2 grid with no information in it. |
| bhzjid6vxy | options | agree | pass. The closest pairs tie, and the majority and medoid both point to 6σ/2π, a distractor. Minor: 6σ/2π is the only option totalling 8 bonds; once it is struck, the key is the middle of 5/4, 6/3 and 7/2. |
| 0hy7gtnero | options + hint | agree | pass. All four options now list the species in one order, and the one-symbol pairs tie. The new hint is a method pointer. Minor: the two "=" options are weak. |
| t1ivvz3kq6 | options | agree | **flag: H1 (hint)** |
| 6zljzc68uu | hint | n/a | **flag: H1 (the hint echoes "exact")** |
| tu9ynec9jv | hint, toughness 2 | n/a | pass |
| urhfipeey3 | hint | n/a | pass |
| tgcx0r9km0 | hint | n/a | pass |
| 3kvljmdvpm | hint | n/a | pass |

Every why recomputes to its own option, every explanation matches its key, and pack levels are unchanged.

## Molarity re-sweep (seeds 1-500)

| Rule | Applies | Picks the key |
| --- | ---: | ---: |
| Key linked to 2+ options by ×2 or ×3 (the old C1) | 43 | 0 (fixed; this is now an anti-cue that strikes one option in 9% of draws) |
| Hub, factors 2-10 | 98 | 22 (glucose 22/45) |
| **Exactly one ×2 pair: take the smaller** | **144** | **135 (94%)** |
| Exactly one ×10 pair: take the larger | 66 | 47 (glucose 15/15, urea 16/16, NaOH 5/17, KOH 10/16) |
| Exactly two whole-number options: the key is one of them | 40 | 34 |
| Arithmetic midpoint of two other options | 31 | 18 (NaOH 15/16) |
| Geometric midpoint of two other options | 223 | 7 (an anti-cue: it strikes one option) |

- **Ranks:** 77 / 148 / 160 / 115.
- **Gaps and magnitudes:** the minimum gap is 5.0%, and no option falls outside 0.001-10 M.
- **Fix for the doubles cue:** reject any option set in which the key sits at the same end of a lone simple-factor pair (×2, ×3, ×10). Another way is to pair the ions slip with a slip at half the key, such as "divides by the number of ions", so that the key is sometimes the larger member of the ×2 pair.
- **Re-sweep target:** after the fix, re-sweep with the "lone pair" rules in the table above, aiming at no more than about 50% precision whenever a rule applies in 10% or more of draws.

## To escalate (rather than leave for batch 2)

- **The molarity doubles cue (x3qf9htw04).** It is a template fault at 94% precision, and it blocks this item. The limiting-reagent pair rule the coordinator logged is weaker; my figures for it are ×3 smaller 76/131 and ×2 smaller 66/174.
- **The ×10 "take the larger" rule for glucose and urea.** It is right 31 of 31 times when it applies (12% of covalent draws). No batch item is affected, but it should be fixed before any glucose or urea molarity item is drawn.
- **A process note on hints.** The H1 re-check found one regression (6zljzc68uu, word echo) and one miss (t1ivvz3kq6). Hint rewrites should be checked with the "hint plus options" test, including word overlap with the key.

## Human spot check

- **Drawn (2% of 11 passed, seed 20261115, mulberry32 shuffle of the sorted ids):** chem:pjginrea2a.
- **Miss rate:** no human result from earlier chem spot checks is recorded, so no miss rate can be measured.

## Fix list for satprep-developer

1. **x3qf9htw04 / molarity:mcq:** remove the lone ×2 (and ×10) pair cue as above, regenerate (rev + 1, `resetProgress: true`), then run a fresh blind solve and re-sweep.
2. **6zljzc68uu:** use a hint that does not echo the key's wording, for example "Recall how the mole has been defined since 2019, and test each statement against it." Rev + 1, no reset.
3. **t1ivvz3kq6:** use a neutral hint, for example "Think about the energy change in each step of forming the ionic solid." Rev + 1, no reset.
4. **Minor, batch 2:**
   - the "metal alone" slips for NaOH and KOH
   - the two "=" options in 0hy7gtnero
   - the median after the total rule in bhzjid6vxy (swap 5σ/4π for 8σ/1π)
   - the IF5 row that is the same in every option of nubvj07w5d

## Ready to promote to reviewed (11)

chem:0hy7gtnero, chem:3kvljmdvpm, chem:72hku9aa2f, chem:bhzjid6vxy, chem:nubvj07w5d, chem:pjginrea2a, chem:tgcx0r9km0, chem:tu9ynec9jv, chem:urhfipeey3, chem:y3skn2xyga, chem:ys4haoupqw

## Files and limits

- **Scorecards:** reports/content/2026-11-15-chem-fix6-change-audit.scorecards.jsonl (14 lines).
- **Second solve:** a script recompute and re-derivation, not a second blind hand solve.
- **Originality:** judged from knowledge; no web search was available.
- **Audit scripts:** kept in my session scratchpad (`r6/`), not under `tests/`.
