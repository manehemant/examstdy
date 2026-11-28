# Database ERD and Workflow Diagrams

Part 6 of the architecture set, **revision 2** (universal exam platform).

Column-level definitions:
- catalogue and content: [Exam_Catalogue_and_Syllabus_Architecture.md](Exam_Catalogue_and_Syllabus_Architecture.md), section 5;
- learner and scoring: [Universal_Practice_Engine_Architecture.md](Universal_Practice_Engine_Architecture.md), sections 4-5;
- index: [Existing_vs_Proposed_Database_Mapping.md](Existing_vs_Proposed_Database_Mapping.md), section 6.

Legend:
- **"exists"** in an entity's comment means the table is in `supabase/migrations/` today.
- **(planned)** marks commerce tables designed for E2.6.
- All other tables are proposed.

Diagrams show the main columns only.

## 1. Entity-relationship diagrams

There are five parts. They share `EXAMS`, `EXAM_VERSIONS`, `EXAM_SECTIONS`, `SYLLABUS_NODES`, `TAXONOMY_NODES`, `QUESTIONS`, `PACKS`, `PROFILES` and `ENROLMENTS`.

### 1a. Exam identity, pattern and scoring definitions

```mermaid
erDiagram
    EXAM_CATEGORIES |o--o{ EXAM_CATEGORIES : parent
    EXAM_CATEGORIES ||--o{ EXAMS : classifies
    EXAM_AUTHORITIES ||--o{ EXAMS : conducts
    EXAMS |o--o{ EXAMS : "family parent"
    EXAMS ||--o{ EXAM_RELATIONSHIPS : from
    EXAMS ||--o{ EXAM_RELATIONSHIPS : to
    EXAMS ||--|{ EXAM_VERSIONS : "cycles"
    EXAM_VERSIONS ||--o{ EXAM_EVENTS : dates
    EXAM_VERSIONS ||--|{ EXAM_STAGES : "stages (default row)"
    EXAM_STAGES ||--|{ EXAM_PAPERS : papers
    EXAM_PAPERS ||--|{ EXAM_SECTIONS : "sections (default row)"
    EXAM_SECTIONS |o--o{ EXAM_SECTIONS : "routed from"
    EXAMS ||--o{ MARKING_SCHEMES : defines
    MARKING_SCHEMES ||--o{ EXAM_SECTIONS : marks
    EXAM_SECTIONS ||--o{ EXAM_SECTION_QTYPES : allows
    QUESTION_TYPES ||--o{ EXAM_SECTION_QTYPES : ""
    EXAM_VERSIONS ||--o{ SCORE_SCALES : reports
    SCORING_MODELS ||--o{ SCORE_SCALES : computes
    EXAM_PAPERS |o--o{ SCORE_SCALES : "paper scale"
    SCORE_SCALES ||--o{ SCORE_BANDS : bands
    EXAM_VERSIONS ||--o{ QUALIFYING_RULES : "pass rules"
    SCORE_SCALES ||--o{ QUALIFYING_RULES : on

    EXAM_CATEGORIES {
        text id PK
        text parent_id FK
        jsonb name
    }
    EXAM_AUTHORITIES {
        text id PK "cbse, cisce, upsc, nta, college-board"
        text authority_type
        text country
        text subdivision "IN-MH"
        jsonb trademark_notice
    }
    EXAMS {
        text id PK "sat, upsc-cse, cbse-class-10"
        text parent_exam_id FK
        text category_id FK
        text authority_id FK
        text exam_kind
        jsonb name
        smallint grade_min
        smallint grade_max
        smallint audience_min_age
        bool is_enrollable
        text status
    }
    EXAM_RELATIONSHIPS {
        text from_exam_id PK, FK
        text to_exam_id PK, FK
        text kind PK "qualifies_for"
    }
    EXAM_VERSIONS {
        bigint id PK
        text exam_id FK
        text code "2027, 2026-27"
        smallint exam_year
        text academic_year
        text pattern_status
        bool is_default
    }
    EXAM_EVENTS {
        bigint id PK
        bigint exam_version_id FK
        text kind
        date starts_on
        bool tentative
    }
    EXAM_STAGES {
        bigint id PK
        bigint exam_version_id FK
        text code "prelims, main"
        bigint syllabus_version_id FK
        bool counts_for_final_merit
    }
    EXAM_PAPERS {
        bigint id PK
        bigint stage_id FK
        text code "gs1, p1, science"
        text mode
        smallint minutes
        numeric max_marks
        bool is_practisable
        bool is_qualifying
    }
    EXAM_SECTIONS {
        bigint id PK
        bigint paper_id FK
        text code
        smallint question_count
        bigint marking_scheme_id FK
        jsonb attempt_rule
        text adaptivity
        bigint routed_from_section_id FK
    }
    MARKING_SCHEMES {
        bigint id PK
        text exam_id FK
        text code "neet-mcq, jadv-multi-2"
        numeric marks_correct
        numeric marks_wrong
        numeric marks_blank
        jsonb partial_rule
    }
    SCORING_MODELS {
        bigint id PK
        text code "irt-scaled, raw-marks, grade-band"
    }
    SCORE_SCALES {
        bigint id PK
        bigint exam_version_id FK
        text code "total, rw, gs1"
        bigint scoring_model_id FK
        numeric min_value
        numeric max_value
        numeric step
    }
    SCORE_BANDS {
        bigint id PK
        bigint score_scale_id FK
        jsonb label
        numeric lower_value
        numeric upper_value
        text kind
    }
    QUALIFYING_RULES {
        bigint id PK
        bigint exam_version_id FK
        bigint score_scale_id FK
        numeric min_percent
        text category
    }
```

