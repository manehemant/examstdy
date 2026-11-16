# Universal Practice Engine Architecture

Revision 2. This document details the **learner layer** of the [Universal Exam Domain Model](Universal_Exam_Domain_Model.md):
- enrolments;
- one practice engine for every practice mode;
- question attempts with their exam context;
- configurable scoring and evaluation;
- performance tracking that keeps exams apart.

The catalogue it relies on is in [Exam_Catalogue_and_Syllabus_Architecture.md](Exam_Catalogue_and_Syllabus_Architecture.md).

DDL here is **illustrative**. No SQL was run and no migration was written.

## 1. Today and the target

| Concern | Today (`master` `361e6b5`) | Target |
|---|---|---|
| Practice set | In memory: `beginSet()`, `currentQuestions`, `qStates`, `sessionStats` in `script.js`; nothing is stored about the set itself | `practice_sessions` row with mode, scope, enrolment and exam version |
| Answers | `handleSubmit()` updates aggregates in localStorage (`sat-prep-stats`, `-daily`, `-activity`, `-mistakes`); per-answer facts are lost | `question_attempts` row per presented question |
| Full test | A separate code path: `startFullTest()`, `beginModule()`, `submitModule()`, `finishFullTest()`; stored as the last 20 entries of `sat-prep-tests` | The same session engine, `mode = adaptive_mock`, with `session_sections` for modules |
| Weak-spot review | `startDueReview()`, `startBankReview()` over `sat-prep-mistakes` | Session with `mode = review_due` / `review_topic`; queue in `review_items` |
| Exam context | Implicit: one pack (`EXAM_PACKS.ACTIVE = "sat"`) | Explicit: every session belongs to one enrolment (rule R-3) |
| Scoring | SAT IRT (`irt.js` → `core/scoring.js` + `packs/sat/scoring.js`); `SCORING.expectedMarks` exists but "no pack uses it yet" | Configurable per exam: marking schemes, scoring models, scales, bands, qualifying rules; computed on the client, stored with the definition used |

## 2. Practice modes as configuration

Each practice mode is a set of values on one session row. It is not a separate code path or table.

| Mode (`practice_sessions.mode`) | Scope (`session_scope_nodes`) | Question selection (client) | Timing | Sections | Scoring stored | Today |
|---|---|---|---|---|---|---|
| `topic` | one syllabus node of type topic or skill | eligible questions mapped to that node, filtered by difficulty | untimed or set timer | none | outcome; marks under the enrolment's default scheme (optional) | SAT topic practice |
| `chapter` | one chapter or unit node (its subtree) | weighted over the subtree's topics | as above | none | as above | not implemented |
| `subject` | one subject or area node | blueprint weights of the subtree (`syllabus_nodes.weight`) | as above | none | as above | SAT section practice (`reading`, `writing`, `math`, `rw`) |
| `mixed` | several nodes, or all | across the stage syllabus | as above | none | as above | SAT `mixed` |
| `difficulty` | any scope plus a fixed difficulty | `difficulty` column on the session | as above | none | as above | SAT difficulty menu (`pack.json` `practice.difficulties`) |
| `adaptive_practice` | any scope | level-driven ("auto": `skill_levels`, `COACH.levelState`) | as above | none | outcome, θ estimate | SAT `auto` difficulty |
| `review_due` | none | due `review_items` | untimed | none | outcome; review state | `startDueReview()` |
| `review_topic` | one node | `review_items` under the node | untimed | none | as above | `startBankReview()` |
| `plan_task` | from the plan task | from `COACH.buildPlan` | untimed | none | outcome | plan tasks |
| `sectional` | one exam section | blueprint of that section | section timer | one `session_section` | marks under the section's scheme | not implemented |
| `form` (`assessment_forms.kind` = `pyq_style` or `mock`) | none (the form defines it) | fixed list of form items | exam timing | one per form section | marks, scaled score, band, qualifying | not implemented (`forms/` planned) |
| `adaptive_mock` | none (the exam pattern defines it) | dynamic builder per module (SAT `buildModule`) or per section (GRE routing) | exam timing, breaks | one per module or section, with routing | θ, scaled score per scale | SAT full test |
| `board_paper` | one paper | paper blueprint (sections A-E, internal choice) | paper timing | per printed section | marks, grade band | not implemented (school boards) |
| `olympiad_paper` | one paper | paper blueprint | paper timing | per section | marks, rank band | not implemented |

`board_paper` and `olympiad_paper` are aliases for `sectional` or `form` with exam-specific presentation. They are listed because the brief names them. The database stores them as `form` or `sectional` with the exam context, so it needs no extra code.

## 3. Logical model

