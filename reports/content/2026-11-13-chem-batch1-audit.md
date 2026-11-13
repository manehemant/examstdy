# Content audit: chem, batch 1 (after fix round 1), 2026-11-13

Independent reviewer audit of all 63 items in the platform bank `chem` (packs jee-main, neet, jee-adv). Items were judged as shipped: `node tools/build-content.js --include-drafts` was run and the shuffled order read from `content-preview/content-dist/chem/`. The fix-round commit audited is a600041; the working tree for `content/chem` is unchanged from it. I edited no content, code or `data/` files.

## Verdict: FAIL

- **No critical faults.** All 63 keys were confirmed. The confirmation was a blind solve from a keyless dump of the shipped order, plus an exact-fraction script recompute of every numeric key and every computed option.
- **9 items have a major fault (14.3%).** All 9 come from two answer-cue template faults and one level mis-tag:
  - **M1.** All 3 match-list items can be answered without any chemistry. The option that agrees with the others position by position is always the key.
  - **M2.** In three generator templates, the key's rank among the ascending numeric options is fixed by construction. Over 1000 seeds:
    - `atoms-in-mass:mcq` and `molarity:mcq`: the key is never one of the two smallest values.
    - `mixing:mcq`: the key is one of the two smallest values in 951 of 955 valid seeds.
    - This affects 5 shipped items now, and every future item from these templates.
  - **M3.** `vkn0637y2g` is tagged JEE Advanced medium-hard (toughness 4), but it is a one-line conservation-of-mass subtraction.
- **Every solver and fact-check finding from round 1 is resolved** (see the table below).
- **What can move now:** the 54 items without a major fault may move to `reviewed`. Because every item is still `draft`, they must go via `auto-checked` and `solved-agree`. The 9 flagged items wait for the fix list.

## Scope

- Files: `content/chem/basic-concepts.jsonl` (32 items) and `content/chem/chemical-bonding.jsonl` (31 items). Generator: `content/chem/generators/mole-concept.js`.
- Method: a full census, so no sampling seed. Spot-check seed: 20261113 (mulberry32 shuffle of the sorted passed ids).
- Reference documents: `content/SCHEMA.md`, `content/_templates/REVIEW.md` and `packs/{jee-main,neet,jee-adv}/{pack.json,facts.md}`.
  - All three packs use the ladder easy, medium, medium-hard, hard.
  - Toughness bands: jee-main 1-4, neet 1-4, jee-adv 3-5.
  - There is no pack `REVIEW.md` or chem `STYLE.md` yet.

| File | Items | easy | medium | medium-hard | generated |
| --- | ---: | ---: | ---: | ---: | ---: |
| basic-concepts | 32 | 16 | 11 | 5 | 18 |
| chemical-bonding | 31 | 11 | 15 | 5 | 0 |

- Question types: 32 mcq-single, 17 numeric, 6 assertion-reason, 2 statement-count, 3 match-list, 3 mcq-multi.
- Items per pack (an item can serve more than one pack): neet 41, jee-main 53, jee-adv 10.

Checks run:
- `node tools/validate-content.js chem --strict`: 0 errors, 0 warnings. The same result with `--base f962397`, so rev, resetProgress and the review log are consistent with the fix round.
- `node content/chem/generators/mole-concept.js --check`: 18 of 18 generated items match the generator.
- Key-rank sweep over seeds 1-1000 for the four MCQ templates, and a check that every CaCO3/MgCO3 seed produces an integer key. The scripts are in my session scratchpad, not in `tests/`: writing a new file under `tests/` was refused by the permission system.

## How each item was checked

1. **Key.**
   - First solve: blind, by hand, from a keyless dump with the shipped option order. 63 of 63 matched the stored key.
   - Second check:
     - Numeric and computed items (32): recomputed in Python with exact fractions, including every distractor's slip.
     - Conceptual items: re-derived against NCERT, and checked that each mcq-multi statement and each match-list pair is right or wrong as keyed.
     - This was not a second fully independent blind hand-solve.
2. **Choices and cues.**
   - I checked distractor plausibility and that every `why` fits its own option.
   - I ran the validator's cue report.
   - Two extra cue scripts:
     - Match-list per-position majority (the same cue the bio audit found).
     - Generator key-rank sweep.
