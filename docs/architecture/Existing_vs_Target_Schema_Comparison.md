# Existing vs Target Schema Comparison (SAT Suite launch)

| | |
|---|---|
| Status | Proposal for approval. No DDL executed, no migration created |
| Existing | The four migrations as audited in [Supabase_Migration_Audit.md](Supabase_Migration_Audit.md) |
| Target | The launch scope in [SAT_Suite_Implementation_Roadmap.md](SAT_Suite_Implementation_Roadmap.md) (decisions D-1 to D-7): PSAT 8/9, PSAT 10, PSAT/NMSQT, SAT; the existing UI unchanged; payments deferred |
| Out of scope | Every other exam, and the rest of the universal catalogue ([Universal_Exam_Domain_Model.md](Universal_Exam_Domain_Model.md)). It remains possible later, and nothing here blocks it (section 6) |

---

## 1. Summary

1. **The existing schema already covers most of the launch objectives**, and needs no change:
   - authentication;
   - registration and profiles;
   - parental consent;
   - offline-synced progress;
   - the data every dashboard component reads.
2. **Four things are missing:**
   - exam identity for the four exams;
   - more than one exam enrolment per student;
   - practice-session records;
   - question attempts.

   All four can be added in **new** tables, with one new column on `profiles`. Nothing existing has to be altered, rewritten or dropped.
3. **There's one real conflict:** the `enrolments` primary key allows one row per pack. It's resolved additively (section 3, C-1), not by editing migration 4.

---

## 2. Objective-by-objective comparison

| Launch objective | Existing objects | Gap | Target change |
|---|---|---|---|
| Supabase authentication | `auth.*` (Supabase); `strip_auth_profile` triggers; `backend.js` `createSupabase()` | None in the schema. Project settings: SMTP, Google provider, redirect URLs | None |
| Student registration | `on_auth_user_created` → `handle_new_user()` → `profiles` | None | None |
| Student profiles | `profiles` (+ `locale`, `active_pack`), `complete_profile()`, column grants | No active **exam** | Add `profiles.active_exam_id` |
| Parental consent | `consent_ages`, `consents`, `consent_records`, `parent_contacts`, `link_tokens`, `link_requests`, `card_refunds`, 10 consent functions, retention | None | **None. Preserved unchanged** |
| Exam selection (4 exams) | `packs` (`sat`), `enrolments.variant` (free text); the device's `sat-prep-profile.test` (`psat89`, `psat`, `sat`) synced in `progress` | No exam records. `psat` covers two exams. One enrolment per pack | New `exams` (4 rows) and `exam_enrolments`. RPCs `set_exam_enrolment()`, `my_exam_enrolments()` |
| Practice-session persistence | Aggregates inside `progress` JSON (`sat-prep-scores`, `-stats`, `-tests` …) | No row per finished set or test, and no idempotency key | New `practice_sessions` (client UUID primary key). RPC `record_practice_session()` |
| Question attempts | Question IDs inside `progress` JSON: `sat-prep-seen`, `-mistakes`, `-tests` (full tests only, last 20) | No per-answer rows for practice sets | New `question_attempts`, **held until the privacy decision D-5** |
| Performance and dashboard | Every dashboard figure computed on the device from `progress`-synced keys (D-6) | None for rendering. No server-side session history | Covered by `practice_sessions` (and `question_attempts`). No dashboard tables needed at launch |
| Subscriptions (deferred) | `entitlements` (service role only; `pack_id` null means every pack) | None for launch | None. One future row (`pack_id = 'sat'`) covers all four exams |

---

## 3. Conflicts and how each is resolved

