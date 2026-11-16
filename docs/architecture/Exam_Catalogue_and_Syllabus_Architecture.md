# Exam Catalogue and Syllabus Architecture

Revision 2. This document details the **exam catalogue** and **content** layers of the [Universal Exam Domain Model](Universal_Exam_Domain_Model.md): logical model, physical PostgreSQL model, ER diagrams, cardinality, functional dependencies, normalisation, sample configurations for each exam pattern, performance, security and how the catalogue is filled from git.

DDL in this document is **illustrative**. It is not a migration, and nothing was run against Supabase.

## 1. Scope and ownership

| Layer | Tables | Owner of the facts | Written by | Read by |
|---|---|---|---|---|
| Exam catalogue | `exam_categories`, `exam_authorities`, `exams`, `exam_relationships`, `exam_versions`, `exam_events`, `exam_stages`, `exam_papers`, `exam_sections`, `exam_section_qtypes`, `exam_section_syllabus`, `syllabus_versions`, `syllabus_nodes`, `exam_syllabus_mappings`, `marking_schemes`, `scoring_models`, `score_scales`, `score_bands`, `qualifying_rules` | Exam authorities, recorded with sources by the exam-pattern analyst in `packs/<id>/pack.json` and `facts.md` | Build loader (service role) | Everyone (published rows); RPCs for validation |
| Content | `subjects`, `banks`, `taxonomy_nodes`, `questions`, `question_taxonomy`, `question_revisions`, `question_languages`, `question_types`, `question_pack_levels`, `packs`, `pack_banks`, `pack_exams`, `content_releases`, `assessment_forms`, `assessment_form_items`, `exam_version_topics` (generated) | SATPrep content team: `content/<bank>/`, `data/v4`, `tools/build-content.js`, `build-bank.js` | Build loader (service role) | Everyone (published rows); RPCs |

Scoring tables are listed here because they are catalogue data. Their behaviour is described in [Universal_Practice_Engine_Architecture.md](Universal_Practice_Engine_Architecture.md), section 5.

## 2. Logical model

### 2.1 Exam identity

- **Exam category** (tree): `id`, `parent`, `name`.
- **Exam authority**:
  - `id`, `name`, `type`;
  - jurisdiction: country, and subdivision (an ISO 3166-2 code such as `IN-MH`);
  - trademark notice.
- **Exam**:
  - `id`, `parent exam` (family), `category`, `authority`, `kind`, `name`;
  - countries offered, grade range, minimum audience age, minors expected;
  - exam languages (medium), enrollable flag, status.
- **Exam relationship**: (`from exam`, `to exam`, `kind`).

### 2.2 Exam pattern

- **Exam version**:
  - `exam`, `code`, exam year, academic year;
  - valid period, pattern status (`official`, `provisional`, `carried_over`), default flag, source.
- **Exam event**: `version`, `kind`, `starts on`, `ends on`, `tentative`, source.
- **Exam stage**: `version`, `code`, `name`, `order`, default flag, `syllabus version`, counts-for-final-merit flag.
- **Exam paper**:
  - `stage`, `code`, `name`, `order`;
  - mode (`cbt`, `omr`, `written`, `oral`, `practical`), minutes, maximum marks;
  - practisable flag, qualifying flag.
- **Exam section**:
  - `paper`, `code`, `name`, `order`, default flag;
  - question count, minutes, option count, marking scheme, attempt rule;
  - adaptivity, routed-from section, settings.
- Allowed **qtypes** per section. **Syllabus subtrees** per section.

### 2.3 Syllabus

- **Syllabus version**: `authority`, `code`, `name`, `effective from`, `effective to`, `status`, source.
- **Syllabus node**:
  - `version`, `parent`, `type`, `code`, lineage key, `name`, `order`;
  - subject, grade, weight (with an estimated flag and a method);
  - source reference.
- **Exam syllabus mapping**: (`syllabus node`, `taxonomy node`, `coverage`, `primary`).

### 2.4 Content

- **Subject**: `id`, `name`.
- **Bank**: `id`, `subject`, status, languages.
- **Taxonomy node**: `id`, `bank`, `parent`, `type`, `name`, `order`, `subject`, `grade`, status, replaced-by.
- **Question**:
  - `id`, `bank`, primary taxonomy node, `qtype`, `set`, origin;
  - current revision, reset revision, status;
  - difficulty label, toughness, IRT a/b/c with its source and *n*;
  - previous-paper reference, as-of and valid-until dates;
  - introduced release, retired-at, replaced-by.
- The question's satellite tables, with their keys:

  | Table | Key | Other columns |
  |---|---|---|
  | Question secondary topics | (`question`, `taxonomy node`) | |
  | Question revision | (`question`, `rev`) | reset-progress flag, release |
  | Question language | (`question`, `lang`) | translated revision, status |
  | Question pack level | (`question`, `pack`) | level |

- **Pack**: `id`, status, minimum audience age, languages. Its banks; the exams (and stage) it serves.
- **Content release**: `pack`, release number, manifest version, published-at.
- **Assessment form**: `id`, `pack`, exam version, `kind`, form version, status. Its items, keyed by (`form`, `section`, `position`), with question and revision.

## 3. ER diagrams

### 3.1 Exam catalogue

