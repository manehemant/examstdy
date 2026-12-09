# Release 15 round 3: Marathi proofread

**Verdict: FIX** (small wording fixes to 3 of the 7 new keys; the other 4 keys and all of round 2's ASCII-number forms are fine)

Scope: the round 3 table in `reports/dev/2026-12-09-scholar-r15.md` and `core/strings.js` lines 403-410 (worktree r15-comp2 @ 47553691). I also re-checked the round 2 keys with ASCII option numbers (lines 377-388).

## Changes

| Key | Current | Proposed | Reason |
|---|---|---|---|
| `q.selectAll` | लागू होणारी सर्व उत्तरे निवडा. | सर्व योग्य उत्तरे निवडा. | "लागू होणारी" copies the English "that apply" word for word. It reads like a form or a legal notice ("applicable"). Children and parents would say "सर्व योग्य उत्तरे". |
| `q.selectAllLabel` | उत्तराचे पर्याय: लागू होणारी सर्व उत्तरे निवडा | उत्तराचे पर्याय: सर्व योग्य उत्तरे निवडा | Same reason; keeps the label matching the instruction. |
| `q.selectedN` | {n} निवडले | निवडलेली उत्तरे: {n} | "२ निवडले" has no noun and the wrong agreement for plural उत्तरे, which would need "निवडली". `q.rightOf1` and `q.rightOf` already make this singular/plural split. Putting the count after a label is correct for every n (०, १, २, ...) without a second key. |
| `q.selectedOf2` | २ पैकी {n} निवडले | निवडलेली उत्तरे: २ पैकी {n} | Same agreement problem ("२ पैकी २ निवडले"). Same fix keeps the pair consistent. |
| `q.selectedOver2` | {n} निवडले: फक्त दोन निवडा | {n} उत्तरे निवडली: फक्त दोनच निवडा | n is always 3 or more here, so plural "उत्तरे निवडली" is always right. "दोनच" gives the "exactly" emphasis; "फक्त दोन" alone reads more like "only two (are allowed)" and is weaker. |

None of the proposals contain Latin letters, so the "no Latin letters on mr" test still holds. Any test that checks these exact strings needs updating.

## Checked and fine

- `q.selectTwo` "दोन उत्तरे निवडा.": natural, short, right for both MSCE two-answer items and select-two.
- `q.selectTwoLabel` "उत्तराचे पर्याय: दोन उत्तरे निवडा": fine. "उत्तराचे पर्याय" (choices for the answer) is idiomatic. "उत्तरांचे" isn't needed.
- Devanagari digits for counts ({n}, "२ पैकी") and ASCII for option numbers: consistent with `q.rightOf` and with the round 2 rule.
- Round 2 forms with ASCII option numbers inside Marathi:
  - "1 दाबा" (`q.press`) and "{letter} किंवा {n} दाबा" (`q.pressOr`): correct word order, and the verb comes last as Marathi needs.
  - "3 खोडा" (`q.crossOne`) and "पर्याय 3 खोडा" (`q.crossChoice`): correct. "पर्याय 3" matches MSCE's own "पर्याय (3)" usage. The bare "3 खोडा" is fine in a short button or shortcut context.
  - "बरोबर उत्तरे: 1 आणि 3" (`q.correctAnswers` with the आणि joiner): correct and natural. Mixing ASCII option numbers into Devanagari text matches MSCE booklets, which print (1)-(4) in ASCII.
- `q.acceptSets` and `q.acceptSetsAny` (context only, not new): their "जोडी" wording agrees with the new two-answer instruction.
