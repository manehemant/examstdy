# Existing vs Proposed Database Mapping

Part 4 of the architecture set, **revision 2** (universal exam platform).

This document evaluates every candidate entity against real workflows and the universal product vision. It maps existing tables and localStorage keys to the proposed model, and indexes where each proposed table is defined at column level.

**This is a design, not a migration.** No SQL has been run, and nothing was written to `supabase/migrations/`.

Read with:
- [Universal_Exam_Domain_Model.md](Universal_Exam_Domain_Model.md): the conceptual model, rules R-1 to R-9 and decisions D1 to D8.
- [Exam_Catalogue_and_Syllabus_Architecture.md](Exam_Catalogue_and_Syllabus_Architecture.md): catalogue and content DDL.
- [Universal_Practice_Engine_Architecture.md](Universal_Practice_Engine_Architecture.md): learner, scoring and performance DDL.

## 0. What changed from revision 1

| Revision 1 | Revision 2 | Reason |
|---|---|---|
| exams = `packs` | `exams` is a new catalogue entity; `packs` stays as the content delivery and entitlement unit, linked by `pack_exams` | The brief: "do not equate a content pack with an examination's business identity". `upsc-pre` is one stage of an exam; the `sat` pack serves three tests |
| `exam_variants` (SAT tests and years in one table) | SAT tests become `exams` in a `sat-suite` family; years become `exam_versions` | `pack.json` `variants` means two different things (domain model, section 2) |
| `exam_sections` (per pack) | `exam_versions` → `exam_stages` → `exam_papers` → `exam_sections`, with default rows | UPSC stages, JEE Advanced papers, NEET sections, GRE routed sections |
| subjects = `banks` | `subjects` is a small reference list; `banks` is only a question source | "Subject" meant bank, paper and section in different packs |
| `chapters` + `topics` (fixed two levels, bank-owned) | `taxonomy_nodes` (bank-owned tree, any depth) **and** `syllabus_versions` + `syllabus_nodes` (exam-owned, versioned, typed tree) joined by `exam_syllabus_mappings` | Exam syllabi differ by board, class and year; questions must not be re-mapped each syllabus year |
| `pack_topics` | `exam_section_syllabus` + `exam_syllabus_mappings` + generated `exam_version_topics` | Scope belongs to an exam version, not a pack |
| subtopics: **Reject** | **Supported** as a node type (`subtopic`) when a syllabus has one | School syllabi and Olympiads may go deeper. No separate table |
| question_versions: **Reject** | `question_revisions` (rev + reset flag only) | Review state and analytics must ignore attempts before a progress reset |
| mock_tests: **Reject** | `assessment_forms` + `assessment_form_items` | Fixed mocks and previous-paper-style forms are planned (`ops/platform-plan.md` section 3). SAT keeps its dynamic builder |
| `practice_sessions` + `test_attempts` + `test_modules` (two trees, exclusive arc on attempts) | One engine: `practice_sessions` (all modes) + `session_sections` | The brief asks for one reusable engine. It also removes the exclusive-arc check |
| `student_topic_performance` per student | `enrolment_topic_performance` per enrolment | Switching exams must not mix progress |
| `daily_section_activity`, `skill_levels`, `study_plan_days` keyed by `pack_id` | keyed by `enrolment_id` and `series_key` (a syllabus root lineage key) | Exam context; stable across syllabus versions |
| Scoring in pack config only | `marking_schemes`, `scoring_models`, `score_scales`, `score_bands`, `qualifying_rules` | Configurable scoring that doesn't rely on SAT assumptions |
| `enrolments` keyed (`user_id`, `pack_id`) | + `id`, `exam_id`, `exam_version_id`, `exam_stage_code`, `target_scale_id`, `status` | The enrolment is to an exam, not a pack |

## 1. Design principles

Revision 1's seven principles are unchanged:
- keep what works;
- content stays in git and static files;
- normalise student activity;
- maintain aggregates;
- JSONB only for rule-engine state and preferences;
- offline-first;
- the consent gate on every write.

Revision 2 adds:

8. **Three layers:**
   - the exam catalogue (facts about the world);
   - content (what SATPrep wrote);
   - the learner layer (what a student did).

   None copies another's facts.
