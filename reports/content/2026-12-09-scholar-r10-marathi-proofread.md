# Marathi proofread: scholar-r10 (18 `pick.*` strings, plus 9628kptr47 rev 2)

- Date: 2026-12-09, cycle 14:26. The reviewer is a general-purpose agent working as a Marathi proofreader. The operator recorded its returned text here.
- Scope: the `pick.*` strings in `core/strings.js` at scholar-r10 18e0b026, and the Marathi explanation and hint of `msse-math:9628kptr47` rev 2.

**Verdict: FIX.** One string needed a small wording change; the other 17 pass. The operator applied the fix on scholar-r10, in the same commit as this report.

| key | current | proposed | reason |
|---|---|---|---|
| pick.otherChild | या डिव्हाइसवर दुसऱ्या मुलाचा सराव उघडा आहे: आधी पालक पिन टाकून तो बंद करावा लागेल. | या डिव्हाइसवर दुसऱ्या मुलाचा सराव सुरू आहे: आधी पालक पिन टाकून तो बंद करावा लागेल. | "सराव उघडा आहे" is a word-for-word copy of the English "practice is open", and it reads oddly. "सराव सुरू आहे" is what a parent or child would say, and it fits "तो बंद करावा लागेल" next to it. The meaning does not change. |

**Checked and fine:**
- **Singular and plural minutes:** मिनिटासाठी in the singular entries and मिनिटांसाठी in the plural ones. Both match `ph.err.locked1` and `ph.err.locked`.
- **Gender:** पिन is masculine (हा पिन, तुमचा पालक पिन, नवा पिन, {name} चा पिन). प्रोफाइल is feminine (ही प्रोफाइल … बंद केली … ती पुन्हा सुरू). सराव is masculine (तो बंद करावा).
- **Register:** तुम्ही is used throughout. "तुमचे पालक" is the right respectful plural.
- **Consistency with ph.*:**
  - pick.title and pick.forgot are identical to ph.picker and ph.forgot;
  - "पालक किंवा संरक्षक" matches ph.identity;
  - "खूप वेळा चुकीचा पिन टाकला गेला" and "नवा पिन ठेवणे" match;
  - "हा पिन बरोबर नाही" matches ph.err.badPin;
  - "साइन आउट" matches.
- **Digits:** "४ अंकी" uses Devanagari digits. "टाका" is natural for typing a PIN into a dialog.
- **Placeholders:** `{name}` and `{n}` are kept exactly. The space before चा/च्या follows ph.viewTitle and ph.viewAs.
- **No English letters** in any Marathi value.

**Outside scope:** the English of the existing `ph.err.locked1` says "for {n} minutes", although it is the singular entry. The Marathi is correct. Backlog item; it isn't changed in r10, so the parent page's English stays byte-identical.

**9628kptr47 (rev 2): PASS.** The item is in `content/msse-math/ups-pyq-2026.jsonl`.
- **Explanation:** "दोन क्रमवार विषम संख्यांना 1 शिवाय दुसरा सामाईक विभाजक नसतो (त्या सहमूळ असतात), म्हणून त्यांचा ल.सा.वि. म्हणजे त्यांचा गुणाकार. 49 × 51 = 2499, म्हणून लहान संख्या 49." The maths is correct (the highest common factor of n and n+2 is 1 or 2, and both are odd), and the Marathi is natural.
- **Hint:** correct, and not a giveaway.
- **Western digits:** acceptable, because the printed question uses them.
