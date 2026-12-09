# Blind solve: msse-intel:zo6u4p27s8 (2021 PSS Class 8 Paper 2 Q38), 2026-12-10

Solver: `xp-item-solver`. It returned this report as text (its session rules forbid writing report .md files). The operator recorded it verbatim. Solver line: `reports/content/solver/msse-intel-zo6u4p27s8-2026-12-10.jsonl`; feedback: `reports/content/feedback/msse-pyq-old-2021.jsonl` (two lines appended).

**Verdict: the key is right, but the level is wrong (`level-mismatch`, minor). The item stays out of practice, so the impact is small.**

**Blind solve.** I worked from a copy with the key, explanations and notes removed. I left the options in their original order so I could check them against the booklet; plain numbers give no clue about the key.
- 80 comes from adding the product of the digits: 69 + 6×9 = 123, so 48 + 4×8 = 80.
- 84 comes from doubling and subtracting the digit sum: 2×69 − 15 = 123, so 2×48 − 12 = 84. Squaring both digits and adding the tens digit also gives it (6 + 36 + 81 = 123, 4 + 16 + 64 = 84).
- 102 comes from adding the same 54. Like 84, it also keeps the digit root unchanged (69 and 123 both reduce to 6; 48 and 102 both reduce to 3).
- My best pair is 80 & 84, but 102 is just as defensible, so any two of the three can be argued for.

**Compared with the key.**
- The key (102 & 80, plus the accepted pairs 102 & 84 and 80 & 84) matches MSCE's "2&3 or 2&4 or 3&4". I checked this against the English-medium final key PDF (row 38, set A) and against `printed["38"]` in both `_pyq-keys/msce-pss-2021-p2-*-medium.json` files. My pair 80 & 84 is one of the accepted pairs.
- The booklet (English set A, page 7) prints the options as (1) 112, (2) 102, (3) 80, (4) 84, the same order as the item. The section direction matches the stem.
- All the stated rules are arithmetically correct: 48 + 4×8 = 80, 48 + 54 = 102, 2×48 − 12 = 84, and 69 + 9×6 = 123 with 48 + 9×4 = 84.
- "112 fits none of these rules" is true, and fairly worded because it only covers the rules just listed. My search of simple rules found only one contrived fit for 112: add twice the units digit times (units minus tens), 48 + 2×8×4 = 112.
- The hint passes the hint-plus-options test: it says nothing that rules out an option.
- There were no open feedback lines addressed to the solver.

**Fixes for the author** (two lines appended to the feedback file, both minor and open):
1. **Level:** the item is labelled hard, toughness 4, but every pair without 112 scores. A student only needs the trivial "+54" and "add the product" rules, and the only losing move is picking 112. So it plays medium, not hard. The author kept hard because the 84 rule is "not obvious", but no scoring pair needs it. I suggest relabelling it medium, toughness 2 or 3, as was done for `k7wqddgubq`.
2. **Wording of rule (b):** "Add the same number" (en) and "तीच संख्या मिळवणे" (mr) can be read as adding the number to itself. Suggested text is "Add the same difference, 54" and "तोच फरक (54) मिळवणे". I'd also change "Three rules fit" to "Three simple rules fit", since other rules exist, and in Marathi change "अंकाची 9 पट" to "अंकाच्या 9 पट" when it is proofread.

**Operator note:** the solver checked the key against MSCE's final-key PDF and the option order against the booklet, which covers the attribution facts for this item; the remaining claims are arithmetic. No separate fact-check round was run for zo6u4p27s8.