| Entity | Key | Main attributes |
|---|---|---|
| **Enrolment** | `id` | student, exam, current exam version, stage focus, learner stage, exam date, target (with the scale it is on), status, active flag |
| **Practice session** | `id` (device UUID) | student, enrolment, exam (consistency), exam version (snapshot), pack, mode, difficulty, requested length, form, timing, language, status, started, finished, local day, release, plan task, resume state, totals |
| **Session scope node** | (session, syllabus node) | (none) |
| **Session section** | `id`; unique (session, exam section) | exam section, order, route tier, time limit, used, remaining, time up, submitted, θ, raw marks, correct |
| **Question attempt** | `id`; unique (session, position) | student, session, session section, position, question, question revision, taxonomy node (snapshot), language, response, outcome, score fraction, marks awarded, marking scheme, hinted, flagged, pretest, time, answered at, local day, IRT snapshot |
| **Review item** | (student, question) | times missed, times fixed, step, due, revision at last update, first-missed enrolment, cleared at |
| **Enrolment topic performance** | (enrolment, taxonomy node) | answered, correct, partial, marks, recent window, last answered |
| **Score estimate** | `id` | student, enrolment, session, session section, scale, source, model, raw marks, maximum marks, θ, SE, scaled, low, high, band, percentile estimate, qualifies, scored at, local day |
| **Daily activity** | (student, day) | answered, correct, study seconds, goal met, legacy |
| **Daily enrolment activity** | (enrolment, day, series) | answered, correct, marks |
| **Skill level** | (enrolment, series) | tier, moved, direction, recent sets |
| **Study plan day** | (enrolment, day) | planned, done, kind, note, signature, tasks, done task IDs |
| **Written response** (planned) | attempt | text reference, word count |
| **Evaluation** (planned) | `id` | attempt, evaluator kind, rubric scores, marks, evaluated at |

**Series** is the `lineage_key` of a root syllabus node of the enrolment's stage syllabus:
- SAT: `rw`, `math`;
- NEET: `phy`, `chem`, `bio`;
- UPSC: `gs1`, `csat`;
- CBSE Class 10: one key per subject.

It replaces SAT's hard-coded `rw` and `math` buckets in `sat-prep-activity`, `sat-prep-level` and `sat-prep-scores`. It lines up with each pack's `dashboard.series`. It is a lineage key, not a node ID, so daily rows stay valid when a new syllabus version is published.

## 4. Physical model (illustrative)

Every learner table has these properties:
- `user_id uuid not null references auth.users(id) on delete cascade`, so account deletion and `run_retention()` keep working unchanged;
- RLS `select` on own rows;
- no client write grants;
- writes only through `SECURITY DEFINER` RPCs that check `auth.uid()` and `can_sync()`.

### 4.1 Enrolments (extends the existing table)

```sql
-- Existing: enrolments (user_id, pack_id, variant, stage, exam_date, target, active, created_at, updated_at),
-- primary key (user_id, pack_id). Additive changes:
alter table enrolments add column id uuid not null default gen_random_uuid();
alter table enrolments add column exam_id text references exams(id);              -- backfilled from pack/variant
alter table enrolments add column exam_version_id bigint references exam_versions(id);
alter table enrolments add column exam_stage_code text;                           -- 'prelims' focus; null = whole exam
alter table enrolments add column target_scale_id bigint references score_scales(id); -- the unit target is in
alter table enrolments add column status text not null default 'active'
  check (status in ('active','paused','completed','withdrawn'));
-- 'stage' keeps its meaning (the learner's situation: class11, dropper, first-attempt) and is
-- documented as learner_stage; renaming the column waits until set_enrolment() callers move.
create unique index enrolments_id on enrolments (id);
create unique index enrolments_user_exam on enrolments (user_id, exam_id);       -- decision D4
create unique index enrolments_id_exam on enrolments (id, exam_id);              -- target of composite FKs
alter table exam_versions add constraint exam_versions_id_exam unique (id, exam_id);
alter table enrolments add foreign key (exam_version_id, exam_id) references exam_versions (id, exam_id);

alter table profiles add column active_enrolment_id uuid references enrolments(id) on delete set null;
```

The primary key change, from (`user_id`, `pack_id`) to `id`, is staged in the migration plan. The two keys coexist until `pack_id` is retired.

### 4.2 Sessions and sections