9. **Two classification trees:**
   - the content taxonomy (stable, for questions);
   - the exam syllabus (versioned, for students).

   They are joined by mappings.
10. **Exam context on every learner fact:** each session belongs to one enrolment (R-3).
11. **The exam-neutral outcome is stored apart from exam-specific marks** (R-4).
12. **The catalogue is generated from git by the build loader;** clients never write it (D8).

## 2. Candidate entity evaluation

Verdicts:
- **Accept**: needed by an implemented workflow or by the universal vision.
- **Accept (reshaped)**.
- **Merge**: folded into another entity.
- **Defer**: designed now, built later.
- **Reject**: no workflow; it only adds joins.

### 2.1 Universal exam catalogue (brief section 4)

| Candidate | Verdict | Proposed | Justification |
|---|---|---|---|
| exam_categories | **Accept** | `exam_categories` (tree) | Category browsing: School, Olympiad, Government, International, with subcategories |
| exam_authorities | **Accept** | `exam_authorities` | Authority, board, country and subdivision; trademark notices (`pack.json` `trademark`) |
| exams | **Accept** (new; not `packs`) | `exams` with `parent_exam_id` | The business identity students enrol in; families (`sat-suite`, `cbse`) |
| exam_versions | **Accept** | `exam_versions` | Year, cycle or academic year; pattern status (`official`, `provisional`, `carried_over`); effective period |
| exam_stages | **Accept** (with default row) | `exam_stages` | UPSC Prelims, Mains and Interview; MPSC's combined prelims; a default for one-stage exams |
| exam_papers | **Accept** | `exam_papers` | JEE Advanced P1 and P2; UPSC GS I and CSAT; board subject papers; IELTS components |
| exam_sections | **Accept** (with default row) | `exam_sections` | Counts, minutes, qtypes, marking, attempt rules, adaptivity and routing |
| syllabus_versions | **Accept** | `syllabus_versions` | Effective-dated syllabus documents, shared across exam versions |
| syllabus_nodes | **Accept** | `syllabus_nodes` (typed tree with `ltree` path and `lineage_key`) | Any hierarchy: Board › Class › Subject › Chapter › Topic; Exam › Stage › Paper › Subject › Topic; Section › Domain › Skill |
| exam_syllabus_mappings | **Accept** | `exam_syllabus_mappings` (syllabus node ↔ **taxonomy** node) | Bridges the exam syllabus to the stable content taxonomy (D2) |
| (new) exam_relationships | **Accept (light)** | `exam_relationships` | JEE Main → JEE Advanced; MPSC combined prelims → service Main exams |
| (new) exam_events | **Accept (light)** | `exam_events` | Notification, application and exam dates; JEE Main sessions |
| (new) exam_section_syllabus, exam_section_qtypes | **Accept** | as named | What each section draws from and allows |
| (new) subjects | **Accept (reference)** | `subjects` | One meaning for "subject"; cross-exam reporting |

### 2.2 Universal question management (brief section 5)

| Candidate | Verdict | Proposed | Justification |
|---|---|---|---|
| question_banks | **Exists** | `banks` | A question source with its own ID space (`content/<bank>/ids.lock`) |
| questions | **Accept (registry only)** | `questions` | FK target; ID, bank, primary taxonomy node, qtype, set, revisions, status, difficulty, IRT, `pyq_*`, `valid_until`. No stems, options or explanations |
| question_syllabus_mappings | **Reshape** | `question_taxonomy` (question → taxonomy, for `alsoIn`) + `exam_syllabus_mappings` (taxonomy → exam syllabus) | Direct question → exam-syllabus mapping grows as questions × exams × years and must be redone each syllabus year (D2) |
| question_versions / revision metadata | **Accept (light)** | `question_revisions` (rev, reset flag, release) | Reverses revision 1. Content history stays in git |
| question_types | **Accept (reference)** | `question_types` | The 12 qtypes of `content/SCHEMA.md`; FK for sections and questions |
| question_difficulty | **Reject as a table** | Columns on `questions` + `question_pack_levels.level` | Attributes, not an entity |
| (new) question_languages | **Accept** | `question_languages` | Approved translations with the rev they match; language filtering; stale detection |
| (kept) question_pack_levels, question_renames | **Keep** | as revision 1 | Item `packs` map; legacy SAT renames |
| question_options, question_explanations | **Reject** | static content | As revision 1 |
| (new) assessment_forms, assessment_form_items | **Accept** | as named | Fixed mocks and previous-paper-style forms |
| (new) exam_version_topics | **Accept (generated)** | as named | Flattened exam scope for cheap validation and roll-ups |

