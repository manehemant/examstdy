# Marathi proofread: combined release UI strings (2026-12-10)

Scope: three strings in `core/strings.js` (worktree `pyq1721`, branch msse-pyq-1721-release). The full meta line was checked as `core/pyq.js` `metaText` builds it: `pyq.metaWhy` wraps the parts, `pyq.whySep` (Marathi "; ") joins them, digits become Devanagari, and `{body}` is the agent form (`परीक्षा परिषदेने`, `आयोगाने`, `{body}ने`).

**Verdict: PASS.** No replacements needed.

## pyq.leftOut1 / pyq.leftOut

- Singular: `{m} प्रश्न आम्ही वगळला: उत्तरसूचीवर शंका`
- Plural: `{m} प्रश्न आम्ही वगळले: उत्तरसूचीवर शंका`

How it renders:
- `६९ प्रश्न (१ प्रश्न परीक्षा परिषदेने रद्द केला; ५ प्रश्न आम्ही वगळले: उत्तरसूचीवर शंका)`
- `६९ प्रश्न (१ प्रश्न आम्ही वगळला: उत्तरसूचीवर शंका)`
- `६८ प्रश्न (२ प्रश्न आयोगाने रद्द केले; ३ प्रश्न आम्ही वगळले: उत्तरसूचीवर शंका)`

Checks:
- Grammar: प्रश्न is masculine, so वगळला (1) and वगळले (2 or more) agree, the same way as रद्द केला / रद्द केले in `pyq.dropped*`. आम्ही with a transitive past verb, agreeing with the object, is correct ergative usage. The two halves are parallel: "परिषदेने रद्द केला" (the board cancelled it) and "आम्ही वगळले" (we left it out). This keeps the board's cancellation separate from our own choice, which is the distinction that matters.
- Wording: उत्तरसूची is the word parents see on the परीक्षा परिषद's published (तात्पुरती / अंतिम) answer keys, so "उत्तरसूचीवर शंका" reads as "the answer key is in doubt". As a short noun phrase after a colon inside the brackets it reads as a label giving the reason, which is natural.
- Truthfulness: every case under "disputed key" is a doubt about the official key for that question: a second defensible option; more accepted options than the question asks for; wording that differs between media, so the key holds in one medium and not the other. "शंका" (doubt) is right. It doesn't claim the key is wrong (चूक), which would overstate the cases where a second option is only defensible. It also doesn't say the board disputed it. One string covers singular and plural correctly because शंका doesn't inflect here, matching the English "disputed key/keys".
- Punctuation: a colon inside a semicolon-separated part, inside brackets, reads cleanly. No double spaces, and the `{m}` placeholder is kept.

Considered and rejected: "उत्तराबाबत शंका" (doubt about the answer) is a little more per-question, but it's vaguer about whose answer, and could be read as the child's answer. "उत्तरसूचीवर शंका" names the official key, and that is the claim. Keep the draft.

## q.noQuestions

`या निवडीसाठी प्रश्न नाहीत.` Natural and correct ("There are no questions for this choice"). Using या for "that choice" is right in Marathi for something the user just chose on screen. It matches the English with "yet" dropped, and has no अजून. Simple enough for a Class 4 child.

## Replacements

None.