```sql
create table practice_sessions (
  id uuid primary key,                      -- generated on the device (idempotent retries)
  user_id uuid not null references auth.users(id) on delete cascade,
  enrolment_id uuid not null,
  exam_id text not null,
  exam_version_id bigint not null,          -- snapshot: the enrolment's version may move on later
  pack_id text not null references packs(id),
  mode text not null check (mode in ('topic','chapter','subject','mixed','difficulty','adaptive_practice',
        'review_due','review_topic','plan_task','sectional','form','adaptive_mock')),
  difficulty text,                          -- 'auto','mixed','easy',... (pack.json practice.difficulties)
  requested_length smallint,
  form_id text references assessment_forms(id),
  timing text not null default 'untimed' check (timing in ('untimed','set_timer','exam_timed')),
  lang text not null default 'en',
  status text not null default 'in_progress' check (status in ('in_progress','completed','abandoned')),
  started_at timestamptz not null, finished_at timestamptz,
  local_day date not null,
  content_release_id bigint references content_releases(id),
  plan_task_id text,
  resume_state jsonb,                       -- in-progress timed sessions only; cleared on completion
  legacy_test_id bigint,                    -- sat-prep-tests[i].id (startedAt ms) for migrated tests
  n_presented smallint not null default 0, n_answered smallint not null default 0,
  n_correct smallint not null default 0, n_partial smallint not null default 0,
  marks_total numeric(7,2), duration_ms int,
  foreign key (enrolment_id, exam_id) references enrolments (id, exam_id),
  foreign key (exam_version_id, exam_id) references exam_versions (id, exam_id),
  check (mode <> 'form' or form_id is not null)
);
create index practice_sessions_user_started on practice_sessions (user_id, started_at desc);
create index practice_sessions_enrolment on practice_sessions (enrolment_id, started_at desc);
create unique index practice_sessions_legacy on practice_sessions (user_id, legacy_test_id)
  where legacy_test_id is not null;
create unique index practice_sessions_one_timed on practice_sessions (user_id, enrolment_id)
  where status = 'in_progress' and timing = 'exam_timed';   -- one resumable mock per exam

create table session_scope_nodes (
  session_id uuid references practice_sessions(id) on delete cascade,
  syllabus_node_id bigint references syllabus_nodes(id),
  user_id uuid not null,
  primary key (session_id, syllabus_node_id)
);

create table session_sections (
  id bigint generated always as identity primary key,
  session_id uuid not null references practice_sessions(id) on delete cascade,
  user_id uuid not null,
  exam_section_id bigint not null references exam_sections(id),
  sort smallint not null,
  route_tier text,                          -- SAT 'standard' | 'harder' | 'easier'; GRE section route
  limit_ms int, used_ms int, remaining_ms int, time_up boolean,
  submitted_at timestamptz,
  theta numeric(6,3), raw_marks numeric(7,2), n_correct smallint,
  unique (session_id, exam_section_id)
);
```

The composite foreign keys make it impossible to store a session whose exam version belongs to a different exam from its enrolment. `exam_id` is held on the session only for that purpose (see the normalisation document).

### 4.3 Attempts

```sql
create table question_attempts (
  id bigint generated always as identity,
  user_id uuid not null,
  session_id uuid not null,
  session_section_id bigint,                -- null for untimed practice
  position smallint not null,
  question_id text not null references questions(id),
  question_rev int not null,
  taxonomy_node_id text not null references taxonomy_nodes(id),  -- snapshot at answer time (R-8)
  lang text not null default 'en',
  response jsonb,                           -- null = presented, not answered
  outcome text not null check (outcome in ('correct','incorrect','partial','unattempted','ungraded')),
  score_fraction numeric(4,3) check (score_fraction between 0 and 1),
  marks_awarded numeric(6,2),               -- under marking_scheme_id; null when no scheme applied
  marking_scheme_id bigint references marking_schemes(id),
  hinted boolean not null default false, flagged boolean not null default false,
  is_pretest boolean not null default false,
  time_ms int,
  irt_a numeric(6,3), irt_b numeric(6,3), irt_c numeric(4,3),  -- parameters used (compactParams())
  answered_at timestamptz,
  local_day date not null,
  primary key (user_id, id),
  unique (user_id, session_id, position),
  foreign key (session_id) references practice_sessions(id) on delete cascade,
  check (marks_awarded is null or marking_scheme_id is not null),
  check ((outcome = 'unattempted') = (response is null))
) partition by hash (user_id);
create index qa_user_question on question_attempts (user_id, question_id, answered_at desc);
create index qa_session on question_attempts (session_id);
create index qa_answered_brin on question_attempts using brin (answered_at);
```

`response` shapes follow `core/qtypes.js` and `content/SCHEMA.md`. It stays JSONB because the shape is set by the qtype:

| qtype | `response` |
|---|---|
| `mcq-single`, `assertion-reason`, `statement-count`, `match-list`, `quant-comparison` | `{"picked": 2}` (shipped option order) |
| `mcq-multi`, `select-two` | `{"picked": [0, 3]}` |
| `multi-blank` | `{"picked": [1, 0, 2]}` |
| `numeric` | `{"text": "7/2"}` |
| `matrix-match` | `{"matrix": [[0], [1, 2], [3], [0]]}` |
| `written` (planned) | `{"ref": "<written_responses id>", "words": 248}` |

### 4.4 Review queue and aggregates