```mermaid
erDiagram
    EXAM_CATEGORIES |o--o{ EXAM_CATEGORIES : "parent"
    EXAM_CATEGORIES ||--o{ EXAMS : classifies
    EXAM_AUTHORITIES ||--o{ EXAMS : "sets / conducts"
    EXAMS |o--o{ EXAMS : "family (parent)"
    EXAMS ||--o{ EXAM_RELATIONSHIPS : "from"
    EXAMS ||--o{ EXAM_RELATIONSHIPS : "to"
    EXAMS ||--|{ EXAM_VERSIONS : "has cycles"
    EXAM_VERSIONS ||--o{ EXAM_EVENTS : schedules
    EXAM_VERSIONS ||--|{ EXAM_STAGES : "has (≥1, default)"
    EXAM_STAGES ||--|{ EXAM_PAPERS : "has (≥1)"
    EXAM_PAPERS ||--|{ EXAM_SECTIONS : "has (≥1, default)"
    EXAM_SECTIONS |o--o{ EXAM_SECTIONS : "routed from"
    MARKING_SCHEMES ||--o{ EXAM_SECTIONS : "marks"
    EXAMS ||--o{ MARKING_SCHEMES : defines
    EXAM_SECTIONS ||--o{ EXAM_SECTION_QTYPES : allows
    QUESTION_TYPES ||--o{ EXAM_SECTION_QTYPES : ""
    SYLLABUS_VERSIONS ||--o{ EXAM_STAGES : "syllabus of"
    EXAM_AUTHORITIES ||--o{ SYLLABUS_VERSIONS : publishes
    SYLLABUS_VERSIONS ||--|{ SYLLABUS_NODES : contains
    SYLLABUS_NODES |o--o{ SYLLABUS_NODES : "parent"
    SUBJECTS |o--o{ SYLLABUS_NODES : "subject of"
    EXAM_SECTIONS ||--o{ EXAM_SECTION_SYLLABUS : "draws from"
    SYLLABUS_NODES ||--o{ EXAM_SECTION_SYLLABUS : ""
    SYLLABUS_NODES ||--o{ EXAM_SYLLABUS_MAPPINGS : "covered by"
    TAXONOMY_NODES ||--o{ EXAM_SYLLABUS_MAPPINGS : "covers"
    EXAM_VERSIONS ||--o{ SCORE_SCALES : reports
    SCORE_SCALES ||--o{ SCORE_BANDS : "banded as"
    EXAM_VERSIONS ||--o{ QUALIFYING_RULES : "pass rules"
    EXAM_PAPERS |o--o{ SCORING_MODELS : "scored by"

    EXAMS {
        text id PK "slug: sat, upsc-cse, cbse-class-10"
        text parent_exam_id FK
        text category_id FK
        text authority_id FK
        text exam_kind
        jsonb name
        text_array countries
        smallint grade_min
        smallint grade_max
        smallint audience_min_age
        bool is_enrollable
        text status
    }
    EXAM_VERSIONS {
        bigint id PK
        text exam_id FK
        text code "2027, 2026-27"
        smallint exam_year
        text academic_year
        daterange valid_period
        text pattern_status
        bool is_default
    }
    EXAM_STAGES {
        bigint id PK
        bigint exam_version_id FK
        text code "prelims, mains, main"
        bigint syllabus_version_id FK
        bool is_default
    }
    EXAM_PAPERS {
        bigint id PK
        bigint stage_id FK
        text code "gs1, csat, p1"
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
        smallint minutes
        bigint marking_scheme_id FK
        jsonb attempt_rule
        text adaptivity
        bigint routed_from_section_id FK
        bool is_default
    }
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
        text node_type
        text code
        text lineage_key
        ltree path
        text subject_id FK
        smallint grade
        numeric weight
    }
    EXAM_SYLLABUS_MAPPINGS {
        bigint syllabus_node_id PK, FK
        text taxonomy_node_id PK, FK
        text coverage
        bool is_primary
    }
```

### 3.2 Content

```mermaid
erDiagram
    SUBJECTS |o--o{ BANKS : "discipline of"
    BANKS ||--|{ TAXONOMY_NODES : classifies
    TAXONOMY_NODES |o--o{ TAXONOMY_NODES : "parent"
    TAXONOMY_NODES ||--o{ QUESTIONS : "primary topic"
    BANKS ||--o{ QUESTIONS : holds
    QUESTIONS ||--o{ QUESTION_TAXONOMY : "also in"
    TAXONOMY_NODES ||--o{ QUESTION_TAXONOMY : ""
    QUESTIONS |o--o{ QUESTIONS : "set parent / replaced_by"
    QUESTION_TYPES ||--o{ QUESTIONS : typed
    QUESTIONS ||--|{ QUESTION_REVISIONS : "revised as"
    QUESTIONS ||--o{ QUESTION_LANGUAGES : "translated to"
    QUESTIONS ||--o{ QUESTION_PACK_LEVELS : "shipped by"
    PACKS ||--o{ QUESTION_PACK_LEVELS : ""
    PACKS ||--o{ PACK_BANKS : ships
    BANKS ||--o{ PACK_BANKS : ""
    PACKS ||--o{ PACK_EXAMS : serves
    EXAMS ||--o{ PACK_EXAMS : "served by"
    PACKS ||--o{ CONTENT_RELEASES : publishes
    PACKS ||--o{ ASSESSMENT_FORMS : offers
    EXAM_VERSIONS ||--o{ ASSESSMENT_FORMS : "form for"
    ASSESSMENT_FORMS ||--|{ ASSESSMENT_FORM_ITEMS : contains
    EXAM_SECTIONS ||--o{ ASSESSMENT_FORM_ITEMS : "placed in"
    QUESTIONS ||--o{ ASSESSMENT_FORM_ITEMS : ""
    EXAM_VERSIONS ||--o{ EXAM_VERSION_TOPICS : "generated scope"
    TAXONOMY_NODES ||--o{ EXAM_VERSION_TOPICS : ""

    TAXONOMY_NODES {
        text id PK "phy.kinematics.projectile; SAT: main-idea"
        text bank_id FK
        text parent_id FK
        text node_type
        ltree path
        smallint grade
        text status
    }
    QUESTIONS {
        text id PK "phy:f9jlscq05h; SAT r|w|m + 10 hex"
        text bank_id FK
        text taxonomy_node_id FK
        text qtype FK
        text set_id FK
        int current_rev
        int reset_rev
        text status
        smallint toughness
        numeric irt_b
        date valid_until
    }
    PACKS {
        text id PK "exists: sat, jee-main, upsc-pre"
        text status
        smallint audience_min_age
    }
    PACK_EXAMS {
        text pack_id PK, FK
        text exam_id PK, FK
        text stage_code "null = all stages"
    }
    ASSESSMENT_FORMS {
        text id PK
        text pack_id FK
        bigint exam_version_id FK
        text kind "mock, pyq_style, diagnostic, sectional"
        int form_version
    }
    EXAM_VERSION_TOPICS {
        bigint exam_version_id PK, FK
        text taxonomy_node_id PK, FK
        bigint syllabus_node_id FK "primary mapping"
    }
```