### 1b. Syllabus, content taxonomy and question registry

```mermaid
erDiagram
    EXAM_AUTHORITIES ||--o{ SYLLABUS_VERSIONS : publishes
    SYLLABUS_VERSIONS ||--o{ EXAM_STAGES : "syllabus of"
    SYLLABUS_VERSIONS ||--|{ SYLLABUS_NODES : contains
    SYLLABUS_NODES |o--o{ SYLLABUS_NODES : parent
    SUBJECTS |o--o{ SYLLABUS_NODES : subject
    EXAM_SECTIONS ||--o{ EXAM_SECTION_SYLLABUS : "draws from"
    SYLLABUS_NODES ||--o{ EXAM_SECTION_SYLLABUS : ""
    SYLLABUS_NODES ||--o{ EXAM_SYLLABUS_MAPPINGS : "covered by"
    TAXONOMY_NODES ||--o{ EXAM_SYLLABUS_MAPPINGS : covers
    SUBJECTS |o--o{ BANKS : discipline
    BANKS ||--|{ TAXONOMY_NODES : classifies
    TAXONOMY_NODES |o--o{ TAXONOMY_NODES : parent
    TAXONOMY_NODES ||--o{ QUESTIONS : "primary topic"
    QUESTIONS ||--o{ QUESTION_TAXONOMY : "also in"
    TAXONOMY_NODES ||--o{ QUESTION_TAXONOMY : ""
    QUESTION_TYPES ||--o{ QUESTIONS : typed
    QUESTIONS |o--o{ QUESTIONS : "set parent, replaced_by"
    QUESTIONS ||--|{ QUESTION_REVISIONS : revisions
    QUESTIONS ||--o{ QUESTION_LANGUAGES : translations
    QUESTIONS ||--o{ QUESTION_PACK_LEVELS : "shipped by"
    PACKS ||--o{ QUESTION_PACK_LEVELS : ""
    PACKS ||--o{ PACK_BANKS : ships
    BANKS ||--o{ PACK_BANKS : ""
    PACKS ||--o{ PACK_EXAMS : serves
    EXAMS ||--o{ PACK_EXAMS : "served by"
    PACKS ||--o{ CONTENT_RELEASES : publishes
    PACKS ||--o{ ASSESSMENT_FORMS : offers
    EXAM_VERSIONS ||--o{ ASSESSMENT_FORMS : "form of"
    ASSESSMENT_FORMS ||--|{ ASSESSMENT_FORM_ITEMS : items
    QUESTIONS ||--o{ ASSESSMENT_FORM_ITEMS : ""
    EXAM_VERSIONS ||--o{ EXAM_VERSION_TOPICS : "generated scope"
    TAXONOMY_NODES ||--o{ EXAM_VERSION_TOPICS : ""
    SYLLABUS_NODES ||--o{ EXAM_VERSION_TOPICS : "rolls up to"

    SYLLABUS_VERSIONS {
        bigint id PK
        text authority_id FK
        text code
        date effective_from
        date effective_to
        text status
    }
    SYLLABUS_NODES {
        bigint id PK
        bigint syllabus_version_id FK
        bigint parent_id FK
        text node_type "subject, unit, chapter, topic, domain, skill"
        text lineage_key
        ltree path
        numeric weight
        smallint grade
    }
    EXAM_SYLLABUS_MAPPINGS {
        bigint syllabus_node_id PK, FK
        text taxonomy_node_id PK, FK
        text coverage
        bool is_primary
        text basis
    }
    SUBJECTS {
        text id PK "physics, mathematics"
        jsonb name
    }
    BANKS {
        text id PK "exists: sat-r, phy, gs"
        text subject_id FK
        text status
    }
    TAXONOMY_NODES {
        text id PK "phy.kinematics.projectile, main-idea"
        text bank_id FK
        text parent_id FK
        text node_type
        ltree path
        text status
    }
    QUESTIONS {
        text id PK
        text bank_id FK
        text taxonomy_node_id FK
        text qtype FK
        text set_id FK
        int current_rev
        int reset_rev
        text status
        smallint toughness
        date valid_until
    }
    QUESTION_REVISIONS {
        text question_id PK, FK
        int rev PK
        bool reset_progress
    }
    QUESTION_LANGUAGES {
        text question_id PK, FK
        text lang PK
        int translated_rev
    }
    QUESTION_PACK_LEVELS {
        text question_id PK, FK
        text pack_id PK, FK
        text level
    }
    PACKS {
        text id PK "exists"
        text status
        smallint audience_min_age
    }
    PACK_EXAMS {
        text pack_id PK, FK
        text exam_id PK, FK
        text stage_code
    }
    ASSESSMENT_FORMS {
        text id PK
        text pack_id FK
        bigint exam_version_id FK
        text kind
    }
    ASSESSMENT_FORM_ITEMS {
        text form_id PK, FK
        bigint section_id PK, FK
        smallint position PK
        text question_id FK
        int question_rev
    }
    EXAM_VERSION_TOPICS {
        bigint exam_version_id PK, FK
        text taxonomy_node_id PK, FK
        bigint syllabus_node_id FK
        bigint section_id FK
    }
```