```sql
create table review_items (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id text not null references questions(id),
  times_missed int not null default 0, times_fixed int not null default 0,
  step smallint not null default 0, due date,
  state_rev int not null,                   -- question rev when the state was last updated;
                                            -- state is void if questions.reset_rev > state_rev
  first_missed_enrolment_id uuid references enrolments(id) on delete set null,
  first_missed_at timestamptz not null, updated_at timestamptz not null,
  cleared_at timestamptz,
  primary key (user_id, question_id)
);
create index review_items_due on review_items (user_id, due) where cleared_at is null;

create table enrolment_topic_performance (
  enrolment_id uuid not null references enrolments(id) on delete cascade,
  taxonomy_node_id text not null references taxonomy_nodes(id),
  user_id uuid not null,
  answered int not null default 0, correct int not null default 0, partial int not null default 0,
  marks numeric(9,2) not null default 0,
  recent varchar(20) not null default '',   -- last 20 outcomes as 0/1 (COACH.MASTERY_WINDOW)
  last_answered_at timestamptz,
  primary key (enrolment_id, taxonomy_node_id)
);
create index etp_user on enrolment_topic_performance (user_id);

create table daily_activity (               -- platform-wide: streaks count every exam
  user_id uuid not null references auth.users(id) on delete cascade,
  local_day date not null,
  answered int not null default 0, correct int not null default 0,
  study_seconds int not null default 0, goal_met boolean not null default false,
  legacy boolean not null default false,
  primary key (user_id, local_day)
);

create table daily_enrolment_activity (
  enrolment_id uuid not null references enrolments(id) on delete cascade,
  local_day date not null,
  series_key text not null,                 -- lineage_key of a root syllabus node ('rw','phy','gs1')
  user_id uuid not null,
  answered int not null default 0, correct int not null default 0, marks numeric(9,2),
  primary key (enrolment_id, local_day, series_key)
);

create table skill_levels (
  enrolment_id uuid not null references enrolments(id) on delete cascade,
  series_key text not null,
  user_id uuid not null,
  tier text, moved date, dir text, recent_sets jsonb not null default '[]',
  updated_at timestamptz not null,
  primary key (enrolment_id, series_key)
);

create table study_plan_days (
  enrolment_id uuid not null references enrolments(id) on delete cascade,
  day date not null, user_id uuid not null,
  planned smallint, done smallint, kind text, note text, signature text,
  tasks jsonb, done_task_ids text[],
  primary key (enrolment_id, day)
);
```

`study_goals`, `study_goal_schedules`, `user_badges`, `user_settings` and `student_progress_summary` stay **per student** as in revision 1. Goals and streaks are platform-wide (`ops/platform-plan.md` section 4). Badge IDs that name a topic become `mastered:<taxonomy_node_id>`.

### 4.5 Score estimates

```sql
create table score_estimates (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  enrolment_id uuid not null references enrolments(id) on delete cascade,
  session_id uuid references practice_sessions(id) on delete cascade,
  session_section_id bigint references session_sections(id) on delete cascade,
  score_scale_id bigint not null references score_scales(id),
  source text not null check (source in ('practice','sectional','form','adaptive_mock','legacy_daily')),
  scoring_model_id bigint not null references scoring_models(id),
  raw_marks numeric(7,2), max_marks numeric(7,2),
  theta numeric(6,3), se numeric(6,3),
  scaled numeric(7,2), lo numeric(7,2), hi numeric(7,2),
  band_id bigint references score_bands(id),
  percentile_est numeric(5,2),
  qualifies boolean,                        -- against qualifying_rules, when the scale has one
  scored_at timestamptz not null, local_day date not null,
  check (source = 'legacy_daily' or session_id is not null)
);
create index score_estimates_chart on score_estimates (enrolment_id, score_scale_id, local_day);
create unique index score_estimates_session_scale on score_estimates (session_id, score_scale_id)
  where session_id is not null;
```

### 4.6 Written answers and evaluation (planned; not designed in detail)

```sql
-- ops/platform-plan.md section 4 names written_answers / evaluations for UPSC Mains and GRE AWA.
create table written_responses (
  attempt_user_id uuid not null, attempt_id bigint not null,
  body text not null,                       -- free text of possibly a minor: privacy review first (U4)
  word_count int not null,
  primary key (attempt_user_id, attempt_id),
  foreign key (attempt_user_id, attempt_id) references question_attempts (user_id, id) on delete cascade
);
create table evaluations (
  id bigint generated always as identity primary key,
  attempt_user_id uuid not null, attempt_id bigint not null,
  evaluator text not null check (evaluator in ('self','ai','human')),
  rubric_scores jsonb not null,             -- [{criterion, marks}] against the item's rubric
  marks numeric(6,2) not null, evaluated_at timestamptz not null,
  foreign key (attempt_user_id, attempt_id) references question_attempts (user_id, id) on delete cascade
);
```

## 5. Scoring and evaluation

### 5.1 Separation of concerns

| Layer | Holds | Exam-neutral? |
|---|---|---|
| Item grading (`core/qtypes.js` `score`) | `outcome` and `score_fraction` from the response and the key | **Yes.** The same answer gets the same outcome under every exam |
| Marking (`marking_schemes`) | Marks for an outcome: correct, wrong, blank, multiple marked, partial ladder, anomalies | No: one row per exam's rule |
| Section and paper aggregation (`scoring_models`) | How marks or θ become a section or paper result: sum, IRT, rubric, best-of, qualifying | No |
| Reporting (`score_scales`, `score_bands`, `qualifying_rules`) | Ranges, steps, display minimums, grade or band tables, pass rules | No |