## 4. Relationships and cardinality

| Relationship | Cardinality | Enforced by |
|---|---|---|
| category → sub-category | 1 : 0..n (tree) | self FK; loader checks for cycles |
| category → exam (primary) | 1 : 0..n | FK `exams.category_id` |
| authority → exam | 1 : 0..n | FK |
| exam → family members | 1 : 0..n (tree, normally depth ≤ 2) | self FK `parent_exam_id` |
| exam ↔ exam (qualifies for, shares stage, supersedes) | m : n | `exam_relationships` |
| exam → version | 1 : 1..n (one default) | FK; partial unique index on default |
| version → stage | 1 : 1..n (one default when the exam has a single stage) | FK; loader |
| stage → paper | 1 : 1..n | FK; loader |
| paper → section | 1 : 1..n (one default when the paper has no sections) | FK; loader |
| section → marking scheme | n : 1 | FK |
| section ↔ qtype | m : n | `exam_section_qtypes` |
| section ↔ syllabus node | m : n | `exam_section_syllabus` |
| stage → syllabus version | n : 1 (many stages and versions share one syllabus) | FK |
| syllabus version → node | 1 : 1..n (tree) | FK; composite FK keeps parent in the same version |
| syllabus node ↔ taxonomy node | m : n | `exam_syllabus_mappings` |
| bank → taxonomy node | 1 : 1..n (tree) | FK; composite FK keeps parent in the same bank |
| taxonomy node → question (primary) | 1 : 0..n | FK |
| question ↔ taxonomy node (also in) | m : n | `question_taxonomy` |
| question → revision | 1 : 1..n | FK |
| question ↔ pack (with level) | m : n | `question_pack_levels` |
| pack ↔ bank | m : n | `pack_banks` |
| pack ↔ exam | m : n (normally 1 : 1; SAT pack : 3 exams) | `pack_exams` |
| form → item | 1 : 1..n | FK; unique (`form`, `section`, `position`) |

## 5. Physical model (illustrative)

Conventions:
- Catalogue identifiers that people and `pack.json` already use stay **text slugs** (`exams.id`, `banks.id`, `packs.id`, `taxonomy_nodes.id`), checked with the pattern `public.packs` uses today.
- Pattern rows (versions, stages, papers, sections, syllabus nodes) get **bigint identity keys** plus a unique natural key, because their natural keys are composite and they are referenced by large learner tables.
- Language labels are `jsonb` maps checked to contain `en` (decision D7).
- Every catalogue table has `published boolean`, set by the loader, which RLS uses (section 10).

### 5.1 Exam identity

```sql
create table exam_categories (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]{1,39}$'),
  parent_id text references exam_categories(id),
  name jsonb not null check (name ? 'en'),
  sort smallint not null default 0,
  published boolean not null default false
);

create table exam_authorities (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]{1,39}$'),
  name jsonb not null check (name ? 'en'),
  authority_type text not null check (authority_type in
    ('school_board','public_service_commission','testing_agency','admissions_body',
     'proficiency_body','olympiad_organiser','government_body')),
  country char(2) not null,                 -- ISO 3166-1 alpha-2
  subdivision text check (subdivision ~ '^[A-Z]{2}-[A-Z0-9]{1,3}$'),  -- ISO 3166-2, e.g. IN-MH
  trademark_notice jsonb,                   -- from pack.json trademark.notice
  published boolean not null default false
);

create table exams (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]{1,39}$'),
  parent_exam_id text references exams(id),
  category_id text not null references exam_categories(id),
  authority_id text not null references exam_authorities(id),
  exam_kind text not null check (exam_kind in
    ('board','curriculum','entrance','recruitment','olympiad','admissions','proficiency')),
  name jsonb not null check (name ? 'en'),
  short_name jsonb,
  countries char(2)[] not null default '{}',  -- where offered (pack.json audience.countries)
  exam_languages text[] not null default '{en}',  -- medium of the exam, not of our content
  grade_min smallint check (grade_min between 1 and 12),
  grade_max smallint check (grade_max between 1 and 12),
  audience_min_age smallint not null default 0,
  minors_expected boolean not null,         -- pack.json audience.minorsExpected
  is_enrollable boolean not null default true, -- false for a family root (sat-suite, cbse)
  status text not null default 'planned' check (status in ('planned','hidden','beta','live','retired')),
  published boolean not null default false,
  check (grade_min is null or grade_max is null or grade_min <= grade_max)
);

create table exam_relationships (
  from_exam_id text references exams(id),
  to_exam_id text references exams(id),
  kind text check (kind in ('qualifies_for','shares_stage_with','supersedes','same_syllabus_as')),
  note text,
  primary key (from_exam_id, to_exam_id, kind),
  check (from_exam_id <> to_exam_id)
);
```

### 5.2 Exam pattern

