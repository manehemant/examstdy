# Marathi proofread: release 14 (scholar-r14 @ 14f824f4)

> Reviewer: a general-purpose agent working as a Marathi proofreader, cycle 2026-12-09 18:26. The operator recorded it on the compliance gate branch, so the release commit stays 14f824f4.

**Verdict: PASS.** I propose no changes.

Scope: the round 1 year list (`core/pyq.js` `yearsText` with `q.and`), the three new round 2 keys (`mk.res.title`, `mk.sectionN`, `mk.histReview`), and the 14 existing strings that now also show as phone-table cell labels ("label: value"). I compared them with the existing Marathi in `core/strings.js`.

## Changes

| key | current | proposed | reason |
|---|---|---|---|
| (none) | | | |

## Checked and found fine

- **`mk.res.title`: "{set} · सराव परीक्षेचा निकाल".** This is the right choice. It uses the site's word for a mock (`mk.mockTest` "सराव परीक्षा", `mk.yourMocks`, `mk.start`), and the genitive "परीक्षेचा निकाल" is natural Marathi. It is also built the same way as `r.title` ("{set} · निकाल"), so a parent can tell a mock result from a past-paper result. The full title is long on a phone ("… (इ. ७ वी) · पेपर १ · सराव परीक्षेचा निकाल"), but it is a heading that wraps. Shorter forms such as "सराव निकाल" or "सराव परीक्षा निकाल" read worse.
- **`mk.sectionN`: "विभाग {n}".** It matches `mk.section` / `mk.sections` ("विभाग") and the "By section" table ("विभागानुसार"). The test output shows Devanagari digits ("विभाग १").
- **`mk.histReview`: "उत्तरे पाहा".** This is the best short choice.
  - It is the shortened form of `mk.reviewBtn` ("उत्तरे पुन्हा पाहा") and `r.review` ("तुमची उत्तरे पुन्हा पाहा").
  - It uses the site's spelling "पाहा".
  - It fits a small button in a list.
  - The old "चुका" was wrong here, because the button opens the whole paper and not only the mistakes. Keeping `nav.reviewShort` as "चुका" for the mistakes tab, with `dom: false` on this key, is correct.
  - "उत्तरे पुन्हा पाहा" would also be fine if space allowed, but the change isn't needed.
- **"Attempted" (`mk.res.attempted`) and "Answered" (`mk.st.answered`) both as "सोडवलेले": fine.** In this app the two mean the same thing: a question with a saved answer. The palette and legend already use "सोडवलेले" for answered (`mk.palAnswered`, `mk.st.answeredMarked`), and the rules use "न सोडवलेल्या प्रश्नाला" for unanswered. Using one word across the submit dialog and the results is clearer for a child than two near-synonyms would be. The pairs also stay distinct on each screen:
  - in the dialog: सोडवलेले / उत्तर दिले नाही / खूण केलेले / न पाहिलेले;
  - in the results: सोडवलेले / न सोडवलेले.
- **Phone cell labels.** All of these read correctly as "label: value", and each one matches its column header, which matters because the stacked layout shows the header text:
  - प्रश्न, प्रश्नप्रकार, गुणदान, वेळ, सोडवलेले, न सोडवलेले, बरोबर, चूक, गुण, अचूकता, खूण केलेले, न पाहिलेले.
  - "गुणदान:" is already used this way in `mk.markingLineNoNeg`.
  - "प्रश्नप्रकार" matches `mk.follows` and the start screen header, and replaces the untranslated "Types".
- **"उत्तर दिले नाही" (`common.notAnswered`) as a label: acceptable, so I left it.** It reads as a short clause ("उत्तर दिले नाही: ३") rather than a participle like its neighbours. "उत्तर न दिलेले" would be slightly more parallel. But the key is shared with the review status lines (runner.js, mock.js), where the clause form is right, and it matches the palette's screen-reader names. It is not wrong, so I propose no change.
- **Held-back year list (round 1).**
  - "२०२३ आणि २०२६" and "२०२१, २०२३ आणि २०२६" are correct Marathi list forms: comma between items, "आणि" before the last, no comma before "आणि".
  - Inside `pyq.hintReserved` the sentence reads "२०२३ आणि २०२६ PSE 4 च्या प्रश्नपत्रिकांमधील प्रश्न … राखून ठेवले आहेत", which is grammatical and unambiguous.
  - Consecutive years still show as a range ("२०२४–२०२६"), the same as before.
  - It uses Devanagari digits and the existing `q.and` ("आणि"), consistent with `core/qtypes.js` lists.