Computation runs on the client (rule R-9), in `core/scoring.js` (`expectedMarks`, `eap`, `route`) with each pack's `scoring.js`. The database stores the **definitions**, so RPCs can validate and reports can explain. It stores the **results** with the definition IDs used, so results can be recomputed (for example after a key correction).

### 5.2 Scoring tables

```sql
create table marking_schemes (
  id bigint generated always as identity primary key,
  exam_id text not null references exams(id),
  code text not null,                       -- 'neet-mcq','jadv-multi-2','upsc-gs1','gre-raw'
  marks_correct numeric(6,4), marks_wrong numeric(6,4) not null default 0,
  marks_blank numeric(6,4) not null default 0,
  multiple_marked text check (multiple_marked in ('wrong','zero','not_allowed')),
  partial_rule jsonb,                       -- ladder or per-part rules (examples below)
  anomaly_rule jsonb,                       -- dropped / multiple-correct handling (NEET, JEE Adv 'dropped')
  source_ref text, verified_on date,
  unique (exam_id, code)
);

create table scoring_models (
  id bigint generated always as identity primary key,
  code text not null unique,                -- 'irt-scaled','raw-marks','qualifying','rubric','grade-band','band-mean'
  rules jsonb not null default '{}'         -- model parameters not specific to one exam (e.g. rounding)
);

create table score_scales (
  id bigint generated always as identity primary key,
  exam_version_id bigint not null references exam_versions(id) on delete cascade,
  code text not null,                       -- 'total','rw','math','gs1','phy','overall','listening'
  scoring_model_id bigint not null references scoring_models(id),
  paper_id bigint references exam_papers(id),
  min_value numeric(7,2) not null, max_value numeric(7,2) not null, step numeric(5,2),
  display_min numeric(7,2),                 -- UPSC: min -66.67, displayed from 0
  unique (exam_version_id, code),
  check (min_value < max_value)
);

create table score_bands (
  id bigint generated always as identity primary key,
  score_scale_id bigint not null references score_scales(id) on delete cascade,
  label jsonb not null,                     -- 'A1', 'Band 7', '90th percentile (est.)'
  lower_value numeric(7,2) not null, upper_value numeric(7,2) not null,
  kind text not null check (kind in ('grade','band','percentile','cutoff','award')),
  is_estimate boolean not null default true,
  source_ref text, valid_for_year smallint
);

create table qualifying_rules (
  id bigint generated always as identity primary key,
  exam_version_id bigint not null references exam_versions(id) on delete cascade,
  score_scale_id bigint not null references score_scales(id),
  min_percent numeric(5,2), min_value numeric(7,2),
  category text,                            -- 'GEN','OBC',... where the rule differs (NEET percentiles)
  note text, source_ref text, verified_on date
);
```

### 5.3 Rule examples (from the repository's packs unless marked)

| Requirement | Example | Representation |
|---|---|---|
| Correct-answer marks | NEET +4 | `marks_correct = 4` |
| Negative marking | NEET −1; UPSC GS I −0.6667 (one-third of 2); MPSC GS −0.5 | `marks_wrong` |
| Unattempted treatment | blank = 0 everywhere in the repo's packs | `marks_blank`; `outcome = unattempted` |
| Multiple marked (OMR) | UPSC: counted as wrong | `multiple_marked = 'wrong'` |
| Partial marking | JEE Advanced `jadv-multi-2`: full 4; 3 of 4 correct chosen → 3; … any wrong → negative | `partial_rule = {"full":4,"ladder":[{"chosen":3,"minCorrect":4,"marks":3},{"chosen":2,"minCorrect":3,"marks":2},{"chosen":1,"minCorrect":2,"marks":1}],"anyWrong":-2}` (shape of `pack.json` `marking`) |
| Anomalies | NEET: multiple correct keys → +4 to those who marked any correct; dropped → +4 to all who appeared | `anomaly_rule`; a key correction is a new `question_revisions` row, and stored attempts are re-marked by recomputation |
| Section-wise scoring | NEET section scales `phy`, `chem` (−45…180), `bio` (−90…360) | one `score_scales` row per section with `paper_id` |
| Grade-based evaluation | CBSE (illustrative): marks → grade | `scoring_models.code = 'grade-band'`; `score_bands.kind = 'grade'` |
| Adaptive scoring | SAT module routing and 3PL EAP; GRE section routing | `scoring_models.code = 'irt-scaled'`; `exam_sections.adaptivity`, `routed_from_section_id`; `session_sections.route_tier`, `theta` |
| Score ranges and bands | SAT 200-800 (step 10); GRE 130-170 (step 1); IELTS 0-9 (step 0.5, illustrative) | `score_scales.min_value`, `max_value`, `step`; `score_bands` |
| Qualifying papers | UPSC CSAT ≥ 33%; MPSC CSAT ≥ 33% | `qualifying_rules`; `exam_papers.is_qualifying`; `score_estimates.qualifies` |
| Merit vs qualifying | UPSC Prelims doesn't count for the final merit | `exam_stages.counts_for_final_merit = false` |
| Best-of sessions | JEE Main: best of two sessions' NTA scores | `scoring_models.rules = {"aggregate":"best_of_sessions"}` (reporting only) |
| Rubric | GRE AWA 0-6; UPSC Mains (planned) | `scoring_models.code = 'rubric'`; `evaluations.rubric_scores` |
| Overall as mean of components | IELTS overall band (illustrative) | `scoring_models.code = 'band-mean'`, `rules = {"round":"nearest_half"}` |

