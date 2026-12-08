# MSCE February 2017 old-format papers (PUP Class 5 and PSS Class 8): final audit

**Verdict: FAIL on all four paper groups (PUP P1, PUP P2, PSS P1, PSS P2).** 35 of the 378 live items are held: 21 fail and 14 are held level flags. The other **343 live items may be promoted now** (`held: false` in the scorecards; the full ID list is in the appendix). Practice would serve 254 of them; 11 are key_disputed and 78 are t1.

- **Date:** 2026-12-08. **Reviewer:** xp-quality-reviewer, running unattended on Dhruv's PC.
- **Batch:** seven booklets, which are PUP P1 and P2 (both media), PSS P1 (both media) and PSS P2 Marathi medium. PSS P2 English medium was deliberately not imported because only an interim key exists, so its absence is not flagged.
  - Files: `content/msse-{en,intel,math,mr}/{pup,pss}-pyq-2017.jsonl` on `msse-pyq-old-2017-fix` at 270d4d70. The content fix is cbee53fe, which changed 270 entries, including 299 hint strings on 247 items.
- **Inputs read:**
  - the solver report and .jsonl (`reports/content/solver/msse-pyq-old-2017-2026-12-07.md`, keys 525/0 against the final PDFs);
  - `reports/content/feedback/msse-pyq-old-2017.jsonl` (73 lines, all marked fixed in cbee53fe);
  - the 2018 audit on `origin/msse-pyq-old-2018-review2`, used as the method model.
