# Application Database Migration Plan

Part 7 of the architecture set, **revision 2** (universal exam platform).

This plan describes how SATPrep would move to the universal model:
- from the per-key JSONB progress mirror to normalised learner tables;
- from one SAT pack to a catalogue of exams;
- without losing student data and without breaking installed clients.

**Nothing in this plan is to be executed until the architecture is approved.** No migration was written, and no SQL was run.

## 1. Constraints the plan must respect

| Constraint | Source | Consequence |
|---|---|---|
| Offline-first: `script.js` reads and writes localStorage only | `sync.js` header | The device keeps a local cache; server writes are queued and idempotent |
| Installed PWAs run old code until they reload | `sw.js` update banner | The server accepts old and new write paths during the transition |
| Consent gate | `can_sync()`, `save_progress`, `set_enrolment` | Every new RPC applies the same check |
| Question IDs are migrated on the device before upload | `script.js ensureMigrated()`, `sync.js schemaOk()` | Server projection also applies `question_renames` |
| Retired questions remain in test history | `data/legacy/retired-v4.json` | The registry includes retired IDs before projection |
| Privacy notice lists every stored data kind | `privacy.html`, `CONSENT_NOTICE_VERSION` | New data kinds need review **before** collection (domain model U4) |
| **localStorage structures don't change** | Strict rule of this study | Existing keys (`sat-prep-*`, `xp.<pack>.*`, `xp.<bank>.*`, `xp.pf.*`) keep their shape. Only new device keys are added (the outbox), and only at M5 |
| **Existing tables aren't deleted** | Strict rule | `progress` becomes read-only and is retired only after a retention window (M7). Columns are added, not dropped, until clients have moved |
| `set_enrolment()` and `my_enrolments()` signatures | `20261113000001_platform.sql` | Kept. New overloads are added beside them |
| Hidden packs have no students | `public.packs` seeds only `sat`; other packs are `status: hidden` | Only SAT data needs migrating. Other exams start clean |
| Golden master and parity tests | `tests/golden/*`, `tests/phase4c-*` | Each stage keeps them green, or updates them deliberately |

## 2. Stages

```
M0 Decide → M1 Catalogue → M2 Enrolment model → M3 Learner tables + projection → M4 Backfill
         → M5 Client dual-write → M6 Read switch → M7 Retire progress keys → M8 Commerce
M9 Add an exam (repeatable, configuration only; possible from M1 onward)
```

### M0 Decisions (no code)

- Approve decisions D1-D8 ([domain model](Universal_Exam_Domain_Model.md), section 9).
- Approve the revision 1 questions that still apply: Q1 (attempt data and minors), Q4 (where coaching rules run), Q6 (billing model), Q8 (now answered by D4 and `active_enrolment_id`).
- Resolve U1 (previous-paper wording) before any `form` of kind `pyq_style` ships.
- Resolve U4 (privacy) before attempt-level collection starts at M5.

### M1 Universal catalogue and content registry (no student data)

1. Create the catalogue and content tables ([catalogue document](Exam_Catalogue_and_Syllabus_Architecture.md), section 5). Every one is read-only to clients and has RLS `using (published)`.
2. **Generalise `core/exam-packs.js` `check()`** (backlog E1.8) to read the three `pack.json` syllabus shapes in the repo. The loader uses the same normaliser, so the page and the database agree.
3. **Loader** (service role, run on deploy):
   - reads `packs/*/pack.json`, `content/*/syllabus.json`, `packs/*/manifest.json`;
   - reads the item outputs of `tools/build-content.js`, and the SAT catalogue emitted by `build-bank.js` (live and retired IDs, topics, qtypes, difficulties, renames);
   - writes everything in one transaction per pack, then sets `published`.
4. Seed the SAT suite: `exam_authorities` `college-board`, and `exams` `sat-suite`, `psat-8-9`, `psat-nmsqt`, `sat` (D3).
5. Seed the hidden exams from their `pack.json` with `published = false`: `jee-main`, `jee-adv`, `neet-ug`, `gre`, `upsc-cse`, `mpsc-gazetted-combined-prelims`.
6. **Checks**:
   - every ID in `data/v4`, `retired-v4.json` and `renames.json` is present;
   - every pattern is complete (catalogue section 11);
   - `exam_version_topics` is non-empty for every published exam version.