**No SAT assumptions are global.** The SAT-only parts are moved to the SAT pack's rows:
- the IRT priors and the 0.22 guessing floor (`IRT.CONFIG`, `packs/sat/scoring.js`);
- the 4-module structure (`TEST_MODULES`);
- the scaled ranges (`variants[].sectionScale`).

The engine reads them per exam version.

## 6. Performance tracking

### 6.1 What is kept apart and what is shared

| Fact | Scope | Reason |
|---|---|---|
| Topic counters, marks, recent window | **Per enrolment** (`enrolment_topic_performance`) | A NEET student's physics practice must not move their JEE Main dashboard. The brief: "switching between examinations without mixing their progress" |
| Score estimates, skill levels, study plan, per-series activity | **Per enrolment** | Exam-specific by nature |
| Spaced-review queue, "seen" | **Per student**, filtered per exam for display (rule R-6) | Same as today's bank-scoped `xp.<bank>.mistakes` and `xp.<bank>.seen`. A question missed in NEET practice is still worth reviewing before JEE Main |
| Streak, daily goal, study time, badges | **Per student** | Platform-wide by decision (`ops/platform-plan.md` section 4) |

A cross-exam view, for example "your physics across all exams", is a sum over the student's enrolments in a view. It is never stored.

### 6.2 Dimensions the brief asks for

| Dimension | Source | How |
|---|---|---|
| Student | `daily_activity`, views over all enrolments | sum |
| Exam enrolment | `enrolment_topic_performance`, `daily_enrolment_activity`, `score_estimates` | key |
| Exam version | `practice_sessions.exam_version_id` (snapshot) | group attempts or estimates by the session's version |
| Academic year | `exam_versions.academic_year` via the session | as above |
| Subject | Syllabus subject nodes via `exam_version_topics`; or `subjects` for cross-exam | roll-up view |
| Paper or section | Timed modes: `session_sections` → `exam_sections` → `exam_papers`. Untimed practice: `exam_version_topics.section_id` | join |
| Chapter, topic | `enrolment_topic_performance` rolled up through `exam_version_topics.syllabus_node_id` and `syllabus_nodes.path` | roll-up view |
| Practice session | `practice_sessions` totals; its `question_attempts` | key |
| Assessment attempt | A session with `mode` in (`form`, `adaptive_mock`, `sectional`), with its `session_sections` and `score_estimates` | key |

```sql
-- Topic counters of an enrolment, rolled up to every syllabus node of its current exam version.
create view v_enrolment_syllabus_performance with (security_invoker = true) as
select p.user_id, p.enrolment_id, anc.id as syllabus_node_id, anc.node_type, anc.code,
       sum(p.answered) as answered, sum(p.correct) as correct, sum(p.marks) as marks
from enrolment_topic_performance p
join enrolments e            on e.id = p.enrolment_id
join exam_version_topics evt on evt.exam_version_id = e.exam_version_id
                            and evt.taxonomy_node_id = p.taxonomy_node_id
join syllabus_nodes leaf     on leaf.id = evt.syllabus_node_id
join syllabus_nodes anc      on anc.syllabus_version_id = leaf.syllabus_version_id
                            and leaf.path <@ anc.path
group by p.user_id, p.enrolment_id, anc.id, anc.node_type, anc.code;
```

Counters are keyed by taxonomy topic, which is stable. History from earlier exam versions therefore rolls up onto the **current** syllabus without re-keying, for example when the student moves from the 2026 to the 2027 cycle, or the authority revises chapter names. Topics outside the new syllabus simply don't appear.

## 7. Write path

### 7.1 RPCs

| RPC | Replaces | Does (one transaction) |
|---|---|---|
| `record_practice_session(p jsonb)` | `save_progress` for scores, stats, daily, activity, mistakes, seen, level, plan, badges | Upserts the session and scope; inserts attempts (idempotent on `user_id, session_id, position`); updates topic performance, daily and series activity, review items, skill level, plan day, badges and score estimates |
| `save_session_progress(p jsonb)` | `save_progress('sat-prep-fulltest')` | Upserts an in-progress timed session (`resume_state`) and any submitted `session_sections` with their attempts; throttled during a section |
| `finish_session(p jsonb)` | `save_progress('sat-prep-tests')` | Completes a timed session; writes score estimates per scale, review items and aggregates |
| `set_enrolment(...)` (exists) | `sat-prep-profile.test / testDate / targetScore` | Keeps its signature. A new overload takes `p_exam`, `p_exam_version`, `p_stage_code` |
| `set_active_enrolment(p_enrolment uuid)` | `profiles.active_pack` | Sets `profiles.active_enrolment_id` |
| `record_study_time`, `save_goal`, `save_settings`, `my_dashboard(p_enrolment uuid)` | as revision 1 | `my_dashboard` now takes the enrolment |

