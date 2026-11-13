# MPSC State Services Preliminary Examination (राज्य सेवा पूर्व परीक्षा): exam facts

This product is not affiliated with, endorsed by or connected to the Maharashtra Public Service Commission (MPSC). हे उत्पादन महाराष्ट्र लोकसेवा आयोगाशी (MPSC) संलग्न नाही किंवा आयोगाने त्यास मान्यता दिलेली नाही. Do not use the MPSC logo or the Government of Maharashtra emblem, and never call the product "official".

- Pack: `mpsc-pre` (`packs/mpsc-pre/pack.json`, status `hidden`); banks `gs`, `mh-gs`, `ca` (Paper I) and `csat` (Paper II, including the MPSC-only chapter `csat.language`)
- verifiedOn: 2026-11-13
- **Source caveat.** mpsc.gov.in is a script-only single-page app. Its pages and PDFs could not be read with the tools available, and calling its JSON API directly was blocked as unauthorised access. The MPSC documents below are therefore read from **third-party mirrors** of MPSC PDFs. These are identifiable by MPSC letterhead, reference number and signatory, or by the Word title and creation date, and are marked `mirror: true` in pack.json. Facts with no MPSC document behind them are marked `secondary: true`. **No MPSC fact here has been checked on mpsc.gov.in itself.** A human with a browser should confirm each row marked "mirror" or "secondary" before the pack leaves `hidden`.

## Sources

| Key | Document | URL | Date | Kind |
|---|---|---|---|---|
| mpsc-scheme-2022 | MPSC "State Services (Preliminary) Examination" scheme and syllabus plus Main scheme (English). PDF title "syllabus of State Services Main - English - final" | https://adexams.com/wp-content/uploads/2022/12/stateservicesprelimsmainssyllabus2023-english-1.pdf | created 2022-07-21 (MPSC published the Main scheme on 21 Jul 2022, per mpsc-corrigendum-2026-01-30) | mirror |
| mpsc-prelims-syllabus-2022-11 | "MPSC State Services (Preliminary) Examination" scheme and syllabus. PDF title "State Services _Pre_ revise" | https://blogmedia.testbook.com/blog/wp-content/uploads/2022/11/mpsc-prelims-syllabus-1-3c94250f.pdf | created 2022-11-24 | mirror (unverified origin) |
| mpsc-notice-2026-06-25 | MPSC press note क्रमांक एमआयएस-०१२२/प्र.क्र.३५/२०२६/३१, "सन २०२७ पासून राज्य सेवा मुख्य परीक्षेमधील वैकल्पिक विषय वगळण्याबाबत", signed Sarita Bandekar-Deshmukh, Controller of Examinations | https://cdn.testbook.com/1782454254089-11e14006-6f23-48dd-9550-510ed5969cf6.pdf/1782454255.pdf | 2026-06-25 | mirror |
| mpsc-corrigendum-2026-01-30 | MPSC शुद्धीपत्रक क्रमांक १४७७/रासेपू/९००७/१५ | https://cdn.testbook.com/1769845127533-364d34e0-cd8c-4d47-bfff-93817db07d96%20%281%29.pdf/1769845130.pdf | 2026-01-30 | mirror |
| sec-mpsc-pattern | Testbook, MPSC Rajyaseva syllabus and exam pattern | https://testbook.com/mpsc-state-service/syllabus-exam-pattern | fetched 2026-11-13 | secondary |
| sec-mpsc-2026 | Physics Wallah, MPSC Rajyaseva 2026 | https://www.pw.live/state-psc/exams/mpsc-rajyaseva-2026 | fetched 2026-11-13 | secondary |

## Current pattern (2026 cycle)