| # | Conflict | Where | Resolution | Edits an existing migration? |
|---|---|---|---|---|
| **C-1** | One enrolment per pack, but all four exams belong to pack `sat` | `enrolments` primary key (`user_id`, `pack_id`), migration 4 | New `exam_enrolments (user_id, exam_id)`. `enrolments` stays the pack-level row (the unit of content and, later, payment); `set_exam_enrolment()` keeps its `sat` row present | No |
| **C-2** | `psat` means both PSAT/NMSQT and PSAT 10 | `sat-prep-profile.test`, `enrolments.variant`, `pack.json` | `exams.legacy_variant` maps the device values: `psat89` → `psat-8-9`, `psat` → `psat-nmsqt` (D-1b), new `psat10` → `psat-10`, `sat` → `sat` | No |
| C-3 | `my_enrolments()` reports an implied `sat` **pack** enrolment, with no exam | migration 4 | New `my_exam_enrolments()` reports the implied **exam** from the client's current test. The old RPC stays as it is | No |
| C-4 | New per-student tables must disappear with the account (student deletion, parent withdrawal, `run_retention()`) | migration 1 deletes `auth.users` | Every new per-student table references `auth.users(id) on delete cascade` (directly or through its parent row). `run_retention()` then needs no change | No |
| C-5 | New writes must respect the consent gate | `can_sync()` in `save_progress`, `set_enrolment` | Every new RPC calls `can_sync(auth.uid())` first and raises `consent_required` (`42501`), the same code the client already handles | No |
| C-6 | Question-level rows may be a new kind of personal data for minors | `CONSENT_NOTICE_VERSION = "2026-10-c"` (`consent.js`, `_shared/templates.js`); `sync.js` header rule | `question_attempts` ships only after compliance approval (D-5). Until then, `practice_sessions` holds counts only, with no question IDs | No |
| C-7 | Export must include new personal data | `backend.js` `exportMyData()` | Application change, later (roadmap item B-3). No schema impact | No |
| C-8 | `service_role` table access relies on default privileges | All Edge Functions | New migrations grant `service_role` explicitly, so they don't depend on the default (audit F-2) | No |
| C-9 | Multi-exam scaffolding beyond the launch (`xp.*` key patterns, `banks`) | migration 4 | Kept, inactive. Removing it would edit a tested migration | No |

None of the conflicts requires changing the four existing files.

---

## 4. Table-by-table verdict

| Object | Source | Launch verdict | Used by |
|---|---|---|---|
| `consent_ages` | 1, 2 | **Keep** | consent rules, sign-up |
| `profiles` | 1, 4 | **Keep and extend** (+ `active_exam_id`) | every screen |
| `progress` | 1, 4 | **Keep**: still the dashboard's source (D-6) | `sync.js` |
| `parent_contacts`, `consents`, `consent_records`, `link_tokens`, `link_requests`, `card_refunds`, `report_log` | 1 | **Keep unchanged** | consent, parent pages, daily report |
| `packs`, `banks` | 4 | **Keep** (`sat` and its 3 banks) | `progress_key_ok`; `exams.pack_id` |
| `enrolments` | 4 | **Keep** as the pack-level row | `set_exam_enrolment()` keeps it consistent |
| `entitlements` | 4 | **Keep, unused** until payments | future `has_access()` |
| `exams` | new | **Add** (4 rows) | exam selection, sessions |
| `exam_enrolments` | new | **Add** | onboarding and Settings, through the outbox |
| `practice_sessions` | new | **Add** | results, full-test report, through the outbox |
| `question_attempts` | new | **Add after D-5** | the same RPC, once enabled |
| Universal-model tables (see below) | — | **Deferred** | — |

The deferred universal-model tables:

- `exam_categories`, `exam_authorities`, `exam_versions`, `exam_stages`, `exam_papers`, `exam_sections`;
- `syllabus_*`, `exam_syllabus_mappings`, the taxonomy and content registry;
- the marking and scoring tables;
- `review_items`, `enrolment_topic_performance`, `daily_*`, `skill_levels`, `study_plan_days`, `score_estimates`;
- `plans`, `subscriptions`, `payments`.

**Naming.** The roadmap's `session_answers` is renamed **`question_attempts`**. That matches this request's wording and the table name the universal model uses, so the table won't need renaming later.

---

## 5. Target objects (to be created only after approval)

This is illustrative DDL; the exact files are in [SATPrep_Initial_Database_Migration_Plan.md](SATPrep_Initial_Database_Migration_Plan.md).

### 5.1 `exams`

| Column | Type | Constraint |
|---|---|---|
| `id` | text | **PK**; `psat-8-9`, `psat-10`, `psat-nmsqt`, `sat` |
| `pack_id` | text | not null, **FK** → `packs(id)` (`sat`) |
| `family` | text | not null (`sat-suite`) |
| `name` | text | not null |
| `legacy_variant` | text | not null; **unique** (`pack_id`, `legacy_variant`) |
| `section_min`, `section_max` | smallint | not null; 120/720, 160/760, 160/760, 200/800 |
| `grades` | smallint[] | not null; suggestion only (Assumption A-2) |
| `status` | text | `live` / `beta` / `hidden` |
| `sort` | smallint | |

RLS: select for anon and authenticated where `status <> 'hidden'`. Writes come only from migrations.

### 5.2 `exam_enrolments`

