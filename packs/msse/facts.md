# Maharashtra State Scholarship Examinations, Class 4 (PSE) and Class 7 (UPS): exam facts

This product is not affiliated with, endorsed by or connected to the Maharashtra State Council of Examination (MSCE), Pune, or the Government of Maharashtra. हे उत्पादन महाराष्ट्र राज्य परीक्षा परिषद, पुणे किंवा महाराष्ट्र शासन यांच्याशी संलग्न नाही आणि त्यांनी त्यास मान्यता दिलेली नाही. Do not use the MSCE logo, the Government of Maharashtra emblem or the Education Department seal (all three appear on MSCE documents), and never call the product "official".

- Packs (registered 2026-12-06, branch msse-platform): `msse-4` (`packs/msse-4/pack.json`) and `msse-7` (`packs/msse-7/pack.json`), status `beta`, first in the exam picker. Banks: `msse-math`, `msse-intel`, `msse-mr`, `msse-en` (seeded by `supabase/migrations/20261211000001_msse_packs.sql`). The "Pack shape" section below records why they started as `.draft.json`.
- verifiedOn: 2026-12-06
- **How these facts were checked.** Every source was read on 2026-12-06 on MSCE's own sites: **mscepune.in** (MSCE's home page, which links to the portals) and the scholarship portal **puppssmsce.in**. The portal has one subdomain per cycle: `2027.puppssmsce.in` (21 Feb 2027 exam), `2026-2.puppssmsce.in` (Class 4/7, April 2026), `2026.puppssmsce.in` (Class 5/8, Feb 2026) and `2025.puppssmsce.in` (Class 5/8, Feb 2025). The portals are JavaScript apps, so I rendered them in headless Chrome (puppeteer-core) as an ordinary visitor. Every document is a public file on MSCE's S3 bucket (`mscepuppss.s3.ap-south-1.amazonaws.com`), and each URL below is that direct, stable link. Each entry also names the portal page and row it is linked from, plus the first 16 hex digits of the SHA-256 of the file I read. No login or private API was used.
- **Reading.** Almost every MSCE document is a scan (notification, pattern sheet, syllabus PDFs for Marathi medium, keys, press notes), and I read those from page images. The 17 Oct 2025 GR has a text layer, but its Marathi conjuncts are mangled (श comes out as ि and so on), so I read the text with the page in view. The English-medium syllabus PDFs and English question booklets have clean text. The Marathi question booklets have a text layer in a legacy (non-Unicode) Devanagari font, so their Marathi parts read as gibberish (`àW‘ ^mfm`) until converted. I read their covers from page images.
- **Not the official site:** `mscepuppss.in` (and `www.mscepuppss.in`), which looks official from its name, is a third-party news blog ("MSCE News", articles on unrelated schemes). Never cite it. The official domains are `mscepune.in` and `puppssmsce.in`.
- `facts.officialSourceGap` is **false**: the pattern, counts, timing, marking, eligibility, media, age limits, scholarship amounts, set counts and the full syllabus with unit weightages all come from MSCE or Government of Maharashtra documents.

## Sources (retrieved 2026-12-06)

S3 = `https://mscepuppss.s3.ap-south-1.amazonaws.com/`

