# Marathi proofread: scholar-r13 (`q.moreLink`)

- Date: 2026-12-09, cycle 14:26. The reviewer is a general-purpose agent working as a Marathi proofreader, reviewing 373f610a. The operator recorded its verdict and applied the fix (string, test and dev report) in the commit after 373f610a.

**Verdict: FIX** (one wording change; the developer's question about `च्या` is fine)

| key | was | now | reason |
|---|---|---|---|
| q.moreLink (mr) | `{exam} च्या आणखी मागील प्रश्नपत्रिका सोडवा →` | `{exam} च्या मागील प्रश्नपत्रिकांचा आणखी सराव करा →` | "आणखी" right before an adjective strengthens it ("आणखी मोठा" means "bigger still"), so "आणखी मागील प्रश्नपत्रिका" can be read as "papers from even further back". Moving "आणखी" onto "सराव" removes that reading and matches "Practise more". "प्रश्नपत्रिकांचा … सराव" already appears in `msse.weak.none`. |

On screen:
- msse-7: "उच्च प्राथमिक इ. ७ वी च्या मागील प्रश्नपत्रिकांचा आणखी सराव करा →"
- msse-4: "प्राथमिक इ. ४ थी च्या मागील प्रश्नपत्रिकांचा आणखी सराव करा →"

**`च्या` after "वी" / "थी" with a space:**
- **Grammar:** correct. सातवी and चौथी don't change form before च्या.
- **Spacing:** formal writing would join it, but {exam} must stay exact. The file always spaces a word after a placeholder (`{year} च्या`, `{exam} चे`, `{exam} चा`, `{exam} मध्ये`, `{exam} कडे`), and after "इ. ७ वी" it reads naturally. Keep it.

**Other checks:** {exam} is kept exactly. Nothing sounds official and nothing downplays. The names and Devanagari digits match `home.msse4Name`/`home.msse7Name`, "मागील प्रश्नपत्रिका" matches the `pyq.*` strings, and the arrow is kept.