### 1c. Student, enrolment, consent and reporting

```mermaid
erDiagram
    AUTH_USERS ||--|| PROFILES : "1:1"
    PROFILES ||--o{ ENROLMENTS : "enrols in"
    EXAMS ||--o{ ENROLMENTS : ""
    EXAM_VERSIONS ||--o{ ENROLMENTS : "current cycle"
    SCORE_SCALES |o--o{ ENROLMENTS : "target unit"
    PROFILES |o--o| ENROLMENTS : "active enrolment"
    PROFILES ||--o| USER_SETTINGS : "1:0..1"
    PROFILES ||--o{ CONSENTS : requests
    PROFILES ||--o{ PARENT_CONTACTS : "reports to (max 3)"
    PARENT_CONTACTS ||--o{ LINK_TOKENS : links
    CONSENTS ||--o{ LINK_TOKENS : "consent session"
    PROFILES ||--o{ REPORT_LOG : ""
    PARENT_CONTACTS |o--o{ REPORT_LOG : "sent to"

    PROFILES {
        uuid id PK, FK "exists"
        smallint birth_year
        text country
        smallint grade "canonical"
        text consent_status
        bool share_allowed
        text timezone
        text locale
        uuid active_enrolment_id FK "new"
        text active_pack FK "transitional"
    }
    ENROLMENTS {
        uuid id PK "new key"
        uuid user_id FK "exists"
        text exam_id FK "new"
        bigint exam_version_id FK "new"
        text exam_stage_code "new"
        text stage "learner situation"
        date exam_date
        numeric target
        bigint target_scale_id FK "new"
        text status "new"
        text pack_id FK "transitional"
    }
    USER_SETTINGS {
        uuid user_id PK, FK
        jsonb prefs
        jsonb practice
        jsonb flags
    }
    CONSENTS {
        uuid id PK "exists"
        uuid user_id FK
        text method
        timestamptz confirmed_at
    }
    PARENT_CONTACTS {
        uuid id PK "exists"
        uuid user_id FK
        text email
        text kind
        timestamptz confirmed_at
    }
    LINK_TOKENS {
        bigint id PK "exists"
        text token_hash UK
        uuid contact_id FK
        uuid consent_id FK
    }
    REPORT_LOG {
        bigint id PK "exists"
        uuid user_id FK
        uuid contact_id FK
        date report_day
        text status
    }
```

