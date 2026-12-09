# Fact-check: acceptSets for msse-intel:sgt2yjdm38 and msse-en:k7wqddgubq (MSCE PSS 2023)

- Date checked: 2026-12-10. Worktree `.claude/worktrees/acceptsets`, branch `msse-acceptsets-content` (merged with production 715d4878). Read: `content/msse-intel/pss-pyq-2023.jsonl` line 24, `content/msse-en/pss-pyq-2023.jsonl` lines 4 (parent set h6v2hidpqb) and 15, `content/_pyq-keys/msce-pss-2023-*` (read only), `content/PYQ.md`, `core/qtypes.js` 728-757, and the solve and author reports.
- Claim ledger: `reports/content/factcheck/msse-acceptsets2-2026-12-10.jsonl` (16 rows).
- No question file or key file was edited. Nothing was committed.
- Method: Bash was denied in this session, so I couldn't save into `%TEMP%\acceptsets-facts\`. Instead, WebFetch stored the six MSCE PDFs in the session's tool-results folder (`C:\Users\anoop\.claude\projects\C--Users-anoop-Projects-SATPrep\2bcd04b5-...\tool-results\webfetch-*.pdf`). I read them only as rendered page images and ran nothing from them. All four key PDFs have no text layer, so every key row below was read from the page image. This reading is independent of the import's and the author's.

| Source (fetched 2026-12-10) | URL |
| --- | --- |
| Final key, Paper 1, English medium | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2023/PSS_8th/English/8_ENGLISH_1.pdf |
| Final key, Paper 2, Marathi medium | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2023/PSS_8th/Marathi/8_MARATHI_2.pdf |
| Final key, Paper 2, English medium | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2023/PSS_8th/English/8_ENGLISH_2.pdf |
| Booklet, Paper I, English medium, set A (0511) | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2023/PSS_8th/English/Paper_1/CCC_0511_VIII_English-I_A.pdf |
| Booklet, Paper II, English medium, set A (0522) | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2023/PSS_8th/English/Paper_2/CCC_0522_VIII_English-II_A.pdf |
| Booklet, Paper II, Marathi medium, set A (0122) | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Feb_2023/PSS_8th/Marathi/Paper_2/CCC_0122_Std.%208th_Marathi_Paper%20II_A.pdf |

## Verdicts

| Item | Verdict |
| --- | --- |
| `msse-intel:sgt2yjdm38` | **FIX** (wording only). The scoring, provenance, the J rule and the R rule are all confirmed. "No simple rule was found that gives I" is disputed: a weighted rule gives I. |
| `msse-en:k7wqddgubq` | **PASS**. Every claim is confirmed. |

## 1. msse-intel:sgt2yjdm38

### Scoring and source: confirmed
- **Both final keys:**
  - Both are headed "पूर्व माध्यमिक शिष्यवृत्ती परीक्षा (इ. ८ वी) दि. १२ फेब्रुवारी, २०२३ / पेपर क्र. २ : तृतीय भाषा व बुद्धिमत्ता चाचणी (Third Language & I.Q.) / **अंतिम उत्तरसूची**".
  - Medium lines: "माध्यम : मराठी" and "माध्यम : इंग्रजी".
  - Row 44, set A, is "1&2 / 1&4 / 2&4" (printed stacked) in both media. Sets B to D: Marathi 3 / 1OR4 / 4, English 3 / 4 / 4. Set A is the only one that matters here.
- **The item's key encodes exactly those pairs:** `key.correct` [0,1] (I & R = 1&2) plus `acceptSets` [[0,3],[1,3]] (I & J = 1&4, R & J = 2&4). It also matches `printed["44"]` in both `_pyq-keys` media files.
- **The booklets match the stem and option order:**
  - English booklet p.9, Q44: "DH : N : : BF : ? (Choose two correct alternatives) (1) I (2) R (3) W (4) J". The directions on p.8 for "Q. 40 to 44" match `content.en.stem`.
  - Marathi booklet p.17, Q44: "DH : N : : BF : ? (दोन अचूक पर्याय निवडा) (1) I (2) R (3) W (4) J". The p.15 directions "प्रश्न 40 ते 44 साठी सूचना – पहिल्या पदाचा ... पर्याय शोधा." match `content.mr.stem`, which has the prefix shortened to "सूचना:".
  - The option order is the same in en, mr and both booklets, and `fixedOrder: true` is right.
