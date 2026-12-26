# GRE® General Test: exam facts

GRE is a registered trademark of ETS. This product is not endorsed or approved by ETS.

- Pack: `gre` (`packs/gre/pack.json`); banks `gre-v`, `gre-q` (`content/gre-v/syllabus.json`, `content/gre-q/syllabus.json`)
- Format covered: the shorter General Test, in effect from 22 September 2023
- verifiedOn: 2026-11-13 (all facts below, unless marked otherwise)
- Analyst: xp-exam-pattern-analyst. All sources are ETS pages or PDFs. ets.org returned errors to the web-fetch tool, so pages were fetched with curl and read as text.

## Sources

| Key | Document | URL | Date |
|---|---|---|---|
| ets-structure | GRE General Test Structure | https://www.ets.org/gre/test-takers/general-test/prepare/test-structure.html | page as of 2026-11-13 ("Test sections and timing (beginning September 22, 2023)") |
| ets-bulletin | GRE Information Bulletin 2026–27 | https://www.ets.org/content/dam/ets-org/pdfs/gre/gre-info-bulletin.pdf | policies 2026-07-01 to 2027-06-30 |
| ets-verbal | Verbal Reasoning Overview | https://www.ets.org/gre/test-takers/general-test/prepare/content/verbal-reasoning.html | page as of 2026-11-13 |
| ets-quant | Quantitative Reasoning Overview | https://www.ets.org/gre/test-takers/general-test/prepare/content/quantitative-reasoning.html | page as of 2026-11-13 |
| ets-calc | GRE Guidelines to Using the On-screen Calculator | https://www.ets.org/content/dam/ets-org/pdfs/gre/on-screen-calculator-guidelines.pdf | undated PDF |
| ets-scoring | GRE General Test Scoring & Reporting (score users) | https://www.ets.org/gre/score-users/about/general-test/scoring.html | page as of 2026-11-13 |
| ets-understand | Understanding GRE General Test Scores | https://www.ets.org/gre/test-takers/general-test/scores/understand-scores.html | page as of 2026-11-13 |
| ets-interpreting | Interpreting Your GRE Scores: 2026–27 | https://www.ets.org/content/dam/ets-india/pdfs/gre/interpreting-gre-scores.pdf | 2026 |

## Pattern and timing

| Fact | Value | Source |
|---|---|---|
| Mode | Computer-delivered; at Prometric test centres or at home | ets-structure, ets-bulletin |
| Total time | "about 1 hour and 58 minutes" (bulletin: "Total testing time is 1 hour and 58 minutes"); five sections | ets-structure, ets-bulletin |
| Analytical Writing | 1 section, one "Analyze an Issue" task, 30 min | ets-structure |
| Verbal Reasoning | Section 1: 12 questions, 18 min. Section 2: 15 questions, 23 min | ets-structure |
| Quantitative Reasoning | Section 1: 12 questions, 21 min. Section 2: 15 questions, 26 min | ets-structure |
| Order | "The Analytical Writing section will always be first. The Verbal Reasoning and Quantitative Reasoning sections may appear in any order after the Analytical Writing section." | ets-structure |
| Breaks | None listed for the current format. The pre-2023 format had a 10-minute break after the third section | ets-structure |
| Unscored section | Listed only for the pre-2023 format ("an unidentified unscored section is included"). Not listed for the current format | ets-bulletin |
| Navigation | Inside a section: preview and review, "Mark" and "Review", skip and return, change answers | ets-structure |
| Retakes | Once every 21 days, up to five times in any continuous rolling 12-month period | ets-bulletin |
| Score availability / validity | Scores in the ETS account 8–10 days after the test; reportable for five years | ets.org/gre/test-takers/general-test/scores.html, ets-bulletin |

Before 22 Sep 2023 (stored for reference only, not modelled): AWA with two 30-min tasks (Issue and Argument), 2 × 20 Verbal questions (30 min each), 2 × 20 Quant questions (35 min each), plus an unscored section; about 3 h 45 min (ets-structure).

## Adaptivity (section level)

"The Verbal Reasoning and Quantitative Reasoning sections are section-level adaptive. The first section of each measure (i.e., Verbal and Quantitative) is of average difficulty. The difficulty level of the second section of each of the measures depends on your overall performance on the first section." Scoring "takes into consideration the total number of questions answered correctly across the two sections, as well as the difficulty level of the sections" (ets-structure). "Within each section, all questions contribute equally to the final score" (ets-understand).

