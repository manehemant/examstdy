# NEET-UG: exam facts

Pack id `neet`. verifiedOn: 2026-11-13. Analyst: xp-exam-pattern-analyst.

This product is not affiliated with, endorsed by or approved by the National Testing Agency (NTA) or the National Medical Commission (NMC).

## Sources

| id | Document | Issued by, date | URL |
|---|---|---|---|
| neet26-ib | Information Bulletin, NEET (UG) 2026 | NTA, applications from 8 Feb 2026 | https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/02/202602231394640855.pdf |
| neet26-syl | Syllabus for NEET (UG) 2026, with NMC UGMEB public notice dated 22.12.2025 | NMC, published by NTA 8 Jan 2026 | https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/01/202601081066816297.pdf (also https://nta.ac.in/Download/Notice/Notice_20260108180635.pdf) |
| neet26-reexam | Public Notice: Conduct of Re-examination for NEET (UG) 2026 | NTA, 15 May 2026 | https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/05/20260515960654684.pdf |
| neet26-measures | Public Notice: Student-Friendly Measures Introduced for NEET (UG) 2026 | NTA, 12 Jun 2026 | https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/06/202606121235115637.pdf |
| neet26-result | Press Release: NTA Declares Result of NEET (UG) 2026 | NTA, 16 Jul 2026 | https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2026/07/20260716477215762.pdf |
| neet25-ib | Information Bulletin, NEET (UG) 2025 (only to date the pattern change) | NTA, Feb 2025 | https://cdnbbsr.s3waas.gov.in/s37bc1ec1d9c3426357e69acd5bf320061/uploads/2025/02/2025020754.pdf |
| ncert-bio11 / ncert-bio12 | NCERT Biology textbooks Class XI and XII, contents pages (Reprint 2026-27) | NCERT | https://ncert.nic.in/textbook/pdf/kebo1ps.pdf , https://ncert.nic.in/textbook/pdf/lebo1ps.pdf |
| sec-cbt2027 | News reports of the move to CBT from 2027 (secondary) | India Today NE, 15 May 2026; Medical Dialogues | https://www.indiatodayne.in/national/story/neet-ug-to-go-fully-computer-based-from-2027-after-paper-leak-row-union-education-minister-dharmendra-pradhan-1392240-2026-05-15 , https://medicaldialogues.in/amp/news/education/medical-admissions/neet-in-cbt-mode-from-2027-nta-tells-supreme-court-171673 |

The two notices of May and June 2026 are scanned images; their text was read by OCR on 2026-11-13. Everything else was read from PDF text on 2026-11-13. The 2027 Information Bulletin has not been published (neet.nta.nic.in checked 2026-11-13).

## Exam
- Conducted by NTA; syllabus notified by NMC (UGMEB). [neet26-ib ch. 4.1]
- Mode 2026: "a single day/ single shift exam in PEN and PAPER mode as was conducted in 2025" (OMR answer sheet). [neet26-ib ch. 4.4]
- Mode 2027 (secondary, unconfirmed): the Union Education Minister announced on 15 May 2026 that NEET (UG) moves to Computer Based Test from 2027, and NTA is reported to have told the Supreme Court the same. No NTA notice or 2027 bulletin states this yet. Recorded in `exam.mode2027` with `"secondary": true`; the pack's paper stays `omr` until NTA publishes. [sec-cbt2027]
- 2026 timeline: bulletin date 3 May 2026, 14:00 to 17:00 IST [neet26-ib dates at a glance]. NTA then held a re-examination on 21 June 2026 (Sunday), 14:00 to 17:15 IST "including time for examination formalities", pen and paper, 13 languages [neet26-reexam]. For it the window was extended to 195 minutes and rough-work pages increased from two to four (two after the instruction page, two at the end) [neet26-measures]. Result declared 16 July 2026: close to 20 lakh appeared, 11.21 lakh qualified [neet26-result].
- Duration: 3 hours (180 minutes); one hour compensatory time for PwD/PwBD candidates with a physical limitation to write, with or without a scribe. [neet26-ib ch. 4.5]
- Calculators and similar items are barred. [neet26-ib barred items]
- Eligibility: at least 17 years on or before 31 December of the year in which the candidate takes NEET-UG (GMER-2023); no upper age limit. [neet26-ib ch. 6]

## Languages (neet26-ib ch. 4.6)
- 13 media: Assamese, Bengali, English, Gujarati, Hindi, Kannada, Malayalam, Marathi, Odia, Punjabi, Tamil, Telugu, Urdu.
- English: English booklet only. Hindi: bilingual English + Hindi. Regional language: English + that language. Regional media only at centres in the listed states/UTs (Urdu at all centres in India). Medium chosen at application cannot be changed. English version is final for ambiguity and correctness.

## Paper pattern and attempt rules (neet26-ib ch. 4.2)
| Subject | Questions | Marks |
|---|---|---|
| Physics | 45 | 180 |
| Chemistry | 45 | 180 |
| Biology (Botany & Zoology) | 90 | 360 |
| Total | 180 | 720 |

- "The question paper will consist of 180 compulsory questions which must be attempted by the candidates in 180 minutes." No optional questions. This has applied since NEET (UG) 2025, which "will revert back to pre-COVID pattern vide public notice dated 25.01.2025" [neet25-ib]. Earlier optional-section patterns are not modelled.
- Question type: MCQ with four options and a single correct answer or best option.
- The bulletin does not give question numbering, subject order inside the booklet, or a Botany/Zoology split of the 90 Biology questions. The pack uses the bulletin's table order (Physics, Chemistry, Biology) and leaves `strandSplit` null.

## Marking (neet26-ib ch. 4.3)
- Correct or most appropriate answer +4; incorrect -1; unanswered 0.
- More than one option correct: +4 to those who marked any correct option. All options correct: +4 to all who attempted. No option correct, question wrong or dropped: +4 to all candidates who appeared, whether or not they attempted it.
- pack.json `marking.neet-mcq`. Derived raw range: -180 to 720 (Physics and Chemistry -45 to 180, Biology -90 to 360).

## Qualifying and ranking (neet26-ib ch. 8)
- Minimum for admission eligibility: 50th percentile (General, General-EWS); 40th percentile (SC, ST, OBC); PwBD 45th (UR, GEN-EWS) and 40th (SC, ST, OBC-NCL). Percentile is determined on the highest marks in the All India common merit list. The Central Government may lower the minimum for a year.
- Tie-break: higher marks/percentile in Biology (Botany & Zoology), then Chemistry, then Physics; then lower ratio of incorrect to correct answers overall, then in Biology, Chemistry, Physics; then a random process under an independent expert committee.

## Syllabus
- Official: NMC "Syllabus for NEET (UG) 2026" (notice 22.12.2025): Physics Units 1-20, Chemistry Units 1-20, Biology Units 1-10. [neet26-syl]
- Physics and Chemistry: shared trees `content/phy` and `content/chem` (topics with `neet` in `in`). The NEET 2026 and JEE Main 2027 Physics and Chemistry syllabi match unit for unit; the one content difference is that NEET Physics Unit 2 includes scalars and vectors (`phy.kinematics.vectors`, NEET only). So NEET and JEE Main include the same Physics and Chemistry chapters.
- Biology: `content/bio/syllabus.json`. Chapters are the 32 NCERT chapters (Class XI 19, Class XII 13, 2026-27 reprint) [ncert-bio11, ncert-bio12], grouped by the 10 NMC units; topics are the NMC syllabus clauses. Every NMC Biology clause maps to one NCERT chapter.

### Botany and Zoology: one subject, with a strand tag
Decision: Botany and Zoology are not subjects inside `bio`. Biology is one subject with one section of 90 questions, and each chapter carries `strand: botany | zoology | general`.
- NTA defines the subject as "Biology (Botany & Zoology)": one row of 90 questions and 360 marks, and one tie-break step for Biology. [neet26-ib ch. 4.2, ch. 8.2]
- NMC's syllabus is one Biology list whose units mix plant and animal content (for example "Structural Organisation in Animals and Plants", "Reproduction"). NCERT publishes one Biology book per class. [neet26-syl; ncert-bio11/12]
- Splitting into two subjects would invent a 45/45 split the bulletin does not state and would break the official tie-break. The strand tag still lets the dashboard or practice filter show Botany and Zoology.
- The strand assignment follows the common convention (plant, cell, genetics and ecology chapters as Botany; animal, human physiology, human reproduction, evolution, health and biotechnology chapters as Zoology; The Living World as general). It is not an official classification (`strandBasis: "convention (not official)"`).

### Chapter weights (estimated) and level bands
No official weights. `weight` = chapter's share of NEET in-syllabus topics within its subject, `"estimated": true`. Level bands default [1, 4] toughness, [1, 3] for experimental and practical chapters (platform choice, not an exam fact).

## NCERT alignment notes
- Chemistry p-Block (NMC Unit 10, groups 13-18 general trends) is in the NMC syllabus but not in the rationalised NCERT 2026-27 Chemistry textbooks (Class XI units 1-9, Class XII units 1-10 as listed on their contents pages). Content for `chem.p-block` must be written from the syllabus text, not NCERT.
- Biology Unit 2 names the families Malvaceae, Cruciferae, Leguminosae, Compositae, Gramineae and describes the frog ("an insect (Frog)", sic). Whether the NCERT 2026-27 chapters 5 and 7 cover the same families and organism was not checked (only the contents pages were read). See open question 4.

## Schema notes (proposed extensions)
- `exam.mode2027` with `secondary: true` for an announced but not yet notified change.
- `paper.sections[].strandSplit`, `paper.attemptRules` (text), `paper.tools.omrSheet`, `paper.tools.roughWorkPages`.
- Chapter refs carry `strand` for Biology; `variants[].subjectScales` because subjects have different maxima (so `sectionScale` is null).

## Open questions
1. 2027 mode (CBT vs OMR), shifts and any normalisation: wait for the NTA 2027 notice/bulletin. If CBT with several shifts, scoring may move to percentiles as in JEE Main; the pack must be revised.
2. 2027 syllabus: NMC normally notifies it in December; re-verify.
3. Botany/Zoology question split and question order inside the 2026 booklet: not in the bulletin. Could be confirmed from an official 2026 question paper if NTA publishes one.
4. NCERT coverage of the NMC-listed plant families and the frog: read NCERT Class XI chapters 5 and 7 before authoring those topics.
5. Chapter weights are estimates; replace with question-count shares from tagged official papers.
6. The 2026 cycle used a 195-minute window (180 minutes of paper plus formalities) for the re-examination; the bulletin says 180 minutes. The pack keeps 180 minutes of test time.