The following consent and support tables exist and are unchanged:
- `consent_records` (no FK, by design);
- `consent_ages`;
- `card_refunds`;
- `link_requests`.

They aren't drawn.

### 1d. Practice engine, assessment and performance

```mermaid
erDiagram
    ENROLMENTS ||--o{ PRACTICE_SESSIONS : "context of"
    EXAM_VERSIONS ||--o{ PRACTICE_SESSIONS : "version at the time"
    PACKS ||--o{ PRACTICE_SESSIONS : "content from"
    ASSESSMENT_FORMS |o--o{ PRACTICE_SESSIONS : "form taken"
    PRACTICE_SESSIONS ||--o{ SESSION_SCOPE_NODES : scope
    SYLLABUS_NODES ||--o{ SESSION_SCOPE_NODES : ""
    PRACTICE_SESSIONS ||--o{ SESSION_SECTIONS : "timed parts"
    EXAM_SECTIONS ||--o{ SESSION_SECTIONS : ""
    PRACTICE_SESSIONS ||--o{ QUESTION_ATTEMPTS : contains
    SESSION_SECTIONS |o--o{ QUESTION_ATTEMPTS : "in section"
    QUESTIONS ||--o{ QUESTION_ATTEMPTS : answered
    TAXONOMY_NODES ||--o{ QUESTION_ATTEMPTS : "topic snapshot"
    MARKING_SCHEMES |o--o{ QUESTION_ATTEMPTS : "marked by"
    PROFILES ||--o{ REVIEW_ITEMS : "review queue"
    QUESTIONS ||--o{ REVIEW_ITEMS : ""
    ENROLMENTS ||--o{ ENROLMENT_TOPIC_PERFORMANCE : counters
    TAXONOMY_NODES ||--o{ ENROLMENT_TOPIC_PERFORMANCE : ""
    ENROLMENTS ||--o{ SCORE_ESTIMATES : scores
    PRACTICE_SESSIONS |o--o{ SCORE_ESTIMATES : "scored by"
    SCORE_SCALES ||--o{ SCORE_ESTIMATES : "on scale"
    SCORE_BANDS |o--o{ SCORE_ESTIMATES : band
    PROFILES ||--o{ DAILY_ACTIVITY : streaks
    ENROLMENTS ||--o{ DAILY_ENROLMENT_ACTIVITY : "per series"
    ENROLMENTS ||--o{ SKILL_LEVELS : "per series"
    ENROLMENTS ||--o{ STUDY_PLAN_DAYS : plan
    PROFILES ||--o| STUDY_GOALS : ""
    PROFILES ||--o{ STUDY_GOAL_SCHEDULES : ""
    PROFILES ||--o{ USER_BADGES : ""

    PRACTICE_SESSIONS {
        uuid id PK "device UUID"
        uuid user_id FK
        uuid enrolment_id FK
        text exam_id FK "composite FK guard"
        bigint exam_version_id FK
        text pack_id FK
        text mode
        text difficulty
        text form_id FK
        text timing
        text status
        jsonb resume_state
        bigint legacy_test_id
        date local_day
    }
    SESSION_SCOPE_NODES {
        uuid session_id PK, FK
        bigint syllabus_node_id PK, FK
    }
    SESSION_SECTIONS {
        bigint id PK
        uuid session_id FK
        bigint exam_section_id FK
        text route_tier
        int used_ms
        bool time_up
        numeric theta
        numeric raw_marks
    }
    QUESTION_ATTEMPTS {
        bigint id PK
        uuid user_id PK "partition key"
        uuid session_id FK
        bigint session_section_id FK
        smallint position
        text question_id FK
        int question_rev
        text taxonomy_node_id FK
        jsonb response
        text outcome
        numeric score_fraction
        numeric marks_awarded
        bigint marking_scheme_id FK
        int time_ms
        date local_day
    }
    REVIEW_ITEMS {
        uuid user_id PK, FK
        text question_id PK, FK
        smallint step
        date due
        int state_rev
        timestamptz cleared_at
    }
    ENROLMENT_TOPIC_PERFORMANCE {
        uuid enrolment_id PK, FK
        text taxonomy_node_id PK, FK
        int answered
        int correct
        numeric marks
        varchar recent
    }
    SCORE_ESTIMATES {
        bigint id PK
        uuid enrolment_id FK
        uuid session_id FK
        bigint score_scale_id FK
        text source
        numeric raw_marks
        numeric theta
        numeric scaled
        bigint band_id FK
        bool qualifies
    }
    DAILY_ACTIVITY {
        uuid user_id PK, FK
        date local_day PK
        int answered
        int study_seconds
        bool goal_met
    }
    DAILY_ENROLMENT_ACTIVITY {
        uuid enrolment_id PK, FK
        date local_day PK
        text series_key PK "rw, phy, gs1"
        int answered
        int correct
    }
    SKILL_LEVELS {
        uuid enrolment_id PK, FK
        text series_key PK
        text tier
        jsonb recent_sets
    }
    STUDY_PLAN_DAYS {
        uuid enrolment_id PK, FK
        date day PK
        smallint planned
        smallint done
        jsonb tasks
    }
    STUDY_GOALS {
        uuid user_id PK, FK
        text type
        smallint amount
    }
    STUDY_GOAL_SCHEDULES {
        uuid user_id PK, FK
        date effective_from PK
    }
    USER_BADGES {
        uuid user_id PK, FK
        text badge_id PK
        date earned_on
    }
```

