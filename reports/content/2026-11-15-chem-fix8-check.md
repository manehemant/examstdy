# Check: chem round 8 (3721bd7 against 4af3f0f), 2026-11-15

Round 8 converted chem:x3qf9htw04 and chem:y3skn2xyga from `molarity:mcq` to `molarity:num` numeric items, served to jee-main only, and disabled the `molarity:mcq` template for batch 1. The main checkout matches origin/phase-4c. I made no edits and ran no git operations.

## Verdict: PASS (both items)

| Item | Result |
| --- | --- |
| chem:x3qf9htw04 | **PASS** |
| chem:y3skn2xyga | **PASS** |

## 1. Blind solve

I solved both items from a keyless copy in my scratchpad (`r8/`). The copy had key, answers, explanation, hint, why, notes, review, provenance, revisions and generator stripped at every level, and a grep confirmed none of those fields remained. I recorded my answers before opening the keys. The second check was an exact recompute with fractions.

| Item | Stem data | Blind answer | Recompute | Stored key | Agree |
| --- | --- | --- | --- | --- | --- |
| x3qf9htw04 | KOH, 750 mL, 0.5 M | 21 g | 0.5 × 0.75 × 56 = 21 | `21`, integer, unit g | yes |
| y3skn2xyga | urea, 200 mL, 2 M | 24 g | 2 × 0.2 × 60 = 24 | `24`, integer, unit g | yes |

## 2. Stem, explanation, hint, level and toughness

- **Stem:** each stem is clear and has one reading. Units are stated ("in grams"), and the atomic masses needed are given. Both concentrations are physically sensible; 2 M urea is about 120 g/L, well under urea's solubility. Neither stem contains the answer.
- **Explanation:** each matches its key and shows the steps n = MV, then the molar mass, then the mass (0.375 mol × 56 and 0.4 mol × 60).
- **Hint:** both use "Molarity times volume in litres gives moles of solute.", the same method hint as the reviewed molarity:num items. Under the hint-plus-answer test, the hint states a method and neither a value nor the answer. The student still has to find the molar mass and do the arithmetic.
- **Level:** jee-main easy, toughness 2, a one-step application. This is right, and it matches qmgz84zlps and q1s0e1gbb3.
  - Dropping NEET is correct, because NEET has no numeric questions.
  - `integer: true` fits the JEE Main numerical format.
- **Source:** both cite NCERT 1.10.2 (molarity).
- **Generator:** `node content/chem/generators/mole-concept.js --check` reproduces all 18 generated items, including x3qf9htw04 (molarity:num seed 13) and y3skn2xyga (seed 8).
- **Validator:** `node tools/validate-content.js chem --strict --sweep` and `--strict --base 4af3f0f` both report 0 errors and 0 warnings.

## 3. No duplication of the other molarity:num items

| Item | Solute | Volume | Molarity | Key |
| --- | --- | --- | --- | --- |
| qmgz84zlps (reviewed) | NaOH | 400 mL | 0.5 M | 8 g |
| q1s0e1gbb3 (reviewed) | glucose | 400 mL | 0.5 M | 36 g |
| x3qf9htw04 | KOH | 750 mL | 0.5 M | 21 g |
| y3skn2xyga | urea | 200 mL | 2 M | 24 g |

The four items differ in solute, key and either volume or molarity, so none duplicates another.

There is one minor note, which does not block these items. The bank now has four molarity:num items that share the same sentence frame, and the two reviewed ones differ only in the solute. In batch 2, vary the question form, for example by asking for a volume or a molarity.

## 4. No other record changed

Against 4af3f0f, the two files hold 63 records each, and only x3qf9htw04 and y3skn2xyga differ (both draft before and after). The other 61 records are byte-identical, and all 61 are reviewed.

Two non-record files also changed:
- `content/chem/STATUS.md`, which `tools/content-status.js` regenerates.
- `mole-concept.js`. Its only change is a guard that throws for `molarity:mcq` unless `CHEM_ENABLE_MOLARITY_MCQ` is set. No other template's code changed, and the numeric variant is unaffected.

## Ready to promote to reviewed

chem:x3qf9htw04, chem:y3skn2xyga. Once both are promoted, chem has 63 of 63 items reviewed.