| Column | Type | Constraint |
|---|---|---|
| `user_id` | uuid | **FK** → `auth.users` on delete cascade |
| `exam_id` | text | **FK** → `exams(id)` |
| `exam_date` | date | range check |
| `target` | smallint | checked against the exam's range in the RPC |
| `status` | text | `active` / `paused` |
| `created_at`, `updated_at` | timestamptz | |

The primary key is (`user_id`, `exam_id`). `profiles.active_exam_id` (FK → `exams`, on delete set null) points at one row.

RLS: select own. There's **no delete grant**: a student pauses an exam rather than deleting it, so session history keeps its parent. Writes go only through `set_exam_enrolment()`.

### 5.3 `practice_sessions`

| Column | Type | Constraint |
|---|---|---|
| `id` | uuid | **PK**, generated on the device (the idempotency key) |
| `user_id`, `exam_id` | uuid, text | **FK** (`user_id`, `exam_id`) → `exam_enrolments` on delete cascade. The session must belong to an enrolment |
| `mode` | text | `practice` / `review` / `plan` / `full_test` |
| `section` | text | `rw` / `math` / `mixed` / `reading` / `writing` / `full` |
| `question_count`, `correct_count` | smallint | 1–200; 0 ≤ correct ≤ count |
| `scale_fraction` | numeric(5,4) | 0–1 (as `sat-prep-scores`) |
| `started_at`, `finished_at` | timestamptz | finished ≥ started |
| `local_day` | date | |
| `client_version` | text | |
| `created_at` | timestamptz | |

Index on (`user_id`, `local_day desc`). RLS: select own. Writes go only through `record_practice_session()`, which inserts with `on conflict (id) do nothing`.

### 5.4 `question_attempts` (after D-5)

| Column | Type | Constraint |
|---|---|---|
| `session_id` | uuid | **FK** → `practice_sessions` on delete cascade |
| `ordinal` | smallint | 0–199 |
| `question_id` | text | ID pattern |
| `topic` | text | |
| `outcome` | text | `correct` / `wrong` / `skipped` |
| `hinted` | boolean | |
| `time_ms` | integer | 0 to 1 day |

The primary key is (`session_id`, `ordinal`), and it's **unique on (`session_id`, `question_id`)**, so the database refuses a repeated question within one paper. It has no `user_id`, which comes from the session (3NF). RLS checks ownership through `exists (select 1 from practice_sessions s where s.id = session_id and s.user_id = (select auth.uid()))`.

### 5.5 Functional dependencies (new tables)

| Table | Dependencies | Normal form |
|---|---|---|
| `exams` | `id` → all. (`pack_id`, `legacy_variant`) → `id` | BCNF |
| `exam_enrolments` | (`user_id`, `exam_id`) → `exam_date`, `target`, `status` | BCNF |
| `practice_sessions` | `id` → all. `user_id` is repeated deliberately, so the composite FK and RLS can check it without a join | 3NF |
| `question_attempts` | (`session_id`, `ordinal`) → all. (`session_id`, `question_id`) → `ordinal` | BCNF |

`practice_sessions.correct_count` is a summary held for the session and can be checked against `question_attempts` once those exist. It's kept because attempts may be disabled (D-5).

---

## 6. Future exams: why nothing here blocks them

| Later need | How the launch schema grows |
|---|---|
| CBSE, ICSE, UPSC, MPSC, Olympiads … | New `packs` rows and new `exams` rows. `exams` gains nullable `category_id` and `authority_id` and gets `exam_versions` and the rest of the hierarchy as new tables. Existing exam IDs stay |
| Exam versions and syllabi | `exam_enrolments` gains a nullable `exam_version_id`. The syllabus and taxonomy tables are added beside them |
| Non-SAT marking (negative or partial marks) | `question_attempts` gains `marks_awarded` and a marking-scheme snapshot. `practice_sessions` gains `session_sections` |
| Subscriptions | `plans`, `plan_prices`, `subscriptions`, `payments`, `payment_refunds` and `billing_events` around the existing `entitlements` (roadmap, section 6). The consent tables stay separate |

---

## 7. Assumptions and open points

| # | Item |
|---|---|
| A-2 | Grades per exam are suggestions only and aren't verified against College Board |
| A-3 | PSAT 10 and PSAT/NMSQT share the blueprint and the 160–760 scale (as `packs/sat/scoring.js` treats them) |
| A-5 | The linked project is a **development** database with no real students (to be confirmed by audit Q14) |
| O-2 | Privacy approval for `question_attempts` (D-5) |
| O-8 | D-1 (show PSAT 10 as its own choice) changes two `<option>` lines and `pack.json`. The database supports either answer: with D-1 (b), the `psat-10` row exists but no device selects it |
