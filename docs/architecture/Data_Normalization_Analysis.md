# Data Normalization Analysis

Part 5 of the architecture set, **revision 2** (universal exam platform).

This document covers redundancy, JSONB use, missing constraints, functional dependencies and normal-form assessment of the **current** model. It then covers the deliberate trade-offs in the **proposed** universal model.

Sections 1, 2 and 5 (current schema) carry over from revision 1, with the universal-model findings added. Sections 3, 4 and 6 to 9 are revised.

Proposed tables are defined in the [catalogue](Exam_Catalogue_and_Syllabus_Architecture.md) and [practice engine](Universal_Practice_Engine_Architecture.md) documents.

## 1. Duplicate and overloaded data in the current schema

| # | Data | Copies or meanings | Kept consistent by | Risk | Recommendation |
|---|---|---|---|---|---|
| R1 | Consent method | `profiles.consent_method`, `consents.method` (confirmed row) | `confirm_consent()` writes both in one transaction | Low | **Keep** (materialised for RLS helpers such as `can_sync`); document it as derived |
| R2 | Share allowed | `profiles.share_allowed`, `consents.share_allowed`, `consent_records.share_allowed` / `share_withdrawn_at` | `confirm_consent()`, `parent_manage('sharing-off')` | Medium: `parent_manage` doesn't update `consents` | Keep `profiles` (current) and `consent_records` (legal proof). Document `consents.share_allowed` as the value **at confirmation** |
| R3 | Consent status | `profiles.consent_status`, derivable from `birth_year`, `country`, `consent_ages` and consent rows | `handle_new_user`, `complete_profile`, `confirm_consent` | Low | **Keep** (materialised for RLS) |
| R4 | Parent email | `consents.parent_email`, `parent_contacts.email`, `auth.users.raw_user_meta_data.parent_email` | Edge `account`, `complete_profile`, `confirm_consent` | Medium (three writers) | Drop the metadata copy |
| R5 | Report log owner | `report_log.user_id` and via `contact_id` | Edge `daily-report` | Low | **Keep** (`contact_id` is `set null`) |
| R6 | Active pack | `profiles.active_pack`, `enrolments.active`, `xp.pf.enrol` (planned key) | none yet | Medium | Replace with `profiles.active_enrolment_id` plus `enrolments.status`. Drop `xp.pf.enrol` from the sync allowlist |
| R7 | Progress key allowlist | SQL `progress_key_shape_ok()`, `core/storage-keys.js`, `backend.js` | parity tests | Low | Disappears with the per-entity model |
| R8 | Consent ages | `consent_ages`, `consent.js` | generated | Low | Keep |
| **R9** | **`enrolments.variant` has two meanings** | SAT: a different test (`psat89`, `psat`, `sat`); JEE Advanced, UPSC, MPSC: an exam year (`pack.json` `variants`) | nothing (free text with a pattern check) | **High once more than one pack is live**: the column's domain depends on another column's value (`pack_id`), and a query can't tell which meaning it holds | Split. SAT tests become `exams` (D3). Years become `exam_versions`, with FK `enrolments.exam_version_id` |
| **R10** | **`enrolments.stage` is the learner's situation, not the exam stage** | `class11`, `dropper`, `first-attempt`, `working` (`pack.json` `onboarding.stage`) | nothing | Medium: the name collides with the exam stage (Prelims, Mains) the universal model needs | Keep the column's meaning, documented as `learner_stage`. Exam stage goes in a new `exam_stage_code`. Rename only when `set_enrolment()` callers move |
| **R11** | **The pack is three entities in one** (exam identity, content bundle, UI configuration) | `public.packs`, `packs/<id>/pack.json` | `core/exam-packs.js` `check()` | High for the vision: an exam with two stages, or one pack serving several exams, can't be expressed | Split (D1). `packs` keeps content-bundle attributes only |

## 2. Duplicate data across localStorage and PostgreSQL

| # | Data | Device | Server | Notes |
|---|---|---|---|---|
| L1 | Grade | `sat-prep-profile.grade` (8-12) | `profiles.grade` (1-12) | The server value goes stale (revision 1) |
| L2 | Test, date, target | `sat-prep-profile` | `progress[sat-prep-profile]`; `enrolments` (empty) | `enrolments` was designed for this and isn't used |
| L3 | Every learning key | `sat-prep-*` | `progress` JSONB rows | Offline-first mirror |
| L4 | Daily summary | `sat-prep-daily`, `-activity`, `-study-time`, `-scores` | `progress` rows **and** `_digest` | A derived copy maintained by the client |
| L5 | Account summary | `satprep:account` | `profiles`, `consents`, `parent_contacts` | Cache for offline start |
| L6 | Weak spots | `sat-prep-mistakes` and `-mistakes-copy` | `progress[sat-prep-mistakes]` | The device copy guards against old tabs |
| L7 | Totals | `sat-prep-stats.total/correct` | derivable from `sat-prep-daily` | Diverge after the 400-day cap |
| **L8** | **Exam facts** | `packs/<id>/pack.json` (embedded in `pack.js`) | proposed catalogue tables | A **generated** copy (D8). One source (git), one writer (the loader). Acceptable |