### 1e. Commerce (planned, E2.6)

```mermaid
erDiagram
    PLANS ||--|{ PLAN_SCOPES : covers
    PLAN_SCOPES }o--o| PACKS : "scope pack"
    PLAN_SCOPES }o--o| EXAMS : "scope exam"
    PLAN_SCOPES }o--o| EXAM_CATEGORIES : "scope category"
    PLANS ||--o{ SUBSCRIPTIONS : ""
    PLANS ||--o{ PAYMENTS : ""
    PROFILES ||--o{ PAYMENTS : pays
    PROFILES ||--o{ SUBSCRIPTIONS : ""
    SUBSCRIPTIONS |o--o{ PAYMENTS : renewals
    PROFILES ||--o{ ENTITLEMENTS : "is entitled"
    PLANS ||--o{ ENTITLEMENTS : grants
    PACKS |o--o{ ENTITLEMENTS : "delivery check"
    PAYMENTS |o--o{ ENTITLEMENTS : "paid by"

    PLANS {
        text id PK
        jsonb name
        int price_minor
        text currency
        text interval
        bool active
    }
    PLAN_SCOPES {
        text plan_id PK, FK
        text scope_kind PK "pack, exam, category"
        text scope_id PK
    }
    SUBSCRIPTIONS {
        uuid id PK "only if recurring"
        uuid user_id FK
        text plan_id FK
        text status
    }
    PAYMENTS {
        uuid id PK
        uuid user_id FK
        text plan_id FK
        text provider_payment_id UK
        text status
    }
    ENTITLEMENTS {
        bigint id PK "exists"
        uuid user_id FK
        text pack_id FK
        text plan_id FK
        uuid payment_id FK
        timestamptz starts_at
        timestamptz ends_at
    }
```

### Relationship summary

| Type | Examples |
|---|---|
| One-to-one | `auth.users` ↔ `profiles`; `profiles` ↔ `user_settings`, `study_goals`, `student_progress_summary` (0..1); `profiles` → active enrolment (0..1) |
| One-to-many (tree) | `exam_categories`, `exams` (family), `syllabus_nodes`, `taxonomy_nodes` (self-referencing parents) |
| One-to-many (pattern chain) | `exams` → `exam_versions` → `exam_stages` → `exam_papers` → `exam_sections` (each at least one; default rows) |
| One-to-many (learner) | `enrolments` → `practice_sessions` → `session_sections` / `question_attempts`; `enrolments` → topic performance, series activity, levels, plan days, score estimates |
| Many-to-many | `syllabus_nodes` ↔ `taxonomy_nodes` (`exam_syllabus_mappings`); `exam_sections` ↔ `syllabus_nodes`, `question_types`; `questions` ↔ `taxonomy_nodes` (`question_taxonomy`), `packs` (`question_pack_levels`); `packs` ↔ `banks`, `exams`; `profiles` ↔ `exams` (`enrolments`); `plans` ↔ packs, exams and categories (`plan_scopes`) |
| Generated | `exam_version_topics` (from stages, section syllabus and mappings) |
| Consistency guards | `practice_sessions` (`enrolment_id`, `exam_id`) and (`exam_version_id`, `exam_id`); `syllabus_nodes` and `taxonomy_nodes` same-tree parents; `questions` (`bank_id`, `taxonomy_node_id`) |

