# Marathi proofread: scholar-r17 new UI strings (2026-12-09)

Scope: the new or changed strings in `reports/dev/2026-12-09-scholar-r17.md` (round 1 and round 2 tables), checked against `core/strings.js`, `core/qtypes.js` (`keptNote`) and `core/mock.js` in worktree `.claude/worktrees/r17`. Read only, nothing committed.

**Verdict: PASS.** No replacements needed.

## q.keptPair (new)

- en: "Your saved answer ({list}) is kept until you pick two. To remove it, use Clear response."
- mr: "तुमचे जतन केलेले उत्तर ({list}) तुम्ही दोन उत्तरे निवडेपर्यंत तसेच राहील. ते काढायचे असल्यास “उत्तर पुसा” दाबा."

Checks:
- Button label: `mk.clear` is `{ en: "Clear response", mr: "उत्तर पुसा" }` (strings.js line 685). The quoted name matches it exactly, with the same curly quotes.
- Grammar: "निवडेपर्यंत" is the correct "until (you) choose" form. "उत्तर … तसेच राहील" agrees (neuter singular, future). "ते" clearly points back to "उत्तर".
- Terms: "दोन उत्तरे" matches the existing choose-two strings (`q.selectTwo` "दोन उत्तरे निवडा.", `q.selectedOver2`). "जतन" matches the save wording used across the mock (`mk.intro`, `mk.unsaved`).
- Style: "ठेवायचे/काढायचे असल्यास “…” दाबा" follows the existing `mk.unsaved` pattern ("ठेवायचे असल्यास “जतन करा व पुढे” … दाबा").
- `{list}`: built by `listWords` with `q.and` = "आणि" and passed through `I18N.asIs`, so it shows "2 आणि 4" with ASCII digits, as the MSCE papers print option numbers. It reads correctly inside the brackets.
- Meaning holds for all three cases the line appears in (0, 1 or 3 picks shown): "until you pick two" is still accurate.
- Register: plain and polite (तुम्ही), fine for Class 4/7 children and their parents.

## lp.fromLink (new)

- en: "The question from the link" → mr: "लिंकमधला प्रश्न"
- This is the same construction as the ad version `lp.fromAd` "जाहिरातीतला प्रश्न" (noun + locative + -ला). "लिंक" is the loanword the site already uses everywhere (`signin.magic`, `check.sent`, `forgot.submit`). It is natural and short enough for a pill. OK.

## mk.submitNote (English changed)

- en (new): "Answered questions marked for review are counted as answers. After you submit, you can't change anything."
- mr (unchanged): "खूण केलेल्या सोडवलेल्या प्रश्नांची उत्तरे मोजली जातात. जमा केल्यानंतर काहीही बदलता येत नाही."
- The Marathi says "the answers of answered questions you marked are counted". That matches "counted as answers", and fits it better than the old "marked as answers" did. It agrees with `mk.rule.mark` ("खूण केलेल्या प्रश्नाचे उत्तरही मोजले जाते"). OK.
- Matching: the hardcoded English in `core/mock.js` line 837 is the same as the new `mk.submitNote.en`, so `core/i18n.js` will still find the entry and show the Marathi.

## Replacements

None.