## 3. JSONB that should become relational

| JSONB today | Repeating group inside | Proposed |
|---|---|---|
| `progress[sat-prep-tests]` | tests → modules → items | `practice_sessions` (`mode = adaptive_mock`), `session_sections`, `question_attempts`, `score_estimates` |
| `progress[sat-prep-mistakes]` | topic → items with SRS state | `review_items` |
| `progress[sat-prep-scores]` | day → section → fractions | `score_estimates` (per enrolment and scale) |
| `progress[sat-prep-stats].topics` | topic → counters | `enrolment_topic_performance` |
| `progress[sat-prep-daily]`, `-activity`, `-study-time` | day → counters | `daily_activity`, `daily_enrolment_activity` |
| `progress[sat-prep-seen]` | section → ID list | `question_attempts` / `v_seen_recent` |
| `progress[sat-prep-badges]` | badge → date | `user_badges` |
| `progress[sat-prep-goal].schedule` | dated entries | `study_goal_schedules` |
| `pack.json` `syllabus`, `paper`, `variants`, `marking`, `scoring` (not in the database today) | subjects → chapters → topics; papers → sections; marking ladders; scales | catalogue tables (the [catalogue document](Exam_Catalogue_and_Syllabus_Architecture.md)). The authoring format stays JSON in git |

## 4. Data that should remain JSONB

| JSONB | Why it stays JSONB |
|---|---|
| `user_settings.prefs`, `.practice`, `.flags` | Small lww preferences, read whole |
| `skill_levels.recent_sets` | Bounded window interpreted only by `coach.js` |
| `study_plan_days.tasks` | Generated output of `COACH.buildPlan` |
| `practice_sessions.resume_state` | Transient UI state of a timed session |
| `question_attempts.response` | Shape set by the qtype (the [practice engine document](Universal_Practice_Engine_Architecture.md), section 4.3). `outcome`, `score_fraction` and `marks_awarded` are the queryable facts |
| `exam_sections.attempt_rule`, `.settings` | Exam-specific shapes ("attempt any", "choose k of n", numeric decimals, match-list sizes) read only by the runner |
| `marking_schemes.partial_rule`, `.anomaly_rule`; `scoring_models.rules` | Rule shapes vary (JEE Advanced ladder, NEET anomalies, IELTS rounding). The common fields (`marks_correct`, `marks_wrong`, `marks_blank`, `multiple_marked`) are columns |
| Catalogue labels (`name`, `short_name`, `label`, `trademark_notice`) | Language maps, generated, read whole (D7) |
| `evaluations.rubric_scores` (planned) | One entry per rubric criterion of the item; the total is the column `marks` |
| `progress.meta`, `payments.raw` | Technical metadata |
| Question content | Not in the database |

## 5. Missing constraints and relationships

### 5.1 Current schema (revision 1, unchanged)

| # | Gap | Recommendation |
|---|---|---|
| C1 | No link between packs and banks | `pack_banks` |
| C2 | `enrolments.variant` has no FK | Superseded by R9: `exam_version_id` FK, and `exam_id` FK for SAT tests |
| C3 | `entitlements` allows overlaps and duplicates | Exclusion constraint; FKs to `plans`, `payments` |
| C4 | `entitlements.pack_id` nullable without a meaning | Document `null` = all packs, or move scope to `plan_scopes` |
| C5 | Progress keys validated by function, not FK | Acceptable while transitional |
| C6 | Question IDs in progress JSONB unchecked | FKs from `question_attempts`, `review_items` |
| C7 | No index for the hourly report scan | Move the timezone filter into SQL |
| C8 | Consent request rate limit is check-then-insert | One statement or an advisory lock |
| C9 | One pending consent per student isn't enforced | Enforce in the function |
| C10 | `link_tokens` doesn't name the student | Fine |

### 5.2 Constraints the universal model must enforce