- **Provenance:**
  - English cover: "PRE SECONDARY SCHOLARSHIP EXAMINATION (STD. 8th), FEBRUARY 2023 / 0522 / Paper No. II / Medium : English / Set A". Marathi cover: "0122 / पेपर क्र. - II / माध्यम : मराठी / संच A".
  - `asOf` 2023-02-12 is the exam date printed on the key. `validUntil: null` is right, because a past sitting's final key does not change, so no re-check date is needed.
  - `key_source: "official"` and "official booklet" refer only to MSCE documents. Nothing calls ExamStdy official.

### Rules: J and R confirmed; "none for I" disputed
- **J rule, confirmed:** 4 + 8 + 2 = 14 = N, and 2 + 6 + 2 = 10 = J.
- **R rule, confirmed:** 4 + 8 + 14 = 26, and 2 + 6 + 18 = 26 (R = 18). Counted from Z, N is 27 − 14 = 13 = 4 + 8 + 1, and R is 27 − 18 = 9 = 2 + 6 + 1. The Marathi wording "Z पासून उलट मोजल्यास R हे 9 वे अक्षर आहे, जसे N हे 13 वे आहे" says the same thing.
- **"No simple rule was found that gives I": disputed.** D + H + half of D also fits: 4 + 8 + 2 = 14 = N, so 2 + 6 + 1 = 9 = I.
  - With a single example pair, the "+2" in the J rule can't be told apart from "+ half of the first letter's position".
  - The solver found this rule too (solve report §2: "D + H + D/2", "1.5·D + H") and judged it not clean.
  - "Simple" is a judgement that no source can confirm. Next to "yet MSCE's final key accepts it", it implies MSCE accepted I with no basis.
  - This is the same pattern that was disputed for 72pcyavnwk ("no rule gives 347", where a contrived but consistent rule existed). For consistency, name the weaker rule.
- **"Full papers give full marks for any of the three pairs … left out of practice": confirmed** as product behaviour. See PYQ.md (MSCE old format, `key_disputed` → `PYQ.inPractice`) and `core/qtypes.js` `answerSets` / `multiJudge`. It holds once the item is re-approved and rebuilt.

### Exact fixes (the author applies them; en and mr together)
1. **`provenance.pyq.key_dispute`:** replace with
   > Two rules fit DH : N. D (4) + H (8) + 2 = 14 = N, so B (2) + F (6) + 2 = 10 = J. The three positions add to 26 (4 + 8 + 14), so 2 + 6 + 18 = 26 = R. I fits only a less natural rule (D + H + half of D: 4 + 8 + 2 = 14, so 2 + 6 + 1 = 9 = I). MSCE's final key accepts any two of I, R and J, so three options count for a choose-two question. Full papers give full marks for any of the three pairs MSCE accepted (I and R, I and J, R and J); the question is left out of practice.
2. **`content.en.explanation`:** replace the last sentence, "No simple rule was found that gives I.", with
   > I fits only a less natural rule: D + H + half of D (4 + 8 + 2 = 14), so 2 + 6 + 1 = 9 = I.
3. **`content.mr.explanation`:** replace "I देणारा सोपा नियम सापडला नाही." with
   > I फक्त कमी स्वाभाविक नियमाने येतो: D + H + D च्या निम्मे (4 + 8 + 2 = 14), म्हणून 2 + 6 + 1 = 9 = I.

   `tr.status` stays draft for a human proofread.
4. **`notes`:**
   - Change "three options are accepted for a choose-two question and no simple rule was found for I" to "three options are accepted for a choose-two question and I fits only a weighted rule (D + H + half of D)".
   - Change "Rules found for J (sum + 2) and R (positions add to 26); none for I." to "Rules found for J (sum + 2) and R (positions add to 26); I only by a weighted rule (D + H + D/2)."