### M2 Enrolment model (additive)

The `enrolments` table is probably empty in production: no app screen calls `set_enrolment()` (`backend.js`: "nothing in the app calls them yet"). The steps are still written to be safe if it isn't.

| Step | Change | Compatibility |
|---|---|---|
| 2.1 | Add `id uuid default gen_random_uuid()` with a unique index; add `exam_id`, `exam_version_id`, `exam_stage_code`, `target_scale_id`, `status` (all nullable at first) | Existing PK (`user_id`, `pack_id`) untouched |
| 2.2 | Backfill `exam_id` from (`pack_id`, `variant`): `sat` + `psat89` → `psat-8-9`; `sat` + `psat` → `psat-nmsqt`; `sat` + `sat` or null → `sat`; any other pack → its single `pack_exams` exam. `exam_version_id` = that exam's default version | Mapping table below |
| 2.3 | Add unique (`user_id`, `exam_id`), the composite targets (`id`, `exam_id`) and the FK (`exam_version_id`, `exam_id`) | — |
| 2.4 | Add `profiles.active_enrolment_id` and backfill it from `active_pack` | `active_pack` kept |
| 2.5 | New overload `set_enrolment(p_exam text, p_exam_version text, p_stage_code text, …)`. The old signature maps (pack, variant) → exam and calls it, then still writes `pack_id` and `variant` | Old callers keep working |
| 2.6 | `my_enrolments()` adds `id`, `exam_id`, `exam_version` to each element. The implied SAT enrolment (no rows) is still reported, now as exam `sat` (or the exam that matches `sat-prep-profile.test` when the client passes it) | Additive JSON fields |
| 2.7 | **Materialise on first write.** The first M5 RPC from an account with no enrolment row creates the implied SAT enrolment (`exam_id` from the device's `sat-prep-profile.test`) inside the same transaction | Nothing is stored for students who never write, as today |
| Later (M7) | Make `exam_id` not null; make `id` the PK; drop the (`user_id`, `pack_id`) PK and keep it as a non-unique column until no caller passes a pack | One-way; gated on telemetry |

**SAT variant mapping**

| `pack.json` variant / `sat-prep-profile.test` | Exam | Scale (`score_scales`) |
|---|---|---|
| `psat89` | `psat-8-9` | 120-720 per section |
| `psat` | `psat-nmsqt` (covers PSAT 10, as the variant does today) | 160-760 per section |
| `sat` | `sat` | 200-800 per section |

When a student changes the test in settings, today's `saveProfile()` updates `sat-prep-profile.test`. Afterwards it would also switch the active enrolment: a new row for the new exam, with the old one marked `paused`. Topic counters don't carry over automatically, because they are per enrolment (R-5). The RPC copies the SAT topic counters to the new SAT-suite enrolment **once**, at the switch. The three tests share one taxonomy and one syllabus version, and today's device keys don't separate them, so the copy keeps the student's dashboard as it is today. Whether to copy or start fresh is listed in section 9 as decision MP-1.

### M3 Learner tables and the projection function

1. Create the learner and scoring tables ([practice engine](Universal_Practice_Engine_Architecture.md), sections 4-5). They have RLS `select` own rows and no client write grants. `question_attempts` is hash-partitioned from the start.
2. Write `project_progress(user_id, key)` (`SECURITY DEFINER`, idempotent on the natural keys in section 3). It resolves the enrolment as follows:
   - `sat-prep-*` keys go to the student's SAT-suite enrolment, created on first projection (step 2.7) from `sat-prep-profile.test`.
   - `xp.<pack>.*` keys go to the enrolment for that pack's exam, created on first projection.
   - `xp.<bank>.*` keys and the platform-wide keys go to per-student tables (no enrolment needed).
3. Add an `AFTER INSERT OR UPDATE` trigger on `progress` that calls the projection. Errors go to `projection_errors` and never fail `save_progress`.
4. Series mapping for SAT: `activity.rw` / `.math` and `level.rw` / `.math` map to `series_key` `rw` / `math` (the SAT syllabus root lineage keys).

### M4 Backfill existing accounts

Run `project_progress` for every (`user_id`, `key`), in batches off-peak. Verify per user, sampled at first and then for all:

| Check | Equality |
|---|---|
| Tests | count of `sat-prep-tests` entries = `practice_sessions` with `legacy_test_id` |
| Daily totals | sum of `daily.q` = sum of `daily_activity.answered` |
| Weak spots | count of `mistakes` items = `review_items` where `cleared_at` is null |
| Topic counters | `stats.topics[t].n` = `enrolment_topic_performance.answered` for (SAT enrolment, `t`) |
| Series activity | `activity[day].rw.q` = `daily_enrolment_activity.answered` (`rw`, day) |

### M5 Client dual-write

Client release N:
- **Enrolment.** It calls `set_enrolment()` from onboarding and settings, and `set_active_enrolment()` from the pack switcher (E1.8).
- **Sessions.**
  - It creates sessions with UUIDs and the active `enrolment_id`.
  - It keeps a device-only outbox key, which is new. It is registered in `core/storage-keys.js` and the privacy list. No existing key changes.
  - It calls `record_practice_session`, `save_session_progress`, `finish_session` and `record_study_time`.
- **Legacy writes.** It still writes the legacy keys and runs `sync.js`.

The projection trigger skips facts already written by an RPC; keys are idempotent. `meta.schema` tells the server which client generation wrote a row.

### M6 Read switch

- A new device signing in calls `my_dashboard(enrolment)` and rebuilds its local cache from it, per enrolment.
- `daily-report` reads `v_report_day` with the set-based due query. Its series come from the enrolment's syllabus roots, not a hard-coded `rw` and `math`.
- `exportMyData` includes the new tables.

### M7 Retire the progress keys (the only one-way stage)

1. Once telemetry shows no client below release N, or after a fixed window (for example 90 days), `save_progress` refuses keys that have a table. The refusal returns the code that triggers `showUpdateNeeded()`.
2. `progress` rows stay read-only for one retention period, are backed up, and are then deleted. The table itself is kept until the owner decides; it isn't dropped by this plan.
3. Make the enrolment changes final (M2 "Later" row).
4. Drop `profiles.active_pack` once no client reads it.

### M8 Commerce (with E2.6)

- Create `plans`, `plan_scopes`, `payments`, and `subscriptions` if recurring billing is chosen.
- Extend `entitlements`.
- Add Edge Functions for checkout and webhooks.
- Issue signed URLs for paid pack chunks after an entitlement check.
- A plan scoped to an exam or category expands to packs through `pack_exams` and `exams.category_id` when the entitlement rows are written.

### M9 Add an exam (repeatable)

This is the process that makes "new exams through configuration and data" true. Nothing in it changes the schema.

1. The exam-pattern analyst writes `packs/<id>/pack.json` and `facts.md`. Every fact carries `source` and `verifiedOn`, as the six hidden packs do today.
2. The bank syllabus gets topics with `in` lists and `refs`. New banks are created where no shared bank fits, for example school social science.
3. Items are authored and reviewed through the existing pipeline (`tools/review.js`, `xp-item-solver`, the content reviewer).
4. The loader publishes the catalogue and registry rows with `published = false`. The pack and exam stay `hidden` for staff testing.
5. The compliance reviewer checks trademark notices, audience age and data handling. Then `published = true` and `status = beta` or `live`.
6. A code change is needed only for a new qtype (`core/qtypes.js`) or a new scoring model (`core/scoring.js`).

For school boards and Olympiads (CBSE, ICSE, Olympiads), step 1 also needs a decision on the per-class exam rows (D5) and on internal-assessment papers (U3).

## 3. Idempotency keys for projection and RPCs

| Target | Natural key | From legacy JSON / payload |
|---|---|---|
| `enrolments` | (`user_id`, `exam_id`) | `sat-prep-profile.test` → exam; `xp.<pack>.profile` → the pack's exam |
| `practice_sessions` (legacy test) | (`user_id`, `legacy_test_id`) | `sat-prep-tests[i].id` (= `startedAt` ms) |
| `practice_sessions` (new) | `id` (device UUID) | payload |
| `session_sections` | (`session_id`, `exam_section_id`) | `modules[k].section` + `.n` → SAT exam sections `rw-m1`, `rw-m2`, `math-m1`, `math-m2` |
| `question_attempts` | (`user_id`, `session_id`, `position`) | module item index (legacy), or the payload position |
| `score_estimates` (session) | (`session_id`, `score_scale_id`) | `sections.rw` / `.math` → scales `rw` / `math` of the test's exam version |
| `score_estimates` (legacy daily) | (`enrolment_id`, `local_day`, `score_scale_id`, ordinal) | `scores[day].irt.rw[i]`; pre-IRT lists with `scoring_model = legacy` |
| `review_items` | (`user_id`, `question_id`) | `mistakes[topic][i].id`; `xp.<bank>.mistakes` |
| `daily_activity` | (`user_id`, `local_day`) | `daily[day]`, `study-time[day]` |
| `daily_enrolment_activity` | (`enrolment_id`, `local_day`, `series_key`) | `activity[day].rw` / `.math` |
| `enrolment_topic_performance` | (`enrolment_id`, `taxonomy_node_id`) | `stats.topics[t]` |
| `skill_levels` | (`enrolment_id`, `series_key`) | `level.rw` / `.math` |
| `study_plan_days` | (`enrolment_id`, `day`) | `plan.log[day]` + today's tasks |
| `user_badges`, `study_goals`, `study_goal_schedules`, `user_settings` | as revision 1 | as revision 1 |

During the dual period, merge rules mirror `sync.js`: union keys only insert, max keys use `greatest()`, and lww keys compare `mtime`.

## 4. What is preserved, and with what fidelity

| Data | Preserved as | Fidelity | Caveat |
|---|---|---|---|
| Student profiles | `profiles`; `grade` reconciled (device value wins, revision 1 Q5) | Full | — |
| Exam choice (SAT test, date, target) | `enrolments` for the matching SAT-suite exam, with `target_scale_id` | Full | — |
| Practice history | Topic counters, daily and series activity, daily score estimates | **Aggregate only** | Per-question practice history was never stored; it starts at M5 |
| Full tests | `practice_sessions` (`adaptive_mock`), `session_sections`, `question_attempts`, `score_estimates` | Full per item, **last 20 tests per student** | Older tests were already dropped by the cap |
| Weak spots | `review_items` | Full SRS state | Cleared items before migration were deleted |
| Seen questions | legacy list read-only, plus attempts | IDs only | — |
| Streaks, goals, badges, plan, level | respective tables | Full within caps | — |
| Consent, contacts, links, reports | unchanged | Full | Not touched |
| Hidden packs' data | none exists | n/a | `xp.*` keys are only allowed for catalogue packs, and only `sat` is seeded |
| Consent-pending students and signed-out stashes | Projected on first sync after consent / sign-in | Full | Unchanged rules |

## 5. How localStorage and `sync.js` transition

| Stage | localStorage | `sync.js` | Server |
|---|---|---|---|
| Today | `sat-prep-*` keys; source of truth on the device | 3-way merge; `save_progress` per key; `_digest` | `progress` JSONB |
| M1-M4 | unchanged | unchanged | catalogue plus projected learner tables |
| M5 | keys unchanged **plus** the new device-only outbox | key sync continues; the outbox uploader calls the new RPCs | tables written by RPCs and projection |
| M6 | keys become a cache rebuilt from `my_dashboard(enrolment)` | key sync limited to lww preferences | tables are the source of truth; `_digest` dropped |
| M7 | retired keys no longer written by new clients (their shape is unchanged for old clients) | outbox uploader and lww settings | `save_progress` refuses retired keys |

Device-only keys (`sat-prep-schema`, `-mistakes-copy`, `-layout`, `-history`, `xp.pf.schema`) are untouched. The ID-migration rule (upload only after `schemaOk()`) applies to the outbox too.

## 6. Application code changes per workflow (when approved)

| Workflow | File / function | Change |
|---|---|---|
| Sign-up and onboarding | `account.js` (`saveSignupGrade`, `applyGrade`), `script.js` onboarding | Ask for exams (category → exam), then run each pack's onboarding; call `set_enrolment` (backlog E1.8 "sign-up asks for exam(s)") |
| Exam switcher | `core/exam-packs.js` (`ACTIVE = "sat"`), `index.html` header | The active pack comes from the active enrolment; `set_active_enrolment` |
| Syllabus navigation | `EXAM_PACKS.views()`, `startSection()` | Unchanged sources (`pack.json`); the scope chosen is recorded as syllabus node IDs |
| Practice | `beginSet()`, `handleSubmit()`, `showResults()`, `leaveQuiz()` | Session and attempt objects; outbox; local aggregates kept |
| Reviews | `startDueReview()`, `startBankReview()` | Session modes `review_due` / `review_topic` |
| Mocks | `startFullTest()`, `beginModule()`, `submitModule()`, `finishFullTest()`, `saveFullTest()` | Session `adaptive_mock` with `session_sections`; later `form` for fixed papers |
| Scoring | `core/scoring.js`, `packs/<id>/scoring.js`, `core/qtypes.js` | `outcome` and `score_fraction` from qtypes; marks from the section or exam scheme; scales from the exam version |
| Study time, goal, badges, plan, level | timer, `saveGoal()`, `checkBadges()`, `savePlanStore()`, `recordLevelSets()` | Per enrolment where exam-specific; payload carries the client-computed results (Q4) |
| Sync | `sync.js` | Outbox uploader; lww key merge kept; `_digest` removed at M6 |
| Backend adapter | `backend.js` (Supabase **and** IndexedDB mock) | New RPC methods; the mock mirrors the tables (the demo runs on it: `DEMO_MODE: true`) |
| Storage registry | `core/storage-keys.js` | Register the outbox key (device-only); later mark retired keys. No existing key changes |
| Export and retention | `account.js exportData()`, `run_retention()` | Export includes the new tables; cascade covers deletion; partition maintenance |
| Daily report | `supabase/functions/daily-report/index.ts`, `_shared/report-core.js` | `v_report_day`, per enrolment and series |
| Build | `tools/build-content.js`, `build-bank.js` | Emit catalogue and registry files for the loader |
| Tests | `tests/phase4c-sql-test.js`, `tests/p4c-sync-sim-test.js`, golden master | SQL tests for RLS, composite FKs, eligibility, idempotency; sync simulation with the outbox; golden master unchanged |

## 7. Rollback

- M1-M4 are additive: turn the trigger off and leave the tables unpublished. `progress` stays authoritative.
- M2's overloads leave the old `set_enrolment` behaviour intact.
- M5: the client still writes the legacy keys, so a config flag disables the uploader.
- M6: keep `_digest` generation behind a flag until `v_report_day` has been verified for a full report cycle.
- M7 is the only one-way stage. Gate it on telemetry and on a backup of `progress`.

## 8. Order of work and dependencies

| Stage | Depends on | Unblocks |
|---|---|---|
| M1 | M0 (D1-D3, D5, D7, D8); E1.8 `check()` generalisation | Catalogue browsing; M9 for hidden packs |
| M2 | M1 | Exam selection UI (E1.8) |
| M3-M4 | M1, M2 | Server-side reports on normalised data |
| M5 | M3, Q1/U4 compliance decision | Attempt-level history |
| M6 | M5 in production | `_digest` removal; set-based daily report |
| M7 | M6, telemetry | Final enrolment key |
| M8 | M2, Q6, U5 | Paid packs |
| M9 | M1 | Each new exam |

## 9. Open questions specific to the migration

| # | Question | Recommendation |
|---|---|---|
| MP-1 | When a student switches between SAT-suite exams (for example `psat-8-9` → `sat` after grade 10), should topic counters carry over? | **Copy once** at the switch (the topics are identical, and today's dashboard doesn't reset). For unrelated exams, never copy |
| MP-2 | Should the loader run in CI, or as a manual deploy step? | CI on merge to `master`, with the same checks as `build-content.js --check` |
| MP-3 | Supabase PostgreSQL version for `ltree` labels with hyphens | Confirm it is PG16 or later; otherwise the loader maps `-` to `_` in `path` only |
| MP-4 | Retention of `progress` rows after M7 | One retention period plus a backup, then delete (owner decision; the table is kept) |
