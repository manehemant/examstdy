# Fact-check: msse-intel:72pcyavnwk acceptSets (2022 PSS Paper 2 Q50)

- Date checked: 2026-12-09. Worktree `.claude/worktrees/accept-content`, branch `msse-acceptsets-content` @ fd578e46. Diff checked: `git diff 5ae62080 fd578e46 -- content/` (one line changed: `content/msse-intel/pss-pyq-2022.jsonl` line 34).
- Claim ledger: `reports/content/factcheck/msse-intel-acceptsets-2026-12-09.jsonl` (16 rows).
- No question file edited and nothing committed. Scratch (downloaded PDFs, renders, scripts) is in `%TEMP%\accept-facts\`.

## Verdict: FIX

The scoring change is right. MSCE's **final** key accepts 1&3, 1&4 and 3&4 for Q50 in both media, set A. `key.correct` [0,2] plus `acceptSets` [[0,3],[2,3]] encode exactly those pairs, and the provenance fields are correct.

The item still fails on one wording point. The checker found a rule that gives 347 and also fits 34 : 91:

> first digit raised to itself, plus the second digit cubed: 3³ + 4³ = 27 + 64 = **91**, so 2² + 7³ = 4 + 343 = **347**

The rule is contrived, but it is consistent. So:
- `notes`: "no rule gives 347" is **wrong**.
- `key_dispute` and the en/mr explanations: "no rule was found that gives 347" is **disputed**. It was true of the author's search, but it no longer is, and "yet MSCE's final key accepts it" suggests MSCE accepted 347 with no basis.

Because every claim must be `confirmed` for the item to pass, the verdict is FIX.

## How the primary sources were read

The two final-key PDFs are one page each, drawn as vector outlines (no text layer). The PDF renderer isn't installed, so I wrote a small rasterizer (`%TEMP%\accept-facts\scripts\raster.js`), rendered both pages and read the heading and row 50 from the images. This is a reading independent of the import's and the author's. I read the question booklets from their text layers (`text.js`). The English booklet is plain text. The Marathi booklet uses a legacy font, but its numbers come through as digits.

| Source | URL | Fetched |
| --- | --- | --- |
| Final key, Marathi medium, Paper 2 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2022/PSS_8th/Marathi/8_MARATHI_2.pdf | 2026-12-09 |
| Final key, English medium, Paper 2 | https://mscepuppss.s3.ap-south-1.amazonaws.com/Final_Answer_Key/Feb_2022/PSS_8th/English/8_ENGLISH_2.pdf | 2026-12-09 |
| Booklet, English medium, Paper II set A | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Jul_2022/PSS_8th/English/Paper_2/0522_VIII_English_II_A.pdf | 2026-12-09 |
| Booklet, Marathi medium, Paper II set A | https://mscepuppss.s3.ap-south-1.amazonaws.com/Question_Papers/Jul_2022/PSS_8th/Marathi/Paper_2/0122_Marathi_Paper%20II%20-%20A.pdf | 2026-12-09 |

I did not reach a mscepune.in listing page. The PDFs above are the MSCE-hosted files that the item and the key files already cite.

## Per-claim findings

### 1. Final key, not provisional: confirmed
- Both pages are headed "महाराष्ट्र राज्य परीक्षा परिषद, पुणे - ०१ / पूर्व माध्यमिक शिष्यवृत्ती परीक्षा (इ. ८ वी) दि. ३१ जुलै, २०२२ / पेपर क्र. २ : तृतीय भाषा व बुद्धिमत्ता चाचणी (Third Language & I.Q.) / **अंतिम उत्तरसूची**". The media lines are "माध्यम : मराठी" and "माध्यम : इंग्रजी".
- PDF metadata: Title `FINAL_ANSWER KEYS 8_2022.xlsx`, created 2022-09-16 (Marathi 17:03:56, English 17:05:52 IST).
- Compliance N1 (b) (final keys only, not the Feb 2020 provisional ones) is met.

### 2. Q50 accepts 1&3, 1&4, 3&4, in both media and the same set: confirmed
- Marathi key, row 50: A "1&3, 1&4, 3&4", B 3, C 2, D 4.
- English key, row 50: A "1&3, 1&4, 3&4", B 3, C 2, D 4. The two are identical.
- This matches `printed["50"] = "1&3|1&4|3&4"` and `rows["50"] = "1&3"` in both `_pyq-keys` media files, and the shift-less `msce-pss-2022-p2.json` row `"50": "1&3"`.
- Mapping: the booklet prints the options as (1) 351, (2) 315, (3) 347, (4) 117. So `correct` [0,2] = 351+347, and `acceptSets` [0,3] = 351+117 and [2,3] = 347+117. All three are correct, with nothing extra and nothing missing.

### 3. Key-file date 31/07/2022: confirmed, with a caveat
- "दि. ३१ जुलै, २०२२" on the key is the **exam** date. The key page carries no issue date; the PDF was created on 16 Sep 2022.
- The key files say "final key (अंतिम उत्तरसूची), exam of 31/07/2022", and the author's report says the same. Both are accurate.
- Don't restate it as "key dated 31/07/2022". `asOf: 2022-07-31` (the exam date, per PYQ.md) is correct.
- The `Feb_2022` segment of the key URL is MSCE's own folder name for this cycle. It is not a date claim made by the item.

### 4. Provenance fields: confirmed
- **Exam and year:** "MSCE PSS Class 8" and 2022 (इ. ८ वी, 31 July 2022).
- **Paper:** "Paper 2". The English cover reads "Paper No. II … Third Language and Intelligence Test … Total Marks : 150 … Paper Code: 522 Set Code: A".
- **Question number 50, series A:**
  - English booklet p.10 of 16: "50. 34 : 91 : : 27 : ? . (Select two correct alternatives) (1) 351 (2) 315 (3) 347 (4) 117".
  - Marathi booklet p.17 of 32: "50. 34 : 91 : : 27 : ? (दोन पर्याय अचूक निवडा.) (1) 351 (2) 315 (3) 347 (4) 117". The legacy glyphs read `XmoZ n¶m©¶ AMyH$ {ZdS>m.`.
- **Medium:** the question is printed identically in both media with the same key, so having no `shift` is right.
- **Stems:** both stems match `content.en.stem` and `content.mr.stem`.
- `validUntil: null` is right, because a past sitting's final key does not change. No re-check date is needed.

### 5. Reworded `key_dispute`: FIX
- The arithmetic is confirmed: 2³ + 7³ = 351, (2 + 7) × 13 = 117, 3³ + 4³ = 91 = 7 × 13.
- "Full papers give full marks for any of the three pairs MSCE accepted … left out of practice" is confirmed as product behaviour. See PYQ.md (MSCE old format; `key_disputed` → `PYQ.inPractice`) and `core/qtypes.js` lines 717-721. It holds once the item is approved and rebuilt.
- The sentence "no rule was found that gives 347, yet MSCE's final key accepts it" is **disputed** (see the verdict).
- Not overstated otherwise: the sentence doesn't claim MSCE is wrong, and it doesn't call ExamStdy official.
- Suggested wording, which is the author's call:
  > 351 (sum of the cubes of the digits: 2³ + 7³) and 117 (sum of the digits × 13) follow natural rules that fit 34 : 91. 347 fits only a less natural one (first digit raised to itself plus the second digit cubed: 3³ + 4³ = 91, so 2² + 7³ = 347). Full papers give full marks for any of the three pairs MSCE accepted (351 and 347, 351 and 117, 347 and 117); the question is left out of practice.
- If that rule is accepted, the reviewer should decide whether `key_disputed` (PYQ.md: "we believe the official key is wrong") is still warranted. If it isn't, option (a) (drop `key_disputed` and let the item enter practice) becomes the natural choice.

### 6. Reworded `notes`: FIX
- "key_disputed is kept because no rule gives 347" is an absolute claim, and it is **wrong** (see the rule above).
- The rest is confirmed: the first listed pair is checked against the key row, acceptSets lists 1 & 4 and 3 & 4, and the `printed["50"]` quote is right.
- Change it to match the new `key_dispute`, e.g. "key_disputed kept because 347 fits only a contrived rule (a^a + b³); reviewer to confirm."

### 7. "No rule was found for 347": not fair as it stands
- It also appears in the unchanged en and mr explanations ("no rule was found that gives 347" / "347 देणारा नियम सापडला नाही"), in the rev 3 revision note and in the import's flag note.
- It was an honest report of the author's search. But it now reads as a finding when a consistent rule exists, and next to "MSCE accepted any of these answers" it implies MSCE's key has no basis.
- Fix the explanations (en and mr together) along with `key_dispute`. The revision and review-log notes are history and should stay as written.

### 8. "Official" wording: confirmed clean
- "official" appears only as "official booklet", "official Marathi text" and `key_source: "official"`, all meaning MSCE's documents.
- The old "official key-row check" phrase is gone. Nothing calls ExamStdy, its keys or its explanations official.

## Minor (optional)
- `provenance.sources[2]` quotes both media's final keys but links only the Marathi PDF. A separate source entry for `…/English/8_ENGLISH_2.pdf` would give each quoted key its own link.

## Not checked here
- The other three items in the author's report (sgt2yjdm38, k7wqddgubq, tyecj9xhc8) are outside this brief.
- I didn't re-run the validator or tests, since this pass only checks facts.