### 2.3 Content delivery

| Candidate | Verdict | Proposed | Justification |
|---|---|---|---|
| packs | **Exists, re-scoped** | `packs` | Delivery, entitlement and localStorage namespace unit; no longer the exam |
| pack_banks | **Accept** | as revision 1 | — |
| (new) pack_exams | **Accept** | `pack_exams` (with `stage_code`) | Which exams and stages a pack serves |
| content_releases | **Keep** | as revision 1 | — |

### 2.4 Student management

| Candidate | Verdict | Proposed | Justification |
|---|---|---|---|
| profiles | **Exists** | + `active_enrolment_id` | `grade` canonical (revision 1); `active_pack` kept for transition |
| student_exam_enrolments | **Exists, extended** | `enrolments` + `id`, `exam_id`, `exam_version_id`, `exam_stage_code`, `target_scale_id`, `status` | One per student and exam (D4); `stage` documented as the learner's situation |
| parent_contacts, consents, consent_records | **Exist** | unchanged | — |
| user_settings | **Accept** | as revision 1 | — |

### 2.5 Practice engine (brief section 6)

| Candidate | Verdict | Proposed | Justification |
|---|---|---|---|
| practice_sessions | **Accept (universal)** | `practice_sessions` with `mode`, `enrolment_id`, `exam_version_id` | One engine for topic, chapter, subject, mixed, difficulty, adaptive practice, review, plan, sectional, form and adaptive mock |
| (new) session_scope_nodes | **Accept** | as named | The syllabus nodes a student chose |
| (new) session_sections | **Accept** | as named | Replaces revision 1's `test_modules` |
| practice_session_questions | **Merge** | `question_attempts.position` | As revision 1 |
| question_attempts | **Accept** | + `taxonomy_node_id` snapshot, `lang`, `outcome`, `score_fraction`, `marks_awarded`, `marking_scheme_id`; hash-partitioned | Exam context via the session; exam-neutral outcome |
| answer_responses | **Merge** | `question_attempts.response` | As revision 1 |
| test_attempts, test_modules, test_responses | **Merge** | `practice_sessions` (timed modes), `session_sections`, `question_attempts` | One engine (D6) |
| mistake_bank | **Accept (renamed)** | `review_items` (per student, `state_rev`) | As revision 1, plus reset handling |
| bookmarks | **Defer** | — | Not implemented, not planned (revision 1 Q12) |
| (planned) written_responses, evaluations | **Defer (outlined)** | as named | UPSC Mains, GRE AWA, IELTS Writing; privacy review first |

### 2.6 Scoring and evaluation (brief section 7)

| Candidate | Verdict | Proposed | Justification |
|---|---|---|---|
| (new) marking_schemes | **Accept** | `marking_schemes` | Correct, wrong and blank marks; multiple-marked policy; partial ladder; anomaly rules |
| (new) scoring_models | **Accept** | `scoring_models` | `irt-scaled`, `raw-marks`, `qualifying`, `rubric`, `grade-band`, `band-mean` |
| (new) score_scales, score_bands | **Accept** | as named | Ranges, steps, display minimums; grade, band, percentile and cut-off tables |
| (new) qualifying_rules | **Accept** | as named | UPSC and MPSC CSAT; NEET percentile by category |
| score_history | **Accept (reshaped)** | `score_estimates` (+ `score_scale_id`, `scoring_model_id`, `raw_marks`, `band_id`, `qualifies`) | Per session and scale |

### 2.7 Learning analytics (brief section 8)

| Candidate | Verdict | Proposed | Justification |
|---|---|---|---|
| student_topic_performance | **Accept (re-scoped)** | `enrolment_topic_performance` | Per enrolment and taxonomy topic; roll-ups by view |
| student_subject_performance | **Reject as a table** | view `v_enrolment_syllabus_performance` | Roll-up to any syllabus level |
| learning_progress | **Accept (split)** | `daily_activity` (student), `daily_enrolment_activity` (enrolment, series), `student_progress_summary` | Streaks platform-wide; series per exam |
| study_plans | **Accept** | `study_plan_days` per enrolment | Plan per exam |
| skill_levels, study_goals, study_goal_schedules, user_badges | **Accept** | `skill_levels` per enrolment and series; others per student | As revision 1 |

