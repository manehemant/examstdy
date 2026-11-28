# JEE Main (Paper 1, B.E./B.Tech.): exam facts

Pack id `jee-main`. verifiedOn: 2026-11-13. Analyst: xp-exam-pattern-analyst.

This product is not affiliated with, endorsed by or approved by the National Testing Agency (NTA) or the Ministry of Education, Government of India.

## Sources

| id | Document | Issued by, date | URL |
|---|---|---|---|
| jm27-ib | Information Bulletin, JEE (Main) 2027 | NTA, 24 Oct 2026 | https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/202610241890224107.pdf |
| jm27-syl | Syllabus for JEE (Main) 2027 | NTA, 24 Oct 2026 | https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/20261024683680768.pdf |
| jm27-notice | Public Notice: Inviting Online Application Form for JEE (Main) 2027 (Session 1) | NTA, 24 Oct 2026 | https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2026/10/20261024390682350.pdf |
| jm25-ib | Information Bulletin, JEE (Main) 2025 (only to date the pattern change) | NTA, Oct 2024 | https://cdnbbsr.s3waas.gov.in/s3f8e59f4b2fe7c5705bf878bbd494ccdf/uploads/2024/10/2024102824.pdf |

All links are on https://jeemain.nta.nic.in/ (checked 2026-11-13). Every fact below was read from the PDF text on 2026-11-13.

## Exam and sessions
- Conducted by NTA. Paper 1 is for B.E./B.Tech. admission (NITs, IIITs, other CFTIs, participating state institutions) and is the eligibility test for JEE (Advanced). [jm27-ib ch. 1; jm27-notice]
- Two sessions for 2027. Session 1 (January 2027): exam dates 20, 21, 22, 23, 24 and 28 January 2027; applications 24 Oct to 22 Nov 2026; admit cards 13 Jan 2027. Session 2 (April 2027): exam dates 2 to 7 April 2027; applications 5 Jan to 3 Feb 2027 (schedule in the bulletin; a separate notice will follow). [jm27-ib "Important dates"; jm27-notice]
- Shifts for a 3-hour paper: 09:00 to 12:00 IST and 15:00 to 18:00 IST. [jm27-notice]
- A candidate need not take both sessions; if both, the better of the two Total NTA scores counts (total, not per subject). [jm27-ib 1.2 and 11.3]
- No age limit; Class XII (or equivalent) passed in 2025 or 2026, or appearing in 2027. [jm27-ib 3.1]

## Mode, languages, tools
- Mode: Computer Based Test (CBT) only. [jm27-ib 2.1, 2.3]
- 13 languages: English, Hindi, Assamese, Bengali, Gujarati, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, Telugu, Urdu. The paper is in English plus the medium opted; regional media only at centres in the listed states/UTs (English and Hindi, and English and Urdu, at all centres in India); the medium cannot be changed after the correction window; English prevails on any difference. [jm27-ib 2.2 and Note 2.2]
- Calculators are prohibited items; rough sheets and a ballpoint pen are provided and collected. [jm27-ib 8.17 and prohibited items list]
- Numerical answers are entered with the mouse on an on-screen virtual numeric keypad. [jm27-ib 2.4]

## Paper pattern (2027)
Source: jm27-ib 2.4 table "Paper 1: B.E./B.Tech. in CBT mode"; same table in jm27-notice.

| Subject | Section A (MCQ) | Section B (numerical value) | Marks |
|---|---|---|---|
| Mathematics | 20 | 5 | 100 |
| Physics | 20 | 5 | 100 |
| Chemistry | 20 | 5 | 100 |
| Total | 75 questions | | 300 |

- Section A: multiple-choice questions (4 options in the papers; the bulletin does not state the option count, see open questions). Section B: answer is a numerical value; "the answer should be rounded off to the nearest integer"; a candidate enters "the correct integer value". [jm27-ib 2.4, 2.4.2]
- All 75 questions are compulsory in the sense that there is no optional choice: Section B has exactly 5 questions per subject. The 5-question Section B has applied since JEE (Main) 2025 (jm25-ib 2.4 shows the same 20 + 5 table). Earlier patterns are not modelled.
- Duration: 3 hours (4 hours for PwD/PwBD candidates eligible for a scribe; compensatory time not less than 20 minutes per hour). [jm27-ib 2.5]
- Subject order in the bulletin table: Mathematics, Physics, Chemistry.

## Marking (jm27-ib 2.4 items 2 and 3, 2.4.1, 2.4.2)
- MCQ (Section A): correct or most appropriate answer +4; incorrect -1; unanswered or marked for review without an option 0.
- Numerical (Section B): correct +4; incorrect -1; unanswered 0. Negative marking applies to both sections.
- Anomalies after the key challenge: more than one option correct: +4 to those who marked any correct option; all options correct: +4 to all who attempted; dropped question (MCQ or numerical): +4 to all candidates of that shift.
- pack.json: `marking.jee-main-mcq`, `marking.jee-main-num`.