### 7.2 Payload (illustrative)

```jsonc
{
  "session": { "id": "0c9e…", "enrolment_id": "5a1f…", "exam_version": "neet-ug:2026",
               "pack": "neet", "mode": "chapter", "scope": ["neet-ug-2026/phy.u2"],
               "difficulty": "auto", "length": 10, "timing": "untimed", "lang": "en",
               "started_at": "2026-11-16T09:12:03Z", "finished_at": "2026-11-16T09:24:40Z",
               "local_day": "2026-11-16", "release": "neet@3/9f2c…" },
  "attempts": [
    { "pos": 0, "q": "phy:f9jlscq05h", "rev": 1, "topic": "phy.kinematics.projectile",
      "response": { "picked": 1 }, "outcome": "correct", "fraction": 1,
      "marks": 4, "scheme": "neet-mcq", "hinted": false, "time_ms": 41000,
      "irt": [1.0, -0.4, 0.22], "answered_at": "2026-11-16T09:12:44Z" }
  ],
  "derived": { "level": { "phy": { "tier": "medium", "sets": [] } },
               "plan": null, "badges": [] }    // client-computed (revision 1 decision Q4)
}
```

### 7.3 Validation inside the RPC

1. `auth.uid()` is not null and `can_sync(uid)` is true (the consent gate, unchanged).
2. The enrolment belongs to the caller and is not `withdrawn`. The exam version belongs to the enrolment's exam (composite FK).
3. Each question exists and is live or retired. Its `rev` ≤ `current_rev`. Its taxonomy node is in `exam_version_topics` for the session's exam version, and its bank is shipped by `pack_exams` × `pack_banks` (rule R-2). A failure rejects the attempt, not the session, and is reported back.
4. `outcome` agrees with `response` (blank ⇔ unattempted). `marks` are within the scheme's bounds, the scheme belongs to the session's exam, and the scheme's `partial_rule` allows partial marks.
5. Review state: when `questions.reset_rev > review_items.state_rev`, the state is reset before applying the attempt (`resetProgress`).
6. Size caps per call (attempts ≤ 200), as `save_progress` caps value size today.

The client remains authoritative for computing outcomes, marks and θ (rule R-9). The server checks consistency and bounds. It does not recompute.

## 8. Functional dependencies and normal form (learner tables)