| Key | Document | Date | Where it is linked | Direct URL | sha256 (16) |
|---|---|---|---|---|---|
| `msce-gr-2025-10-17` | शासन निर्णय क्र. प्राउशि/प्र.क्र.23/2025(ई-1142170)/एसडी-5, School Education and Sports Dept, code 202510171921230821, digitally signed by Deputy Secretary T. V. Mahajan, 21 pp | 2025-10-17 | 2027.puppssmsce.in/gov-rules, row 10 | S3`Information/sasa-27.pdf` | 9c2b23a5c0bd3a9c |
| `msce-gr-corr-2026-04-10` | शासन शुद्धीपत्रक, same file no., code 202604101326130521: deletes para 17 (Vidyaniketan) of the GR | 2026-04-10 | gov-rules, row 11 | S3`ShasanNirnay/202604101326130521.pdf` | 369efa09b5d79bc6 |
| `msce-gr-2016-11-15` | GR fixing conditions for the old Class 5/8 exams (incl. Class 8 two-correct rule) | 2016-11-15 | gov-rules, row 6 | S3`ShasanNirnay/GR_15.11.16.pdf` | c108043b836fcb46 |
| `msce-notif-2027` | अधिसूचना जा.क्र. मरापप/शिष्यवृत्ती/२०२६-२७/४८५७, signed Commissioner Anuradha Oak, 16 pp scan | 2026-10-27 | 2027.puppssmsce.in → परीक्षेची माहिती → अधिसूचना | S3`Information/2027/adhisuchana-2027-pse-ups-final-cover.pdf` | f2f17ec5cd9f2336 |
| `msce-letter-2026-10-27` | Letter जा.क्र. मरापप/शिष्यवृत्ती/2026/4856 to DGIPR asking free publicity for the Feb 2027 notification | 2026-10-27 | 2027 home → महत्वाच्या सूचना, 2nd item | S3`news/2027/puppss/01938a33766d4aef3bbb371bde0601a1.pdf` | 2a015e4f93761a10 |
| `msce-ext-2026-11-30` | प्रसिद्धीपत्रक: regular-fee window extended to 07/12/2026 | 2026-11-30 | 2027 home → महत्वाच्या सूचना, 1st item | S3`news/2027/puppss/60c8db607fa57dd63bea46fc4745d761.pdf` | 0f7719a531367d31 |
| `msce-timetable-2027` | सुधारित वेळापत्रक (revised application timetable) | 2026-11-30 | 2027 home → सुधारित वेळापत्रक | S3`Information/2027/pse-ups-2027-timetable-v1.pdf` | b0b9508248ccb47c |
| `msce-pattern-4-7` | परीक्षेचे स्वरूप, PSE/UPS, one page citing the GR | undated | 2027 home → स्वरूप | S3`Exam_Information/Exam_Pattern/SCHOLARSHIP_EXAM_PATTERN_4TH_7TH.pdf` | 1c64cacee21f6e74 |
| `msce-sets-4` | PSE scholarship types, rates, sets (image) | 2026 | 2027 home → शिष्यवृत्ती अर्हता प्रकार → PSE | S3`Information/2027/Scholarship_Pradan_Nikash_4th_2026.jpeg` | d766dae1605c1f26 |
| `msce-sets-7` | UPS scholarship types, rates, sets (image) | 2026 | same → UPS | S3`Information/2027/Scholarship_Pradan_Nikash_7th_2026.jpeg` | e01845525171c188 |
| `msce-tiebreak` | प्रचलित निकष (tie-break order), signed Commissioner | undated | 2027 home → शिष्यवृत्तीधारक विद्यार्थी निश्चित करावयाचे प्रचलित निकष | S3`Information/2027/SCHOLARSHIP_PRACHALIT_NIKASH_4TH_7TH.pdf` | e8b01594e7b6ef7b |
| `msce-answer-sheet-4` / `-7` | सराव उत्तरपत्रिका नमुना (sample OMR sheet, images) | 2026 | 2027 home → उत्तरपत्रिका नमुना इ. ४ थी / ७ वी | S3`home_page_pdf_links/2026/927d89ae42d26dc714aa5ba4c18a38f0.jpg`, `…/993573c6212aab9298ee84ca5b21196d.jpg` | 349e73899d6a9508 / e93e24c05d9b2bce |
| `msce-syllabus-2025-11` | 16 syllabus PDFs (table below), each headed "शासन पत्र क्र. संकीर्ण-2025/प्र.क्र.23/एसडी-5 (E-1142170), 04/11/2025 अन्वये" | 2025-11-04 | 2027.puppssmsce.in/scholarship-syllabus | see table | see table |
| `msce-notif-2026` | अधिसूचना for the April 2026 PSE/UPS (same structure as 2027) | Dec 2025 (file name `…_2812`) | 2026-2.puppssmsce.in → अधिसूचना | S3`Information/2026/ADHISUCHANA_2026_PSE_UPS_2812.pdf` | dc7519c61808df54 |
| `msce-prep-2025-10-27` | Letter जा.क्र. मरापप/शिष्यवृत्ती/2025/5263: 2025-26 exams at Class 4, 5, 7 and 8 | 2025-10-27 | 2026-2 home (UAT bucket link) | `https://s3.ap-south-1.amazonaws.com/uat-puppss/news/2026/puppss/2981b48e2ed4e2662d466e1773e70035.pdf` | aa4d18f763be840c |
| `msce-qp-2026-04` | April 2026 PSE/UPS booklets, set A, 7 media | 2026-04-26 | 2027.puppssmsce.in/question-paper/april-26 | per file, `pyq-sources.md` | per file |
| `msce-key-2026-04` | April 2026 final keys; press note (interim key 07/05/2026, final after objections) | 2026-05-29 | 2027.puppssmsce.in/ans-key/feb-26 (labelled "एप्रिल २०२६"); note on 2026-2 home | note: S3`news/2026/puppss/603d611de6c5aeb23402cbf0f5791832.pdf` | note: 00df574dafcbb3d3 |
| `msce-result-2026` | Final result press note, 26 Apr 2026 exam (declared 10/08/2026; interim 25/07/2026) | 2026-08-10 | 2026-2 home → अंतिम निकालाबाबतचे प्रसिद्धीपत्रक | S3`news/2026/puppss/6c415bde438468f9cbb26874d3cf6848.pdf` | 7463505821698ba3 |
| `msce-cutoff-7-2026` | संचनिहाय कटऑफ इ. ७ वी (तालुकानिहाय), April 2026, 11 pp text | 2026 | 2026-2 home | `https://s3.ap-south-1.amazonaws.com/uat-puppss/home_page_pdf_links/2026/9150bfb7c8a9f1e972931638ff127d3a.pdf` | e68d406b2dc8710d |
| `msce-qp-old-2025` | Old-format booklets, 9 Feb 2025: Class 8 English Paper I (two-correct instruction), Class 5 English Paper I | 2025-02-09 | 2026.puppssmsce.in/question-paper/feb-25 | S3`Question_Papers/Feb_2025/PSS_8th/English/Paper_1/CCC_0511_VIII_English_I_A.pdf`, S3`Question_Papers/Feb_2025/PUP_5th/English/Paper_1/CCC_0501_V_English_P_1_25_A.pdf` | 1b834d395250d815 / e72cdd68d5a8f9bf |
| `msce-key-old-2025-8` | Old Class 8 final key, Marathi Paper 1 (shows "3&4" two-correct and "2 OR 3" alternates) | 2025-02-09 | 2026.puppssmsce.in/ans-key/feb-25 | S3`Final_Answer_Key/Feb_2025_1/PSS_8th/Marathi/8_MARATHI_1.pdf` | 94560c449489273a |

### Syllabus files (`msce-syllabus-2025-11`)

All under S3`Exam_Information/Syllabus/`. "Text" = clean text layer; "scan" = read from page images.