- **Method:**
  - **Blind solve.** I solved every item from a keyless copy. The copy strips key, explanation, why, hint, answer, correct, solution, notes, note, optionMarks, the key_* fields, review, revisions, difficulty and packs at every level, including content.en and content.mr. I froze my answers in a file and only then compared them with key.correct, optionMarks and the key files.
  - **Figures.** I opened the stored figure images where a figure decided a ruling (PUP P2 Q44 and Q64, PSS P2 Q75). The other 21 figure-only items were accepted on the official key and the solver's pixel checks.
  - **Hint diff.** A field-level diff from 05c15c95 to cbee53fe covers every hint, level, stem, note and dispute field. Every changed hint was read against its stem, options and question type.
  - **Level first.** I judged level before reading the hint.
  - **Decision rule (the 2018 standard).** An item is blocked if any of these holds:
    - it has no single defensible key, or no single defensible scoring, and is not disputed;
    - its hint passes the hint-plus-options test, or (the coordinator's instruction for this round) it does not help a student or does not fit the question type;
    - its alt text states the answer;
    - it plays easy at t3 or above (a fail) or at t2 (a held flag).
  - A one-notch over-label is flagged but not held.
- **Limits:**
  - The booklet scans are not in the repo, and downloads are blocked on this PC, so I could not re-read page images. Typing questions rest on the solver's and fixer's scan checks.
  - The fact-checker is checking the batch on its own branch; I did not duplicate pure fact verification beyond what a key check needed.

| Paper | Live | Held (fail / held flag) | Promotable | Disputed / t1 / served | Verdict |
|---|---|---|---|---|---|
| PUP Paper 1 | 101 | 7 (5 / 2) | 94 | 1 / 24 / 69 | FAIL |
| PUP Paper 2 | 104 (+1 retired) | 13 (9 / 4) | 91 | 3 / 27 / 61 | FAIL |
| PSS Paper 1 | 98 (+3 retired) | 6 (1 / 5) | 92 | 1 / 16 / 75 | FAIL |
| PSS Paper 2 (Marathi medium) | 75 | 9 (6 / 3) | 66 | 6 / 11 / 49 | FAIL |
| **Total** | **378 (+4 retired)** | **35 (21 / 14)** | **343** | **11 / 78 / 254** | |

## Counts

| | Count |
|---|---|
| Live items | 378 scored items plus 21 set stimuli (not counted) |
| Retired (MSCE cancelled, `#`) | 4: en ma2jd3cz5v, intel eck28j2xfm, math ee2ol5grtc, math ft7hhbf76i |
| key_disputed | 11: v9qxi3fvq4, sub0qce3gp (new), h8bv0qxk1i, rperx8aqc3, sdpwb4fihe, 6vpaykzu06 (new), wt7n0jbe3s, ipqr5bs9b6, n0zdtdosob (new), 15yi72maz5, y1f76lghd0. Eight have review.status flagged |
| optionMarks on undisputed items | 4: oj1ozogoqd (behind / in), y6xo5m9jno, 7rzvhm8zyj, y7jmwzi3sp |
| Levels now | medium t1: 81; medium t2: 100; medium-hard t3: 153; hard t4: 44. No item is labelled easy, and every label, toughness and pack level is consistent |
| Verdicts | 319 pass, 38 flag (14 held, 24 minor), 21 fail |

## 1. The fixer's five decisions

1. **93u8q1tuqa (PUP P1 Q40) hint: PASS.**
   - The new hint, ‘Write each amount in the smaller unit.’ / ‘प्रत्येक रक्कम लहान एककात लिहा.’, is a method pointer.
   - With the options it does not name the 35.05-against-35.50 trap and leaves 45, 55 and 50 paise all to be worked out.
   - Avoiding ‘paise’, the key's unit word, was the right call.
2. **G_NSER on etu3xvergs (PUP P2 Q35) and G_WRONG on e26l7sec14 (PUP P2 Q36): PASS, both.**
   - ‘Look for a rule that takes the series forward, and test it on every term.’ fits a next-term series.
   - ‘Look for one rule that fits most of the terms, and find the term that breaks it.’ fits a wrong-term series.
   - Neither names the digit-sum or digit-product rule, and the Marathi text matches the English.
   - They carry little information, but that suits a hard t4 rule-finding item.
3. **6nid3i9a10 (PSS P1 Q72): no key_disputed needed.**
   - ‘Complementary’ depends only on the sum, 35° + 55° = 90°, so it holds under both stems.
   - Under the Marathi premise (‘एकच शिरोबिंदू नसलेल्या’, no common vertex), ‘adjacent’ and ‘vertically opposite’ are impossible.
   - Under the English premise they are not established (adjacent angles need a common arm, and vertically opposite angles must be equal).
   - The item has a single defensible answer in both media. The content.mr explanation note is adequate, and the item passes.
4. **t15x166jga (PSS P2 Q1-3 passage) paragraph break: ACCEPT.**
   - The break before ‘The primary focus of Ayurvedic medicine …’ makes the stimulus agree with the explanation written at import (‘The second paragraph begins: …’).
   - It changes no key.
   - I could not view the scan on this PC; the solver's OCR match does not test line breaks. Low risk.
5. **n0zdtdosob (PSS P2 Q27) 11/12 count: CONFIRMED, and the dispute is sound.**
   - Conjuncts in the printed sentence: क्ष, स्व, च्या (twice), स्त्र, ध्या, ज्ञ, क्लृ, प्ती, ब्द and स्त. That is **11**. हृ, मृ and शृ carry the ऋ vowel sign, not a second consonant.
   - Reading the शृ ligature as a conjunct gives **12** (offered).
   - MSCE's **10** follows only if क्ष and ज्ञ count as letters (11 − 2 + शृ). The stem does not say so.
   - The restored spellings अध्याहृत and शृंग match the solver's 800 dpi read and the fixer's 400 dpi read.
   - The key, optionMarks, explanation and key_dispute agree. The item is out of practice.

## 2. Templated hints (cbee53fe)

- **Scope:** 299 hint strings changed on 247 items, 166 distinct texts. Most are the E_/M_/G_ templates, for example:
  - ‘Try each option in the blank and read the whole sentence for sense.’ (18);
  - ‘उतारा पुन्हा वाचा आणि प्रत्येक पर्याय त्याच्याशी ताडून पाहा.’ (13);
  - ‘Read the passage again and check each option against it.’ (9);
  - the series, odd-one-out, mirror, water-image, matching-figure, counting, direction and code templates.
- **Result:** 15 items fail on their new hint. That is 6.1% of the 247 items whose hint changed (Wilson 95%: 3.7–9.8%).
- **The templates themselves:**
  - **Pass where they fit:** passage and poem, blank-filling, odd-one-out, series, figure mirror, water image and exact match, direction, counting, ‘State the link in the first pair’, and the Marathi grammar templates.
  - **None is a giveaway:** none, read with the options, leaves only the key.
- **Fails, by cause:**

| Cause | Items | What is wrong |
|---|---|---|
| Code template contradicts the stem | kmtmcvag8g, 1jasoogxh4, 8y91spfyaa, p99ce3yd8k, lqxj9gzpjx | ‘शब्द आणि त्यांचे संकेत अक्षरवार तुलना करा’ / ‘letter by letter’ on code items whose stems say the order of letters and signs is not the same. Q48 (lqxj9gzpjx) is not even a coding step. |
| Wrong language | arfpyr82tt, 1jwreb97my | English hint ‘Compare the first group with the pyramid one number at a time.’ on Marathi-only items (PSS P2 Q53-54). These are the only script mismatches in the batch (checked by script). |
| Passage that does not exist | gkfy1xjddi, eiq7f9eu9x, 8oec0ey1i0 | Set ogfl4469xt (PUP P2 Q4-6, English medium) has no passage, because the three questions are the three blanked sentences. ‘उतारा पुन्हा वाचा …’ points at nothing; the old hint (match the date, person and day across the three blanks) was the right one. |
| Task inverted | 8yzj2lwj9i, q10c3ct30u | The stem asks for the correct pair of opposites, but the hint says find the pair that does not match. |
| Wrong question type | u4ou74nlwf, gfvgothel6 | Meaning-of-underlined template on a question-formation item; exact-match template on a classification item with three given figures and no exact copy. |
| Cannot help | jizv4ke556 | ‘Read the advertisement again …’: all four modes are in the advertisement; the answer needs their speeds. |

- **Minor template slips (not held):**
  - ltdy1wv8qa: ‘add the three inside measures’ cannot be done.
  - 5inpty4wt0: ‘the matching option’ is singular on a two-answer item.
  - g4j6g3856m: the code template mentions words.
  - 5446r2zwec: ‘re-read the sentence’, but there is no sentence.
  - hco57mr6k5: ‘in its sentence’ for words given alone.
  - e5f4pg3wgu: ‘try each option in the blank’ where the options are verdicts.
  - ir1non3and: ‘उतारा’ for a dialogue.
  - ud18idf5fx: ‘that group of words’ has no antecedent.
  - 0clu08tjc1 and ahdd5b5ob6: figure completion with the matching template.
  - sub0qce3gp (disputed): the passage template leans to ‘lifted’.
- **Hints the fix round left alone that fail:**
  - **nlr7az36dh (PUP P1 Q26).**
    - The Marathi hint ends ‘आधी भागाकार करा’ (divide first) and the English hint says ‘then follow the order of operations’.
    - That is the rule separating the key 990 from the subtract-first distractor 10.
    - 990 is also the lone magnitude outlier of the printed options.
  - **yaf1nte2n0 (PUP P1 Q17, Marathi medium).** The hint names the computer/household split the item tests. The item also plays easy at t2.
- **Word overlap:** a script found no hint sharing a content word with the key alone (the only hits are ‘and’ and ‘one’).

## 3. Keys

- **Rows:** every live key equals its row in `content/_pyq-keys/msce-{pup,pss}-2017-*.json` (378 checked, 0 mismatches). Every retired item has `#`, and every optionMarks set matches the printed ‘xORy’ row.
- **Blind solve:**
  - 347 items match exactly, 2 match through optionMarks (sub0qce3gp, 6vpaykzu06, both now disputed) and 22 are figure-only.
  - The 4 differences are all key_disputed: v9qxi3fvq4, h8bv0qxk1i, sdpwb4fihe and wt7n0jbe3s.
  - **Wrong keys among undisputed items: 0 of 367.**
- **Fail: d7v6mk6g0d (PUP P1 Q71, hard t4) has no correct option.**
  - The greatest five-digit number from 5, 6, 7, 8 and 9 that divides by 8 is 98576, which is not offered.
  - The explanation now says so, but the item is still served as undisputed.
  - SCHEMA uses key_disputed for ‘a question with no correct option’. Fix: set key_disputed, keep the key and the level.
- **New disputes (sub0qce3gp, 6vpaykzu06, n0zdtdosob) are sound.**
  - Each key_dispute names the official key, the alternative and the reason.
  - Each explanation says why the item is out of practice.
  - The existing eight disputes stand, as the solver found.
- **optionMarks that pass:**
  - oj1ozogoqd (behind / in);
  - y6xo5m9jno: लुकलुक modifies बघती, not डोळे;
  - 7rzvhm8zyj: अचपळ, with खोडकर as a recognised sense;
  - y7jmwzi3sp: figure 1 or 4, accepted on the official key.
- **Premise notes:**
  - 7d18fmhnz8: the stem's Thursday is in fact a Wednesday.
  - abzcmtq94x: ‘profit’ means takings.
  - rcb4xcobrg: no base price is given.
  - These are disclosed in both explanations. Each keeps a single best option, so all pass.

## 4. Level

- No item is labelled easy, and every label, toughness and pack level is consistent.
- **Fails: t3 items that play easy** (set t1):
  - zydw5953pq: each option is one repeated-digit subtraction.
  - ujwit1e4q6: row (1) or row (4) alone appears only in the keyed matching.
- **Held flags: t2 items that play easy** (set t1). These are verbatim look-ups or one obvious marker, in line with the 2018 holds:
  - PUP P1:
    - xbkpalfmel: figure 4 has six squares, and the alt text says so.
    - rknmdx2ekr: Fold.
  - PUP P2:
    - du65y6eplj: four interjections.
    - q2ie9oo69m: sun → fun.
    - ubwgamlc4c: ती शाळा.
    - 2wy0692wpb: ‘असा सप्तरंगी पिसारा’; siblings Q1-2 are already t1.
  - PSS P1:
    - 2k2ch8vsbj: ‘the undersigned’.
    - ba3phakiw1: verbatim last sentence.
    - wy6ps3q7iz: verbatim ‘partly … partly’; siblings are t1.
    - 7emlwi3khi: only positive trait.
    - mdoidh6tdp: admired / praised.
  - PSS P2:
    - leq9o1xjse: list read off.
    - r4c3hxjb3i: the man-made one.
    - 8fjz87f0f5: ‘relieve him from pains’.
  - yaf1nte2n0 also plays easy; it is a fail through its hint.
- **The t1 share stays plausible.** After these fixes, t1 would be 98 of 378 (26%), still below MSCE's own 30% easy share.
- **One notch over (minor, not held):** 3uatohp0lm, hzv2jcdiv8, kdbe8k46wz, rnx608o9q7, mbvcgl6e1n and e05sjjw7rd (t3 that play t2), and lzoyvxama8 (t4 that plays t3).
- **The fix round's 28 level changes all stand.** The 14 new t1 items all carry the MSCE-easy note, and the 14 items lowered from hard t4 to medium-hard t3 read as medium-hard.

## 5. Explanations, text and alt text

- Every explanation agrees with its key, and every disputed explanation names both answers.
- **Minor text faults:**
  - wbfd3g6ubx: ‘Leaving out the repair gives ₹ 1,500, and subtracting it gives 1,050’ is wrong arithmetic.
  - j88t5m8du9: the explanation says the poem has dead customs destroyed, but it says reason's stream is not lost in them. The key holds as the one statement the poem contradicts.
  - rperx8aqc3 (disputed): the explanation gives a breakdown of MSCE's 13 that MSCE never published. The ears have a curved side on the figure.
- **Fail: n40yyisu9j (PUP P2 Q64).** The alt text lists every number's regions, including ‘4 in all three’, which is the stem's wording and its answer (2018 precedent c2w3gtectq). Rewrite it without the membership conclusion.
- **xbkpalfmel:** the alt text's ‘(six squares)’ should go (part of its held flag).
- **Underlines:** all seven notes added in the fix round match the solver's scan reads and the bank's ‘(अधोरेखित शब्द: …)’ / ‘(Underlined: …)’ convention. The pairs that had two readings (हार, पाने) now have one key. ie1chfufzp (‘rose’) and wt7n0jbe3s (‘plant’) still say ‘underlined’ with no marker; their keys are recoverable (minor).
- **The PSS P2 alphabet box** added to Q34, Q39, Q46 and Q49 matches the PUP P2 Q29 placement. No key depends on it; in Q39 it agrees with the 25-letter reading of CFI : WTQ.

## 6. Provenance and labels

- Year, exam, paper, medium (shift), question number, asOf (2017-02-26), source URL (class folder, medium folder) and key URL (5/8 + MARATHI/ENGLISH + paper) are consistent on all 382 scored entries.
- There are no duplicate question numbers within a paper and medium. The checks were made by script.
- Bank and paper are consistent:
  - math is Paper 1 and intel is Paper 2;
  - en is P1 English medium or P2 Marathi medium;
  - mr is the reverse.

## 7. No-solve cues

The options are printed past-paper options, so, as in 2018, cue findings are recorded and not held on their own. There is no generator.

There are 347 undisputed single-key items. Key positions 1 to 4 are 76, 99, 92 and 80 (22 / 29 / 27 / 23%). The largest share in any paper is PUP P1 option 3, at 31 of 100.

| Rule | Fires | Hits | Accuracy (95% CI) | vs guess |
|---|---|---|---|---|
| Longest option | 168 | 46 | 27% (21–35) | +2 |
| Shortest option | 148 | 19 | 13% (8–19) | −12 |
| Length outlier | 19 | 7 | 37% (19–59) | +12 |
| Bigram medoid | 154 | 47 | 31% (24–38) | +6 |
| Stem overlap | 20 | 8 | 40% (22–61) | **+15** (n = 20) |
| Near-twin pair holds key | 102 | 54 | 53% (43–62) vs 50% | +3 |
| Factor hub (×2, ×3, ×4, ×5, ×10) | 9 | 5 | 56% (27–81) | **+31** (n = 9) |
| Midpoint of two others | 19 | 5 | 26% (12–49) | +1 |
| Even spacing, key at an end | 17 | 6 | 35% (17–59) vs 50% | −15 |
| Lone round number | 19 | 5 | 26% (12–49) | +1 |
| Lone whole number | 2 | 1 | 50% | small n |
| Magnitude outlier high / low | 1 / 3 | 1 / 0 | 100% / 0% | small n (high: nlr7az36dh) |
| Numeric rank min / 2nd / 3rd / max | 91 | 20 / 19 / 37 / 15 | 22 / 21 / 41 / 16% | −3 / −4 / **+16** / −9 |

- **Three rules reach the 15-point line: third-ranked numeric value (+16), factor hub (+31, n = 9) and stem overlap (+15, n = 20).**
  - All three act on official printed options, so they are recorded and not held.
  - The stem-overlap hits include 7d18fmhnz8: 1827 days is exactly 261 weeks, so the key is the weekday the stem names.
- **No rule rules an option out.** The key takes every numeric rank; the largest value is rarest, at 16%.
- **Statement-combination items** (5rlylevdtg, kdbe8k46wz, d4fkoo8drn, xt08aknt7y, fcbt55ucut) show no subset cue. In 5inpty4wt0 (two keys) the statements named by most options are B and C, one of its two keyed sets.
- **Match lists:** ujwit1e4q6 has one row deciding (section 4).
- **Bounds:** no printed option is impossible on physical grounds outside the disputed items.

## 8. Validator

- `node tools/validate-content.js msse-{math,intel,mr,en} --strict --sweep` reports 0 errors in each bank.
  - Each bank has 2 warnings, because there is no packs/msse-4 or packs/msse-7 `pack.json` on this branch.
- `--base 05c15c95` also reports 0 errors (revs and review logs are consistent with the fix).
- There is no generator, so there is no `--check`.

## 9. Held items (35)

| ID | Paper | Verdict | Reason and fix |
|---|---|---|---|
| msse-math:d7v6mk6g0d | PUP P1 Q71 | fail (critical) | No option answers the printed question (98576 not offered). Set key_disputed. |
| msse-math:nlr7az36dh | PUP P1 Q26 | fail | The hint names the divide-first rule. Use ‘Write each Roman numeral in ordinary digits.’ |
| msse-math:zydw5953pq | PUP P1 Q37 | fail | t3 plays easy. Set t1. |
| msse-mr:yaf1nte2n0 | PUP P1 Q17 (Marathi medium) | fail | The hint names the split, and the item plays easy. Set t1 and use a method-only hint. |
| msse-en:u4ou74nlwf | PUP P1 Q20 (English medium) | fail | The meaning template does not fit question formation. Use ‘Ask which question the underlined words answer.’ |
| msse-intel:kmtmcvag8g | PUP P2 Q73 (Marathi medium) | fail | The letter-by-letter code hint contradicts the stem. |
| msse-intel:1jasoogxh4 | PUP P2 Q74 (Marathi medium) | fail | The same. |
| msse-intel:8y91spfyaa | PUP P2 Q74 (English medium) | fail | The same. |
| msse-intel:gfvgothel6 | PUP P2 Q68 | fail | The exact-match template on a classification item. |
| msse-intel:n40yyisu9j | PUP P2 Q64 | fail | The alt text states ‘4 in all three’. |
| msse-mr:gkfy1xjddi | PUP P2 Q4 (English medium) | fail | ‘Re-read the passage’, but the set has no passage. |
| msse-mr:eiq7f9eu9x | PUP P2 Q5 (English medium) | fail | The same. |
| msse-mr:8oec0ey1i0 | PUP P2 Q6 (English medium) | fail | The same. |
| msse-mr:8yzj2lwj9i | PUP P2 Q8 (English medium) | fail | The hint inverts the task (correct pair asked). |
| msse-mr:q10c3ct30u | PSS P1 Q8 (Marathi medium) | fail | The hint inverts the task. |
| msse-intel:p99ce3yd8k | PSS P2 Q47 | fail | The letter-by-letter code hint is misleading (the digit order differs). |
| msse-intel:lqxj9gzpjx | PSS P2 Q48 | fail | The code template does not fit a word-meaning step. |
| msse-intel:arfpyr82tt | PSS P2 Q53 | fail | English hint on a Marathi-only item. |
| msse-intel:1jwreb97my | PSS P2 Q54 | fail | English hint on a Marathi-only item. |
| msse-en:ujwit1e4q6 | PSS P2 Q15 | fail | t3 plays easy (one row decides). Set t1. |
| msse-en:jizv4ke556 | PSS P2 Q25 | fail | The advertisement hint cannot help. |
| msse-math:xbkpalfmel | PUP P1 Q29 | held flag | t2 plays easy, and the alt text says ‘(six squares)’. Set t1 and trim the alt text. |
| msse-en:rknmdx2ekr | PUP P1 Q25 (English medium) | held flag | t2 plays easy. Set t1. |
| msse-en:du65y6eplj | PUP P2 Q17 (Marathi medium) | held flag | t2 plays easy. Set t1. |
| msse-en:q2ie9oo69m | PUP P2 Q12 (Marathi medium) | held flag | t2 plays easy. Set t1. |
| msse-mr:ubwgamlc4c | PUP P2 Q20 (English medium) | held flag | t2 plays easy. Set t1. |
| msse-mr:2wy0692wpb | PUP P2 Q3 (English medium) | held flag | t2 plays easy. Set t1. |
| msse-en:2k2ch8vsbj | PSS P1 Q5 (English medium) | held flag | t2 plays easy. Set t1. |
| msse-en:ba3phakiw1 | PSS P1 Q9 (English medium) | held flag | t2 plays easy. Set t1. |
| msse-en:wy6ps3q7iz | PSS P1 Q3 (English medium) | held flag | t2 plays easy. Set t1. |
| msse-en:7emlwi3khi | PSS P1 Q8 (English medium) | held flag | t2 plays easy. Set t1. |
| msse-en:mdoidh6tdp | PSS P1 Q23 (English medium) | held flag | t2 plays easy. Set t1. |
| msse-en:leq9o1xjse | PSS P2 Q2 | held flag | t2 plays easy. Set t1. |
| msse-en:r4c3hxjb3i | PSS P2 Q5 | held flag | t2 plays easy. Set t1. |
| msse-en:8fjz87f0f5 | PSS P2 Q7 | held flag | t2 plays easy. Set t1. |

## 10. Promotion and error rates

- **Promotable now:** 343 items, which is every live item with `held: false` in the scorecards (appendix).
  - Of these, 11 are key_disputed and 78 are t1; practice keeps both groups out.
  - That leaves 254 practice-eligible items.
  - Eight disputed items have review.status `flagged`. Moving them is the coordinator's call, because flagged items go back to draft before promotion.
- **After the proposed fixes:**
  - 13 hint fails return to practice at their levels, along with nlr7az36dh and n40yyisu9j.
  - The 14 held flags and yaf1nte2n0, zydw5953pq and ujwit1e4q6 become t1.
  - d7v6mk6g0d becomes disputed.
  - Served would then be 269.
- **Error rates (Wilson 95%):**

| Measure | Count | Rate | 95% interval |
|---|---|---|---|
| Wrong key among undisputed items | 0/367 | 0% | 0–1.04% |
| Undisputed key or scoring not defensible as stored | 1/367 (d7v6mk6g0d) | 0.27% | 0.05–1.53% |
| Official key with no single defensible answer (disputed, out of practice) | 11/378 | 2.91% | 1.63–5.14% |
| Fail | 21/378 | 5.56% | 3.66–8.34% |
| Held | 35/378 | 9.26% | 6.73–12.61% |
| New-hint fails among items whose hint changed | 15/247 | 6.07% | 3.71–9.78% |

## 11. Human spot check (2%)

- **Pool:** the 236 items that passed outright, are not held, are not key_disputed and are not t1.
- **Sample:** ceil(2% of 236) = 5 items, drawn with seed 20261208 (Python `random.sample` on the sorted pool).

| ID | Paper | Q | Level |
|---|---|---|---|
| msse-math:4yw3nrqibx | PSS Paper 1 | 64 | medium t2 (two answers) |
| msse-intel:1jnc89zz1f | PSS Paper 2 | 33 | medium-hard t3 |
| msse-math:sbwbkrbejq | PSS Paper 1 | 41 | medium-hard t3 |
| msse-en:6qvtnl7567 | PUP Paper 1 | 5 (English medium) | medium t2 |
| msse-math:93u8q1tuqa | PUP Paper 1 | 40 | medium-hard t3 (the decision-1 hint) |

## 12. Feedback

79 new lines in `reports/content/feedback/msse-pyq-old-2017.jsonl`, all with status `open`:

| To | Lines | What |
|---|---|---|
| author | 59 | 1 critical (d7v6mk6g0d); 34 major (the other 20 fails and 14 held flags); 24 minor (template slips, text faults, underline notes, one-notch levels) |
| solver | 20 | 6 major: the nlr7az36dh and yaf1nte2n0 hints, the zydw5953pq and ujwit1e4q6 levels, d7v6mk6g0d routed as style, and the n40yyisu9j alt text. 14 minor: the xbkpalfmel alt text and 13 easy-playing t2 items. Checklist additions: hint test on content.mr separately; one-row-deciding test on match tables; route ‘true answer not offered’ as a key fault; read alt text against the stem |

- **For the fixer:** templates need a fit check per item. Check the stem's own instructions (code order), the language of the item, whether a passage exists, and whether the task asks for the odd or the correct pair.
- **Round status:** the round is not done until the critical and major author lines are closed and the changed items have had a change audit.
- **No status changes made.** I made no status changes and edited no content or key files.

## Appendix: item IDs that may be promoted now (343)

IDs are given without the `msse-` prefix (`en:` is `msse-en:`, and so on).

- **PUP P1** (94): en:2jq3uu1pvh, en:2s1tbw3e8q, en:5q87y1lnt7, en:5sixhmabu9, en:6bseqbznld, en:6qvtnl7567, en:7mcpln1val, en:8qbsra40ql, en:at12pf4aqm, en:cp9jlzqgay, en:cv29g8mgf2, en:d5w4kn3enl, en:e5f4pg3wgu, en:he8w6pyw0f, en:hzv2jcdiv8, en:i05faxs7sb, en:i8at434dis, en:mf1olko9lm, en:qs7mhx2fmg, en:rroqrsb5b4, en:t5egbi46g8, en:ywif65rf7a, en:z65xlw89jl, math:0plnhviats, math:0wp7zcgm7m, math:10mbd9he6o, math:1ifdb49fun, math:1rcphzhqin, math:1z5l8vrb3i, math:2hquvo5fa7, math:2jt6lrowmb, math:3uatohp0lm, math:4cxpepfpjv, math:4iannbdgjy, math:4qyjgoqdmc, math:4tplnff6gz, math:7d18fmhnz8, math:8qf2bd67kr, math:93u8q1tuqa, math:9zgaba2hiv, math:a1vngny3va, math:c5efnv6p7z, math:c7ljjwihp2, math:cfjm2rf8nv, math:ddd21ttwec, math:g3x50jqxee, math:h2jitcv48x, math:hypyobpbh7, math:i1hez8x2a3, math:ig4zin45ho, math:j4zq6he7r8, math:ktzwszkq00, math:l3tdpidmj3, math:of2wosffif, math:p8kr5775a8, math:pq0um5jmey, math:pvx1xmexlg, math:qdm4egm8n0, math:rnx608o9q7, math:rrh61r0vl2, math:s81w31lnjh, math:sd4gkf15h7, math:t7202drvvz, math:uude4popgq, math:uxjxtpsb1c, math:wbfd3g6ubx, math:wnbad61952, math:xbsnqi7ymo, math:xmjhkf1ulc, math:z2y9jn524z, mr:05dcug085f, mr:2wx7xd8zjm, mr:3u728ram94, mr:5rlylevdtg, mr:64vzf0jyeh, mr:7rzvhm8zyj, mr:7zlk0ec2xu, mr:bzmxy1hi7k, mr:c3sz1k5wyc, mr:gfvrxjvlld, mr:h58z8usob2, mr:ir1non3and, mr:kckhfbhqt6, mr:mxkv8hlax6, mr:o76co5lpee, mr:psttwagnt0, mr:q0h0nktufl, mr:sn4kkeh7b2, mr:tdtl64355y, mr:tttacujkeu, mr:ushg78c6gn, mr:v9qxi3fvq4, mr:vjurbwkicn, mr:y6xo5m9jno
- **PUP P2** (91): en:6mqech4s9k, en:78trh4b3pq, en:81zkpu7qtt, en:8x6gjz4a2y, en:anrdziuwmx, en:b7qllxcx0a, en:d551iolg14, en:ff1mlyk5jp, en:ib9aw4heh3, en:jla4pgpvhj, en:kngqclbonh, en:q0sisxqk6o, en:shaarf4mr9, en:sub0qce3gp, en:t3rr2f3tr2, en:ufb4sw1waw, en:vwp4ckh4q3, en:w1pz4uk1z8, en:w2j3cavz52, en:whvkustvvu, en:z5vbat9ye4, en:z712nrlqxp, en:zyfagc9el6, intel:0s566u4mti, intel:132wf7ptnk, intel:2cwndaq4g8, intel:3q2v8mzs0w, intel:65xvsc1z8j, intel:6baroysf9h, intel:6jplszvxbv, intel:8a36xzh9t7, intel:9ah81ybuo3, intel:9qifm5decb, intel:a1ulhjm4w7, intel:b0hu1jz5dy, intel:e0hqktzvzj, intel:e26l7sec14, intel:etu3xvergs, intel:f5f57n01bp, intel:fo8y8eao3p, intel:gjumafbhaa, intel:hp3j6l6ha4, intel:hyvbsv81ys, intel:iruqzka92a, intel:jq9zm32h9i, intel:k1e584iff8, intel:kkzkmd02r9, intel:kre8ack2fa, intel:kyqzr62xzk, intel:lqq32az8tq, intel:lzoyvxama8, intel:mac0u6yzp0, intel:mbvcgl6e1n, intel:mv8zuv4jrm, intel:oldpecly4j, intel:oma4ckwf1l, intel:op4ws1k7e8, intel:pq6uyx2cqx, intel:rperx8aqc3, intel:sceb46nuvh, intel:sdwubc8jm2, intel:sma7n00jph, intel:tfe1481gu8, intel:tknxyzc06m, intel:tyib6e4ub0, intel:udddbsdynf, intel:utxjy8hxr3, intel:uz71ikiswq, intel:x41faum7f8, intel:xl59pox5ak, intel:z5ltjiy8qu, intel:zxchzrnlrs, mr:3arxed8v28, mr:3cg4xmm92y, mr:4rygr8p1up, mr:4s0a36gqmp, mr:4w6aja2z6s, mr:5n0o2efo11, mr:7ftral66ue, mr:94qm17j7ng, mr:9f6refma9k, mr:crrx0u9sm0, mr:gfpcaq7p29, mr:h8bv0qxk1i, mr:j48iorb2wr, mr:jh7h64s97q, mr:qzzpiqojo8, mr:sa5ewwffqi, mr:vw5edbdc6d, mr:xtoea0vyal, mr:z6sc5zrwxv
- **PSS P1** (92): en:1r10xwhqxk, en:3f9v7bkwuo, en:4k8ekr93gr, en:5kan6srex2, en:8e00bqbusk, en:9g4pt94ir0, en:9wflhujdwy, en:bvjjm5v7z7, en:d4fkoo8drn, en:fdjdz81tjg, en:h4xjfjegfw, en:kse61x6r8s, en:mjh32kf7kk, en:o45veamp50, en:qqbeztnjja, en:szkjapup45, en:ud18idf5fx, en:wv78yv8f81, en:x1sn91j46t, math:2129ubzvhu, math:4htygmybmx, math:4yw3nrqibx, math:56yd1xxsfv, math:5inpty4wt0, math:5ooljgu9j5, math:5xaxxzy5yx, math:5zoc4iy2vl, math:6nid3i9a10, math:9do982bt44, math:9xmr1twg00, math:abzcmtq94x, math:bizq82jyel, math:cks5vidam1, math:d7h8i7385n, math:e05sjjw7rd, math:ej6ednh3fe, math:fcbt55ucut, math:fyzyu3tqup, math:gbzwqzmne1, math:h2b9yjwgb6, math:hp4crxbn15, math:ik8expyl8q, math:ivcnasrat2, math:iwqnc04f7l, math:j0f20o18iz, math:j1kgkqdelw, math:j5lt4yvvhq, math:j9uuawyuxz, math:ktcu1r16px, math:lt8n6h6uhg, math:ltdy1wv8qa, math:myllyy6m90, math:oorrnrhlcy, math:opx2dd3ebt, math:pcis5o3tre, math:q0c6luwicu, math:rcb4xcobrg, math:rhu9ckfrl9, math:sbwbkrbejq, math:ujmd9e1jy8, math:v5p5v2oxlk, math:w3xaooetsk, math:x04tiz6hgs, math:xev3gjaiwk, math:xt08aknt7y, math:xzth2mm8la, math:yo2nq1fxdq, math:zez95kbl7b, mr:0u4yfswuhx, mr:5446r2zwec, mr:5kwn30itxd, mr:7qbik0bk5b, mr:7ygv611s42, mr:9mww26xdw1, mr:a4xz4dliu6, mr:biat1r5jlt, mr:bslc11wwuw, mr:dyqaz3d10p, mr:e9zld5o9kj, mr:fmvpk606r0, mr:fta34f06vt, mr:gi544wtm55, mr:j88t5m8du9, mr:kdbe8k46wz, mr:lges4fvr7d, mr:pa6sqpeyyj, mr:qzg1ti9sg3, mr:rhb4qrzf5l, mr:rw3i4ktxsz, mr:sdpwb4fihe, mr:u4xm3ve3kc, mr:y56wlyx2ps
- **PSS P2** (66): en:0d7ytdd237, en:1jdxhy7qte, en:6huarv8z1y, en:6vpaykzu06, en:cgp8teth5r, en:elbiu2mali, en:fumbk2e3b1, en:fyapmp7ru9, en:hco57mr6k5, en:ie1chfufzp, en:ipqr5bs9b6, en:lxklj6az05, en:oj1ozogoqd, en:qqopk3b1g3, en:ufrpaaj2yc, en:ukd9rmvcrj, en:v9utdv5fdi, en:wt7n0jbe3s, en:xr5oa6y0ti, en:zhrhw0sfiy, intel:0clu08tjc1, intel:0y7lth0z7s, intel:15yi72maz5, intel:19l7bxh527, intel:1jnc89zz1f, intel:32gtneajpd, intel:3mz7pl1yak, intel:3s5v87v1k2, intel:3w282jj7ap, intel:3yuel38ptj, intel:4rl74u4ng8, intel:6fthxh73hz, intel:7qnnpefxzk, intel:81zgixm0w7, intel:8gr06dhrqm, intel:a5ea86smr2, intel:ahdd5b5ob6, intel:aov3apmu3a, intel:bslrvka2td, intel:c78aa591zd, intel:d950yeouzm, intel:drqhiawoco, intel:dsyczf4p5s, intel:e4mgp85z05, intel:ekvykymikh, intel:ew3p4z963a, intel:ff578anavr, intel:g4j6g3856m, intel:kogr97ep1r, intel:ljhv71mwq6, intel:lqex8iwryt, intel:ltrhxl4s2n, intel:muaj2on6ty, intel:n0zdtdosob, intel:nh02kjekfh, intel:p2pggqi3na, intel:p9p3gu4wqa, intel:puii70605k, intel:r6cngeycdg, intel:u19agpc2od, intel:xfd47lnigk, intel:y1f76lghd0, intel:y1lkf16tq3, intel:y7jmwzi3sp, intel:yzvvwuwjph, intel:zikcve4gms