| Fact | Value | Source | Status |
|---|---|---|---|
| Exam context | State Services is one of the services filled through the **Maharashtra Gazetted Civil Services Combined Examination** (महाराष्ट्र राजपत्रित नागरी सेवा संयुक्त परीक्षा). Prelims is the combined preliminary examination | mpsc-corrigendum-2026-01-30 | mirror |
| Papers | Paper I: 200 marks, two hours, degree standard, objective. Paper II: 200 marks, two hours, objective; topics 1–5 degree level, topic 6 Class X level, topic 7 Class X/XII level | mpsc-scheme-2022 | mirror |
| Medium | Marathi & English (both papers) | mpsc-scheme-2022 | mirror |
| Paper II status | Labelled "(Qualifying)" in the July 2022 scheme but "(compulsory)" in the November 2022 scheme | mpsc-scheme-2022 vs mpsc-prelims-syllabus-2022-11 | **conflict** |
| Paper II qualifying mark | 33% (66/200) | sec-mpsc-pattern, sec-mpsc-2026 | secondary |
| Both papers mandatory | "a candidate will not be considered for evaluation in case he / she does not appear in both the Papers" (July text); "will be disqualified" (Nov text) | mpsc-scheme-2022, mpsc-prelims-syllabus-2022-11 | mirror |
| Questions | Paper I 100, Paper II 80 | sec-mpsc-pattern (one other secondary page says 100 per paper) | secondary, **conflict** |
| Marks per question | 2 (Paper I), 2.5 (Paper II), derived from counts and totals | derived | secondary |
| Negative marking | One quarter (25%) of the question's marks per wrong answer. One secondary page also says one third. Decision-making questions in Paper II reported to carry no negative marking | sec-mpsc-pattern, sec-mpsc-2026 | secondary, **conflict** |
| Options | 4 per question (assumed, as in UPSC) | none | estimate |
| Mode | Pen and paper, OMR | secondary | secondary |
| Calculator | No rule found; assumed not allowed | none | estimate |
| 2026 dates | Prelims 31 May 2026 under advertisement 132/2025 (87 posts, later revised); Main (from 3 Oct 2026) reported postponed | sec-mpsc-2026 | secondary |

pack.json marking (`mpsc-gs1` +2/−0.5/0, `mpsc-csat` +2.5/−0.625/0 with the decision-making exception) is entirely `secondary: true`.

## Syllabus (mpsc-scheme-2022, July 2022 English text)

**Paper I (200 marks)**
1. Current events of state, national and international importance. → `ca.maharashtra` + four national/international `ca` chapters
2. History of India and Indian National Movement with some weightage to Maharashtra. (Nov 2022 text: "History of India (with special reference to Maharashtra) and Indian National Movement.") → `gs.history` + `mh-gs.history`
3. Maharashtra, India and World Geography - Physical, Social, Economic Geography of Maharashtra, India and the World. → `gs.geography` + `mh-gs.geography`
4. India and Maharashtra - Polity and Governance - Constitution, Political System, Panchayati Raj, Urban Governance, Public Policy, Rights issues, etc. → `gs.polity` + `mh-gs.polity`
5. Economic and Social Development - Sustainable Development, Poverty, Inclusion, Demographics, Social Sector initiatives, etc. → `gs.economy`
6. General issues on Environmental Ecology, Bio-diversity and Climate Change - that do not require subject specialisation. → `gs.environment`
7. General Science. → `gs.science`

**Paper II (200 marks)**
(1) Comprehension (2) Interpersonal skills including communication skills (3) Logical reasoning and analytical ability (4) Decision-making and problem-solving (5) General mental ability (6) Basic numeracy (Class X), Data interpretation (charts, graphs, tables, data sufficiency, Class X) (7) **Marathi and English Language Comprehension skills (Class X/XII level)**.
Note 1: item 7 is "tested through passages from Marathi and English language without providing cross translation thereof in the question paper." Note 2: multiple choice, objective type.

### Can MPSC reuse the UPSC `csat` bank?
Partly. Items 1–6 match UPSC Paper II word for word, so MPSC reuses `csat.*`. Item 7 has no UPSC counterpart and is the new chapter `csat.language` (topics `marathi-comprehension`, `english-comprehension`), weighted only for `mpsc-pre`. Two catches:
- MPSC sets Paper II in Marathi and English, so `csat` items for MPSC need reviewed Marathi translations. Item 7 passages must **not** be translated (`content.mr` only for Marathi passages, `content.en` only for English ones).
- The decision-making no-penalty rule (if confirmed) is an MPSC marking rule, not an item property. It needs per-pack marking by chapter (schema proposal 2).

Paper I mirrors UPSC Paper I but adds Maharashtra to items 1–4. The national parts reuse `gs` and `ca`, and the Maharashtra parts are in the new bank `mh-gs` (history, geography, polity/urban governance) and in `ca.maharashtra`.

## Announced changes (with dates)