| Class | Medium | Subject | Path | Read as | sha256 (16) |
|---|---|---|---|---|---|
| 4 | Marathi | मराठी (प्रथम भाषा) | `PSE_4TH/1_MARATHI_MEDIUM/4TH_1_MARATHI_MEDIUM_FL.pdf` | scan | 98fd32bea4db5f9f |
| 4 | Marathi | गणित | `PSE_4TH/1_MARATHI_MEDIUM/4TH_2_MARATHI_MEDIUM_MATHS.pdf` | scan | 0ea2aa8b4a7ba892 |
| 4 | all but English | इंग्रजी (तृतीय भाषा) | `PSE_4TH/1_MARATHI_MEDIUM/4TH_3_OTHERTHAN_ENGLISH_MEDIUM_TL.pdf` | text | c9c252db700f69bc |
| 4 | Marathi | बुद्धिमत्ता चाचणी | `PSE_4TH/1_MARATHI_MEDIUM/4TH_4_MARATHI_MEDIUM_IQ.pdf` | scan | c1fff0a7aae2d27d |
| 4 | English | English (first language) | `PSE_4TH/5_ENGLISH_MEDIUM/4TH_1_ENGLISH_MEDIUM_FL_FINAL.pdf` | text | 8e734bd946127f62 |
| 4 | English | Mathematics | `PSE_4TH/5_ENGLISH_MEDIUM/4TH_2_ENGLISH_MEDIUM_MATHS_FINAL.pdf` | text | d6c0e079ba66c2b2 |
| 4 | English | मराठी (तृतीय भाषा) | `PSE_4TH/5_ENGLISH_MEDIUM/4TH_3_ENGLISH_MEDIUM_TL_FINAL.pdf` | scan | aa39fd22356ad23f |
| 4 | English | Intelligence test | `PSE_4TH/5_ENGLISH_MEDIUM/4TH_4_ENGLISH_MEDIUM_IQ_FINAL.pdf` | text | c4fe6a3546731d6a |
| 7 | Marathi | मराठी (प्रथम भाषा) | `UPS_7TH/1_MARATHI_MEDIUM/7TH_1_MARATHI_MEDIUM_FL.pdf` | scan | a712db0798a6aafb |
| 7 | Marathi | गणित | `UPS_7TH/1_MARATHI_MEDIUM/7TH_2_MARATHI_MEDIUM_%20MATHS.pdf` | scan | 2d4df90188b9c722 |
| 7 | all but English | इंग्रजी (तृतीय भाषा) | `UPS_7TH/1_MARATHI_MEDIUM/7TH_3_OTHERTHAN_ENGLISH_MEDIUM_TL.pdf` | text | 3c5c71728aadf2e6 |
| 7 | Marathi | बुद्धिमत्ता चाचणी | `UPS_7TH/1_MARATHI_MEDIUM/7TH_4_MARATHI_MEDIUM_IQ.pdf` | scan | 603b0d9367031884 |
| 7 | English | English (first language) | `UPS_7TH/5_ENGLISH_MEDIUM/7TH_1_ENGLISH_MEDIUM_FL_FINAL.pdf` | text | e41c1a9ead53d8fd |
| 7 | English | Mathematics | `UPS_7TH/5_ENGLISH_MEDIUM/7TH_2_ENGLISH_MEDIUM_MATHS_FINAL.pdf` | text | 6073559fa11057d7 |
| 7 | English | मराठी (तृतीय भाषा) | `UPS_7TH/5_ENGLISH_MEDIUM/7TH_3_ENGLISH_MEDIUM_TL_FINAL.pdf` | scan | 45721a129d1d7157 |
| 7 | English | Intelligence test | `UPS_7TH/5_ENGLISH_MEDIUM/7TH_4_ENGLISH_MEDIUM_IQ_FINAL.pdf` | text | f3942595de4f8fc8 |

The same page also lists Urdu, Hindi, Gujarati, Telugu and Kannada medium files (first language, maths, IQ; third language = the shared "OTHERTHAN_ENGLISH" English file). I didn't read them.

## The exam in one paragraph

Since the GR of 17 Oct 2025, Maharashtra's state scholarship exams are held in **Class 4** (प्राथमिक शिष्यवृत्ती परीक्षा, Primary Scholarship Examination, **PSE**) and **Class 7** (उच्च प्राथमिक शिष्यवृत्ती परीक्षा, Upper Primary Scholarship Examination, **UPS**). From 2016-17 to 2025-26 they were held in Class 5 (पूर्व उच्च प्राथमिक, PUP) and Class 8 (पूर्व माध्यमिक, PSS). MSCE Pune runs them. Each class sits two OMR papers of 75 four-option questions (150 marks, 90 minutes). Paper 1 is first language (25 questions) plus mathematics (50). Paper 2 is third language (25) plus the intelligence test (50). Every question is worth 2 marks and there is no negative marking. A student needs at least 40% in each paper to be eligible, and scholarships then go by merit within a fixed number of scholarships per type and district or taluka.

## Facts

### Names, conducting body, history
- Conducting body: Maharashtra State Council of Examination (महाराष्ट्र राज्य परीक्षा परिषद), Pune, located in the Maharashtra State Board building, Shivajinagar. Commissioner: Anuradha Oak, who signed the 2027 notification. The 29/05/2026 final-key note was signed by Mahesh Chothe as Commissioner. Source: `msce-notif-2027`, `msce-key-2026-04`.
- Names (GR §2): "प्राथमिक शिष्यवृत्ती परीक्षा (इ. ४ थी स्तर)" and "उच्च प्राथमिक शिष्यवृत्ती परीक्षा (इ. ७ वी स्तर)". English names on booklets and the portal: "PRIMARY SCHOLARSHIP EXAMINATION (PSE), Std. 4th" and "UPPER PRIMARY SCHOLARSHIP EXAMINATION (UPS) Std. 7th". Source: `msce-gr-2025-10-17`, `msce-qp-2026-04`. "MSSE" is not an MSCE term. It is only our internal pack name.
- Old names, used until Feb 2026: "पूर्व उच्च प्राथमिक शिष्यवृत्ती परीक्षा (इ. ५ वी)" / "PRE UPPER PRIMARY SCHOLARSHIP EXAMINATION (Std. 5th)" (PUP), and "पूर्व माध्यमिक शिष्यवृत्ती परीक्षा (इ. ८ वी)" / "PRE SECONDARY SCHOLARSHIP EXAMINATION (Std. 8th)" (PSS). Source: `msce-qp-old-2025`.
- History (GR preamble): there has been an open merit scholarship scheme since 1954-55. The GR of 29 Jun 2015 moved the exams from Class 4/7 to 5/8 from 2016-17 (in line with the RTE Act 2009). Candidate numbers then fell, so the GR of 17 Oct 2025 moved them back to 4/7 from 2025-26. The exam is compulsory for all local-body schools (§6). Results feed into teacher appraisal records in government schools (§7).
- **Transition year 2025-26 (GR §3).** There was a one-time Class 5 and 8 exam (held Sunday **22 Feb 2026**) and the **first Class 4 and 7 exam, Sunday 26 April 2026**. From 2026-27 only Class 4 and 7 are examined, "usually on the second/third Sunday of February" (GR §9(7)(क)). Source: `msce-gr-2025-10-17`, `msce-key-2026-04` (date on each key), `msce-prep-2025-10-27`.
- **Next exam: Sunday 21 February 2027**, in all districts on the same day and at the same time (`msce-notif-2027` cover, §1.1, covering letter).