Revision 1's **exclusive arc** (an attempt belongs to a session *or* a test module) is gone. Every attempt belongs to a session, and optionally to one of its sections.

## 2. Workflow diagrams

### 2.1 Student practice: today and proposed

```mermaid
sequenceDiagram
    autonumber
    actor S as Student
    participant UI as script.js
    participant LS as localStorage
    participant SY as sync / outbox
    participant DB as Supabase

    rect rgba(127,127,127,0.08)
    note over S,DB: TODAY (SAT only)
    S->>UI: Pick section / topics (startSection)
    UI->>UI: ensureSections → GET data/v4/*.json
    loop each question
        S->>UI: Submit (handleSubmit)
        UI->>LS: mistakes, stats, daily, activity, badges
    end
    UI->>LS: scores, level, plan (showResults)
    SY->>DB: save_progress(key, whole JSON) per changed key + _digest
    end

    rect rgba(127,127,127,0.08)
    note over S,DB: PROPOSED (any exam)
    S->>UI: Choose node in the exam syllabus (subject / chapter / topic)
    UI->>UI: session = { uuid, enrolment, exam version, mode, scope }
    UI->>UI: pick eligible questions from pack chunks (offline)
    loop each question
        S->>UI: Submit
        UI->>UI: outcome (qtypes.score), marks (scheme)
        UI->>LS: local aggregates (instant UI) + outbox
    end
    SY->>DB: record_practice_session(session, attempts[])
    DB->>DB: check consent, enrolment, eligibility (exam_version_topics)
    DB->>DB: insert session, scope, attempts
    DB->>DB: upsert enrolment topic performance, daily + series activity, review items, level, plan, estimates
    DB-->>SY: ack (idempotent on session id + position)
    end
```

### 2.2 Mock examination (one engine for adaptive tests and fixed forms)

```mermaid
flowchart TD
    A[Start mock<br/>adaptive_mock or form] --> B[practice_sessions INSERT<br/>timing exam_timed, status in_progress,<br/>enrolment + exam version]
    B --> C{Section order from<br/>exam_papers / exam_sections}
    C --> D[Section intro]
    D --> E{Builder}
    E -- adaptive_mock --> F[Dynamic build<br/>SAT buildModule, GRE section route]
    E -- form --> G[assessment_form_items<br/>for this section]
    F --> H[Answer within section<br/>resume_state local every second,<br/>server on submit and throttled]
    G --> H
    H --> I{Submit section<br/>or time up}
    I --> J[session_sections UPSERT<br/>used_ms, time_up, raw_marks, theta]
    J --> K[question_attempts INSERT<br/>outcome, marks under section scheme,<br/>IRT snapshot, pretest flag]
    K --> L{Routes next section?<br/>adaptivity module or section}
    L -- yes --> M[route tier from θ<br/>SCORING.route] --> C
    L -- no --> N{More sections?}
    N -- "yes (break if the pattern has one)" --> C
    N -- no --> O[finish_session]
    O --> P[score_estimates per score_scale<br/>scaled, band, qualifies]
    P --> Q[review_items for missed,<br/>topic performance, activity]
    Q --> R[Report: per section, per paper,<br/>qualifying chips, band]
```

### 2.3 Student performance tracking