```sql
create table exam_versions (
  id bigint generated always as identity primary key,
  exam_id text not null references exams(id),
  code text not null check (code ~ '^[a-z0-9][a-z0-9-]{0,31}$'),  -- '2027', '2026-27', 'digital-2024'
  exam_year smallint,
  academic_year text check (academic_year ~ '^\d{4}-\d{2}$'),
  valid_period daterange,                   -- when this is the version new enrolments target
  pattern_status text not null check (pattern_status in ('official','provisional','carried_over')),
  is_default boolean not null default false,
  source_ref text, verified_on date,
  published boolean not null default false,
  unique (exam_id, code)
);
create unique index exam_versions_one_default on exam_versions (exam_id) where is_default;

create table exam_events (
  id bigint generated always as identity primary key,
  exam_version_id bigint not null references exam_versions(id) on delete cascade,
  kind text not null check (kind in ('notification','applications_open','applications_close',
                                     'admit_card','exam','result')),
  label jsonb,                              -- 'Session 1'
  starts_on date not null, ends_on date,
  tentative boolean not null default false,
  source_ref text, verified_on date
);

create table exam_stages (
  id bigint generated always as identity primary key,
  exam_version_id bigint not null references exam_versions(id) on delete cascade,
  code text not null,                       -- 'main' (default), 'prelims', 'mains', 'interview'
  name jsonb not null,
  sort smallint not null,
  is_default boolean not null default false,
  syllabus_version_id bigint references syllabus_versions(id),
  counts_for_final_merit boolean,
  unique (exam_version_id, code)
);

create table exam_papers (
  id bigint generated always as identity primary key,
  stage_id bigint not null references exam_stages(id) on delete cascade,
  code text not null, name jsonb not null, sort smallint not null,
  mode text not null check (mode in ('cbt','omr','written','oral','practical')),
  minutes smallint, max_marks numeric(7,2),
  is_practisable boolean not null default true,  -- false: internal assessment, practicals, oral
  is_qualifying boolean not null default false,  -- UPSC/MPSC CSAT
  scoring_model_id bigint references scoring_models(id),
  unique (stage_id, code)
);

create table exam_sections (
  id bigint generated always as identity primary key,
  paper_id bigint not null references exam_papers(id) on delete cascade,
  code text not null, name jsonb not null, sort smallint not null,
  is_default boolean not null default false,
  question_count smallint, minutes smallint, options_count smallint,
  marking_scheme_id bigint references marking_schemes(id),
  attempt_rule jsonb not null default '{}',  -- {"compulsory":20} | {"optional":100} | {"choose":5,"of":10}
  adaptivity text not null default 'none' check (adaptivity in ('none','module','section')),
  routed_from_section_id bigint references exam_sections(id),
  settings jsonb not null default '{}',      -- numeric rules, matchList dimensions (pack.json section settings)
  unique (paper_id, code)
);

create table exam_section_qtypes (
  section_id bigint references exam_sections(id) on delete cascade,
  qtype text references question_types(code),
  primary key (section_id, qtype)
);

create table exam_section_syllabus (
  section_id bigint references exam_sections(id) on delete cascade,
  syllabus_node_id bigint references syllabus_nodes(id),
  share numeric(5,4),                        -- blueprint share when the paper mixes subtrees
  primary key (section_id, syllabus_node_id)
);
```

### 5.3 Syllabus

```sql
create table syllabus_versions (
  id bigint generated always as identity primary key,
  authority_id text not null references exam_authorities(id),
  code text not null,                       -- 'cbse-x-maths-2026-27', 'upsc-prelims-2014', 'neet-ug-2026'
  name jsonb not null,
  effective_from date, effective_to date,
  status text not null check (status in ('draft','published','superseded')),
  source_ref text, verified_on date,
  published boolean not null default false,
  unique (authority_id, code)
);

create table syllabus_nodes (
  id bigint generated always as identity primary key,
  syllabus_version_id bigint not null references syllabus_versions(id) on delete cascade,
  parent_id bigint,
  node_type text not null check (node_type in
    ('area','subject','unit','chapter','topic','subtopic','domain','skill','task_type')),
  code text not null,                       -- official or stable code within the version
  lineage_key text not null,                -- same chapter across syllabus years: 'cbse.x.maths.real-numbers'
  path ltree not null,                      -- materialised path of codes (loader-built)
  name jsonb not null, sort smallint not null,
  subject_id text references subjects(id),
  grade smallint,                           -- class the node is taught in (NCERT class 11/12)
  weight numeric(6,4), weight_estimated boolean, weight_method text,  -- pack.json chapters[].weight etc.
  source_ref text,
  unique (syllabus_version_id, code),
  unique (syllabus_version_id, id),
  foreign key (syllabus_version_id, parent_id) references syllabus_nodes (syllabus_version_id, id)
);
create index syllabus_nodes_path on syllabus_nodes using gist (path);
create index syllabus_nodes_lineage on syllabus_nodes (lineage_key);

create table exam_syllabus_mappings (
  syllabus_node_id bigint references syllabus_nodes(id) on delete cascade,
  taxonomy_node_id text references taxonomy_nodes(id),
  coverage text not null check (coverage in ('full','partial')),
  is_primary boolean not null default true,  -- the node a topic's performance rolls up to
  basis text not null check (basis in ('official_ref','analyst')),  -- syllabus.json "refs"/"in" vs judgement
  primary key (syllabus_node_id, taxonomy_node_id)
);
create index esm_taxonomy on exam_syllabus_mappings (taxonomy_node_id);
```

The `syllabus_nodes` composite foreign key keeps a node's parent inside the same syllabus version. `ltree` labels allow hyphens from PostgreSQL 16. On older versions the loader maps `-` to `_` in `path` only; `code` keeps the real value.

### 5.4 Content