| Table | Functional dependencies | Normal form and deliberate exceptions |
|---|---|---|
| `enrolments` | **id** → user_id, exam_id, exam_version_id, exam_stage_code, stage, exam_date, target, target_scale_id, status, active; (user_id, exam_id) → id. Transitional: (user_id, pack_id) → id | BCNF once `pack_id` is retired. During the transition `pack_id` is derivable from `exam_id` through `pack_exams` (each exam in the planned catalogue is served by exactly one pack) |
| `practice_sessions` | **id** → user_id, enrolment_id, exam_id, exam_version_id, pack_id, mode, …; enrolment_id → user_id, exam_id | `user_id` and `exam_id` are transitively dependent through `enrolment_id`. **Kept on purpose:** `user_id` for RLS and indexing, and `exam_id` for the composite FKs that guarantee consistency. Neither can drift, because both are FK-bound |
| `practice_sessions.exam_version_id` | Not dependent on `enrolment_id` (the enrolment's version changes over time) | A historical fact, not a copy |
| `practice_sessions.n_*`, `marks_total` | Derivable from `question_attempts` | Maintained in the same transaction for list views |
| `question_attempts` | (**user_id, id**) → everything; (user_id, session_id, position) → id | `taxonomy_node_id`, `irt_*`, `question_rev`, `marking_scheme_id` are **snapshots** (rule R-8), not dependencies on `question_id` |
| `question_attempts.local_day` | Not derivable (the timezone at the time) | Fact |
| `enrolment_topic_performance`, `daily_*`, `score_estimates` (practice) | Derivable from attempts | Maintained aggregates; a rebuild function recomputes them |
| `review_items` | (**user_id, question_id**) → state | BCNF |
| `daily_enrolment_activity`, `skill_levels` | `user_id` dependent on `enrolment_id` | For RLS; FK-consistent through the enrolment's user (enforced by the RPC; optionally a composite FK on (`enrolment_id`, `user_id`)) |

## 9. Performance considerations

| Topic | Approach |
|---|---|
| Attempt volume | About 20-60 rows per active student per day. At 1M students that's 20-60M rows per day. **Hash-partition by `user_id`** (for example 32 partitions) so per-student queries and RLS hit one partition. BRIN on `answered_at` for time-range analytics. Rows stay narrow (no content) |
| Archival | Move attempts older than the retention window (decision Q3) to cold storage, or drop per partition. `run_retention()` already deletes inactive accounts with cascade |
| Write amplification | One RPC per finished set (not per answer). Aggregates are upserted once per touched key in that transaction. Today it is "one whole JSONB document per key per change" |
| Hot rows | Contention is per student only (`daily_activity`, `enrolment_topic_performance` rows of one user) |
| Dashboard read | `my_dashboard(enrolment)` reads aggregates and the last N estimates by index (`score_estimates_chart`, `practice_sessions_enrolment`) |
| Roll-ups | `v_enrolment_syllabus_performance` works over one enrolment's counters (hundreds of rows) joined to the small generated `exam_version_topics`. It is cheap per student. Cohort analytics run on a replica or a warehouse export, not on these views |
| Daily report | Set-based due query (revision 1 gap analysis), now reading `daily_enrolment_activity` per active enrolment |
| Calibration (planned, `item_responses` in `ops/platform-plan.md` section 3) | A pseudonymous export of `question_attempts` (no `user_id`), gated by consent and age, rather than a second write path |

## 10. RLS and security

| Table | Select | Write |
|---|---|---|
| `enrolments` | own rows (exists) | `set_enrolment()`, `set_active_enrolment()` |
| `practice_sessions`, `session_scope_nodes`, `session_sections`, `question_attempts`, `review_items`, `enrolment_topic_performance`, `daily_activity`, `daily_enrolment_activity`, `skill_levels`, `study_plan_days`, `score_estimates` | `user_id = (select auth.uid())` | RPCs only (`SECURITY DEFINER`, `set search_path = ''`, `can_sync()` gate) |
| `written_responses`, `evaluations` (planned) | own rows | RPCs; AI evaluation through an Edge Function with the service role |
| Views | `security_invoker = true`, so the base-table RLS applies | none |

Further rules:
- **Every learner table carries `user_id`**, so every policy is the same cheap predicate (initplan-cached `auth.uid()`, as today). No policy joins through `enrolments`.
- **Enrolment age gate:** `exams.audience_min_age` is checked by `set_enrolment()`, the same rule as packs today. Government exams record `minors_expected = false`. That is informational and doesn't block minors who are legitimately preparing.
- **Parents and teachers** get no row access in this design. Parent reports keep going through the Edge Function with the service role (unchanged). Teacher access is open question U6.
- **Export and deletion:** `exportMyData` adds the new tables. Deletion cascades from `auth.users`, as for every per-student table today.

## 11. Fit with the current client

| Current code | Change (when approved) |
|---|---|
| `startSection()`, `beginSet()` | Create a session object with a UUID, `enrolment_id`, `mode` (from `currentSection`: `reading`, `writing`, `math`, `rw` → `subject`; `mixed` → `mixed`; topic picks → `topic`; due review → `review_due`), and scope (syllabus node IDs from the pack views) |
| `handleSubmit()` | Append an attempt (`outcome` from `core/qtypes.js` `score`, `marks` when the pack has a marking scheme) |
| `showResults()`, `leaveQuiz()` | Close the session (`completed` / `abandoned`), put it in the outbox, keep updating local aggregates for the instant UI |
| `startFullTest()`, `beginModule()`, `submitModule()`, `finishFullTest()` | Session `mode = adaptive_mock`; each module is a `session_section`; `save_session_progress` on submit; `finish_session` at the end |
| `EXAM_PACKS.active()` (`ACTIVE = "sat"`) | Reads the active enrolment's pack (E1.8 pack switcher) |
| `core/storage-keys.js` | No change to existing keys. One new device-only key for the outbox (revision 1 migration plan). Optionally an `xp.pf.active` platform key mirrors `profiles.active_enrolment_id` for offline start |
| `backend.js` (Supabase and the IndexedDB mock) | New methods for the RPCs; the mock implements the same shapes (the demo and tests depend on it) |

## 12. Open items specific to the engine

| # | Item | Recommendation |
|---|---|---|
| E-1 | Should practice outside a mock show marks (+4/−1) or only right and wrong? | Store marks when the enrolment's exam has a default scheme for the qtype. Display is a product choice |
| E-2 | Are previous-paper forms licensed or original "pyq-style" items? | Legal (domain model U1). The engine treats both as `form` |
| E-3 | Does a session ever span two enrolments (for example a "physics for JEE and NEET" mixed set)? | **No.** The student practises in one exam context at a time. Shared state (review queue, seen) already avoids duplicate work |
| E-4 | Where is time per question measured? | Client, rounded to whole seconds; stored only if compliance allows (revision 1 Q2) |
| E-5 | Recompute marks after a key correction automatically? | Yes, for timed sessions (scores are user-visible); a batch job driven by `question_revisions` |