### 2.8 Commerce (planned, E2.6)

| Candidate | Verdict | Proposed | Justification |
|---|---|---|---|
| subscription_plans | **Defer (design now)** | `plans` + **`plan_scopes`** (plan → pack, exam or category) | A plan may cover one pack, one exam, or a category bundle (open question U5) |
| subscriptions | **Defer, conditional** | `subscriptions` | Only for recurring billing (revision 1 Q6) |
| payments | **Defer (design now)** | `payments` | As revision 1 |
| transactions | **Reject** | merged into `payments` | As revision 1 |
| entitlements | **Exists** | + `plan_id`, `payment_id`, `subscription_id`; `pack_id` kept as the delivery check | Content access is checked by pack, because the pack is what is downloaded. A plan's exam or category scope expands to packs through `pack_exams` |

## 3. Existing tables: disposition

| Existing table | Disposition | Changes proposed |
|---|---|---|
| `profiles` | Keep | `grade` canonical; + `active_enrolment_id`; `active_pack` kept until clients move, then dropped (normalisation R6) |
| `progress` | **Transitional**, then retire | As revision 1 |
| `consent_ages`, `parent_contacts`, `consents`, `consent_records`, `report_log`, `card_refunds`, `link_requests`, `link_tokens` | Keep | None |
| `packs` | Keep, **re-scoped** | + `name jsonb`; linked by `pack_banks`, `pack_exams`, `question_pack_levels`, `content_releases`. `progress_key_ok()` unchanged |
| `banks` | Keep | + `subject_id`, `name`; parent of `taxonomy_nodes` |
| `enrolments` | Keep, **extend and start using** | + `id` (new key), `exam_id`, `exam_version_id`, `exam_stage_code`, `target_scale_id`, `status`; unique (`user_id`, `exam_id`); `pack_id` kept during transition. Staged in the migration plan |
| `entitlements` | Keep, start using at E2.6 | + `plan_id`, `payment_id`, `subscription_id`; no-overlap exclusion constraint (revision 1) |

## 4. `pack.json` sections → catalogue tables

| `pack.json` field | Proposed home | Notes |
|---|---|---|
| `id`, `status`, `languages.content`, `keys.prefix` | `packs` | Content bundle |
| `names`, `audience`, `languages.examLanguages`, `exam.conductingBody`, `trademark` | `exams`, `exam_authorities` | Business identity |
| `examContext` (MPSC) | `exam_relationships` | — |
| `variants` (years), `variants[].dates`, `exam.sessions` | `exam_versions`, `exam_events` | — |
| SAT `variants` (tests), `onboarding.grade.test` | `exams` in the `sat-suite` family with `grade_min`, `grade_max` | D3 |
| `paper`, `variants[].papers` | `exam_stages`, `exam_papers`, `exam_sections`, `exam_section_qtypes` | — |
| `marking` | `marking_schemes` | — |
| `scoring` | `scoring_models`, `score_scales`, `score_bands`, `qualifying_rules` | — |
| `syllabus` | `syllabus_versions`, `syllabus_nodes`, `exam_section_syllabus` | Weights with `estimated` and `method` |
| `onboarding`, `practice`, `levels`, `irt`, `dashboard`, `syllabus.bands` | **Stay in `pack.json`** | UI and coaching configuration, never queried in SQL |

`content/<bank>/syllabus.json` maps to `taxonomy_nodes`, and its `in` lists and `refs` map to `exam_syllabus_mappings`. Item fields map to the question registry tables ([catalogue document](Exam_Catalogue_and_Syllabus_Architecture.md), section 11).

## 5. localStorage keys → proposed tables

Device keys are **not changed** by this design (strict rule). This table says where each key's data lives on the server once the migration is done.