```sql
create table subjects (
  id text primary key,                      -- 'physics','mathematics','english','history','reasoning'
  name jsonb not null check (name ? 'en')
);

alter table banks add column subject_id text references subjects(id);  -- exists; additive
alter table banks add column name jsonb;

create table taxonomy_nodes (
  id text primary key,                      -- existing IDs, unchanged
  bank_id text not null references banks(id),
  parent_id text,
  node_type text not null check (node_type in ('group','chapter','domain','topic','subtopic')),
  path ltree not null,
  name jsonb not null, sort smallint not null,
  subject_id text references subjects(id),
  grade smallint,                           -- syllabus.json "class"
  status text not null default 'live' check (status in ('live','retired')),
  replaced_by text references taxonomy_nodes(id),
  unique (bank_id, id),
  foreign key (bank_id, parent_id) references taxonomy_nodes (bank_id, id)
);
create index taxonomy_nodes_path on taxonomy_nodes using gist (path);

create table question_types (
  code text primary key,                    -- the 12 qtypes of content/SCHEMA.md
  family text not null check (family in ('choice','numeric','structured','set','written')),
  auto_gradable boolean not null,
  supports_partial boolean not null
);

create table questions (
  id text primary key,
  bank_id text not null references banks(id),
  taxonomy_node_id text not null,
  qtype text not null references question_types(code),
  set_id text references questions(id),     -- child of a set (passage, stimulus)
  origin text not null check (origin in ('generated','authored','ai-drafted','legacy')),
  current_rev int not null default 1,
  reset_rev int not null default 1,         -- rev of the last resetProgress (chunk field "rr")
  status text not null check (status in ('live','retired')),
  difficulty_label text, toughness smallint check (toughness between 1 and 5),
  irt_a numeric(6,3), irt_b numeric(6,3), irt_c numeric(4,3),
  irt_source text check (irt_source in ('prior','calibrated','config')), irt_n int,
  pyq_exam_id text references exams(id), pyq_year smallint,  -- provenance.pyq, metadata only
  as_of date, valid_until date,             -- current affairs (bank ca)
  introduced_release_id bigint references content_releases(id),
  retired_at timestamptz, replaced_by text references questions(id),
  published boolean not null default false,
  foreign key (bank_id, taxonomy_node_id) references taxonomy_nodes (bank_id, id)
);
create index questions_topic_live on questions (taxonomy_node_id) where status = 'live';

create table question_taxonomy (            -- syllabus.alsoIn only; the primary is on questions
  question_id text references questions(id) on delete cascade,
  taxonomy_node_id text references taxonomy_nodes(id),
  primary key (question_id, taxonomy_node_id)
);

create table question_revisions (
  question_id text references questions(id) on delete cascade,
  rev int not null,
  reset_progress boolean not null default false,
  release_id bigint references content_releases(id),
  primary key (question_id, rev)
);

create table question_languages (
  question_id text references questions(id) on delete cascade,
  lang text not null check (lang ~ '^[a-z]{2}$'),
  translated_rev int not null,              -- content.<lang>.tr.rev; stale if < current_rev
  status text not null check (status in ('reviewed','approved')),
  primary key (question_id, lang)
);

create table question_pack_levels (
  question_id text references questions(id) on delete cascade,
  pack_id text references packs(id),
  level text not null,                      -- on the pack's levels.ladder
  primary key (question_id, pack_id)
);

create table pack_banks (pack_id text references packs(id), bank_id text references banks(id),
                         primary key (pack_id, bank_id));
create table pack_exams (pack_id text references packs(id), exam_id text references exams(id),
                         stage_code text,   -- 'prelims' for upsc-pre; null = all stages
                         primary key (pack_id, exam_id));

create table content_releases (
  id bigint generated always as identity primary key,
  pack_id text not null references packs(id),
  release int not null, manifest_version text not null, published_at timestamptz not null,
  unique (pack_id, release, manifest_version)
);

create table assessment_forms (
  id text primary key,                      -- 'neet:mock-2026-03'
  pack_id text not null references packs(id),
  exam_version_id bigint not null references exam_versions(id),
  kind text not null check (kind in ('mock','pyq_style','diagnostic','sectional')),
  form_version int not null default 1,
  status text not null check (status in ('draft','published','withdrawn')),
  release_id bigint references content_releases(id)
);
create table assessment_form_items (
  form_id text references assessment_forms(id) on delete cascade,
  section_id bigint references exam_sections(id),
  position smallint not null,
  question_id text not null references questions(id),
  question_rev int not null,
  primary key (form_id, section_id, position)
);

-- Generated by the loader on publish, never edited: every taxonomy topic in scope
-- for an exam version, with the syllabus node it rolls up to. Small (thousands of rows).
create table exam_version_topics (
  exam_version_id bigint references exam_versions(id) on delete cascade,
  taxonomy_node_id text references taxonomy_nodes(id),
  syllabus_node_id bigint not null references syllabus_nodes(id),
  section_id bigint references exam_sections(id),
  primary key (exam_version_id, taxonomy_node_id)
);
```

## 6. Sample configurations by exam pattern

Each example lists the catalogue rows the loader would create. The **source** column says where the facts come from. "Repo" means a `pack.json` that carries `source` and `verifiedOn`. **"Illustrative"** means the example only shows the structure and none of its exam facts have been verified (assumption A2 in the domain model).

### 6.1 SAT suite (implemented pack; source: repo `packs/sat`)

| Table | Rows |
|---|---|
| `exam_authorities` | `college-board` (US, `admissions_body`) |
| `exams` | `sat-suite` (family root, `is_enrollable = false`); `psat-8-9` (grades 8-9), `psat-nmsqt` (grade 10; covers PSAT 10), `sat` (grades 11-12). All with `parent_exam_id = sat-suite`, kind `admissions` |
| `exam_versions` | one per exam: `digital-2024`, `pattern_status = official` |
| `exam_stages` | `main` (default) |
| `exam_papers` | `test` (cbt) |
| `exam_sections` | `rw-m1`, `rw-m2` (`adaptivity = module`, routed from `rw-m1`), `math-m1`, `math-m2` (routed from `math-m1`). Counts and minutes from `IRT.CONFIG` / `packs/sat/scoring.js` |
| `syllabus_versions` | `sat-digital` (one, shared by all three exams) |
| `syllabus_nodes` | `section` level is modelled as `area` (`rw`, `math`) › `domain` (8 domains, `PACK_VIEWS.domains`) › `skill` (35 topics) |
| `taxonomy_nodes` | banks `sat-r`, `sat-w`, `sat-m`: the 35 legacy topic IDs (`main-idea`, `linear-equations`, …) unchanged, under domain nodes |
| `exam_syllabus_mappings` | 1 : 1 skill → taxonomy topic, `basis = official_ref` |
| `score_scales` | per exam version, `rw` and `math` with `pack.json` `variants[].sectionScale` (120-720, 160-760, 200-800), and `total` |
| `scoring_models` | `irt-scaled` (3PL EAP, `core/scoring.js`) |
| `pack_exams` | `sat` → `psat-8-9`, `psat-nmsqt`, `sat` |

### 6.2 UPSC Civil Services (hidden pack; source: repo `packs/upsc-pre`)

