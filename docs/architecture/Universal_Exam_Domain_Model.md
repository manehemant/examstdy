# Universal Exam Domain Model

Revision 2 of the architecture study. This document supersedes the catalogue parts of revision 1, which treated SATPrep as an SAT product with a few added exams.

This document sets out the domain model for SATPrep as a **universal exam preparation and practice platform**. A student registers once, enrols in one or more exams, sees each exam's own syllabus, practises, and has performance recorded per exam without the exams' progress mixing.

It is the parent document for:
- [Exam_Catalogue_and_Syllabus_Architecture.md](Exam_Catalogue_and_Syllabus_Architecture.md): the catalogue and syllabus model in detail, with physical tables and exam examples.
- [Universal_Practice_Engine_Architecture.md](Universal_Practice_Engine_Architecture.md): sessions, attempts, scoring and performance.

The revised [Existing_vs_Proposed_Database_Mapping.md](Existing_vs_Proposed_Database_Mapping.md), [Data_Normalization_Analysis.md](Data_Normalization_Analysis.md), [Database_ERD.md](Database_ERD.md) and [Application_Database_Migration_Plan.md](Application_Database_Migration_Plan.md) apply this model.

**Status: design for approval.** No application code, migration, localStorage structure or Supabase data was changed. No SQL was run. DDL fragments in these documents are illustrative.

## 1. What the code supports today

The product vision is broader than the code. The model must fit both, so the starting point is stated plainly. Facts come from `master` at `361e6b5`.