| Key | Proposed home | Exam scope |
|---|---|---|
| `sat-prep-profile` | `enrolments` (`exam_id` from `test`: `psat89` → `psat-8-9`, `psat` → `psat-nmsqt`, `sat` → `sat`; `exam_date`; `target` with `target_scale_id`), `profiles.grade`, `user_settings.flags` | enrolment |
| `sat-prep-goal` | `study_goals`, `study_goal_schedules` | student |
| `sat-prep-practice` | `user_settings.practice` | student (per pack inside the JSON) |
| `sat-prep-settings` | `user_settings.prefs` | student |
| `sat-prep-level` | `skill_levels` (`series_key` `rw`, `math`) | enrolment |
| `sat-prep-plan` | `study_plan_days` | enrolment |
| `sat-prep-fulltest` | `practice_sessions` (`mode = adaptive_mock`, `status = in_progress`, `resume_state`) + `session_sections` | enrolment |
| `sat-prep-tests` | `practice_sessions` (`legacy_test_id`), `session_sections`, `question_attempts`, `score_estimates` | enrolment |
| `sat-prep-scores` | `score_estimates` (`source = practice` / `legacy_daily`) | enrolment |
| `sat-prep-mistakes` | `review_items` | student |
| `sat-prep-seen` | derived from `question_attempts`; legacy list read-only | student |
| `sat-prep-stats` | `enrolment_topic_performance` (`topics`), `student_progress_summary` | enrolment / student |
| `sat-prep-daily` | `daily_activity` | student |
| `sat-prep-activity` | `daily_enrolment_activity` (`series_key` `rw`, `math`) | enrolment |
| `sat-prep-study-time` | `daily_activity.study_seconds` | student |
| `sat-prep-badges` | `user_badges` | student |
| `xp.<pack>.profile`, `.scores`, `.tests`, `.fulltest`, `.level`, `.plan`, `.practice` (planned keys) | same tables as their `sat-prep-*` equivalents, under the enrolment whose exam the pack serves | enrolment |
| `xp.<bank>.seen`, `.mistakes` (planned keys) | `question_attempts` / `review_items` | student |
| `xp.pf.enrol` (planned key) | `enrolments` + `profiles.active_enrolment_id` (recommend removing it from the sync allowlist; normalisation R6) | student |
| `xp.pf.locale` | `profiles.locale` | student |
| `_digest` (server only) | view `v_report_day` | — |
| `sat-prep-schema`, `-mistakes-copy`, `-layout`, `-history`, `xp.pf.schema` | stay device-only | — |

## 6. Where each proposed table is defined

| Group | Tables | Column-level definition |
|---|---|---|
| Exam identity and pattern | `exam_categories`, `exam_authorities`, `exams`, `exam_relationships`, `exam_versions`, `exam_events`, `exam_stages`, `exam_papers`, `exam_sections`, `exam_section_qtypes`, `exam_section_syllabus` | [Catalogue](Exam_Catalogue_and_Syllabus_Architecture.md) sections 5.1-5.2 |
| Syllabus | `syllabus_versions`, `syllabus_nodes`, `exam_syllabus_mappings` | [Catalogue](Exam_Catalogue_and_Syllabus_Architecture.md) section 5.3 |
| Content registry | `subjects`, `banks` (+), `taxonomy_nodes`, `question_types`, `questions`, `question_taxonomy`, `question_revisions`, `question_languages`, `question_pack_levels`, `question_renames`, `pack_banks`, `pack_exams`, `content_releases`, `assessment_forms`, `assessment_form_items`, `exam_version_topics` | [Catalogue](Exam_Catalogue_and_Syllabus_Architecture.md) section 5.4 (`question_renames`: `old_id` PK, `new_id` FK, `release`, as revision 1) |
| Scoring | `marking_schemes`, `scoring_models`, `score_scales`, `score_bands`, `qualifying_rules` | [Practice engine](Universal_Practice_Engine_Architecture.md) section 5.2 |
| Enrolment | `enrolments` (+), `profiles.active_enrolment_id` | [Practice engine](Universal_Practice_Engine_Architecture.md) section 4.1 |
| Practice and assessment | `practice_sessions`, `session_scope_nodes`, `session_sections`, `question_attempts` | [Practice engine](Universal_Practice_Engine_Architecture.md) sections 4.2-4.3 |
| Learning state and analytics | `review_items`, `enrolment_topic_performance`, `daily_activity`, `daily_enrolment_activity`, `skill_levels`, `study_plan_days`, `score_estimates` | [Practice engine](Universal_Practice_Engine_Architecture.md) sections 4.4-4.5 |
| Student preferences and badges | `user_settings`, `study_goals`, `study_goal_schedules`, `user_badges`, `student_progress_summary` | Below (unchanged from revision 1) |
| Commerce | `plans`, `plan_scopes`, `subscriptions`, `payments`, `entitlements` (+) | Below |
| Written answers (planned) | `written_responses`, `evaluations` | [Practice engine](Universal_Practice_Engine_Architecture.md) section 4.6 |