| Date | Change | Applies to | Source | Status |
|---|---|---|---|---|
| 2022-06-24 / 2022-07-21 | Main becomes descriptive (UPSC-like, 9 papers incl. two optional papers; 1750 + interview 275 = 2025 marks) | Main from 2025 (the 2026-01-30 corrigendum confirms "सन २०२५ पासून पारंपारिक/वर्णनात्मक स्वरुपात") | mpsc-scheme-2022, mpsc-corrigendum-2026-01-30 | mirror |
| **2026-06-25** | **Optional subjects removed from State Services Main from the 2027 exam.** Main = 7 compulsory papers: Marathi 300 and English 300 (qualifying, 25%), Essay 250, GS 1–4 at 250 each; written 1250 + interview 275 = 1525. Forest Service, engineering, agriculture and other mains are unchanged | Main 2027 onward | mpsc-notice-2026-06-25 | mirror |
| reported 2026 | Prelims to move to an online computer-based test, possibly two or more times a year, from 2027, with normalisation across shifts | Prelims 2027? | sec-mpsc-pattern and other secondary sites | **secondary, unverified**: not in the 2026-06-25 note |

The 2026-06-25 note does **not** change the Prelims. Variant `current` is the default. Variant `2027` records the announced Main change and the unverified CBT report, and does not alter the Prelims model.

## Weights (all estimated: MPSC publishes none)
- **Paper I**, method `mpsc-gs1-syllabus-share`: each official item = 1/7. Items that name Maharashtra are split by analyst judgement: history 3/4 `gs` + 1/4 `mh-gs` ("some weightage"); geography 2/3 + 1/3 (three regions named); polity 0.6 + 0.4 ("India and Maharashtra", plus urban governance); current events 1/3 `ca.maharashtra` + 2/3 over four other `ca` chapters. Result: gs.history 0.107, gs.geography 0.095, gs.polity 0.086, gs.economy/environment/science 0.143 each, mh-gs.history 0.036, mh-gs.geography 0.048, mh-gs.polity 0.057, ca.maharashtra 0.048, other ca 0.024 each.
- **Paper II**, method `mpsc-csat-syllabus-share`: the UPSC 2026 count for items 1–6 scaled to 6/7, plus `csat.language` 1/7 (0.143). No MPSC booklet has been analysed.

## Schema notes / proposals
1. `examContext` (the combined examination) and `facts.officialSourceGap: true`: the pack is not to go live while this flag is set.
2. **Per-chapter marking override**: MPSC's reported "no negative marking for decision-making questions" needs `marking.<scheme>.exceptions` keyed by chapter (e.g. `{"csat.decision-making": {"wrong": 0}}`). It is currently free text in `mpsc-csat.exceptions`, so the scoring code must not read it until it is made structured.
3. **No-translation items**: `csat.language` items must carry exactly one language. Proposal: item flag `content.noTranslate: true` (tools/content-schema.js), so that the bilingual toggle hides the switch for that item.
4. Same `qualifying` / `passChip` / `displayMin` fields as `upsc-pre`.

## Open questions (for a human with browser access to mpsc.gov.in / mpsconline.gov.in)
1. Download the current advertisement for the Maharashtra Gazetted Civil Services Combined Preliminary Examination (2025 cycle advt 132/2025 or later) and its scheme of examination. Confirm the number of questions per paper, marks per question, the negative-marking fraction, the decision-making exception, the Paper II qualifying percentage and the OMR or CBT mode. Update `marking`, `scoring.qualifying` and `paper.sections[].count`, and drop the `secondary` flags.
2. Resolve the "(Qualifying)" vs "(compulsory)" label for Paper II and the two History wordings: which scheme is current?
3. Is there an official MPSC notice on CBT prelims from 2027? If so, add a `2027` Prelims variant with mode `cbt` and normalisation.
4. Weights: count MPSC's published Paper I and II booklets (2023–2026) to replace the 1/7 split and the borrowed UPSC CSAT shares. In particular, check how many Paper II items are Marathi or English comprehension, and whether Maharashtra economy questions appear (no `mh-gs.economy` chapter exists, because item 5 does not name Maharashtra).
5. Cut-offs are per cadre and category. Capture them with sources if the estimate card is to show a band.
6. Marathi UI and content are planned for Phase 5 (ops/platform-plan.md). The pack lists `mr` in `languages.ui/content` as the target, and no Marathi content exists yet.