### Pattern (identical for Class 4 and Class 7)
| Paper | Section | Questions | Marks | Time |
|---|---|---|---|---|
| 1 | प्रथम भाषा (first language) | 25 (Q1-25) | 50 | 11:00-12:30 (90 min for the paper) |
| 1 | गणित (mathematics) | 50 (Q26-75) | 100 | |
| 2 | तृतीय भाषा (third language) | 25 (Q1-25) | 50 | 14:00-15:30 (90 min) |
| 2 | बुद्धिमत्ता चाचणी (intelligence test) | 50 (Q26-75) | 100 | |

Sources: GR §12, `msce-pattern-4-7`, `msce-notif-2027` §1.1, and the April 2026 booklet covers (`msce-qp-2026-04`: "This question paper contains two sections. In Section I there are 1 to 25 questions of First Language and in Section II there are 26 to 75 questions of Mathematics. All 75 questions are compulsory."). The timings are the same in April 2026 (booklets) and Feb 2027 (notification).

- All questions are objective multiple choice (वस्तुनिष्ठ व बहुपर्यायी) with **4 options and exactly one correct option**, in both exams (GR §11; pattern sheet; notification §2). Source: `msce-gr-2025-10-17`.
- Four booklet sets, A, B, C and D, per paper with the questions in a different order (GR §11; notification §2). The final keys list all four sets.
- **Difficulty mix (official): hard 30%, medium 40%, easy 30%** (GR §11; the pattern sheet lists easy 30, medium 40, hard 30).
- No internal choice: all 75 are compulsory (booklet instruction 1). Answering is up to the student, and a blank scores 0.
- The paper is sat in one sitting with no sectional timing. The 90 minutes cover both sections (instruction 3).

### Marking
- **+2 per correct answer, 0 for wrong, 0 for blank.** "All questions carry 2 marks each" (instruction 2). No deduction is mentioned in the booklets, the GR, the notification or the pattern sheet. The old Class 5/8 booklet covers I read (2018, May/Aug 2021, 2025) also say +2 with no deduction. Source: `msce-qp-2026-04`, `msce-qp-old-2025`.
- Answers marked any way other than shown get 0. More than one circle or any overwriting is "not accepted". Pencil marks are not credited. An answer cannot be changed once marked (instructions 5-8). Answer sheets are carbonless and checked by OMR, and no scanned copy is given (notification §13).
- **Two accepted answers after objections.** The new format is single-correct by design. Even so, MSCE's April 2026 final keys accept two options for some questions, printed "1 OR 2" (set A): Class 4 Paper 1 Marathi medium has 1 such question (A-Q16), Class 4 Paper 2 has 1 (A-Q70), Class 7 Paper 1 has none, and Class 7 Paper 2 has 5 (A-Q37, 49, 50, 60, 61, all in the intelligence test, same in the English-medium key). This follows the 10-day online objection window after the interim key (instruction 13; the interim key came out 07/05/2026 and the final key note is dated 29/05/2026). Model these with `optionMarks` (`content/PYQ.md`), e.g. `[2, 2, 0, 0]`. I am reading "1 OR 2" as "either earns the marks"; no MSCE document spells out the rule.
- **Old Class 8 (PSS) only: two-correct questions.** Up to 20% of each paper had two correct options, printed "Select two correct alternatives", and both circles had to be darkened (GR of 15.11.2016; Class 8 booklet instruction 5; restated in the 2025 GR §11(2)). Keys print these as "3&4", distinct from "2 OR 3" alternates (`msce-key-old-2025-8`). The old Class 5 exam was always single-correct. Pack scheme: `msse-pss-two-correct` (full 2; anything else 0). Whether marking only one of the two correct options earns anything is **not stated**, so I've modelled it as 0 (open question). The new Class 4/7 papers have no such items.