3. **Level.** Each item was ranked 1-5 against the pack ladders and bands.
4. **NCERT spot-check.** Using the fact-checker's Reprint 2026-27 text of kech101 and kech104, I confirmed:
   - Dalton's theory "could not explain the laws of gaseous volumes".
   - Molarity "depends upon temperature because volume of a solution is temperature dependent".
   - "One mole contains exactly 6.02214076 x 10^23 elementary entities".
   - The NH3/NF3 orbital-dipole sentence (sec. 4.3.6).
   - The Fajans rules (sec. 4.3.6).
   - C2 is diamagnetic, and the C2 double bond is two pi bonds (sec. 4.8).
   - Intramolecular hydrogen bonding (sec. 4.9.2).
   - The formal-charge formula (sec. 4.1.4).
   - "Why are the axial bonds longer" for PCl5 (the exercises).
5. **Originality.** Web search was not available (see Not checked). I checked from memory. Nothing reads as a copied NTA, NEET or JEE Advanced question. The two fix-round rewrites now use new data: 26 mL CO + 35 mL O2, and 21 g N : 60 g O.

## Scorecards

File: `reports/content/2026-11-13-chem-batch1-audit.scorecards.jsonl` (63 lines). The `test` field holds the pack names.

| | pass | of which minor note | flag | fail |
| --- | ---: | ---: | ---: | ---: |
| chem (all) | 54 | 11 | 9 | 0 |

My toughness ratings, by pack (an item counts once in every pack it serves):

| Pack | 1 | 2 | 3 | 4 | 5 |
| --- | ---: | ---: | ---: | ---: | ---: |
| NEET-UG (41) | 4 | 24 | 13 | 0 | 0 |
| JEE Main (53) | 5 | 29 | 19 | 0 | 0 |
| JEE Advanced (10) | 0 | 1 | 6 | 3 | 0 |

How my levels compare with the stored tags:
- One item is two steps off: `vkn0637y2g`, tagged jee-adv medium-hard, toughness 4. I rate it 2 (fault M3).
- One step too high:
  - `utl3p63srx`, `swps1plrna`, `tgcx0r9km0` (medium should be easy).
  - `pglwdo8mjk` (jee-adv medium-hard should be medium).
  - `7yex82hib2` (toughness 5 should be 4).
- Stored toughness 4 where I rate 3: `uxr8hm3ssh`, `pjginrea2a`, `76zn60r1bv`, `nubvj07w5d`, `kav5r2m6e5`. Their pack level, "medium", agrees with mine.
- Pattern: authors put toughness 4 on every JEE Advanced item. `content/SCHEMA.md` says "JEE Advanced items are 4-5", but `packs/jee-adv/facts.md` sets the band at [3, 5]. Reconcile the two (see the fix list).
- No IRT data exists yet.

## Human spot check

2% of the 54 passed items, rounded up to 2, drawn with seed 20261113: **chem:vm3b735s53, chem:hqmshwo9rx**. No earlier human checks exist for this bank, so no miss rate can be measured yet.

## Error rate

Faults are items with a critical or major fault. Intervals are 95% Wilson.

| Scope | Faults / items | Rate | 95% interval |
| --- | --- | ---: | --- |
| chem (all) | 9 / 63 | 14.3% | 7.7% to 25.0% |
| basic-concepts | 8 / 32 | 25.0% | 13.3% to 42.1% |
| chemical-bonding | 1 / 31 | 3.2% | 0.6% to 16.2% |
| by pack | neet 6 / 41, jee-main 6 / 53, jee-adv 3 / 10 | | |
| critical only | 0 / 63 | 0.0% | 0.0% to 5.7% |

## Faults

### M1. Match-list key is the per-position majority option (major, template fault, 3 of 3 match-list items)

- Items: `chem:72hku9aa2f`, `chem:pjginrea2a`, `chem:nubvj07w5d`. Category: choices / cue.
- What is wrong: every distractor is the key with one swap or one changed entry. For each List I entry, the List II value that appears most often across the four options is the keyed value, so the option that agrees with the majority is the key. A student can find it with no chemistry. My script shows that for all three items the majority option equals the key, and that every distractor's distance from the key is 1 or 2.
  - `72hku9aa2f`: distances 2, 2, 2 (three different swaps).
  - `pjginrea2a`: distances 1, 1, 1.
  - `nubvj07w5d`: distances 2, 1, 1.