| Category | Exams named in the vision | In the repository | Status |
|---|---|---|---|
| International | SAT, PSAT | `packs/sat` (`pack.json`, `pack.js`, `scoring.js`, `manifest.json`); about 45k items in `data/v4` | **Live.** Only live pack (`public.packs` seed in `20261113000001_platform.sql`) |
| International | GRE | `packs/gre/pack.json`; banks `gre-v` (56 items), `gre-q` (72 items) | **Hidden.** Pack defined, content draft (0 approved) |
| International | ACT, GMAT, IELTS, TOEFL | nothing | **Not started** |
| Government / civil services | UPSC CSE (Prelims) | `packs/upsc-pre`; banks `gs` (54), `csat` (69), `ca` (0) | **Hidden**, draft content |
| Government / civil services | MPSC (Combined Prelims) | `packs/mpsc-pre`; bank `mh-gs` (0) | **Hidden**, no content |
| Government / civil services | SSC and other national or state exams | nothing | **Not started** |
| Entrance (not in the vision's list, but in the repo) | JEE Main, JEE Advanced, NEET | `packs/jee-main`, `jee-adv`, `neet`; banks `phy` (72), `chem` (63), `math-in` (78), `bio` (60) | **Hidden**, draft content |
| School | CBSE, ICSE, Class 6-12 | nothing. `content/phy/syllabus.json` records NCERT chapter references (`ncert`, `class: 11`), which a CBSE syllabus would reuse | **Not started** |
| Olympiad | Maths, Science, English, reasoning | nothing | **Not started** |

Item counts are lines in `content/<bank>/*.jsonl` on `master`; `review.status` is `draft` for all of them.

**Assumption A1.** The brief lists "MPSE". I read it as MPSC (Maharashtra Public Service Commission), because `packs/mpsc-pre` exists. If another commission was meant (for example MPPSC, Madhya Pradesh), the model is the same and only catalogue rows differ.

## 2. The central finding: the pack is three things at once

`core/exam-packs.js` and `packs/<id>/pack.json` define an **exam pack**. Reading the seven `pack.json` files shows one pack carrying three different responsibilities:

| Responsibility | Fields in `pack.json` | What it really is |
|---|---|---|
| **Business identity of an exam** | `names`, `trademark`, `exam.conductingBody`, `audience`, `variants[].dates`, `paper`, `marking`, `scoring`, `examContext` (MPSC) | Facts about an exam set by an outside authority: what it is, who runs it, when, its pattern and its scoring |
| **Content delivery bundle** | `syllabus[].bank`, `keys.prefix`, `manifest.json`, `status`, `languages.content` | Which question banks ship, in which languages, under which localStorage namespace and entitlement |
| **Product UI configuration** | `onboarding`, `practice`, `levels`, `irt`, `dashboard` | How SATPrep presents and coaches the exam |

The overload already causes friction:

1. **"Variant" means two unrelated things.** In `packs/sat/pack.json`, `variants` are different tests (`psat89`, `psat`, `sat`), each with its own score scale. In `packs/jee-adv/pack.json` and `packs/upsc-pre/pack.json`, `variants` are exam years (`2026`, `2025`; `2027`, `2026`), each with its own dates and paper pattern. `public.enrolments.variant` stores either meaning in one column.
2. **The pack is a stage, not an exam.** `upsc-pre` covers only the Preliminary stage of the Civil Services Examination. `mpsc-pre` covers a combined prelims that feeds several service-wise Main exams (its `examContext`). The business exam is bigger than the pack.
3. **"Stage" means the student, not the exam.** `enrolments.stage` and `pack.json` `onboarding.stage` hold the learner's situation (`class11`, `dropper`, `first-attempt`, `working`). An exam stage (Prelims, Mains) has no home at all.
4. **`pack.json` has no common shape yet.** SAT's syllabus is `{subjects, sections}`. NEET and JEE Advanced use `{banks, subjects, sections, bands, ...}`. GRE, UPSC and MPSC use a list of `{subject, bank, paper, chapters}`. JEE Advanced puts its sections under `variants[].papers`. `ops/backlog.md` E1.8 already records the need to generalise `EXAM_PACKS.check()` and `views()`.

The brief says: "do not equate a content pack with an examination's business identity". The model therefore splits the pack into its three parts. Business identity becomes catalogue tables. Content delivery stays as `packs`. UI configuration stays in `pack.json`, out of the database.

## 3. Design principles

1. **Three layers, joined by narrow links.**
   - The **exam catalogue** says what exists in the world.
   - The **content layer** says what SATPrep has written.
   - The **learner layer** says what a student did.
   - None of them copies another's facts.
2. **Two classification trees, not one.**
   - A **content taxonomy** is owned by the content team. It is stable, and questions are classified against it.
   - An **exam syllabus** is published by the exam authority. It is versioned and effective-dated, and students see it.
   - A mapping joins the two. This is what lets one physics question serve JEE Main, NEET, a CBSE Class 11 chapter and an Olympiad without being copied.
3. **No forced hierarchy.**
   - The exam pattern is `exam version → stage → paper → section`. Each level has a default row when an exam doesn't use it.
   - The syllabus is a typed tree of any depth (subject, unit, chapter, topic, subtopic, domain, skill, area). Each exam uses the node types its authority uses.
4. **Configuration and data, not code.** A new exam is a new set of catalogue rows plus a pack. No table changes and no new code paths, unless the exam needs a question type or scoring model the engine doesn't have.
5. **Git stays the source of truth for content and exam facts.**
   - Today every exam fact in `pack.json` carries `source` and `verifiedOn`, and every item carries a review log.
   - The build (`tools/build-content.js`, `build-bank.js`) generates the catalogue rows. A service-role loader upserts them. Clients never write the catalogue.
6. **Exam-neutral facts and exam-specific facts are stored apart.**
   - Exam-neutral: whether an answer was right, which skill the question tests, and the spaced-review state of a question.
   - Exam-specific: marks under a marking scheme, a scaled score, a qualifying result, and a study plan.
7. **Keep what works.**
   - The consent, contact, link, report and retention model is unchanged.
   - Offline-first, the consent gate (`can_sync`) and the localStorage namespaces (`sat-prep-*`, `xp.<pack>.*`, `xp.<bank>.*`) are unchanged.

## 4. Conceptual model

```mermaid
flowchart TB
    subgraph CAT["Exam catalogue (facts about the world; generated from pack.json)"]
        direction TB
        CATG[Exam category<br/>School · Olympiad · Government · International]
        AUTH[Exam authority<br/>CBSE · CISCE · UPSC · NTA · College Board · ETS]
        EXAM[Exam<br/>business identity, may have a parent family]
        VER[Exam version<br/>year, cycle or academic year]
        STG[Stage → Paper → Section<br/>the pattern of a version]
        SYLV[Syllabus version<br/>effective dates]
        SYLN[Syllabus nodes<br/>typed tree]
        SCH[Marking schemes · Scales · Bands<br/>Qualifying rules]
        CATG --> EXAM
        AUTH --> EXAM
        EXAM --> VER
        VER --> STG
        VER --> SYLV
        SYLV --> SYLN
        VER --> SCH
        STG -. draws from .-> SYLN
    end

    subgraph CON["Content (what SATPrep wrote; git → static files)"]
        direction TB
        BANK[Question bank]
        TAX[Content taxonomy nodes<br/>bank.chapter.topic]
        Q[Question registry<br/>id, rev, qtype, difficulty]
        PACK[Content pack<br/>delivery and entitlement unit]
        FORM[Assessment forms<br/>fixed papers: mocks, PYQ-style]
        BANK --> TAX
        TAX --> Q
        PACK --> BANK
        FORM --> Q
    end

    subgraph LRN["Learner (per student; RLS own rows)"]
        direction TB
        STU[Student profile]
        ENR[Enrolment<br/>student × exam, current version]
        SES[Practice session<br/>practice · review · mock · PYQ · adaptive]
        ATT[Question attempts]
        PERF[Performance aggregates<br/>and score estimates]
        STU --> ENR
        ENR --> SES
        SES --> ATT
        ATT --> PERF
    end

    SYLN <-->|exam syllabus mapping| TAX
    PACK -->|serves| EXAM
    ENR --> EXAM
    ENR --> VER
    ATT --> Q
    SES --> FORM
```

## 5. Entities and their meaning

### 5.1 Exam catalogue

| Entity | Meaning | Example rows | Decision |
|---|---|---|---|
| `exam_categories` | Browsing taxonomy, a tree | School › Board exams; Government › Civil services; International › Admissions; Olympiad › Mathematics | **Accept.** The vision needs category browsing; a tree allows subcategories without schema change |
| `exam_authorities` | The body that sets or conducts an exam, with jurisdiction | CBSE (IN); CISCE (IN, conducts ICSE and ISC); UPSC (IN); MPSC (IN-MH); NTA (IN); College Board (US); ETS (US) | **Accept.** Needed for "authority", "board", "country and jurisdiction", and for trademark notices (`pack.json` `trademark`) |
| `exams` | The **business identity** students enrol in. Stable across years. Optional `parent_exam_id` makes families | `sat` (in the `sat-suite` family), `upsc-cse`, `cbse-class-10`, `jee-main` | **Accept.** The enrolment target. Not a pack |
| `exam_relationships` | How exams relate | JEE Main *qualifies for* JEE Advanced; MPSC Combined Prelims *qualifies for* State Services Main | **Accept (light).** Needed by MPSC's `examContext` and by the JEE pair |
| `exam_versions` | One cycle or edition: exam year, academic year, pattern, effective dates, official or provisional | `upsc-cse 2027` (pattern carried over from 2026, per `packs/upsc-pre/pack.json`); `cbse-class-10 2026-27`; `jee-adv 2026` | **Accept.** Absorbs the "year" meaning of today's `variants` |
| `exam_events` | Dated milestones of a version | notification, applications close, exam window, session 1 and 2 (JEE Main `exam.sessions`) | **Accept (light).** Drives the countdown and the exam-date default |
| `exam_stages` | Stages of a version | Prelims, Mains, Interview; a single default stage for one-stage exams | **Accept**, with a default row |
| `exam_papers` | A separately timed sitting within a stage | UPSC GS Paper I and CSAT; JEE Advanced Paper 1 and 2; IELTS Listening, Reading, Writing, Speaking | **Accept** |
| `exam_sections` | A scored part of a paper, with count, time, question types, marking and adaptivity | JEE Advanced `p1-math-s1` to `s4`; GRE `v1` and `v2` (routed); SAT R&W Module 1 and 2 | **Accept**, with a default row per paper |
| `syllabus_versions` | An authority's syllabus document, effective-dated, shared by many exam versions | UPSC Prelims syllabus (unchanged across years); CBSE Class 10 Mathematics 2026-27 | **Accept** |
| `syllabus_nodes` | A typed tree of any depth inside a syllabus version | Subject › Chapter › Topic (CBSE); Section › Domain › Skill (SAT); Paper area › Subject › Topic (UPSC) | **Accept.** Replaces fixed `chapters` and `topics` on the exam side |
| `exam_syllabus_mappings` | Links a syllabus node to the content taxonomy nodes that cover it | CBSE 11 "Motion in a Plane" → `phy.kinematics.projectile` (and others); NEET Physics Unit 2 → the same topic | **Accept.** The bridge that avoids copying questions |
| `exam_section_syllabus` | Which syllabus subtrees a section draws from | NEET section `phy` → Physics; UPSC `gs1` → History … Science, plus Current Events | **Accept** |
| `marking_schemes` | Marks per outcome, negative marking, partial-credit rules | `neet-mcq` (+4 / −1 / 0); `jadv-multi-2` (partial ladder); `upsc-gs1` (+2 / −0.6667) | **Accept** |
| `score_scales`, `score_bands`, `qualifying_rules`, `scoring_models` | How raw results become reported scores, bands and pass or fail | SAT 200-800; GRE 130-170 by IRT; IELTS bands 0-9 in halves; CSAT qualifying at 33% | **Accept** (detail in the practice engine document) |

### 5.2 Content

| Entity | Meaning | Decision |
|---|---|---|
| `subjects` | A small reference list of disciplines (Physics, Mathematics, English, History, Reasoning) for browsing and cross-exam reports | **Accept (reference only).** Today "subject" is overloaded: bank (`phy`), paper (`gs1`), section (`rw`). This gives it one meaning |
| `banks` (exists) | A question source (`content/<bank>/`), with its own ID space and `ids.lock` | **Keep.** No longer read as "subject" |
| `taxonomy_nodes` | The content team's classification tree inside a bank. IDs are today's chapter and topic IDs (`phy.kinematics`, `phy.kinematics.projectile`; SAT topics keep their legacy IDs) | **Accept.** Replaces revision 1's `chapters` and `topics` |
| `questions` | Registry only: ID, bank, primary taxonomy node, qtype, set parent, revision, status, difficulty, IRT, provenance kind. No stems, options or explanations | **Keep** (from revision 1), extended |
| `question_taxonomy` | Primary topic plus `syllabus.alsoIn` topics (`content/SCHEMA.md`) | **Accept** |
| `question_revisions` | Each `rev` with its `resetProgress` flag and the release that shipped it | **Accept (light).** Revision 1 rejected it. It's needed because review state and analytics must ignore attempts made before a progress reset (`rr` in the format 4 chunk) |
| `question_languages` | Approved translations per question, with the item `rev` they were translated from (`content.<lang>.tr`) | **Accept.** Needed to filter practice by language and to spot stale translations |
| `question_types` | Lookup of the 12 qtypes in `content/SCHEMA.md` and `core/qtypes.js` | **Accept (reference)** |
| `question_pack_levels` | The item's `packs` map: which packs ship it and at what level | **Keep** (from revision 1) |
| `packs` (exists) | The content delivery, entitlement and localStorage namespace unit | **Keep.** No longer the exam identity |
| `pack_banks`, `pack_exams` | Which banks a pack ships; which exams, and optionally which stage, a pack serves | **Accept** |
| `assessment_forms`, `assessment_form_items` | Fixed, pre-assembled papers: shared mocks and previous-paper-style forms (`ops/platform-plan.md` section 3, `forms/<pack>/<formId>.json`) | **Accept.** Revision 1 rejected `mock_tests` because SAT assembles tests per student. The platform plan adds fixed forms for other packs, and previous-paper practice needs them |
| `content_releases` | A published build of a pack (manifest version, release number) | **Keep** |

### 5.3 Learner

| Entity | Meaning | Decision |
|---|---|---|
| `profiles` (exists) | The student account | **Keep** |
| `enrolments` (exists) | Student × **exam** (not pack), with the current exam version, the stage focus, the learner's situation, the exam date, target and status | **Keep and extend.** Today it is keyed by pack. See section 7 |
| `practice_sessions` | **One engine** for every practice mode: topic, chapter, subject, mixed, difficulty, weak-spot review, plan task, previous-paper form, mock, adaptive test | **Accept.** Merges revision 1's `practice_sessions` and `test_attempts` |
| `session_sections` | The timed and scored parts of a session (a mock's sections or modules, with routing and timing) | **Accept.** Replaces revision 1's `test_modules` |
| `question_attempts` | One question presented in a session, with an exam-neutral outcome and exam-specific marks | **Keep**, extended |
| `review_items` | The spaced-review queue per student and question. It is exam-neutral, like today's bank-scoped `xp.<bank>.mistakes` | **Keep** |
| `enrolment_topic_performance` | Maintained counters per enrolment and taxonomy node | **Accept.** Replaces revision 1's `student_topic_performance`, now scoped per exam |
| `score_estimates` | Scores, marks, bands and qualifying results per session and scale | **Keep**, extended |
| Activity, levels, goals, plan, badges | As in revision 1, with `pack_id` replaced by `enrolment_id` where the data is per exam | **Keep** (adjusted) |

## 6. Rules that make the model work

| # | Rule | Why |
|---|---|---|
| R-1 | **A question is classified once**, against the content taxonomy. It is never copied per exam | The brief: "Do not duplicate the same question merely because it is used by different examinations" |
| R-2 | **A question is eligible for an exam version** only if (a) it is shipped by a pack that serves that exam (`question_pack_levels` × `pack_exams`), **and** (b) its taxonomy node maps into that version's syllabus (`exam_syllabus_mappings`) | (a) is the curated, reviewed inclusion that items carry today (`packs` in the item). (b) is the official scope check, which `tools/validate-content.js` already enforces through each topic's `"in"` list. Both conditions exist today; the database states them |
| R-3 | **Every session belongs to one enrolment.** Every attempt belongs to one session | Exam context is always known, so progress never mixes |
| R-4 | **The outcome is exam-neutral; marks are exam-specific.** `outcome` (correct, incorrect, partial, unattempted, ungraded) and `score_fraction` describe the answer. `marks_awarded` with its `marking_scheme_id` describes the result under an exam's rules | One answer can be +4 under NEET and +3 under JEE Advanced. Recomputing under a corrected scheme stays possible |
| R-5 | **Performance is counted per enrolment and taxonomy node**, then rolled up to syllabus nodes through the mapping, in views | Taxonomy IDs are stable across syllabus versions. When CBSE publishes 2027-28 chapters, history still rolls up, with no re-keying |
| R-6 | **Learning state about a question is per student**, not per exam: the review queue and "seen" | It matches today's bank-scoped `xp.<bank>.seen` and `xp.<bank>.mistakes` ("a JEE+NEET student never re-sees a physics item", `ops/platform-plan.md` section 4). Lists are filtered by R-2 for display |
| R-7 | **Every catalogue default row is explicit.** A one-stage exam has a stage row and a one-section paper has a section row, flagged `is_default` | Foreign keys stay non-null and queries have one shape |
| R-8 | **Snapshots for history.** An attempt stores the question revision, the taxonomy node at answer time, the IRT parameters used and the marking scheme used | Reclassification, recalibration and corrected answer keys must not rewrite history |
| R-9 | **Scoring runs on the client** (`core/scoring.js`, `packs/<id>/scoring.js`). The database stores definitions (for validation and reports) and results (with the definition IDs used) | No rule duplication in SQL. The same reasoning as revision 1's Q4 |

## 7. How the model fits the existing application

### 7.1 Where today's artefacts go

| Today | Universal model | Change for existing users |
|---|---|---|
| `public.packs` (`sat` live; others not seeded) | `packs`, now a content bundle, plus `pack_exams` | None |
| `public.banks` (`sat-r`, `sat-w`, `sat-m`) | `banks`, plus `taxonomy_nodes` per bank | None |
| `pack.json` `names`, `trademark`, `audience`, `exam.conductingBody` | `exams`, `exam_authorities` | None (catalogue rows) |
| SAT `variants` (`psat89`, `psat`, `sat`) | **Three exams** in the `sat-suite` family: `psat-8-9`, `psat-nmsqt` (which also covers PSAT 10, as the variant does today), `sat`. All are served by pack `sat` | `enrolments.variant` maps 1:1 (see the migration plan) |
| JEE Advanced, UPSC and MPSC `variants` (years) | `exam_versions` | None (hidden packs, no students) |
| `pack.json` `paper` and `variants[].papers` | `exam_stages`, `exam_papers`, `exam_sections` | None |
| `pack.json` `marking` | `marking_schemes` | None |
| `pack.json` `scoring` (`model`, `scales`, `qualifying`, `bands`) | `scoring_models`, `score_scales`, `score_bands`, `qualifying_rules` | None |
| `pack.json` `syllabus` (exam view: subjects, chapters, weights, bands) | `syllabus_versions`, `syllabus_nodes`, `exam_section_syllabus`, `exam_syllabus_mappings` | None |
| `content/<bank>/syllabus.json` (chapters and topics, the `in` lists, `refs`, `ncert`, `class`) | `taxonomy_nodes`; the `in` lists and `refs` seed `exam_syllabus_mappings` | None |
| Item `packs`, `syllabus.topic` and `alsoIn`, `rev`, `revisions`, `content.<lang>.tr` | `question_pack_levels`, `question_taxonomy`, `question_revisions`, `question_languages` | None |
| `pack.json` `onboarding`, `practice`, `levels`, `irt`, `dashboard`, `keys` | **Stay in `pack.json`.** They are UI and coaching configuration, read by `EXAM_PACKS.views()` and never queried in SQL | None |
| `enrolments (user_id, pack_id, variant, stage, …)` | `enrolments (id, user_id, exam_id, exam_version_id, exam_stage_id, learner_stage, …)`. `pack_id` is kept during the transition | Additive; `set_enrolment()` keeps its signature (see the migration plan) |
| `profiles.active_pack` | `profiles.active_enrolment_id`; `active_pack` is kept until clients move | Additive |
| localStorage `sat-prep-*`, `xp.<pack>.*`, `xp.<bank>.*` | Unchanged. The pack stays the **device namespace**, and the bank stays the namespace for seen items and mistakes | None |

### 7.2 What stays in code and what moves to the database

The database gets what it needs for **referential integrity, validation, reporting, entitlement and catalogue browsing**. Presentation and coaching rules stay in `pack.json` and the JavaScript engines.

| In the database (catalogue) | In `pack.json` / code only |
|---|---|
| Exam identity, authority, category, jurisdiction, languages, audience age | Onboarding questions and level priors (`onboarding`) |
| Versions, events, stages, papers, sections, counts, minutes, allowed qtypes | Practice set lengths and difficulty menus (`practice`) |
| Syllabus nodes, weights, mappings | Dashboard series, colours, chart scale and thresholds (`dashboard`) |
| Marking schemes, scales, bands, qualifying rules | IRT priors and guessing floors (`irt`, `packs/<id>/scoring.js`) |
| Question registry and eligibility | Question text, options, explanations, figures (static chunks) |

### 7.3 The student journey, entity by entity

| Step in the brief | Entities | Today |
|---|---|---|
| 1. Register once | `auth.users`, `profiles`, consent tables | Implemented (`account.js`, Edge `account`) |
| 2. Create a profile | `profiles` (birth year, country, grade, timezone, locale) | Implemented, except `locale` (always null) |
| 3. Select one or more exams | `exams` filtered by `exam_categories`, jurisdiction and audience age | **Not implemented.** The pack switcher is E1.8 |
| 4. Enrol | `enrolments` via `set_enrolment()` | RPC exists; no caller (`backend.js`: "nothing in the app calls them yet") |
| 5. See the exam's syllabus | `exam_versions` → `syllabus_versions` → `syllabus_nodes` | SAT only, from `pack.json` through `EXAM_PACKS.views()` |
| 6. Choose a subject, chapter or topic | `syllabus_nodes` (any level) → `exam_syllabus_mappings` → taxonomy → eligible questions | SAT topic and section selection (`startSection()` in `script.js`) |
| 7. Start a session | `practice_sessions` (mode, scope, enrolment) | In memory only (`beginSet()`) |
| 8. Answer | `question_attempts` | Aggregates only (`handleSubmit()`) |
| 9. Feedback and explanation | Static content; `question_attempts.hinted` | Implemented (static) |
| 10. Record performance | `enrolment_topic_performance`, `score_estimates`, activity tables | localStorage plus the `progress` JSONB mirror |
| 11. Practise again or switch exam | New session; `profiles.active_enrolment_id` | **Not implemented** (one pack, `EXAM_PACKS.ACTIVE = "sat"`) |

## 8. Exam patterns supported (summary)

The model doesn't fix the levels. Each exam uses the catalogue levels it needs, with defaults for the rest. Details and sample rows are in [Exam_Catalogue_and_Syllabus_Architecture.md](Exam_Catalogue_and_Syllabus_Architecture.md), section 6.

| Exam | Pattern levels (default rows in brackets) | Syllabus node types | Grade dimension | Scoring model |
|---|---|---|---|---|
| CBSE Class 10 | version (academic year) → [stage] → paper per subject → [section] | subject › unit › chapter › topic | Exam is per class (`cbse-class-10`) | Grade bands (illustrative; verify) |
| ICSE Class 10 (CISCE) | as CBSE | subject › chapter › topic | per class | Marks / grade (verify) |
| UPSC CSE | version (year) → stage (Prelims, Mains, Interview) → paper → [section] | area › subject › topic | none | Qualifying (CSAT) plus merit marks (GS I), from `packs/upsc-pre/pack.json` |
| Olympiad (illustrative) | version (edition year) → [stage] or levels 1 and 2 → paper → section | subject › topic | Exam per class or per class band (`grade_min`, `grade_max`) | Marks and rank (verify) |
| SAT | version (pattern era) → [stage] → paper → section (R&W, Math) with adaptive modules | section › domain › skill | Family member chosen by grade (`onboarding.grade.test`) | IRT-scaled 200-800 per section |
| JEE Advanced | version (year) → [stage] → Paper 1 and 2 → 12 sections each | subject › chapter › topic (shared `phy`/`chem`/`math-in` taxonomy) | none | Raw marks with partial marking |
| NEET | version → [stage] → paper → sections Physics, Chemistry, Biology | subject › chapter › topic | none | Raw marks with negative marking |
| GRE | version → [stage] → paper → sections v1 and v2, q1 and q2 (section-adaptive), AWA | measure › area › skill | none | IRT-scaled 130-170; AWA 0-6 by rubric |
| IELTS (illustrative) | version → [stage] → papers Listening, Reading, Writing, Speaking | skill › task type | none | Bands 0-9 in halves; overall = mean, rounded to the nearest half band |

## 9. Decisions requested

| # | Decision | Recommendation | Affects |
|---|---|---|---|
| D1 | Split the pack into exam identity (catalogue), content bundle (`packs`) and UI configuration (`pack.json`) | **Approve** | All documents |
| D2 | Two trees, content taxonomy and exam syllabus, joined by mappings, instead of `question_syllabus_mappings` straight to exam syllabus nodes | **Approve.** Direct question-to-syllabus mapping grows as questions × exams × syllabus versions, and every new syllabus year means re-mapping thousands of items. Taxonomy-to-syllabus mapping is hundreds of rows per syllabus version | Catalogue, practice engine |
| D3 | SAT `variants` become three exams in a `sat-suite` family | **Approve.** They are distinct tests with distinct scales and eligibility. Changing the test in settings becomes switching the active enrolment. Topic performance carries over, because the topics are shared (R-5). The alternative is to keep variants as an attribute of a single `sat` exam, which leaves the "variant" overload in place | Migration of `enrolments.variant` |
| D4 | One enrolment per student and exam, with a current `exam_version_id` that the student can move forward (for example from UPSC 2026 to 2027) | **Approve.** Sessions snapshot the version, so per-version history stays exact | Enrolments, analytics |
| D5 | School grades are separate exams (`cbse-class-9`, `cbse-class-10`) in a board family, not one `cbse` exam with a grade attribute | **Approve.** Each class has its own syllabus and its own academic year. Moving up a class is a new enrolment, and earlier performance stays readable. Olympiads use the same pattern, or a class band (`grade_min`, `grade_max`) where one paper covers several classes | Catalogue |
| D6 | One practice engine: mocks and adaptive tests are sessions with sections, not a separate `test_attempts` tree | **Approve** | Practice engine, migration |
| D7 | Catalogue labels as JSONB language maps (`{"en": "...", "hi": "..."}`), as `pack.json` does today, rather than a translations table | **Approve** for catalogue labels (small, read whole, generated). Question text stays out of the database entirely | Catalogue |
| D8 | Catalogue written only by the build loader (service role), from git | **Approve** | Security, operations |

## 10. Assumptions and unresolved requirements

| # | Item | Type | Note |
|---|---|---|---|
| A1 | "MPSE" means MPSC | Assumption | Section 1 |
| A2 | Exam facts for CBSE, ICSE, Olympiads, SSC, ACT, GMAT, IELTS and TOEFL in these documents are **illustrative**. None is in the repository and none was verified against an official source | Assumption | Each pack needs a `facts.md` with sources, as the existing hidden packs have |
| A3 | Content for school boards reuses the shared banks (`phy`, `chem`, `math-in`, `bio`) where topics overlap, with new banks where they don't (for example English literature, social science, Class 6-8 maths) | Assumption | Item `packs` levels and toughness bands differ per exam, as they already do for JEE and NEET |
| U1 | Is previous-year-paper practice allowed to use the papers' wording? | Unresolved (legal) | `packs/upsc-pre/pack.json` `trademark.rules`: "past papers only as metadata until counsel signs off". `content/SCHEMA.md`: `provenance.pyq` is "metadata only, never the paper's wording". The model supports both (forms of original items tagged `pyq-inspired`, or licensed forms) |
| U2 | Written answers (UPSC Mains, GRE AWA, IELTS Writing) and oral components (IELTS Speaking) | Unresolved (scope) | `written` qtype and `rubric` exist in `content/SCHEMA.md`; evaluation tables (`written_answers`, `evaluations`) are named in `ops/platform-plan.md` section 4 and outlined in the practice engine document. Oral assessment isn't designed |
| U3 | Internal assessment and practicals in board exams (marks not earned in the written paper) | Unresolved | Modelled as a non-practisable paper (`exam_papers.is_practisable = false`) that only affects score projection |
| U4 | Do minors' attempt-level records need a new privacy notice? | Unresolved (compliance) | Unchanged from revision 1 (Q1). The age range widens a lot with Class 6 (about 11 years old), and DPDP s.9(3) applies to under-18s in India (`ops/platform-plan.md` section 4) |
| U5 | Commerce unit: is a plan per pack, per exam, or per category bundle? | Unresolved (business) | `entitlements.pack_id` today. The model allows `plan_scopes` over packs or exams (see the revised mapping document) |
| U6 | Is a teacher, school or parent dashboard in scope? | Unresolved | Unchanged from revision 1 (Q10, Q11). A school-board product makes it more likely |
| U7 | Regional languages beyond English, Hindi and Marathi | Unresolved | The model is language-agnostic (`question_languages`, catalogue label maps). Content capacity is the constraint |
| U8 | How a syllabus change mid-year affects an enrolment (an authority revises a syllabus after the academic year starts) | Unresolved | The model supports it (`syllabus_versions.effective_from`; exam version points to the new syllabus version); product behaviour needs a decision |