### Eligibility, results and scholarship
- Who may sit (GR §9(3); notification §3): residents of Maharashtra in Class 4 or Class 7 of a government-recognised school (government, aided, unaided, permanently unaided or self-financed).
- CBSE, ICSE and other-board students may sit. They pay the non-backward fee, get separate state (top 100) and district (top 25 per district) merit lists and certificates, but **no scholarship money** (GR §9(2); notification §10).
- **Age limit on 1 June of the academic year** (1 June 2026 for the Feb 2027 exam): Class 4 at most 10 years (14 for students with disabilities, दिव्यांग), Class 7 at most 13 (17 for दिव्यांग) (GR §9(4); notification §5.1). Over-age students can still sit, but the form warns that they get no scholarship and no merit-list place (§5.5). Matches the news summary.
- **No pass/fail: "eligible / not eligible".** A student needs **at least 40% in each paper** (60 of 150) to be eligible. Eligible students are then given scholarships district-wise by merit up to the sanctioned number of scholarships (GR §9(5); summary on notification p.14: "प्रत्येक पेपरमध्ये किमान ४०% गुण मिळवणे आवश्यक"). The 40% is a floor and does not guarantee a scholarship.
- Cut-offs are published per scholarship type and district or taluka as a **percentage of total marks** (e.g. `msce-cutoff-7-2026`, values such as 55.0336 and 52.6667). Ties at the cut-off are broken in this order: higher Paper 2 percentage, then the older student, then first-name initial A to Z (`msce-tiebreak`; GR §10(3)(v)).
- **Scholarship amounts (GR §10(2)): Class 4 Rs 500 a month (Rs 5,000 a year) for 3 years; Class 7 Rs 750 a month (Rs 7,500 a year) for 3 years.** It is paid from the year after the exam and depends on regular attendance, good conduct and satisfactory progress. The student must join Class 5 or 8 at a recognised school (GR §13). Payment goes to an Aadhaar-linked account of the student or a joint account with a parent (GR §14). Source: `msce-gr-2025-10-17`, `msce-sets-4`, `msce-sets-7`.
- **Sanctioned scholarships (GR प्रपत्र अ/ब; `msce-sets-4/7`; filled exactly in 2026 per `msce-result-2026`):**
  - Class 4: **16,693** in total, district-wise. Type E (national rural) 340, J (rural general) 8,124, K (urban general) 7,863. Vidarbha's 11 districts have extra types: F (general, parental income under Rs 1 lakh) 243, G (general girls, income under Rs 1 lakh) 19, H (backward-class SC/ST/VJNT boys and girls) 93, I (backward-class girls) 11.
  - Class 7: **16,588** in total. District-wise: E 340, J 6,650, K 6,430, F 145, G 22, H 17, I 14. Taluka-wise: A (rural general) 1,389, B (rural SC) 434, C (rural children of landless labourers, income under Rs 1 lakh) 955, D (rural tribal, ST) 192.
- Rural/urban status follows the school's location: villages under a gram panchayat count as rural, municipal areas as urban. Status is fixed as on 26/10/2026 for the 2027 cycle (notification §9).
- Recognition: state merit list of the top 100 (rural and urban), felicitation on 15 August, and certificates. Unsuccessful SC students below the cut-off are referred to BARTI for its own scholarship (notification §11).
- **2026 results (`msce-result-2026`):** Class 4: 694,603 registered, 657,382 appeared, 176,586 eligible (26.87% of those who appeared), 16,693 scholarships. Class 7: 462,141 registered, 433,870 appeared, 118,960 eligible (27.42%), 16,588 scholarships.

### Mode, media and languages
- **Mode: pen-and-paper OMR** (notification §13; booklet instructions). Not CBT.
- **Media (notification §4.1; GR §10): seven, namely Marathi, Urdu, Hindi, Gujarati, English, Telugu and Kannada.** There are also **six semi-English options** (Marathi, Urdu, Hindi, Gujarati, Telugu or Kannada, each with English) (§4.2). Students registered as semi-English get Paper 1 Mathematics and Paper 2 Intelligence Test in their own medium and in English (§4.3). The GR §10 wording is narrower ("semi-English students get the English-medium maths paper"); the notification is the later, operational text. The 2017 old-format exam also had a Sindhi medium (portal listing); 2018 onward has the seven above.
- **First vs third language depends on the medium (syllabus page; April 2026 booklets).**
  - Paper 1 Section I, the **first language**, is the medium's own language: Marathi for Marathi medium, English for English medium, Urdu for Urdu medium, and so on.
  - Paper 2 Section I, the **third language**, is **English for every medium except English**, all sharing one "OTHERTHAN_ENGLISH_MEDIUM_TL" syllabus. **For English medium it is Marathi** ("मराठी (तृतीय भाषा)").
  - Confirmed in the booklets: Marathi-medium Paper 2 Section I is "ENGLISH", and English-medium Paper 2 Section I is "मराठी".
  - Semi-English students take their medium's language papers (e.g. semi-English Marathi: Marathi first language, English third language). MSCE publishes separate "Semi English (Marathi)" keys.
- **Bilingual printing.** The April 2026 Marathi-medium booklets (32 pages) print Mathematics and the Intelligence Test in **English and Marathi on facing pages**, and instruction 15 says "मूळ माध्यमासोबत इंग्रजी भाषेतील प्रश्नपत्रिका दिलेली आहे. मूळ माध्यमातील संदिग्ध प्रश्नांबाबत इंग्रजी प्रश्न पहावेत" (an English version accompanies the original medium; for ambiguous questions see the English). Language sections are printed only in their own language. English-medium booklets (16 pages) are English only, apart from the Marathi third-language section.
- For keys, Hindi, Gujarati, Telugu and Kannada media share one key ("HIN_GUJ_TEL_KAN"), so those papers are the same in content and order. Marathi, Urdu and English each have their own key.

### Fees and application (2027 cycle; changes each year)
- Fee per student (GR §9(9); notification §6): non-backward Rs 200 (Rs 50 entry plus Rs 150 exam); SC/ST/VJ-A/NT-B/C/D and students with disabilities Rs 125. School affiliation Rs 200 a year. Late fee Rs 50, then Rs 10 a day (super late) and Rs 20 a day (special super late). The backward-class concession applies only to state-syllabus (MSCERT) schools.
- Applications are made **only by the school, online**, at mscepune.in / puppssmsce.in. They need the student's Aadhaar number or enrolment ID, a combined photo and signature, and the school's 11-digit UDISE code (notification §12, §14, §15).
- Windows (revised, `msce-ext-2026-11-30`, `msce-timetable-2027`): regular fee 27 Oct to **7 Dec 2026** (extended from 30 Nov), late 8-15 Dec, super late 16-23 Dec, special super late 24-31 Dec 2026. Nothing is accepted after 31 Dec 2026.
- Helpdesk on the portal: puppsshelpdesk@gmail.com, 9240275800. MSCE: mscescholarship@gmail.com, 020-29709617.

