# Marathi proofread: scholar-r11 (q.acceptSets, q.acceptSetsAny, review tags)

- Date: 2026-12-09, cycle 14:26. The reviewer is a general-purpose agent working as a Marathi proofreader. The operator recorded its verdict here and applied the fix on scholar-r11, updating `tests/accept-sets-test.js` (37/0) and `tests/accept-sets-browser-test.js` (30/0) to the new wording. i18n-test passes 67/0.

**Verdict: FIX** (applied)

| key | was | now | reason |
| --- | --- | --- | --- |
| `q.acceptSets` | {body} यांपैकी कोणतेही उत्तर मान्य केले: {sets}. | {body} पुढीलपैकी उत्तरांची कोणतीही जोडी मान्य केली: {sets}. | Each accepted answer is a pair. "कोणतेही उत्तर" could be read as "any one of these words is accepted". "पुढीलपैकी" suits a list that follows (as in exam papers: "पुढीलपैकी योग्य पर्याय निवडा"). जोडी is feminine, so the verb is मान्य केली. |
| `q.acceptSetsAny` | यांपैकी कोणतेही उत्तर बरोबर मानले जाते: {sets}. | पुढीलपैकी उत्तरांची कोणतीही जोडी बरोबर मानली जाते: {sets}. | Same reasons. The passive verb agrees with जोडी. |
| `r.tagRight` | · बरोबर उत्तर | no change | Reads naturally in two-answer review lines. |
| `r.tagYours` | · तुमचे उत्तर | no change | Reads naturally in two-answer review lines. |

On screen: "परीक्षा परिषदेने पुढीलपैकी उत्तरांची कोणतीही जोडी मान्य केली: अब्रू आणि बारा वर्षांचा काळ; रस्ता आणि अब्रू; रस्ता आणि बारा वर्षांचा काळ."

**Notes**
- The developer's question (उत्तर or जोडी): use जोडी, as "उत्तरांची कोणतीही जोडी". "एक" isn't needed, because कोणतीही already means that one pair is enough.
- Ergative agreement is correct in the new text: परिषदेने … कोणतीही जोडी … मान्य केली.
- `{body}` and `{sets}` are kept exactly. No English letters. Nothing sounds official, and the meaning is unchanged.
- The `{sets}` format ("आणि" inside a pair, "; " between pairs) reads clearly.
- `ph.err.locked1`: only the English changed (to "minute"). The Marathi was already singular (मिनिटासाठी).