pack.json: `paper.adaptivity = {kind: "section", routes: {v2: "v1", q2: "q1"}}`; v1 and q1 are marked `difficulty: "average"`, v2 and q2 `difficulty: "routed"`. ETS does not publish how many second-section difficulty levels there are or the routing thresholds. The runner's routing rule is ours to design (open question 1).

## Question types

### Verbal Reasoning (ets-verbal)
"About half of the measure requires you to read passages and answer questions on those passages. The other half requires you to read, interpret and complete existing sentences, groups of sentences or paragraphs."

| Type | Rules | qtype |
|---|---|---|
| Reading Comprehension: select one answer | "select one answer from among five answer choices" | `mcq-single` (5) inside `set` |
| RC: select one or more | "three answer choices with one to three correct answers ... you must select all the correct answers; there is no credit for partially correct answers" | `mcq-multi` (3), all-or-nothing |
| RC: select-in-passage | "select the sentence in the passage that meets a certain description"; in longer passages limited to one or two specified paragraphs; replaced by multiple choice on the paper test | **`select-sentence` (new, see schema proposal)** |
| RC passages | "each passage has anywhere from one to six questions"; most are one paragraph, one or two are several paragraphs; subjects: physical sciences, biological sciences, social sciences, business, arts and humanities, everyday topics | `set` |
| Text Completion | "Each passage is composed of one to five sentences, with one to three blanks." Two or three blanks: three choices per blank; one blank: five choices; one correct answer per blank; blanks are independent; "no credit for partially correct answers" | `multi-blank` |
| Sentence Equivalence | "a single sentence with one blank and six answer choices. Select two of the answer choices. There is no credit for partially correct answers." | `select-two` (6) |

### Quantitative Reasoning (ets-quant)
"Each question appears either independently as a discrete question or as part of a set of questions called a Data Interpretation set. All questions in a Data Interpretation set are based on the same data presented in tables, graphs or other displays of data."

| Type | Rules | qtype |
|---|---|---|
| Quantitative Comparison | Compare Quantity A and Quantity B. Fixed choices: "Quantity A is greater." / "Quantity B is greater." / "The two quantities are equal." / "The relationship cannot be determined from the information given." | `quant-comparison` |
| MC: select one | "select only one answer choice from a list of five choices" | `mcq-single` (5) |
| MC: select one or more | "select one or more answer choices from a list of choices. The question may or may not specify the number of choices to select." Select all the correct choices and only those | `mcq-multi` (variable k), all-or-nothing |
| Numeric Entry | "enter your answer as an integer or a decimal in a single answer box or as a fraction in two separate boxes — one for the numerator and one for the denominator"; round as instructed (e.g. 46.7 to the nearest integer is entered as 47) | `numeric` with `fractionBoxes` |
| Data Interpretation set | several questions sharing one data display | `set` |

### Quant content (ets-quant)
Arithmetic, Algebra, Geometry, Data Analysis (topic lists copied into `content/gre-q/syllabus.json`). "The ability to construct proofs is not tested." "Inferential statistics is not tested." The level is "generally no higher than a second course in algebra"; there is no trigonometry, calculus "or other higher-level mathematics".

### Analytical Writing
One "Analyze an Issue" task in 30 min (ets-structure). Scored on a 6-point holistic scale by a trained reader together with the e-rater® scoring engine (ets-understand). qtype `written`. The platform has no AWA content yet.

## Tools
- "an on-screen calculator for the Quantitative Reasoning section" (ets-structure). It is "a basic on-screen calculator" (ets-quant). Personal calculators are not permitted (ets-bulletin).
- Calculator behaviour (ets-calc): follows order of operations (1+2×4 = 9); parentheses; one memory location with MR, MC and M+; **Transfer Display** copies the display into a Numeric Entry question that has a single answer box; shows up to 8 digits, so a result over 99,999,999 shows ERROR; division by zero or the square root of a negative number shows ERROR.
- Scratch materials: at a test centre, scratch paper; at home, a whiteboard with an erasable marker, or one sheet of paper in a transparent sheet protector (ets-bulletin, at-home rules).
- No reference sheet.

## Marking and scores