### Tools
- Calculators: **no MSCE document I read mentions them**; the booklet offers rough-work space only. `paper.tools.calculator` is "none" but marked `verified: false`. Not an official rule.

### Sample or model paper
- **MSCE has not published a sample or model question paper for the new Class 4/7 format.** I checked every link on the 2027, 2026-2 and 2026 portals and the scholarship links on mscepune.in. The only "नमुना" items are **sample OMR answer sheets** (`msce-answer-sheet-4/7`). The real **April 2026 papers in all seven media, with final keys**, serve as the de facto model.

## Syllabus (official, with MSCE's unit weightage)

Basis (GR §11): Class 4 is based on the MSCERT curriculum for Classes 1-4, Class 7 on Classes 1-7. The syllabus PDFs were issued under the government letter of 04/11/2025. Every unit carries an official **भारांश (weightage)**, and each subject's weightages add up to 100%. In the packs, `weight` is that share **within its section** (e.g. 0.16 = 16% of the 50 maths questions), `estimated: false`, method `msce-syllabus-2025-11-unit-weight`. No official topic-level weights exist.

Proposed ids: chapter = `<bank>.<unit>`, topic = `<bank>.<unit>.<sub-unit>`. Banks are `msse-math`, `msse-intel`, `msse-mr` (Marathi, with `fl-` first-language and `tl-` third-language chapters) and `msse-en` (English, `fl-` and `tl-`). Full topic lists with English and Marathi names are in the two draft packs (206 topics for Class 4, 192 for Class 7).

### Mathematics (`msse-math`), 50 questions
| Unit (मराठी) | Chapter id | Class 4 | Class 7 |
|---|---|---|---|
| Knowledge of numbers / number work (संख्याज्ञान) | `msse-math.numbers` | 16% | 8% |
| Operations on numbers (संख्यांवरील क्रिया) | `msse-math.operations` | 20% | 18% |
| Fractions (अपूर्णांक) | `msse-math.fractions` | 12% | (in operations) |
| Measurement / mensuration (मापन / महत्त्वमापन) | `msse-math.measurement` | 20% | 16% |
| Patterns (आकृतिबंध) | `msse-math.patterns` | 8% | |
| Geometry (भूमिती) | `msse-math.geometry` | 18% | 22% |
| Pictographs (चित्रालेख) | `msse-math.pictographs` | 6% | |
| Statistics (सांख्यिकी) | `msse-math.statistics` | | 6% |
| Applied mathematics (व्यावहारिक गणित) | `msse-math.applied` | | 14% |
| Algebra (बीजगणित) | `msse-math.algebra` | | 16% |

Class 4 sub-units: five-digit numbers, place value, international numerals, 1-100 (even/odd, prime/composite, triangular, square); the four operations up to five digits (multiplication and division 3-digit by 2-digit) with word problems; fractions (like/unlike, proper/improper/mixed); metric units, a.m./p.m. time, calendar, paper measure (ream, gross), money; patterns; angles, symmetry, circle parts, perimeter (triangle, rectangle, square), area (rectangle, square), solids and nets; pictographs.
Class 7 sub-units: number types incl. twin and co-prime, Roman numerals, rational numbers, number line; divisibility, squares/cubes and roots, HCF/LCM, decimals, indices, ratio/proportion/partnership, variation, time-speed-work, average; basic geometry, parallel lines, circle arcs, triangle and quadrilateral properties, Pythagoras, solids and nets; perimeter and area, surface area of cube/cuboid; mean, frequency tables, bar graphs; percentage, simple interest and banking, profit and loss; algebraic expressions, identities, linear equations in one variable.

**Medium discrepancy (flag): in Class 7 maths the Marathi-medium syllabus covers more than the English-medium one.** Mensuration in Marathi adds area of a circle (क्षेत्रफळ … वर्तुळ) and volume (घनफळ व पृष्ठफळ), where English gives only area of triangle, square and rectangle and surface area of cube and cuboid. Applied mathematics in Marathi adds rebate and commission (सूट, कमिशन), where English gives only "Profit - Loss". The topic names in the pack note this. Units and weightages are identical.

### Intelligence test (`msse-intel`), 50 questions
| Unit (मराठी) | Chapter id | Class 4 | Class 7 |
|---|---|---|---|
| Comprehension (आकलन) | `msse-intel.comprehension` | 8% | 8% |
| Classification (वर्गीकरण) | `msse-intel.classification` | 10% | 10% |
| Analogy / co-relation (समसंबंध) | `msse-intel.analogy` | 10% | 10% |
| Series (क्रम ओळखणे / क्रम) | `msse-intel.series` | 10% | 10% |
| Like terms (गटाशी जुळणारे पद) | `msse-intel.like-terms` | 8% | 6% |
| Rhythm and sequence (लयबद्ध मांडणी) | `msse-intel.rhythm` | | 4% |
| Water image (जलप्रतिबिंब) | `msse-intel.water-image` | 4% | 4% |
| Mirror image (आरशातील प्रतिमा) | `msse-intel.mirror-image` | 4% | 4% |
| Similar figures (समान पद ओळखणे) | `msse-intel.similar-figures` | 4% | |
| Logic and inference (तर्कसंगती व अनुमान) | `msse-intel.logic` | 14% | 12% |
| Puzzles (कूटप्रश्न) | `msse-intel.puzzles` | 18% | 14% |
| Symbolic / code language (सांकेतिक भाषा) | `msse-intel.coding` | 8% | 6% |
| Pyramids / structures (मनोरे / रचना) | `msse-intel.pyramids` | | 4% |
| Analysis of figures (आकृतीचे पृथक्करण) | `msse-intel.figure-analysis` | | 8% |
| Special: emotional and social intelligence (विशेष प्रश्न) | `msse-intel.special` | 2% | |