- `pjginrea2a` has a second cue: two of its distractors reuse a List II value (C-2 alongside B-2, and A-3 alongside C-3). A student who assumes one-to-one matching can rule them out. The stem does not say whether values may repeat.
- This is the same fault the bio batch 1 audit found (bio T1). It is not yet a validator check.
- Fix: rewrite the three distractor sets so that the distractors also disagree with each other. Each wrong pair should appear in at least two distractors, so that no position's majority is the key. A pattern that works: two distractors share one wrong pair, and the third shares a different wrong pair with one of them. Either say "a List II entry may be used once, more than once or not at all", or avoid repeated values. These changes alter the option lists, so bump rev and set `resetProgress: true`.

### M2. Generator ascending-numeric key rank is fixed by construction (major, template fault, 5 items now, all future items)

- Items: `chem:u2nvf7dfwb`, `chem:zrsc2677mb` (`atoms-in-mass:mcq`), `chem:x3qf9htw04`, `chem:y3skn2xyga` (`molarity:mcq`) and `chem:9q98cc1xx3` (`mixing:mcq`). Category: choices / cue.
- What is wrong: these options are numbers, so the build ships them in ascending order. Each template's misconception pool sits almost entirely on one side of the key:

| Template | Valid seeds (1-1000) | key smallest | 2nd | 3rd | largest |
| --- | ---: | ---: | ---: | ---: | ---: |
| atoms-in-mass:mcq | 1000 | 0 | 0 | 640 | 360 |
| molarity:mcq | 1000 | 0 | 0 | 733 | 267 |
| mixing:mcq | 955 | 393 | 558 | 4 | 0 |
| limiting-reagent:mcq | 726 | 391 | 183 | 152 | 0 |

- Why the pools are one-sided:
  - In `atoms-in-mass`, the molecule count, each per-element count and "divided by atoms per molecule" are always smaller than the total atom count. Only "grams as moles" is larger.
  - In `molarity`, "volume in mL", "moles only" and "times V" are all smaller than the key when V < 1 L. Only g/L is larger.
- The result is that a student who has seen a few items from a template can halve the field. With +4/-1 marking, a 50% guess has positive expected value.
- The validator's `cue-rank` rule did not fire. It looks for 75% at one rank, or always at an extreme. This pattern is "never in the bottom half", which the rule does not test.
- This explains the fix author's observation that ascending keys are never the smallest value: it is structural, not chance. The batch shows A 0, B 5, C 4, D 2 over 11 ascending items. The 4 authored ascending items (j20v27h9n6, vm3b735s53, hqmshwo9rx, swps1plrna) sit at B or C. That could be chance (0.75^4 = 32%) and needs no action on its own.
- `limiting-reagent:mcq` never puts the key at the largest value. This is weaker (one option eliminated). I recorded it as minor for `enp83ep64k` and `jl80dfybvf`.
- Fix (generator, `content/chem/generators/mole-concept.js`): give every pool misconceptions on both sides of the key, and pick distractors so that the key's rank varies. Examples:
  - atoms-in-mass: add "multiplied by molar mass", "atoms per molecule counted twice" and "x 10^24 instead of x 10^23" slips.
  - molarity: add "V in L multiplied by 1000", "used molar mass of the formula with one atom missing" and "molality-like" larger slips.
  - mixing: add sum-of-molarities and an undiluted-larger value. The pool already has both of these, but they are rarely chosen.
  - Better: have `choose()` pick a target rank uniformly, then draw distractors to fit it, and reject seeds that cannot.
  - Then regenerate the 7 MCQ items (with resetProgress, since the options change).
  - Add a validator rule: a template with 3+ items whose key never takes one of the four ranks. Better still, run a generator seed sweep in `--check`.

### M3. `vkn0637y2g` level mis-tag (major, single item)