```mermaid
flowchart LR
    QA[(question_attempts)] -->|same txn| ETP[(enrolment_topic_performance)]
    QA -->|same txn| DA[(daily_activity<br/>student)]
    QA -->|same txn| DEA[(daily_enrolment_activity<br/>enrolment × series)]
    QA -->|same txn| RI[(review_items<br/>student)]
    PS[(practice_sessions)] --> SE[(score_estimates)]
    SS[(session_sections)] --> SE
    ETP --> V1[[v_enrolment_syllabus_performance]]
    EVT[(exam_version_topics)] --> V1
    SN[(syllabus_nodes path)] --> V1
    V1 --> DASH[Dashboard: subject / chapter / topic]
    SE --> CH[Progress chart per scale]
    SE --> LV[(skill_levels)]
    DA --> ST[Streak and goal ring]
    DEA --> RPT[[v_report_day]]
    SE --> RPT
    SS --> V2[[v_paper_performance]]
    QA -.rebuild function.-> ETP
    QA -.rebuild function.-> DEA
```

### 2.4 Parent reporting

```mermaid
sequenceDiagram
    autonumber
    participant CRON as pg_cron (hourly)
    participant EF as Edge daily-report
    participant DB as Postgres
    participant MAIL as Resend
    actor P as Parent / tutor

    CRON->>EF: POST (x-cron-secret)
    EF->>DB: consent follow-ups, refund retries (unchanged)
    note over EF,DB: PROPOSED: one set-based query
    EF->>DB: due students (local hour = 7 in SQL), consent ok,<br/>confirmed contacts, v_report_day for yesterday<br/>per active enrolment (series from the exam, not rw/math)
    DB-->>EF: batch of (student, contacts, per-exam summary)
    loop each contact (batched sends)
        EF->>DB: insert report_log (claim, unique contact + day)
        EF->>DB: mint link_tokens (unsubscribe, manage, revoke)
        EF->>MAIL: send (List-Unsubscribe one-click)
        EF->>DB: update report_log sent / failed
    end
    MAIL-->>P: Daily report, one block per exam studied that day
```

### 2.5 Exam selection, enrolment, switching and subscription

```mermaid
sequenceDiagram
    autonumber
    actor S as Student
    participant UI as App
    participant RPC as Postgres RPC
    participant EF as Edge payments (planned)
    participant PSP as Stripe / Razorpay

    S->>UI: Browse exams (category → authority → exam)
    UI->>RPC: select published exams (age, country filters)
    S->>UI: Choose exam (and stage focus, cycle, date, target)
    UI->>RPC: set_enrolment(exam, exam_version, stage_code, …)
    RPC->>RPC: age gate (exams.audience_min_age), consent gate
    RPC->>RPC: upsert enrolments (user, exam) and set active_enrolment_id
    RPC-->>UI: my_enrolments()
    UI->>UI: load pack for the exam (pack_exams) and its syllabus view
    alt pack free or entitlement active
        UI->>UI: load chunks (static, or signed URLs)
    else paid pack, no entitlement
        S->>UI: Buy plan (scope: pack, exam or category)
        UI->>EF: create checkout (plan_id)
        EF->>PSP: checkout session
        PSP->>EF: webhook (signed)
        EF->>RPC: insert payments (unique provider id)
        EF->>RPC: insert entitlements per pack in the plan scope
    end
    S->>UI: Switch exam (header pack switcher, E1.8)
    UI->>RPC: set_active_enrolment(other enrolment)
    UI->>UI: dashboard reloads from that enrolment's aggregates only
    note over S,PSP: Minors: purchase rules are an open compliance question
```

### 2.6 Adding a new exam through configuration (no code change)

```mermaid
flowchart LR
    A[Analyst writes packs/new/pack.json<br/>+ facts.md with sources] --> B[Bank syllabus.json<br/>topics 'in' lists, refs]
    B --> C[Items authored and reviewed<br/>content/bank/*.jsonl]
    C --> D[tools/build-content.js<br/>chunks + manifest]
    A --> E[Loader: catalogue rows<br/>exams, versions, stages, papers,<br/>sections, schemes, scales, syllabus]
    B --> F[Loader: taxonomy nodes<br/>+ exam_syllabus_mappings]
    D --> G[Loader: questions, revisions,<br/>languages, pack levels, release]
    E --> H[Loader checks:<br/>pattern complete, mappings resolve,<br/>scope ⊆ pack banks, IDs never vanish]
    F --> H
    G --> H
    H --> I[exam_version_topics generated]
    I --> J[published = true<br/>exam visible in the catalogue]
```

The diagram needs a code change only when the new exam uses a question type not in `core/qtypes.js`, or a scoring model not in `core/scoring.js`.