5. **Leave the rev 3 revision note and the review-log notes as written.** They are history.
6. **Optional:** `provenance.sources[2]` quotes the English-medium key but links only the Marathi PDF. Add a source entry for `…/Final_Answer_Key/Feb_2023/PSS_8th/English/8_ENGLISH_2.pdf`, which I confirmed has an identical row 44, set A.

## 2. msse-en:k7wqddgubq: PASS

- **Final key, confirmed:**
  - Headed "पूर्व माध्यमिक शिष्यवृत्ती परीक्षा (इ. ८ वी) दि. १२ फेब्रुवारी, २०२३ / पेपर क्र. १ : प्रथम भाषा व गणित (First Language & Math) / **अंतिम उत्तरसूची** / माध्यम : इंग्रजी".
  - Row 10, set A, is "1&2 / 2&3 / 3&4 / 1&3 / 1&4 / 2&4", so all six pairs. Sets B to D: 3, 4, 2.
  - `key.correct` [0,1] plus acceptSets [[0,2],[0,3],[1,2],[1,3],[2,3]] cover all six pairs, with no duplicates and none missing.
- **Medium and question number, confirmed:**
  - The booklet cover reads "PRE SECONDARY SCHOLARSHIP EXAMINATION (Std. 8th), FEBRUARY 2023 / 0511 / Paper No. I / Medium : English / First Language and Mathematics / Set A".
  - The Marathi-medium P1 key file has a different row 10 ("2&4", a different question), which fits `shift: english-medium` and "English-medium booklet only".
- **Printed instruction, confirmed:** booklet p.5 reads "10. Choose two correct alternatives. (1) The heading consist of date. (2) The courteous greeting or salutation. (3) The body of letter. (4) The subscription or courteous leave taking." There is nothing else in the question. The stem, the options (including "consist") and their order match the item.
- **What the letter contains, confirmed:**
  - Booklet p.4: "Letter for Question No. 09 and 10. 18, Patel Road, New Delhi - 400014, 16th January 2023." This is followed by two body paragraphs and then "Sneh.".
  - There is no "Dear …" line and no leave-taking phrase. So the heading (address and date) and the body are present, and the salutation and subscription are missing.
  - "Sneh." is a signature. It is not a "subscription or courteous leave taking", which is how option 4 itself defines the term.
  - The parent set `h6v2hidpqb` stimulus matches the booklet word for word.
- **"MSCE's final key gave marks for every pair", confirmed:** row 10 lists all six pairs, and the cover says "All questions carry 2 marks each."
- **Readings 1 & 3 (present) and 2 & 4 (absent) in notes and key_dispute, confirmed.** "Full papers do the same; left out of practice" is confirmed product behaviour, as in §1.
- **Provenance, confirmed:** `asOf` 2023-02-12, `validUntil: null`, `key_source: official`, `series` A. Nothing overclaims.

## 3. For the reviewer (policy, not fact)
- **`key_disputed` no longer matches its PYQ.md definition** ("we believe the official key is wrong, or no option is correct") for either item.
  - k7wqddgubq: its own reason says every pair is defensible, which means MSCE's all-pairs key is right.
  - sgt2yjdm38: once I has a (weak) rule, the remaining reason is "three options for a choose-two question".
  - Neither text claims MSCE is wrong, so this is not a factual error. Whether to keep the flag, or retire k7wqddgubq, is the reviewer's call, as it was for 72pcyavnwk.
- **The 25-letter strip:** both Paper 2 booklets print a 25-letter strip (A to Y, no Z) at the top of each page. The "counted from Z" wording is still true of the alphabet. The solver's note that the strip version needs no +1 (N is the 12th from Y = D + H) is consistent with it.

## Not checked
- Validator and tests were not re-run (this was a facts-only pass).
- I did not check the Marathi booklet text layer; I read the page images instead.
