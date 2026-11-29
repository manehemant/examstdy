# UPSC Civil Services (Preliminary) Examination: exam facts

This product is not affiliated with, endorsed by or connected to the Union Public Service Commission (UPSC). Do not use UPSC emblems or logos, and never call the product "official".

- Pack: `upsc-pre` (`packs/upsc-pre/pack.json`); banks `gs`, `ca` (Paper I) and `csat` (Paper II)
- verifiedOn: 2026-11-13 (all facts below, unless marked otherwise)
- Latest notice in force: CSE 2026 (exam held 24 May 2026). The CSE 2027 notice is due on 13 January 2027 and is not out yet. The pattern below is carried over from the 2026 notice and **must be re-verified when the 2027 notice is published**.

## Sources

| Key | Document | URL | Date |
|---|---|---|---|
| upsc-notice-2026 | Examination Notice No. 05/2026-CSE dated 04.02.2026, Civil Services Examination 2026 (F.No. 1/2/2025-E.I(B)), revised file | https://www.upsc.gov.in/sites/default/files/Notif-CSP-2026-Engl-060226Rev.pdf | notified 2026-02-04 (file revised 2026-02-06) |
| upsc-qp1-2026 | CS(P) 2026 GS Paper-I question booklet, series A (cover instructions) | https://www.upsc.gov.in/sites/default/files/QP_CSP_2026_GENERAL_STUDIES_PAPER-I_25052026.pdf | exam 2026-05-24, posted 2026-05-25 |
| upsc-qp2-2026 | CS(P) 2026 GS Paper-II question booklet, series A (cover instructions; item count for weights) | https://www.upsc.gov.in/sites/default/files/QP_CSP_2026_GENERAL_STUDIES_PAPER-II_25052026.pdf | exam 2026-05-24, posted 2026-05-25 |
| upsc-exam-page | UPSC page "Civil Services (Preliminary) Examination, 2026" (notification 04/02/2026, exam 24/05/2026, applications closed 27/02/2026 6 pm) | https://www.upsc.gov.in/examinations/Civil%20Services%20%28Preliminary%29%20Examination%2C%202026 | 2026 |
| upsc-calendar-2027 | Programme of Examinations/RTs 2027 ("As on 20.05.2026") | https://www.upsc.gov.in/sites/default/files/Calendar-Year-2027-Engl-200526.pdf | 2026-05-20 |

## Pattern

| Fact | Value | Source |
|---|---|---|
| Role | "screening test only"; Prelims marks are not counted for the final order of merit | upsc-notice-2026, App. I Sec. I para 2 |
| Papers | "two compulsory Papers of 200 marks each"; objective (multiple choice); "each will be of two hours duration"; maximum 400 marks | upsc-notice-2026, Sec. II A |
| Paper I (GS) | 100 items, 200 marks, 2 hours, four responses per item, "All items carry equal marks" (so 2 marks each, derived) | upsc-qp1-2026 cover |
| Paper II (CSAT) | 80 items, 200 marks, 2 hours, four responses, equal marks (so 2.5 marks each, derived) | upsc-qp2-2026 cover |
| Qualifying rule | "The General Studies Paper-II ... will be a qualifying paper with minimum qualifying marks fixed at 33%" (66 of 200) | upsc-notice-2026, Sec. II A note (ii); Sec. III note 1 |
| Mains list | Drawn "based on the criterion of minimum qualifying marks of 33% in General Studies Paper-II ... and total qualifying marks of General Studies Paper-I ... as may be determined by the Commission" | upsc-notice-2026, App. I note I |
| Mains shortlist size | "about twelve to thirteen times the total approximate number of vacancies" | upsc-notice-2026, App. I para 2 |
| Both papers mandatory | "a candidate will be disqualified in case he/she does not appear in both the papers" | upsc-notice-2026, Sec. III note 3 |
| Attempt counted | Appearing in any one Prelims paper counts as an attempt | upsc-notice-2026, eligibility Note III |
| Languages | "The question papers will be set both in Hindi and English"; each item is printed in both (booklet cover) | upsc-notice-2026, Sec. II A note (iii); upsc-qp1-2026 |
| Mode | Pen and paper, OMR answer sheet; booklet series A/B/C/D | upsc-qp1-2026 cover |
| Calculators | "candidates are not permitted to use calculators for answering objective type papers (Test Booklets)" | upsc-notice-2026, Sec. II general instructions (vii) |
| PwBD | Compensatory time of 20 minutes per hour for eligible PwBD candidates (blindness, locomotor disability with both arms affected, cerebral palsy, and others per the notice); scribe facility | upsc-notice-2026, eligibility notes 1–3 |
| Marks sheet | "no marks sheets will be supplied to successful or unsuccessful candidates" at the Prelims stage | upsc-notice-2026, para (iii) on admission |
| Answer-key representation | QPRep portal: representations on questions/keys for 5 days, from the third day after the exam to 6 pm on the 7th day | upsc-notice-2026, important instructions 6 |