## Scoring and reporting
- Raw marks per subject and total are converted to NTA scores: shift-wise percentile = 100 x (candidates in the shift with raw score equal to or less than the candidate) / (candidates in the shift), to 7 decimal places. The total percentile is not the average of subject percentiles. Merit merges all shifts of both sessions. [jm27-ib 2.4 item 4; Appendix IV "Normalization procedure based on Percentile Score"]
- Tie-break (Paper 1): NTA score in Mathematics, then Physics, then Chemistry; then lower ratio of incorrect to correct answers overall, then in Mathematics, Physics, Chemistry; else same rank. [jm27-ib 2.4 item 5]
- JEE (Advanced) 2027 gate: top 2,50,000 successful candidates (all categories) in Paper 1. [jm27-ib 11.6.2]
- Raw-score range derived from the marking: -25 to 100 per subject, -75 to 300 total (derived, not stated).
- There is no official raw-marks-to-percentile table; any percentile band the app shows is an estimate and must be labelled so (`scoring.bands.label = "estimate"`).

## Syllabus
- Official: "Syllabus for JEE (Main) 2027", Paper 1: Mathematics Units 1 to 14, Physics Units 1 to 20, Chemistry Units 1 to 20 (Physical 1-8, Inorganic 9-12, Organic 13-20). [jm27-syl]
- Shared trees: `content/math-in/syllabus.json`, `content/phy/syllabus.json`, `content/chem/syllabus.json`. A topic is in this pack when its `in` list contains `jee-main`; each chapter's `refs.jee-main` names the official unit.
- Chapter splits (pedagogical, same content): Maths Unit 2 into complex-numbers and quadratic-equations; Unit 7 into limits-continuity, differentiation, applications-of-derivatives (its "real-valued functions" clause sits in sets-relations-functions); Unit 8 into indefinite-integrals and definite-integrals; Unit 10 into straight-lines, circles, conic-sections; Unit 14 into trigonometry and inverse-trigonometry. Physics Unit 7 into solids-fluids and thermal-properties; Unit 10 into oscillations and waves; Unit 16 into ray-optics and wave-optics.
- Physics and Chemistry: the JEE Main 2027 and NEET (UG) 2026 syllabi are word-for-word the same apart from small edits; the one content difference found is that NEET's Physics Unit 2 includes scalars and vectors, which JEE Main covers in Mathematics Unit 12 (topic `phy.kinematics.vectors` is NEET-only). So JEE Main and NEET include the same Physics and Chemistry chapters; they differ by Mathematics vs Biology.

### Chapter weights (estimated)
NTA publishes no chapter weights. `weight` = chapter's share of this pack's in-syllabus topics within its subject (topics are the official syllabus clauses), marked `"estimated": true`; method in `syllabus.weighting`. These are a starting point for practice mixes, not a prediction of the paper. Replace with question-count shares once past papers are tagged (open question 3).

### Level bands (platform choice, not an exam fact)
`band` = [min, max] item toughness (1-5) drawn for the chapter. Default [1, 4]; [1, 3] for permutations-combinations and binomial-theorem (syllabus says "simple applications") and for the experimental/practical chapters.

## Schema notes (proposed extensions, not yet in the plan)
- `exam` block (conducting body, sessions, languages, eligibility gates), top-level `sources` map; each fact's `source` is a list of source ids plus `verifiedOn`.
- `paper.sections[].numeric` `{integer, rounding, entry}`; `marking.*.anomalies`.
- `scoring.reported` (NTA percentile definition), `scoring.tieBreak`.
- `syllabus` keeps the shape that `core/exam-packs.js` `check()` validates (subjects with topic lists; sections with domains holding topic objects), with chapters in the topic position. Extra fields on each chapter ref: `class`, `weight`, `estimated`, `band`, `topicCount`, `partial` (some topics of the chapter are outside this pack). `syllabus.bankFiles`, `syllabus.weighting`, `syllabus.bands`.
- `variants[].sectionScale` is the per-subject raw range (so the existing views code has a min and max to read).

## Open questions and year-to-year items
1. Session 2 dates are from the bulletin; NTA says a separate notice will follow. Re-check in January 2027.
2. The bulletin does not state the number of options in Section A MCQs (4 in published papers). Treated as 4; confirm from an official 2027 question paper when published.
3. Chapter weights are estimates. Proposal: tag the official 2026/2027 shift papers on jeemain.nta.nic.in (all shifts are linked) by chapter to get real question shares.
4. No official marks-to-percentile table exists; any band must be built from published results and labelled an estimate.
5. Re-verify each October when the next bulletin and syllabus are published (pattern, marking, Section B size, languages, dates).
6. The bulletin's answer-rounding sentence ("rounded off to the nearest integer") is the only guidance on Section B; the app should accept only an integer.