| Table | Rows |
|---|---|
| `exam_authorities` | `upsc` (IN, `public_service_commission`) |
| `exams` | `upsc-cse`, kind `recruitment`, `minors_expected = false`, languages `{hi,en}` |
| `exam_versions` | `2027` (`pattern_status = carried_over`: "the 2027 notice itself is not yet published"); `2026` (`official`) |
| `exam_events` | 2027: notification 2027-01-13, applications close 2027-02-02, exam 2027-05-23 (`upsc-calendar-2027`) |
| `exam_stages` | `prelims` (`counts_for_final_merit = false`), `mains`, `interview` (`mains` and `interview` have no papers yet: no pack) |
| `exam_papers` | `gs1` (omr, 120 min, 200 marks); `csat` (omr, 120 min, 200 marks, `is_qualifying = true`) |
| `exam_sections` | one default per paper: `gs1` 100 questions, scheme `upsc-gs1`; `csat` 80 questions, scheme `upsc-csat` |
| `exam_section_qtypes` | `gs1`: mcq-single, statement-count, match-list, assertion-reason; `csat`: mcq-single, set, statement-count, match-list |
| `syllabus_nodes` | `area` GS I › `subject` History, Geography, Polity, Economy, Environment, Science, Current events › `topic` (the chapters' topics). `area` CSAT › chapter-level nodes (comprehension, reasoning, numeracy …) › topics. Weights from `pack.json` (`estimated = true`, `method = upsc-gs1-syllabus-share`) |
| `qualifying_rules` | `csat`: min 33% (66 marks); `gs1`: merit by cut-off (published yearly) |
| `pack_exams` | `upsc-pre` → `upsc-cse`, `stage_code = prelims` |

### 6.3 JEE Advanced (hidden pack; source: repo `packs/jee-adv`)

| Table | Rows |
|---|---|
| `exams` | `jee-adv`, authority `jab-iit` (Joint Admission Board), kind `entrance`; `exam_relationships`: `jee-main` qualifies for `jee-adv` |
| `exam_versions` | `2026`, `2025`, `2024`, `2023` (each with its own paper pattern) |
| `exam_papers` | `p1`, `p2` (cbt, 180 min each) |
| `exam_sections` | 12 per paper: for example `p1-math-s1` (4 × mcq-single, `jadv-single-3`), `p1-math-s2` (4 × mcq-multi, `jadv-multi-1`), `p1-math-s3` (4 × numeric, `jadv-num-4`, settings `{"decimals":2}`), `p1-math-s4` (4 × match-list, `jadv-match-4`, settings `{"listI":4,"listII":5}`) |
| `marking_schemes` | `jadv-single-3`, `jadv-multi-2`, `jadv-multi-1`, `jadv-int-4`, `jadv-num-4/3/2`, `jadv-match-4/3`, `dropped` |
| `syllabus_nodes` | `subject` (Mathematics, Physics, Chemistry) › `chapter` (from `syllabus.sections[].domains[].topics`, with `class`, `weight`) |
| `exam_syllabus_mappings` | 1 : 1 to the shared `math-in`, `phy`, `chem` chapter nodes; topic level follows from the taxonomy subtree |

### 6.4 NEET (UG) (hidden pack; source: repo `packs/neet`)

| Table | Rows |
|---|---|
| `exams` | `neet-ug`, authority `nta` (conducted) with syllabus by `nmc` (`syllabus_versions.authority_id = nmc`) |
| `exam_papers` / `exam_sections` | one paper; sections `phy` (45), `chem` (45), `bio` (90), scheme `neet-mcq` (+4 / −1 / 0, anomaly rules) |
| `score_scales` | `total` −180…720; `phy`, `chem` −45…180; `bio` −90…360 |
| `scoring_models` | `raw-marks`; `qualifying_rules` by percentile and category (`pack.json` `scoring.qualifying`) |
| `exam_syllabus_mappings` | NEET Physics units map onto the **same** `phy` taxonomy topics as JEE Main. Only topics whose `in` list contains `neet` are mapped |

### 6.5 CBSE Class 10 (illustrative: no pack in the repo)

| Table | Rows |
|---|---|
| `exam_categories` | `school` › `school-board` |
| `exam_authorities` | `cbse` (IN, `school_board`) |
| `exams` | `cbse` (family root, not enrollable); `cbse-class-6` … `cbse-class-12` (`grade_min = grade_max = n`). Classes 10 and 12 are `kind = board` (external exam); classes 6-9 and 11 are `kind = curriculum` (school-year syllabus, no board exam) |
| `exam_versions` | `cbse-class-10` `2026-27` (`academic_year = 2026-27`, `valid_period` = the academic year) |
| `exam_stages` | `main` (default) |
| `exam_papers` | one per subject: `maths-standard`, `maths-basic`, `science`, `social-science`, `english-lang-lit`, `hindi-a`, … Each subject's internal assessment is a separate paper with `is_practisable = false` (open question U3) |
| `exam_sections` | default section per paper, or the paper's printed sections (A-E) when the sample paper defines them |
| `syllabus_versions` | `cbse-x-2026-27` (curriculum document for the year) |
| `syllabus_nodes` | `subject` Mathematics › `unit` (Number Systems, Algebra, …) › `chapter` (Real Numbers, Polynomials, …) › `topic`. `lineage_key` lets 2027-28 chapters line up with 2026-27 |
| `exam_syllabus_mappings` | Science chapters → `phy`, `chem`, `bio` taxonomy topics where they exist (NCERT references already in `content/phy/syllabus.json`); new banks for subjects the platform doesn't cover yet |
| `scoring_models` | `grade-band` (marks → grade on a published scale; verify the scale and any positional grading before use) |

The `kind = curriculum` exams let Class 6-9 students prepare by chapter and topic with no external exam. They have no papers or scoring beyond practice, so the engine handles them as syllabus-only exams. A paper is optional for practice and required only for mocks.

### 6.6 ICSE Class 10 (illustrative)

The structure is the same as CBSE, with authority `cisce` (the Council for the Indian School Certificate Examinations conducts ICSE at Class 10 and ISC at Class 12). Exams `icse-class-10` and `isc-class-12`, and school-year exams for the lower classes if CISCE prescribes them. The node types are typically `subject › chapter › topic`, with no `unit` level. This shows why node types are per syllabus and not fixed.

### 6.7 Olympiad (illustrative)

| Table | Rows |
|---|---|
| `exam_categories` | `olympiad` › `olympiad-maths`, `olympiad-science`, `olympiad-english`, `olympiad-reasoning` |
| `exam_authorities` | the organiser (`olympiad_organiser`) |
| `exams` | Two patterns, both supported. (a) One exam per class (`<olympiad>-class-5`, each with its own paper and syllabus). (b) One exam for a class band (`grade_min = 5`, `grade_max = 8`) with one paper. Choose per competition, following the organiser's rules |
| `exam_stages` | `level-1`, `level-2` when the competition has qualifying rounds (`exam_relationships` is not needed inside one exam) |
| `syllabus_nodes` | `subject › topic`, often with a `task_type` level for reasoning (series, analogies, coding-decoding). These can map to the existing `csat.mental-ability.*` taxonomy topics |
| `scoring_models` | `raw-marks` with rank; `score_bands` for award tiers if the organiser publishes them |

### 6.8 GRE (hidden pack; source: repo `packs/gre`)

The pattern is one paper with sections `awa` (1 written task, scheme `gre-awa`, rubric), `v1`, `v2` (`v2.routed_from = v1`, `adaptivity = section`), `q1` and `q2`. Scales are `verbal` and `quant` 130-170 (step 1, `irt-scaled`) and `awa` 0-6 (step 0.5, `rubric`). The syllabus is `area` Verbal or Quant › chapter (`gre-v.rc`, …) › topic.

### 6.9 IELTS (illustrative)

The exam is `ielts-academic`, with a sibling `ielts-general` in an `ielts` family. Papers are `listening`, `reading`, `writing` (mode `written`, `written` qtype, rubric) and `speaking` (mode `oral`, `is_practisable = false` until oral assessment is designed, open question U2). Each paper has a band scale of 0-9 in steps of 0.5. The overall scale is the mean of the four papers, rounded to the nearest half band (`scoring_models.rules`). The syllabus is `skill › task_type`.

### 6.10 MPSC Combined Prelims (hidden pack; source: repo `packs/mpsc-pre`)

The exam is `mpsc-gazetted-combined-prelims` (`examContext`: one prelims for State Services and other gazetted services). It has `exam_relationships` *qualifies for* each service-wise Main exam, and those are catalogue rows with `status = planned`. The papers `gs1` and `csat` follow the UPSC pattern with MPSC's own schemes (`mpsc-gs1`: +2 / −0.5). The exam languages are `{mr,en}`. Some CSAT comprehension items are printed in one language only, which is recorded in `question_languages`.

## 7. Functional dependencies

Keys are underlined in prose as **bold**. Only non-trivial dependencies are listed.

| Table | Functional dependencies |
|---|---|
| `exams` | **id** → parent_exam_id, category_id, authority_id, exam_kind, name, countries, grade_min, grade_max, audience_min_age, minors_expected, is_enrollable, status |
| `exam_versions` | **id** → exam_id, code, exam_year, academic_year, valid_period, pattern_status, is_default; (exam_id, code) → id (candidate key) |
| `exam_stages` | **id** → exam_version_id, code, syllabus_version_id, …; (exam_version_id, code) → id |
| `exam_papers` | **id** → stage_id, code, mode, minutes, max_marks, is_qualifying, …; (stage_id, code) → id |
| `exam_sections` | **id** → paper_id, code, question_count, minutes, marking_scheme_id, adaptivity, …; (paper_id, code) → id |
| Pattern chain | section → paper → stage → version → exam. Each table stores only its parent, so the chain is not transitive inside any one table |
| `syllabus_nodes` | **id** → syllabus_version_id, parent_id, node_type, code, lineage_key, path, weight, …; (syllabus_version_id, code) → id; **path is derived** from the chain of parent codes (stored for indexing; see section 8) |
| `exam_syllabus_mappings` | (**syllabus_node_id, taxonomy_node_id**) → coverage, is_primary, basis |
| `taxonomy_nodes` | **id** → bank_id, parent_id, node_type, path, grade, status; **path is derived** |
| `questions` | **id** → bank_id, taxonomy_node_id, qtype, set_id, current_rev, reset_rev, status, difficulty, irt, …; taxonomy_node_id → bank_id (enforced by the composite FK, so it is consistent, not an anomaly) |
| `question_revisions` | (**question_id, rev**) → reset_progress, release_id. `questions.reset_rev` = max(rev) where reset_progress, which is derived (section 8) |
| `question_pack_levels` | (**question_id, pack_id**) → level |
| `assessment_form_items` | (**form_id, section_id, position**) → question_id, question_rev; form_id → exam_version_id (on `assessment_forms`); section_id → paper → … → exam_version (the loader checks it equals the form's version) |
| `exam_version_topics` | (**exam_version_id, taxonomy_node_id**) → syllabus_node_id, section_id. Fully derived from stages, mappings and section syllabus; stored as a generated table |

## 8. Normalisation of the catalogue

All catalogue and content tables are in **BCNF**, except these deliberate, documented exceptions:

| Item | Exception | Justification and control |
|---|---|---|
| `syllabus_nodes.path`, `taxonomy_nodes.path` | Derived from the parent chain | Subtree queries ("everything under Algebra") without recursive CTEs. Written only by the loader, recomputed on every publish |
| `questions.reset_rev` | Derived from `question_revisions` | Read on every attempt write (R-8). Loader-maintained |
| `questions.bank_id` with `taxonomy_node_id` | `bank_id` is derivable from the node | Composite FK (`bank_id`, `taxonomy_node_id`) → `taxonomy_nodes(bank_id, id)` makes inconsistency impossible; keeps partition and filter columns local |
| `exam_version_topics` | Entirely derived | A generated, read-only table that turns R-2 scope checks and roll-ups into one indexed lookup. Rebuilt by the loader per exam version |
| `exams.countries`, `exams.exam_languages` | Arrays (multi-valued attributes) | Small closed sets, always read with the exam, never updated alone; GIN index if catalogue filtering needs it. A child table would add joins for no integrity gain (values are checked codes) |
| `name` / `short_name` JSONB label maps | Language-keyed values in one column | Decision D7. Labels are generated, small and read whole |
| `exam_sections.attempt_rule`, `settings` | JSONB | Shapes differ by exam ("attempt any", "choose 5 of 10", numeric decimals, match-list sizes) and are interpreted only by the runner. No SQL query filters on them |

### 8.1 Over-normalisation avoided

| Temptation | Why not |
|---|---|
| A table per hierarchy level (`boards`, `classes`, `subjects`, `chapters`, `topics`, `subtopics`) | Forces every exam into one hierarchy, which the brief rules out. Typed nodes in one tree carry any depth |
| `question_syllabus_mappings` straight to every exam's syllabus nodes | Grows as questions × exams × syllabus years; must be redone each syllabus year (decision D2). Questions map to the stable taxonomy instead |
| Copying stages, papers and sections into one table with a `level` column | Each level has different attributes (paper: mode, max marks; section: count, marking, adaptivity). One table would be sparse and unconstrained |
| `question_options`, `question_explanations`, `question_versions` with content | Content stays in git and static chunks, as in revision 1. `question_revisions` holds only the revision number and the reset flag |
| `question_difficulty` table | Difficulty is attributes of the question (`difficulty_label`, `toughness`, IRT) plus a per-pack level. There's no entity |
| Separate `grades` or `academic_years` tables | A grade is a small integer with a check, and an academic year is a formatted code on the version. Neither has attributes of its own |

## 9. Performance considerations

| Concern | Approach |
|---|---|
| Catalogue size | Small: hundreds of exams, thousands of versions and sections, and tens of thousands of syllabus and taxonomy nodes. Clients read it once and cache it (it changes only on publish) |
| Question registry size | About 45k SAT items plus new banks; perhaps 200k-500k at the scale of the vision. Narrow rows (no content). Index `questions (taxonomy_node_id) where status = 'live'` |
| Subtree queries | `ltree` GiST on `path` (`path <@ 'phy.kinematics'`), or the generated `exam_version_topics` for exam scope |
| Eligibility (R-2) on the write path | One indexed probe into `exam_version_topics` per attempt batch (taxonomy nodes of the batch × the session's exam version), plus a `pack_banks` check. No recursive work in the write RPC |
| Practice selection | Stays on the client (`pickPracticeSet()` over static chunks and the pack manifest). The database is not on the hot path for choosing questions, so offline practice keeps working |
| Publishing | The loader writes each pack's catalogue in one transaction and swaps `published` flags at the end, so readers never see a half-loaded exam version |

## 10. RLS and security

| Table group | Policy |
|---|---|
| All catalogue and content tables | RLS on. `select` for `anon` and `authenticated` **using (`published`)**. No insert, update or delete grants. The loader runs as `service_role` |
| Hidden and planned exams | `published = false` until launch. Staff preview uses the existing `status = hidden` pattern and a staff claim (`auth.jwt() ->> 'app_role' = 'staff'`) in an additional select policy |
| Question registry | Holds no question text, options or answer keys, so publishing it doesn't leak content. Answer keys stay in static chunks, as today |
| Premium content | Not enforced by the catalogue. Static chunks for paid packs move behind signed URLs that an Edge Function issues after checking `entitlements` (revision 1, gap analysis). The registry may stay public |
| Trademark | `exam_authorities.trademark_notice` and `exams.name` carry the non-affiliation notices from `pack.json` `trademark`, so every surface that lists an exam can show them |
| Age gating | `exams.audience_min_age` (and `packs.audience_min_age`, which exists) is checked by `set_enrolment()`, as it is today for packs |

## 11. Filling the catalogue from git

| Source | Loader output |
|---|---|
| `packs/<id>/pack.json` `names`, `trademark`, `exam`, `audience`, `languages.examLanguages`, `examContext` | `exam_authorities`, `exams`, `exam_relationships`, `pack_exams` |
| `variants` (years) and `variants[].dates`; `exam.sessions` | `exam_versions`, `exam_events` |
| SAT `variants` (tests) | three `exams` in the `sat-suite` family (decision D3) |
| `paper`, `variants[].papers` | `exam_stages` (default when absent), `exam_papers`, `exam_sections`, `exam_section_qtypes` |
| `marking`, `scoring` | `marking_schemes`, `scoring_models`, `score_scales`, `score_bands`, `qualifying_rules` |
| `syllabus` (exam view) | `syllabus_versions`, `syllabus_nodes` (weights and methods), `exam_section_syllabus` |
| `content/<bank>/syllabus.json` | `taxonomy_nodes` (groups, chapters, topics, `class` as `grade`). The `in` lists and `refs` give `exam_syllabus_mappings` (`basis = official_ref`) |
| Approved items (`tools/build-content.js`) and SAT `data/v4`, `data/legacy` (`build-bank.js`) | `questions`, `question_taxonomy`, `question_revisions`, `question_languages`, `question_pack_levels`, retired IDs and replacements |
| `packs/<id>/manifest.json` | `content_releases` |
| `forms/<pack>/<formId>.json` (planned) | `assessment_forms`, `assessment_form_items` |

**Loader checks**, which fail the publish:
1. Every exam version has a default or explicit stage, every stage has at least one paper, and every paper has at least one section.
2. Every mapped taxonomy node exists.
3. Every topic in an exam version's scope belongs to a bank of a pack that serves the exam.
4. Every form item is eligible under R-2, and its section belongs to the form's exam version.
5. No live question points to a retired taxonomy node.
6. Every ID ever published still exists, live or retired, the same rule as `ids.lock`.

These loader checks extend `EXAM_PACKS.check()` in `core/exam-packs.js` (backlog E1.8) and `tools/validate-content.js`. The same rules then hold in git, in the build and in the database.

## 12. Compatibility with what exists

| Existing object | Effect |
|---|---|
| `public.packs`, `public.banks` | Additive columns only (`name`, `subject_id`). `progress_key_ok()` keeps reading them; device keys `xp.<pack>.*` and `xp.<bank>.*` are unchanged |
| `public.enrolments`, `profiles.active_pack` | Extended in the learner layer (see the practice engine document and the migration plan) |
| `core/exam-packs.js` `views()` | Unchanged. It keeps building the page's views from `pack.json`. The database catalogue is a published copy of the same facts, not a runtime dependency of the page |
| SAT topic IDs, question IDs, `STABLE_ID_RE` | Unchanged (taxonomy and question IDs reuse them) |
| `data/v4`, `content-dist` chunks | Unchanged |