| Fact | Value | Source |
|---|---|---|
| Raw score | "The raw score is the number of questions you answered correctly", converted to a scaled score by equating, which "accounts for minor variations in difficulty among the different test editions as well as the differences in difficulty introduced by the section-level adaptation" | ets-understand |
| Wrong answers | No penalty. This follows from "raw score = number correct". ETS does not state it in those words on these pages | derived from ets-understand |
| Verbal, Quant scales | 130–170, in 1-point increments | ets-scoring, ets-interpreting |
| AWA scale | 0–6, in half-point increments | ets-scoring, ets-interpreting |
| No Score | "If you have not answered at least one question within a measure, an NS (No Score) is reported for that measure" | ets-interpreting |
| Score comparison | Measures are scaled separately and should not be compared directly; use percentile ranks | ets-interpreting |
| Percentile basis (2026–27) | All test takers 1 Jul 2022 – 30 Jun 2025. Means: Verbal 151.39 (SD 8.43, n 788,021), Quant 157.62 (SD 9.90, n 790,864), AWA 3.46 (SD 0.85, n 785,720) | ets-interpreting |

Percentile tables ("GRE General Test Interpretive Data" PDF) are not captured yet (open question 3).

## Trademark
- Required notice: "GRE is a registered trademark of ETS. This product is not endorsed or approved by ETS." (ops/platform-plan.md section 6; agent definition)
- ETS's own line: "ETS, the ETS logo, GRE and E-RATER are registered trademarks of ETS in the United States and other countries." (ets-interpreting)
- Write "GRE®" on first prominent use. Never use ETS questions, POWERPREP® material or ETS logos. Product copy must not say "official".

## Weights (syllabus)
- `gre-v.rc` 0.50: ETS's own approximate figure ("about half"). Marked `estimated: false`, but it is an approximation.
- `gre-v.tc` 0.25 and `gre-v.se` 0.25: **estimated**. ETS gives no TC/SE split, so the other half is divided evenly.
- `gre-q.*` 0.25 each: **estimated**. ETS lists four content areas without shares.
- `practice.qtypeShare.numeric` 0.15: **estimated** (`qtypeShareEstimated: true`). ETS publishes no qtype counts.

## Schema proposals (smallest extensions)
1. **qtype `select-sentence`** (RC select-in-passage). Response = index of one sentence in the parent passage, optionally limited to listed paragraphs. Key = sentence index. Guessing floor = 1/number of selectable sentences. It is missing from `core/qtypes.js` and `tools/content-schema.js` (QTYPES); the content author needs it before writing GRE RC sets.
2. `paper.sections[].minutes`, `.difficulty` ("average" | "routed") and `.routedFrom`; `paper.adaptivity.routes` (the second section is routed from the first). `paper.order` (AWA first, the rest in any order).
3. `paper.qtypeRules` holds per-qtype exam rules (option counts, partial credit) so that renderers and item validators can enforce them. For example `mcq-multi` in Verbal must have exactly 3 options with 1–3 correct.
4. `scoring.scales[].step` (0.5 for AWA) and `scoring.noScore`.
5. `onboarding.target.perSection` (targets for Verbal and Quant separately).
6. `languages.examLanguages`: the languages the real exam is offered in, as distinct from what we ship.
7. `core/exam-packs.js` `check()` today accepts only the SAT-shaped `syllabus.subjects/sections`. The plan-shaped `syllabus: [{subject, bank, chapters}]` used here needs the validator extended (pack-developer). These packs are not registered anywhere, so nothing breaks today.

## Open questions
1. Routing: ETS does not publish how many second-section difficulty levels there are or the routing cut-offs. We must design our own (psychometrician), and label score estimates as estimates.
2. Numeric Entry equivalence: the pages read do not say whether unreduced fractions (e.g. 2/4 for 1/2) or equivalent decimals (2.50 for 2.5) are accepted. Older ETS guidance says equivalent forms are accepted and fractions need not be reduced, but that was **not re-verified** in a current document. Check the GRE Math Review / POWERPREP instructions before the `numeric` policy for GRE is fixed.
3. Percentile tables: capture "GRE General Test Interpretive Data" (ETS PDF, yearly, usually July) into `bands/` with its source.
4. Qtype mix per section (e.g. how many QC items appear in a 12-question Quant section) is not published by ETS. Our form blueprint will be an estimate.
5. AWA: whether we offer the Issue task (rubric scoring, `written`) at launch is a product decision.
6. Year-to-year changes to watch: the bulletin (each July), test-structure page, fee and retake policy, percentile basis years.