## Marking (negative marking)

From upsc-notice-2026, App. I Note II, repeated on both booklet covers:
- "There are four alternatives for the answers to every question. For each question for which a wrong answer has been given by the candidate, one-third (0.33) of the marks assigned to that question will be deducted as penalty."
- "If a candidate gives more than one answer, it will be treated as a wrong answer even if one of the given answers happen to be correct and there will be same penalty."
- "If a question is left blank ... there will be no penalty for that question."

pack.json: `upsc-gs1` = +2 / −0.6667 / 0; `upsc-csat` = +2.5 / −0.8333 / 0. The notice writes the penalty as "one-third (0.33)". We store the exact third (0.6667 = 2/3 of a mark, 0.8333 = 2.5/3). Score ranges therefore run from −66.67 to 200 per paper; the display floor is 0.

## Syllabus (official text, upsc-notice-2026, Section III Part A)

**Paper I (200 marks, two hours)**
1. Current events of national and international importance. → `ca.national`, `ca.international`, `ca.economy`, `ca.science-environment`
2. History of India and Indian National Movement. → `gs.history`
3. Indian and World Geography-Physical, Social, Economic Geography of India and the World. → `gs.geography`
4. Indian Polity and Governance-Constitution, Political System, Panchayati Raj, Public Policy, Rights Issues, etc. → `gs.polity`
5. Economic and Social Development-Sustainable Development, Poverty, Inclusion, Demographics, Social Sector Initiatives, etc. → `gs.economy`
6. General issues on Environmental ecology, Bio-diversity and Climate Change - that do not require subject specialization. → `gs.environment`
7. General Science. → `gs.science`

**Paper II (200 marks, two hours)**
Comprehension; Interpersonal skills including communication skills; Logical reasoning and analytical ability; Decision making and problem solving; General mental ability; Basic numeracy (numbers and their relations, orders of magnitude, etc.) (Class X level), Data interpretation (charts, graphs, tables, data sufficiency etc. — Class X level). → `csat.comprehension`, `csat.interpersonal`, `csat.reasoning`, `csat.decision-making`, `csat.mental-ability`, `csat.numeracy`, `csat.data-interpretation`

Topics under each chapter (in `content/gs/syllabus.json`, `content/csat/syllabus.json`, `content/ca/syllabus.json`) are the analyst's breakdown of the one-line official items into practice units. They are **not** UPSC wording.

## Weights (all estimated: UPSC publishes none)
- **Paper I**: method `upsc-gs1-syllabus-share`. Each of the seven official items = 1/7 (0.1429) of the paper. Item 1 (current events) is split evenly over four `ca` chapters (0.0357 each). This is deliberately neutral. Real papers are not even (current affairs runs through every area, and environment and economy have often been heavy), so a past-paper count should replace it (open question 2).
- **Paper II**: method `upsc-csat-qp2026-count`. This is an approximate classification of the 80 items in the official 2026 Paper II booklet (OCR of the English text): 11 passages with 23 items (2+2+2+3+2+2+2+2+2+2+2); 5 data-sufficiency items ("Directions for the following 5 (five) items"); about 6 communication/interpersonal items (e.g. circular letters, conflict in a culturally diverse office, list matching on communication); about 26 numeracy; about 20 reasoning and mental ability; 0–2 decision making. Weights: comprehension 0.29, interpersonal 0.07, reasoning 0.15, decision-making 0.02, mental-ability 0.10, numeracy 0.31, data-interpretation 0.06. Accuracy is about ±3 items per category, from one year. The split between reasoning and mental ability is judgement.

## Dates
- CS(P) 2026: notified 04/02/2026; the notice gives the last date for applications as 24.02.2026, the UPSC exam page as 27/02/2026 6 pm (presumably extended); exam 24/05/2026 (upsc-notice-2026, upsc-exam-page).
- CS(P) 2027 (with IFoS (P) 2027): notification 13.01.2027, last date 02.02.2027, exam 23.05.2027 (Sunday), 1 day (upsc-calendar-2027). Mains 2027: 5 days (same calendar).

## Prelims cut-offs and Mains qualifiers (verifiedOn 2026-11-29)

Every figure below was read on 2026-11-29 from a UPSC document. Two documents came from Internet Archive copies of the original upsc.gov.in file, as noted. "sha256 (16)" is the first 16 hex digits of the SHA-256 of the file read.

