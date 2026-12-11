# MSSE crop batch 7b: held-item fixes (author)

- **Branch:** `msse-fix-crops-batch7b-held`, from `origin/msse-fix-crops-batch7b-review` (860b250f).
- **Input:** `reports/content/2026-12-11-msse-fix-crops-batch7b-review.md` (Held), feedback `feedback/msse-fix-crops-batch7b.jsonl` lines 41-48, `content/SCHEMA.md`, `content/PYQ.md`.
- **Files changed:** `content/msse-intel/pup-pyq-2023.jsonl`, `content/msse-math/pss-pyq-2025.jsonl` (one row each), plus the feedback file (two rows appended) and this report.
- **Not touched:** keys, options, stems, figures, alts, `content/_pyq-keys/*`, review logs, statuses (both rows stay draft).

## msse-intel:vcorwvmuc8 (PUP 2023 Paper 2 Q40)

I re-read the numbers from `img/pup-2023-p2-both-q40.png` and recomputed them with node:

| Circle | top x bottom + left x right | Root | Middle |
|---|---|---|---|
| 1 | 8x8 + 4x9 = 100 | 10 | 10 ✓ |
| 2 | 9x8 + 12x6 = 144 | 12 | 12 ✓ |
| 3 | 3x8 + 4x10 = 64 | 8 | 8 ✓ |
| 4 | 5x8 + 9x9 = 121 | 11 | ? |

The key is 11, which is option (1) and MSCE's key. The other options do not fit: 13, 7 and 14 would need a sum of 169, 49 or 196.

**Changes:**
- Deleted `provenance.pyq.key_disputed` and `key_dispute`. The item now has one defensible answer and enters practice.
- Rewrote the explanation (en, mr) around the rule, its three checks, the fourth circle, and why 13, 7 and 14 fail.
- Rewrote the hint (en, mr) as a method only: "Pair each outer number with the one opposite it. Combine the two products, then look for a perfect square." It shares no word with any option and does not give the result.
- Changed `math` from none to katex, because the explanation now uses `$\sqrt{…}$`.
- Changed the notes line from "Explanation doubt: rule not established …" to a line that states the rule and when the dispute was removed.
- rev 4 → 5 (the reviewer asked for a bump), with a revisions entry. `content.mr.tr.rev` is now 5 and `tr.status` is unchanged. No `resetProgress`, because the key is unchanged.
- **optionMarks:** the row never had any, so there was nothing to remove.
- **Level:** kept at hard t4. The solve takes two products, a sum and a square root, and the rule has to be found and then confirmed on three circles. That is a long chain for Class 5, and the rule is not one of the usual +/− patterns. I agree with the reviewer.

## msse-math:4n7j87n1st (PSS 2025 Paper 1 Q67)

- Applied the reviewer's ruling: `difficulty.label` hard → medium-hard, `toughness` 4 → 3, and `packs.msse-7.level` hard → medium-hard. The pack level is changed too so that it matches the label, as on eb8dms2ikj.
- The revisions entry gives the reason: three standard steps (linear pairs give 50° and 40°, the angle sum gives ∠P = 90°, then Pythagoras on a 3-4-5 multiple). I rechecked the answer: √(16² + 12²) = 20.
- rev 2 → 3, `content.mr.tr.rev` 3. Nothing else is changed.

## Checks

- **Leaf diff (word diff against HEAD):** only the fields listed above changed. The review logs are untouched, and `revisions` only had entries appended.
- **`node tools/validate-content.js --all`:** 0 errors. The only warning is the allowed `msse-intel:pruaz9g6bl` `pyq-accept`.

## Feedback

- **Line 41 (vcorwvmuc8):** fixed (appended row).
- **Line 42 (4n7j87n1st):** fixed (appended row).
- **Lines 43 and 46:** already closed.
- **Lines 44 and 45:** open info rows for images and alts on other items. They are outside this round's two files and are left open.
- **Lines 47 and 48:** addressed to the solver, not the author.

Both items now need the change audit.