| # | Constraint | Mechanism |
|---|---|---|
| C11 | A session's exam version belongs to the same exam as its enrolment | Composite FKs (`enrolment_id`, `exam_id`) → `enrolments(id, exam_id)` and (`exam_version_id`, `exam_id`) → `exam_versions(id, exam_id)` |
| C12 | A syllabus node's parent is in the same syllabus version; a taxonomy node's parent is in the same bank | Composite self-FKs (`syllabus_version_id`, `parent_id`) and (`bank_id`, `parent_id`) |
| C13 | A question's primary taxonomy node is in the question's bank | Composite FK (`bank_id`, `taxonomy_node_id`) → `taxonomy_nodes(bank_id, id)` |
| C14 | One default version per exam; one default stage per version when the exam has one stage; at least one paper per stage and one section per paper | Partial unique indexes plus loader checks (an "at least one" rule can't be a plain constraint) |
| C15 | An attempt is eligible for its session's exam version (R-2) | Write RPC check against `exam_version_topics` and `pack_exams` × `pack_banks`. It is not a FK, because eligibility is a join over the catalogue |
| C16 | Marks require a scheme; an unattempted outcome has no response | Check constraints on `question_attempts` |
| C17 | One student enrolment per exam | Unique (`user_id`, `exam_id`) |
| C18 | One resumable timed session per enrolment | Partial unique index on `practice_sessions` |
| C19 | A form item's section belongs to the form's exam version | Loader check (it crosses four tables) |
| C20 | A series key is a root lineage key of the enrolment's stage syllabus | Write RPC check. It is not a FK, because lineage keys outlive individual syllabus versions by design |

## 6. Normal-form assessment

### 6.1 Current relational tables

| Table | 1NF | 2NF | 3NF | BCNF | Notes |
|---|---|---|---|---|---|
| `profiles` | ✓ | ✓ | ✗ (intentional) | ✗ | Materialised consent state for RLS (R1-R3) |
| `parent_contacts`, `consents`, `consent_records`, `link_tokens` | ✓ | ✓ | ✓ | ✓ | |
| `report_log` | ✓ | ✓ | ~ | ~ | R5 |
| `enrolments` | ✓ | ✓ | ✓ | ✓ formally | **Semantically defective**: `variant`'s domain depends on `pack_id` (R9), which is an overloaded column. Normal forms don't catch it, because the column is a single atomic value |
| `entitlements` | ✓ | ✓ | ✓ | ✓ | Missing constraints (C3) |
| `packs` | ✓ | ✓ | ✓ | ✓ formally | Today it holds only content-bundle attributes. The conflation (R11) is in `pack.json`, outside the database |
| **`progress`** | **✗ in substance** | n/a | n/a | n/a | Whole aggregates in one JSONB value (revision 1) |

The update anomalies caused by `progress` are unchanged from revision 1: lost-update risk handled by a client merge, write amplification, deletion by caps, and inconsistent derived data.

### 6.2 Key functional dependencies of the proposed model

The full lists are in each detailed document (catalogue section 7, practice engine section 8). These are the ones that shape the design:

| Dependency | Consequence |
|---|---|
| section → paper → stage → exam version → exam | Each pattern table stores only its parent (no transitive copies). Learner rows reference the **lowest level they need** (a session section references an exam section), and reach the rest by join |
| syllabus node → syllabus version; taxonomy node → bank | Separate trees with separate owners. Neither determines the other: the mapping is m : n |
| (exam version, taxonomy node) → syllabus node (primary), section | Holds because each exam version's mappings mark one primary node per topic. Stored in the generated `exam_version_topics` |
| enrolment → student, exam | Sessions, aggregates and plans keyed by enrolment get their student and exam by FK |
| session → enrolment, exam version (at the time) | The exam version is **not** functionally dependent on the enrolment over time (the enrolment moves to a new cycle), so the session must store it |
| attempt → question (and **at the time**: revision, taxonomy node, IRT, scheme) | Snapshots are historical facts, not dependencies on the current question row |
| (question, rev) → reset flag; question → current rev, reset rev | `reset_rev` is derived (max rev with a reset); stored for the write path |

### 6.3 Proposed tables: BCNF, with these deliberate exceptions

| Table / column | Exception | Justification and control |
|---|---|---|
| `syllabus_nodes.path`, `taxonomy_nodes.path` | Derived from the parent chain | Subtree queries; loader-maintained |
| `questions.bank_id` | Derivable from the taxonomy node | Composite FK makes drift impossible (C13) |
| `questions.reset_rev` | Derived from `question_revisions` | Read on every attempt write; loader-maintained |
| `exam_version_topics` | Entirely derived | Generated, read-only; one indexed probe for R-2 and roll-ups |
| `exams.countries`, `exams.exam_languages` | Arrays | Small closed sets, read with the row |
| `practice_sessions.user_id`, `.exam_id` | Transitive through `enrolment_id` | `user_id` for RLS and indexes. `exam_id` exists to carry the composite FKs of C11. Both are FK-bound |
| `practice_sessions.n_*`, `.marks_total` | Derivable from attempts | List views; same transaction |
| `question_attempts.user_id` | Derivable through the session | RLS and partition key |
| `question_attempts.taxonomy_node_id`, `.question_rev`, `.irt_*`, `.marking_scheme_id` | Look derivable from the question | **Snapshots** (R-8): reclassification, recalibration and key corrections must not rewrite history |
| `question_attempts.local_day` | Not derivable later | The timezone can change |
| `enrolment_topic_performance`, `daily_activity`, `daily_enrolment_activity`, `score_estimates` (practice) | Derivable from attempts | Maintained aggregates, with a rebuild function |
| `user_id` on enrolment-keyed tables | Transitive through `enrolment_id` | RLS without joins |
| `enrolments.pack_id` (transitional) | Derivable from `exam_id` through `pack_exams` | Kept only until `set_enrolment()` callers and `progress` keys move; then dropped |

## 7. Over-normalisation to avoid

| Temptation | Why not | Change from revision 1 |
|---|---|---|
| A table per hierarchy level (`boards`, `classes`, `subjects`, `chapters`, `topics`, `subtopics`) | Forces every exam into one hierarchy. Typed tree nodes carry any depth | **New**. Revision 1's fixed `chapters` and `topics` are replaced |
| `question_syllabus_mappings` to every exam's syllabus | Grows as questions × exams × years; re-mapping each year | **New** (D2) |
| `question_options`, `question_explanations`, content-bearing `question_versions` | Content is versioned and reviewed in git and served statically | Unchanged. `question_revisions` (rev and reset flag only) is accepted |
| `answer_responses` separate from attempts | Strict 1 : 1 | Unchanged |
| `practice_session_questions` separate from attempts | Presented and answered are one row | Unchanged |
| Separate `test_attempts` / `test_modules` trees beside sessions | Same facts as practice, with timing; two trees force an exclusive arc on attempts | **New** (D6) |
| `question_difficulty`, `grades`, `academic_years` tables | Attributes with checks, no attributes of their own | **New** |
| `transactions` alongside `payments` | Single-ledger duplication | Unchanged |
| `badges` catalogue table | The catalogue is code (`COACH.BADGES`) | Unchanged |
| A translations table for catalogue labels | Labels are generated and read whole (D7) | **New** |

Two revision 1 rejections are **reversed**, because the universal vision needs them:
- `mock_tests` becomes `assessment_forms`, for fixed mocks and previous-paper-style forms.
- `subtopics` is no longer a table but a `subtopic` node type.

## 8. Historical data preservation

| Data | Requirement | Proposed handling |
|---|---|---|
| Attempts and sessions | Life of the account (retention decision Q3) | Append-only; hash partitions; no caps |
| Timed sessions (tests, mocks, forms) | Keep all | Rows; legacy tests keep `legacy_test_id` |
| Weak-spot history | Keep cleared items | `review_items.cleared_at` |
| Score estimates | Keep, including pre-IRT and old-scale values | `source`, `scoring_model_id`, `score_scale_id` |
| Exam context of old practice | Interpret a 2026 attempt after the student moves to 2027 | `practice_sessions.exam_version_id` snapshot |
| Syllabus changes | Old performance must still read correctly after a syllabus revision | Counters keyed by stable taxonomy topics; `syllabus_versions` are never edited once published (a change is a new version); `lineage_key` lines up chapters across versions |
| Question revisions and reclassification | Interpret old answers after a question changes or moves topic | `question_rev` and `taxonomy_node_id` snapshots; `question_revisions`; retired questions and taxonomy nodes kept with `replaced_by` |
| Marking corrections (answer key challenges, dropped questions) | Recompute marks for affected timed sessions | `marking_scheme_id` per attempt; `question_revisions`; recomputation job (practice engine E-5) |
| Goal schedules | Streaks use the schedule then in force | `study_goal_schedules.effective_from` |
| Exam patterns and scales | Old mock results stay interpretable after a pattern change | `exam_versions` are immutable once published; a new year is a new version |
| Consent proof, report log, inactive accounts | Unchanged | Unchanged |

## 9. Anomalies the universal model prevents

| Anomaly in a naive design | How the model prevents it |
|---|---|
| A physics question copied into JEE, NEET and CBSE banks, then fixed in one copy only | One question, classified once (R-1); exams reach it through mappings (R-2) |
| A student's NEET practice raising their JEE Main topic mastery | Counters per enrolment (R-5) |
| Re-keying every student's progress when CBSE renames a chapter | Counters keyed by taxonomy topic; syllabus roll-up by view |
| "Variant" meaning a test in one row and a year in another | Separate entities (R9 → D3, `exam_versions`) |
| SAT's 200-800 scale or 4-option guessing floor applied to another exam | Scales, schemes and models are per exam version; SAT-only parameters live in the SAT pack's rows |
| An attempt stored under an exam that doesn't include its topic | Write RPC eligibility check (C15) |
| A mock result changing silently after a question is reclassified or recalibrated | Snapshots on the attempt (R-8) |