- Category: level.
- What is wrong: tagged jee-adv medium-hard, toughness 4. The asked quantity (mass of O2 consumed) is 0.66 + 0.27 - 0.45 = 0.48 g by conservation of mass, which the item's own explanation and hint point to. The given molar mass and the C3H6O3 formula are not needed. I rate it toughness 2, a JEE Main easy-to-medium item.
- Fix: either retag it as jee-main easy or medium (toughness 2-3), or rework it so the formula is needed. For example, ask for the molecular formula's oxygen count times the moles of O2 per mole, or state the compound mass as unknown and give only the mass of O2 used. Keep the key computed from the data.

### Minor (do not block)

- `k89ahd0bc5` (wording): the stem asks about "the central atom", but the distractor NO is diatomic and has no central atom. Say "an atom", or replace NO with NO2 (still an odd-electron species, with N central).
- `enp83ep64k`, `jl80dfybvf` (cue): limiting-reagent key is never the largest value; see M2.
- Level one step high: `utl3p63srx`, `swps1plrna`, `tgcx0r9km0`, `pglwdo8mjk` and `7yex82hib2`, plus toughness 4 vs 3 on five JEE Advanced items (see Scorecards).
- **Multi-answer keys never include position A** (0 of 8 key slots over 3 items, as shipped). With key sizes 3, 3 and 2 and a random shuffle, the chance of this is 1/4 x 1/4 x 1/2, about 3%. Two of the three keys are identical (B, C, D). This is a small sample from an id-seeded shuffle, so it is not actionable by itself. The validator's `cue-position` check takes over at 5+ keys per position. Watch it in batch 2, and author some multi items whose shuffled key includes A.
- **Single-answer key at D in 10 of 24** (shipped A 5, B 6, C 3, D 10): chi-square 4.33, df 3, p = 0.23. This is not significant. No action.

### Generator check on the new exact-data carbonate item (jaebppkzjr), no fault

- I recomputed it exactly: a = (7.128 - 165/21)/(11/25 - 11/21) = 87/10 g, so 58%. The explanation's check figures (3.828 g + 3.3 g = 7.128 g) are right.
- I re-verified the generator's robustness claim over all 26 allowed (m, w) pairs:
  - rounding 40/84 to 0.476 or 0.524 moves the result by at most 0.19;
  - rounding it to 0.4762 moves it by at most 0.01;
  - rounding it to 0.48 moves it by up to 4.0, which is a fair penalty for 2-significant-figure working.
- All 507 CaCO3/MgCO3 seeds in 1-1000 produce an exact integer key.
- **Suitability for JEE Advanced:** yes. The key is valid in the 2023-24 non-negative-integer format, and in the 2025-26 numerical-value format (58 or 58.00). Clearing fractions gives 1176a + 1000(15 - a) = 16531.2, so 176a = 1531.2, a = 8.7, which is manageable without a calculator. Toughness 4 and medium-hard are right.
- The sibling NaHCO3 variant (`pglwdo8mjk`) keeps the 2-dp key 70.90 with range [70.89, 70.91]. It is well conditioned: rounding 62/168 to 0.369 still gives 70.91.

## Round-1 findings: resolution check

| Finding | Item | Status |
| --- | --- | --- |
| Pre-2019 mole distractor mis-stated (wrong) | 6zljzc68uu | Resolved: the option now gives the 1971 CGPM entity-count wording; why and hint correct; resetProgress set |
| H:O = 1:8 only with H = 1, O = 16 (disputed) | tu9ynec9jv | Resolved: "about 1 : 8 (take H = 1, O = 16)"; explanation cites NCERT 1.9 |
| SF6 d-orbital claim stated as fact (disputed) | k89ahd0bc5 | Resolved: attributed to NCERT 4.1.5 |
| "Most even-electron molecules are diamagnetic" (unsourced) | ak5pfwe4t2 | Resolved: N2 and F2 from NCERT Fig. 4.21 |
| Lattice enthalpy trend unsourced (unsourced) | urhfipeey3 | Resolved: Coulomb argument (Class 12 Physics 1.5); no values quoted |
| I3- in a NEET item (syllabus) | 6bvqs56e0f | Resolved: key is now BeCl2; resetProgress set; NEET no longer sees I3- |
| Reference corrections (13 items) | ckj7ef0b4a, 11ckajs5pz, ciwm2m5ivp, bhzjid6vxy, ys4haoupqw, cc3il0izj3, 3kvljmdvpm, 2pdx9gcy6u, ou8xj6t8ar, 9f4wfya9i2, 0001gy8h1k, nubvj07w5d, kav5r2m6e5 | All applied as recommended |
| Ill-conditioned CaCO3/MgCO3 data (solver note 2) | jaebppkzjr | Resolved (see above) |
| Integer count stored with decimals: 2 (solver note 3) | kav5r2m6e5 | Resolved: integer: true |
| Match-list and multi keys all at A as written (solver note 1) | 72hku9aa2f, pjginrea2a, nubvj07w5d, uxr8hm3ssh, 7c2gynbvel, 76zn60r1bv | Shipped positions are now B, D, B, and multi keys B C D, B C D, B C. The position cue is gone, but see M1 (a stronger match-list cue) and the minor multi note |
| Originality: CO/O2 and N:O 7:16 coaching matches | ckj7ef0b4a, ct37xp1yds | Rewritten with new data; keys 48 and N2O5 recomputed |