**What the cut-off means.** The UPSC cut-off table is headed "minimum qualifying standards/marks secured by the last recommended candidate in various categories at various stages". The CS (Prelim) row has this footnote: "*Cut off marks on the basis of GS Paper-I only. GS Paper-II was of qualifying nature with 33% marks as per Rule-15". So the Prelims cut-off is **GS Paper I marks out of 200**, and a candidate also needs at least 66/200 in Paper II. UPSC publishes it only after the final result of that year's CSE (each Prelims result press note says so).

| Key | Document | URL | Date | sha256 (16) |
|---|---|---|---|---|
| upsc-cutoff-2025 | "Civil Services Examination, 2025 – minimum qualifying marks" (English). The Hindi version is CSE_2025_Cut-OffMks_Hn_09032026_0.pdf (9cf487a945509308) and gives the same figures | https://www.upsc.gov.in/uploads/2026/07/civil-services-examination-2025-1.pdf | uploaded 09/03/2026 | 69b197fd750b6c6a |
| upsc-cutoff-2024 | "Civil Services Examination, 2024 – minimum qualifying marks" (English). The Hindi version is CutOff-CSE-2024-Hindi-250425.pdf (cb245cd942f56f3b) and gives the same figures | https://www.upsc.gov.in/uploads/2026/05/civil-services-examination-2024.pdf | uploaded 22/04/2025 | e500ea8853a932f3 |
| upsc-cutoff-2023 | "Civil Services Examination, 2023 – minimum qualifying marks" | https://www.upsc.gov.in/uploads/2026/07/civil-services-examination-2023-1.pdf | uploaded 18/04/2024 | c94a7b3d5483cab5 |
| upsc-cutoff-2022 | "Civil Services Examination, 2022 – minimum qualifying marks" | https://www.upsc.gov.in/uploads/2026/07/civil-services-examination-2022-1.pdf | uploaded 23/05/2023 | b31abb7fe47d28c7 |
| upsc-csp-wr-2026 | Press note "Result of the Civil Services (Preliminary) Examination, 2026", with the roll list | https://www.upsc.gov.in/uploads/2026/06/WR-CSP-2026-RollList-Engl-150626.pdf | 2026-06-15 | ab47a1e32fe65079 |
| upsc-csp-wr-2024 | PIB/UPSC press note "Result of the Civil Services (Preliminary) Examination, 2024", with the roll list. Read from an Internet Archive copy (snapshot 2024-07-04) of the original upsc.gov.in file | https://upsc.gov.in/sites/default/files/WR-CSP-24-RollList-Engl-010724.pdf (archive: https://web.archive.org/web/20240704074046/https://upsc.gov.in/sites/default/files/WR-CSP-24-RollList-Engl-010724.pdf) | 2024-07-01 | 46a16ae9069da791 |
| upsc-csp-wr-2023 | PIB/UPSC press note "Result of the Civil Services (Preliminary) Examination, 2023", with the roll list. Read from an Internet Archive copy (snapshot 2023-06-12) | https://www.upsc.gov.in/sites/default/files/CSP2023_WR_Eng_12062023.pdf (archive: https://web.archive.org/web/20230612071225/https://www.upsc.gov.in/sites/default/files/CSP2023_WR_Eng_12062023.pdf) | 2023-06-12 | 964bbf304ccb3d9b |
| upsc-csp-wr-2022 | PIB/UPSC press note "Result of the Civil Services (Preliminary) Examination, 2022", with the roll list. Read from an Internet Archive copy (snapshot 2022-06-22) | https://www.upsc.gov.in/sites/default/files/WR-CSP-22-engl-Roll-220622.pdf (archive: https://web.archive.org/web/20220622104331/https://www.upsc.gov.in/sites/default/files/WR-CSP-22-engl-Roll-220622.pdf) | 2022-06-22 | 20b4ae610ff349e6 |
| upsc-ar-74 | UPSC 74th Annual Report (2023-24), Chapter on CSE 2022, "Table 1: Number of Candidates who Applied, Appeared and Qualified at the Civil Services (Preliminary) Examination, 2022" (printed p. 94, PDF p. 106) | https://www.upsc.gov.in/uploads/2026/06/74th-Annual-Report.pdf | 2023-24 report | a45d299271fdb774 |