The Marathi and English IQ syllabi have the same units and weights. The Marathi lists are slightly fuller (e.g. "English alphabet" in like-terms), and the pack follows the Marathi list.

### First language, 25 questions
| Marathi (प्रथम भाषा) unit | Chapter id | Class 4 | Class 7 |
|---|---|---|---|
| आकलन (comprehension: passage, poem, dialogue, coherent paragraph; Class 4 adds advertisement) | `msse-mr.fl-comprehension` | 24% | 24% |
| शब्दसंपत्ती (vocabulary: synonyms, antonyms, one word, figurative words, idioms, proverbs, …) | `msse-mr.fl-vocabulary` | 40% | 24% |
| कार्यात्मक व्याकरण (functional grammar; Class 7 adds संधी, विभक्ती, प्रयोग, sentence types) | `msse-mr.fl-grammar` | 32% | 48% |
| भाषाविषयक सामान्यज्ञान (authors, poets, pen names, awards) | `msse-mr.fl-literature` | 4% | 4% |

| English (first language) unit | Chapter id | Class 4 | Class 7 |
|---|---|---|---|
| Vocabulary | `msse-en.fl-vocabulary` | 24% | 12% |
| Word games / word puzzles and riddles | `msse-en.fl-word-games` | 8% | 4% |
| Grammar | `msse-en.fl-grammar` | 24% | 16% |
| Language study | `msse-en.fl-language-study` | 6% | 16% |
| Creative writing | `msse-en.fl-creative-writing` | 8% | 24% |
| Reading skills (comprehension) | `msse-en.fl-reading` | 24% | 24% |
| Miscellaneous (Class 7: loan words) | `msse-en.fl-misc` | 6% | 4% |

### Third language, 25 questions
| English (तृतीय भाषा; all media except English) | Chapter id | Class 4 | Class 7 |
|---|---|---|---|
| Letters of the alphabet | `msse-en.tl-alphabet` | 4% | |
| Vocabulary | `msse-en.tl-vocabulary` | 28% | 16% |
| Word puzzles | `msse-en.tl-word-puzzles` | | 8% |
| Punctuation marks | `msse-en.tl-punctuation` | 12% | |
| Numerical information (days, months, ordinals, directions, maps) | `msse-en.tl-numerical` | 12% | |
| Creative thinking | `msse-en.tl-creative-thinking` | 12% | |
| Stock expressions | `msse-en.tl-stock-expressions` | 8% | |
| Language study | `msse-en.tl-language-study` | | 24% |
| Grammar (Class 7: transformation of sentences) | `msse-en.tl-grammar` | 16% | 12% |
| Creative writing | `msse-en.tl-creative-writing` | | 16% |
| Comprehension / reading skills (Class 4: prose up to 20 words; Class 7: 60-70 words) | `msse-en.tl-reading` | 8% | 20% |
| Miscellaneous (games, clock) | `msse-en.tl-misc` | | 4% |

| Marathi (तृतीय भाषा; English medium only) | Chapter id | Class 4 | Class 7 |
|---|---|---|---|
| आकलन | `msse-mr.tl-comprehension` | 24% | 24% |
| शब्दसंपत्ती | `msse-mr.tl-vocabulary` | 44% | 36% |
| कार्यात्मक व्याकरण | `msse-mr.tl-grammar` | 24% | 32% |
| साहित्यविषयक सामान्यज्ञान (Class 4: सुलभभारती 1-4) | `msse-mr.tl-literature` | 8% | 8% |

## Differences from the news summary we were given (all checked on MSCE sources)
1. **First new-format exam:** it was **Sunday 26 April 2026**, the transition-year exam with papers and final keys online. **21 Feb 2027 is the second**, and the first in the regular February slot. The news framing of 21 Feb 2027 as "first" is wrong.
2. **Marathi names:** Class 4 is **प्राथमिक** शिष्यवृत्ती परीक्षा (PSE) and Class 7 is **उच्च प्राथमिक** शिष्यवृत्ती परीक्षा (UPS). "पूर्व उच्च प्राथमिक" and "पूर्व माध्यमिक" are the **old Class 5 and Class 8** names. PSE does not mean "Pre-Primary".
3. **Portal domains:** `puppssmsce.in` is official. `mscepuppss.in` is a third-party blog, not MSCE.
4. Pattern, timings, 4-option MCQ, 40% per paper and age limits match the news. One addition: the age limits for students with disabilities are 14 and 17.
5. **Marking:** +2, no negative marking, single-correct. The old **Class 8** two-correct rule (up to 20%, both must be marked) is gone in the new format, but final keys can still accept two options after objections ("1 OR 2").
6. **The 40% mark is eligibility, not selection:** in 2026 about 27% of those who appeared were eligible, and scholarships went to 16,693 (Class 4) and 16,588 (Class 7) students by district or taluka merit.
7. **Scholarship amounts:** Rs 500 a month (Class 4) and Rs 750 a month (Class 7), each for 3 years (Rs 5,000 and Rs 7,500 a year).

## Pack shape (why two packs, and why `.draft.json`)
- **Two packs, `msse-4` and `msse-7`, sharing four banks** (the JEE Main and NEET model: shared `phy`/`chem` banks, per-pack weights).
  - In `core/exam-packs.js` the syllabus, `pyq.papers`, `landing`, `onboarding.target` and the dashboard all belong to the pack, not to a variant. No code filters any of them by variant (checked with grep across `core/`).
  - With a single `msse` pack and class variants, a Class 4 child would see Class 7 algebra, the Class 4 and Class 7 past papers would be listed together, and one landing page would mix both classes.
  - With two packs, each class gets its own syllabus, papers, landing and onboarding today with no core change, and topics shared between classes keep one id in the bank.
  - The cost is two cards in the exam picker. If the owner prefers one card, the picker can group them.