## Fix list for satprep-developer (content author), in order

1. **M2, template:** in `mole-concept.js`, make the misconception pools straddle the key in `atoms-in-mass:mcq`, `molarity:mcq`, `mixing:mcq` and `limiting-reagent:mcq`. Pick a target key rank uniformly. Regenerate the 7 MCQ items (u2nvf7dfwb, zrsc2677mb, x3qf9htw04, y3skn2xyga, 9q98cc1xx3, enp83ep64k, jl80dfybvf), with rev + 1 and `resetProgress: true`. Re-run the 1000-seed sweep: no rank should fall below about 15%.
2. **M1, template (authoring rule):** rewrite the distractors of 72hku9aa2f, pjginrea2a and nubvj07w5d so that the per-position majority is not the key. State whether List II entries can repeat. Rev + 1 and `resetProgress: true`. Add the majority check to `tools/validate-content.js` (cue code suggestion: `cue-match-majority`) so bio and chem both get it.
3. **M3:** retag vkn0637y2g to jee-main (easy or medium, toughness 2-3), or rework it so the formula is required.
4. **Tooling:** extend `cue-rank` to flag a generator template whose key never takes some rank (3+ items, or a seed sweep).
5. **Schema/pack:** reconcile "JEE Advanced items are 4-5" (SCHEMA.md) with the jee-adv band [3, 5] (facts.md), then set honest toughness on the five JEE Advanced items listed above.
6. **Minor:** reword the k89ahd0bc5 stem ("an atom", or swap NO for NO2). Lower the level on utl3p63srx, swps1plrna, tgcx0r9km0, pglwdo8mjk and 7yex82hib2.

After fixes 1-3, a change audit of the 10 changed items (7 regenerated, 3 match-list) plus vkn0637y2g is enough to clear the bank.

## Not checked

- **Web originality search.** No search tool was available in this session. HTML endpoints (DuckDuckGo, Bing) returned bot-check pages. Originality was judged from memory only.
  - Distinctive data that should get a web search before approval: vkn0637y2g (0.45 g -> 0.66 g CO2 + 0.27 g H2O, M = 90 is a plausible match for a published lactic-acid style problem, although the question asked differs), ckj7ef0b4a (26/35 mL), ct37xp1yds (21 g : 60 g), jaebppkzjr (15 g -> 7.872 g) and 7yex82hib2 (the S/P construction).
  - The empirical-formula items reproduce percentage data that follow from real formulas (C4H10O2, C4H8O2). Those numbers are facts, not copyrightable wording.
- **Second blind solve.** This was not a fully independent second hand-solve. It was a script recompute (numeric items) and an NCERT re-derivation (conceptual items).
- **Hindi translations.** None exist yet in this bank. Translations will be stale after any rev bump.
- **IRT comparison.** No response data exists.
- **Rendering.** I did not render KaTeX/mhchem visually; the validator parses all strings without error.
- **Reusable audit scripts.** These could not be added under `tests/`, because the write was refused by the permission system. The match-list majority and rank-sweep scripts are short and are described above so the developer can add them to the validator.