| CSE year | Prelims date | General cut-off (GS Paper I) | Qualified for Mains | Appeared in Prelims | Sources | Verified |
|---|---|---|---|---|---|---|
| 2026 | 24/05/2026 | **not published yet** (due after the CSE 2026 final result, expected 2027) | **13,343** (press note: "a total of 13,343 candidates have been shortlisted", against 1016 vacancies; the roll list has 13,343 roll numbers) | not stated | upsc-csp-wr-2026 | yes |
| 2025 | 2025 (QP posted 26/05/2025) | **92.66 / 200** | **14,161** ("Last year, a total of 14,161 candidates were shortlisted for the Civil Services (Main) Examination, 2025 against 1087 vacancies", stated in the 2026 press note; the 2025 roll list itself was not read) | not stated in any UPSC document read | upsc-cutoff-2025; upsc-csp-wr-2026 | yes |
| 2024 | 16/06/2024 | **87.98 / 200** | **14,627** (counted: 14,627 unique roll numbers in the official roll list; the press note gives no total) | not stated in any UPSC document read | upsc-cutoff-2024; upsc-csp-wr-2024 | yes |
| 2023 | 28/05/2023 | **75.41 / 200** | **14,624** (counted: 14,624 unique roll numbers in the official roll list; the press note gives no total) | not stated in any UPSC document read | upsc-cutoff-2023; upsc-csp-wr-2023 | yes |
| 2022 | 05/06/2022 | **88.22 / 200** | **13,090** (Annual Report Table 1 "Qualified" total; the roll list also has 13,090 roll numbers) | **5,73,735** (applied 11,35,697) | upsc-cutoff-2022; upsc-csp-wr-2022; upsc-ar-74 | yes |

Other categories, from the same cut-off PDFs (CS (Prelim) row, GS Paper I out of 200):

| Year | General | EWS | OBC | SC | ST | PwBD-1 | PwBD-2 | PwBD-3 | PwBD-5 |
|---|---|---|---|---|---|---|---|---|---|
| 2025 | 92.66 | 89.34 | 92.00 | 84.00 | 82.66 | 76.66 | 54.66 | 40.66 | 40.66 |
| 2024 | 87.98 | 85.92 | 87.28 | 79.03 | 74.23 | 69.42 | 65.30 | 40.56 | 40.56 |
| 2023 | 75.41 | 68.02 | 74.75 | 59.25 | 47.82 | 40.40 | 47.13 | 40.40 | 33.68 |
| 2022 | 88.22 | 82.83 | 87.54 | 74.08 | 69.35 | 49.84 | 58.59 | 40.40 | 41.76 |

Checks against third-party claims (2026-11-29):
- "2024 General 87.98 (GS-I), 14,627 qualified": **confirmed**. Some news sites (Free Press Journal, Deccan Herald) printed 14,625. The official roll list has 14,627.
- "2023 General 75.41": **confirmed**. News sites' 14,624 qualifiers for 2023 matches the roll-list count.
- **Appeared counts for 2023, 2024 and 2025 are not official yet.** UPSC's annual report gives exam-wise appeared figures a year or two later (the 74th report covers CS(P) 2022). Its Table 2 has a financial-year figure "CS(P) including IFoS(P)" of 596,481 for 2023-24, but that is a financial-year total, not a count for CSP 2023, so do not use it as one. A news figure of 5,92,141 appeared for 2023 is **unverified (secondary)**.
- For the landing page, the qualifier counts cover all categories. The cut-off is for the General category only.

## Schema notes / proposals
1. `scoring.model: "qualifying"` with `qualifying.csat = {minPercent: 33, minMarks: 66}` and `qualifying.gs1.cutoff = "determined by the Commission"`. The estimate card shows a CSAT pass chip and a GS marks estimate against last year's published cut-off.
2. `marking.*.multipleMarked: "wrong"` is needed because an OMR double-mark is a wrong answer with a penalty. Our UI allows only one choice, so this matters only for OMR-mode simulation.
3. `scoring.scales[].displayMin`: the scale can go negative.
4. `paper.mustAppearInBoth` and `paper.pwbdCompensatoryMinutesPerHour` are new optional fields.
5. Paper I items are usually `statement-count` ("How many of the above statements are correct?"), multi-statement `mcq-single` ("1 and 2 only") and `match-list`. These are already in the qtype plan. This is an observation from the 2026 booklet, not an official rule.

## Open questions
1. Re-verify everything when the CSE 2027 notice is published (13 Jan 2027): counts, marking, qualifying rule, syllabus wording.
2. Replace the Paper I 1/7 weights with a count of official question papers 2022–2026 (UPSC posts the booklets). For Paper II, extend the 2026 count to several years. Suggested owner: psychometrician or content lead.
3. Cut-offs: UPSC publishes category-wise Prelims cut-offs only after the final result. The 2022–2025 figures are now recorded above (verifiedOn 2026-11-29). Still open: (a) add the CSE 2026 cut-off when the 2026 final result is out (expected spring 2027); (b) read the CSP 2025 roll list to count 14,161 directly (the figure now comes from the 2026 press note); (c) take official appeared counts for 2023–2025 from the 75th and later UPSC annual reports when they are published; (d) copy the figures into a `bands` table in pack.json if the GS estimate card needs them (pack.json was not changed in this pass).
4. Hindi content (`languages.planned.content`) is out of scope until the Hindi phase.
5. When UPSC publishes the Prelims answer key was not verified in this pass. The notice covers only the QPRep representation window. This matters only for any "pyq-inspired" metadata.