### 6.1 Unchanged from revision 1 (per student)

- **user_settings**: `user_id` PK, `prefs jsonb`, `practice jsonb`, `flags jsonb`, `updated_at`, `mtime bigint`.
- **study_goals**: `user_id` PK, `type` (`questions`, `minutes`), `amount smallint`, `updated_at`.
- **study_goal_schedules**: PK (`user_id`, `effective_from date`), `days smallint[]`.
- **user_badges**: PK (`user_id`, `badge_id`), `earned_on date`. Topic badges become `mastered:<taxonomy_node_id>`; there's no badge catalogue table (the catalogue is code, `COACH.BADGES`).
- **student_progress_summary**: `user_id` PK, `best_streak int`, `since date`, `updated_at`.

### 6.2 Commerce (planned, E2.6)

- **plans**: `id text` PK, `name jsonb`, `price_minor int`, `currency char(3)`, `interval text null` (null = one-off), `duration_days int null`, `provider`, `provider_price_id`, `active bool`.
- **plan_scopes**: PK (`plan_id`, `scope_kind`, `scope_id`). `scope_kind` is `pack`, `exam` or `category`. Expanded to packs for the delivery check through `pack_exams` and `exams.category_id`.
- **subscriptions**, **payments**: as revision 1.
- **entitlements** (exists): + `plan_id`, `payment_id`, `subscription_id`; exclusion constraint against overlapping active periods per (`user_id`, `pack_id`, `plan`).

## 7. Views replacing client-built summaries

| View | Replaces | Defined in |
|---|---|---|
| `v_report_day(user_id, enrolment_id, local_day, answered, correct, series jsonb, study_seconds, sessions, estimates jsonb)` | `_digest` | built over `daily_activity`, `daily_enrolment_activity`, `score_estimates`; the series list comes from the enrolment (no hard-coded `rw` and `math`) |
| `v_enrolment_syllabus_performance` | `sat-prep-stats.topics` roll-ups, `student_subject_performance` | [Practice engine](Universal_Practice_Engine_Architecture.md) section 6.2 |
| `v_student_totals(user_id, total, correct, sessions, tests, hints)` | `sat-prep-stats` totals | over `practice_sessions` |
| `v_seen_recent(user_id, question_id, last_seen_at)` | `sat-prep-seen`, `xp.<bank>.seen` | over `question_attempts` |
| `v_paper_performance(user_id, enrolment_id, exam_paper_id, sessions, raw_marks, qualifies)` | — (new) | over `session_sections` → `exam_sections` → `exam_papers` |

## 8. Write RPCs (proposed interface)

| RPC | Replaces | Does |
|---|---|---|
| `record_practice_session(p jsonb)` | `save_progress` for scores, stats, daily, activity, mistakes, seen, level, plan, badges | One transaction; validation in [practice engine](Universal_Practice_Engine_Architecture.md) section 7.3 |
| `save_session_progress(p jsonb)` | `save_progress('sat-prep-fulltest')` | In-progress timed session and submitted sections |
| `finish_session(p jsonb)` | `save_progress('sat-prep-tests')` | Completes a timed session, with scores per scale |
| `set_enrolment(...)` (exists) | `sat-prep-profile.test / testDate / targetScore` | Existing signature kept (maps pack + variant → exam); overload with `p_exam`, `p_exam_version`, `p_stage_code` |
| `set_active_enrolment(p_enrolment)` | `profiles.active_pack` | — |
| `record_study_time`, `save_goal`, `save_settings` | lww keys | As revision 1 |
| `my_dashboard(p_enrolment)` | client reads of the keys after sync | Per enrolment |
| `catalogue_publish(...)` (service role only) | — | Used by the build loader; never granted to clients |