- **Variants = medium** (`mr`, default, also used for semi-English; and `en`). The medium decides which language subjects a student takes. Each variant has its own `papers` (validated today through `paper.sectionsFrom: "variants[].papers"`).
- **`.draft.json`, not `pack.json`.** `tools/build-packs.js` treats every `packs/<id>/pack.json` as a pack: it writes `pack.js` and adds the pack to `packs/registry.js`. `build-packs --check` (run by `tests/pack-test.js` and `tests/build-packs-safety-test.js`) then fails until both are committed. Since this task must not register the pack, the drafts sit in `packs/msse/` (no `pack.json`, so the build ignores them). Both drafts pass `EXAM_PACKS.check()` as they stand (checked with `core/exam-packs.js` on 2026-12-06).

### Smallest schema extensions proposed (the drafts carry them; today's validator ignores them)
1. `variants[].subjects: [subjectId]`: the syllabus subjects a variant uses. Practice, the syllabus view and the topic map should show only these for the active variant, so an English-medium student never sees Marathi-first-language chapters. Without it, the pack works but shows all six subjects.
2. `onboarding.medium: { options, variant: { mr: "mr", en: "en" } }`: picks the variant from the student's school medium, the same way `onboarding.grade.test` maps grade to variant for SAT. Marked `"proposed": true`.
3. `languages.default: "mr"`: the starting UI and content language (Marathi first, per the owner). No pack sets a default today.
4. Informational only: `exam.officialName`, `exam.abbrev`, `audience.ageLimit`, `paper.tools.verified`, `papers[].time`, `blueprint.difficultyMixSource`, `pyq.exams[].proposed`. Remove them or adopt them as the developer prefers.
5. Old Class 8 two-correct items: qtype `mcq-multi` with marking `msse-pss-two-correct` per item (existing `full`/`anyWrong` keys). Nothing new is needed.

### What registration needs (for the developer)
1. `git mv packs/msse/msse-4.pack.draft.json packs/msse-4/pack.json` (same for 7). Either keep `facts.file` pointing at `packs/msse/facts.md` or move this file and update `facts.file`.
2. Create banks `content/msse-math`, `msse-intel`, `msse-mr`, `msse-en` with `syllabus.json` (the union of both packs' chapters and topics; names are in the drafts) and `ids.lock`.
3. Add `msse-4` and `msse-7` to `ORDER` in `tools/build-packs.js`, then run `node tools/build-packs.js` (writes `pack.js` and the `registry.js` entry) and the full test suite.
4. Implement proposals 1-3 (variant subject filter, medium onboarding, default language), or drop those fields.
5. Add `landing` (five real PYQ item ids from the April 2026 papers, `paper: "Paper 1"`) once items exist. `cutoffs` can stay empty: the published cut-offs are per type and district, not one General figure.
6. PYQ ingestion: the Marathi booklets use a legacy Devanagari font in their text layer, so they need font-to-Unicode conversion or transcription from page images. English booklets extract cleanly. Keys are scans (a small grid per paper, easy to transcribe into `content/_pyq-keys`).

## Open questions (for the owner unless marked)
1. **One pack or two?** I recommend two packs (`msse-4`, `msse-7`) because of how the core is built (above). Confirm the ids and the picker names (official names, or a brand such as "Scholarship Exam Class 4").
2. **Old-format papers:** should the Class 5 (2017-2026) papers appear in the Class 4 pack and the Class 8 papers in the Class 7 pack, as labelled past papers one class up? They are the same two-paper, 75+75 structure, and MSCE's own and government material may be used per owner policy. They are a year above the new syllabus, and old Class 8 has two-correct items.
3. **Reserve policy:** only one new-format year exists (April 2026). Should those papers be served only as full timed mocks (`reserveRecentYears: 1` in the drafts), or also in daily practice?
4. **Easy questions in mocks:** MSCE sets 30% easy, 40% medium, 30% hard. The owner rule says never serve easy. Should full mocks follow MSCE's mix for realism, or the owner rule? The drafts drop "easy" from practice difficulties and record MSCE's mix in each section's blueprint.
5. **Media scope:** Marathi (with semi-English) and English at launch. Urdu, Hindi, Gujarati, Telugu and Kannada come later or not at all?
6. **Pre-2016 Class 4/7 papers.** The exam was last at Class 4/7 in Feb 2016, and those papers would fit the new level closely, but MSCE's portal starts at 2017. Look for them elsewhere (RTI, or schools' archives)?
7. (Developer) **Cut-off denominators.** Some April 2026 Class 7 cut-offs only work out to whole marks on 298, not 300 (55.0336% = 164/298). Others work on 300 (52.6667% = 158/300). A dropped question in some medium or set would explain it, but the Marathi and English keys show none. Check the other media's keys before modelling cut-offs.
8. (Developer) **"1 OR 2" scoring.** I am reading it as either option earns 2 marks. No MSCE text states it.
9. (Developer) **Old Class 8 two-correct items:** is one correct option of two worth anything? Not stated; modelled as 0.
10. (Developer) **Calculator rule:** not stated by MSCE. Modelled as none, unverified.

## What changes year to year (re-check each cycle)
- The exam date (February, 2nd or 3rd Sunday by the GR), the notification number and date, application windows and extensions, and fees.
- The age reference date (1 June of the academic year) and the rural/urban cut-off date.
- Portal subdomain (`<year>.puppssmsce.in`) and S3 paths. The answer-key folder for the April 2026 exam is misleadingly named `FEB_2026`.
- Scholarship sets and rates, which are fixed by GR (the 17 Oct 2025 GR at present).
- The syllabus PDFs (04/11/2025): MSCE may revise them, and they carry no version number other than the letter date.
- Booklet instructions (marking text, bilingual printing note) and the medium list.
- Commissioner name and contact details.
