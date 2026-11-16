# SATPrep Initial Database Migration Plan

| | |
|---|---|
| Status | **Recommendation. Awaiting approval.** No migration has been created or applied. Nothing has been run against the remote database |
| Inputs | [Supabase_Migration_Audit.md](Supabase_Migration_Audit.md) (what the four files do, read-only queries Q0–Q15), [Existing_vs_Target_Schema_Comparison.md](Existing_vs_Target_Schema_Comparison.md) (gaps and conflicts) |
| Target | The linked **development** project. Production follows the same sequence later, as a separate approval |

---

## 1. Recommended strategy

The recommendation is **A, applied directly, then additive SAT Suite migrations**. It holds provided the read-only inspection confirms the database is clean (case 1 below).

| Option | Verdict | Reason |
|---|---|---|
| **A. Apply the four migrations unchanged** | **Recommended** | They hold all of the authentication, profile, consent and security logic. They're re-runnable and tested together in PGlite (`tests/phase4c-sql-test.js`, `p4c-sql-attack-test.js`, `p4c-edge-test.js`). None of the conflicts with the launch architecture needs a change to them (comparison, section 3) |
| B. Modify them before applying | Not recommended | It's forbidden by the current rules, and it isn't needed. It would also put the files out of step with the test suites, the mock backend (`backend.js` `createMock()`) and `supabase/README.md`, which all mirror these exact files |
| C. Supersede with a new baseline | Not recommended | It would rewrite tested consent and security code for no functional gain. It would also break the link between the repo's history and the PGlite tests, and the migration history would start from an untested file. A baseline only makes sense if the remote already holds a **different** schema (case 3) |

The SAT Suite needs are then met by **three new migrations, plus a fourth held for privacy approval**. They're all additive, and they don't touch existing objects except for one new column on `profiles`.

---

## 2. Decide the case from the inspection (read-only)

Run the audit queries (section 7 of the audit) and classify:

| Case | Evidence | Action (after approval) |
|---|---|---|
| **1. Clean** | Q1/Q2: no app tables in `public`. Q6: no history. Q9a: no app triggers on `auth.users`. Q14: 0 users | `supabase db push` for the four files (section 3) |
| **2. Applied by hand, identical** | The app's tables, functions and triggers exist and match the audit exactly (compare Q3–Q9 with audit section 2, or diff a `supabase db dump` against the files), but Q6 has no history | **Don't re-run the files.** Record them as applied with `supabase migration repair --status applied <version>` for each of the four, which writes only the history table. Then continue at section 4 |
| **3. Different objects exist** | Some app tables exist with a different shape, or objects exist that the files don't create | **Stop.** Produce a reconciliation report (object by object) and decide, as a separate approval, between a reconciliation migration and recreating the development project. The files aren't applied over a mismatched schema, because `create table if not exists` would hide the difference |
| Blocker (any case) | Q12 shows a `false` (rights in `auth`), Q13 shows `pg_cron` or `pg_net` unavailable, or Q10 shows no default privileges for `service_role` | Resolve first (section 3, step 1.3) |

---

## 3. Baseline: the four existing migrations (unchanged)

### Step 1: prerequisites

| # | Step | Kind |
|---|---|---|
| 1.1 | Confirm the linked ref is the development project and Q14 = 0 users | Read-only |
| 1.2 | Run the local suites on the same files: `node tests/phase4c-sql-test.js`, `node tests/p4c-sql-attack-test.js`, `node tests/p4c-edge-test.js` (PGlite) | Local only |
| 1.3 | Resolve any blockers. Enable `pg_cron` and `pg_net` in the dashboard if Q13 needs it. If Q12 fails, decide with the owner, because migration 1 can't apply as written | Dashboard, with approval |
| 1.4 | Create the two Vault secrets (`project_url`, `daily_report_cron_secret`), README §3. **This is a write. It's done by the owner after approval, before migration 3**, so the hourly job doesn't fail on every run | Owner, with approval |

### Step 2: apply (case 1) or record (case 2)

| Order | File | Purpose | Main objects | Depends on |
|---|---|---|---|---|
| 1 | `20261012000001_schema.sql` | Accounts, profiles, synced progress, consent, reports, links, retention, RLS | 10 tables, 23 functions, 7 triggers (3 on `auth`), 8 policies | Supabase `auth`, `pgcrypto` |
| 2 | `20261012000002_consent_ages.sql` | Consent age seed (40 rows; draft for legal review) | `consent_ages` rows | 1 |
| 3 | `20261012000003_schedule.sql` | Hourly report job, daily retention | `pg_cron`, `pg_net`, 2 jobs | 1; Vault secrets (1.4); deployed `daily-report` function |
| 4 | `20261113000001_platform.sql` | Pack catalogue, enrolments, entitlements, progress key patterns | `packs`, `banks`, `enrolments`, `entitlements`, 2 profile columns, 4 new and 2 replaced functions | 1 |

Case 1 uses `supabase db push`. Run `supabase db push --dry-run` first: it lists the files it would apply and changes nothing.

### Rollback (baseline)

Supabase migrations have no down scripts. On a **development** project with no real data, rollback means recreating the database: `supabase db reset --linked`, or deleting and recreating the project. **Both are destructive and need separate explicit approval.** Partial rollback of migration 1 isn't recommended, because its objects are interdependent (triggers on `auth.users` → `profiles` → consent functions).

A failed `db push` stops at the failing file. The CLI is expected to apply each file as one transaction, so a failed file leaves nothing of itself behind. Confirm that for CLI v3.1.0 before relying on it. Earlier files stay applied and recorded, and the push can be resumed after the fix.

### Validation (baseline): read-only

```sql
begin read only;
-- History: four versions recorded
select version from supabase_migrations.schema_migrations order by version;
-- 14 tables, all with RLS
select count(*) filter (where relrowsecurity) as rls_on, count(*) as tables
from pg_class where relnamespace = 'public'::regnamespace and relkind = 'r';
-- 12 policies
select count(*) from pg_policies where schemaname = 'public';
-- 3 auth triggers
select tgname, tgrelid::regclass from pg_trigger where tgrelid in ('auth.users'::regclass, 'auth.identities'::regclass) and not tgisinternal;
-- Seeds
select (select count(*) from public.consent_ages) as consent_ages,  -- 40
       (select string_agg(id, ',') from public.packs) as packs,      -- sat
       (select string_agg(id, ',' order by id) from public.banks) as banks; -- sat-m,sat-r,sat-w
-- Cron jobs
select jobname, schedule, active from cron.job order by jobname;     -- satprep-daily-report, satprep-retention
-- Definer functions all pin search_path
select proname from pg_proc where pronamespace = 'public'::regnamespace and prosecdef and proconfig is null; -- expect 0 rows
-- Client roles can't execute internal functions
select routine_name, grantee from information_schema.routine_privileges
where routine_schema = 'public' and grantee in ('anon','authenticated')
  and routine_name in ('run_retention','confirm_consent','open_link','link_state','parent_manage','can_sync','handle_new_user'); -- expect 0 rows
rollback;
```

Functional checks on development (writes; with test accounts only, after approval):

- sign up adult and under-age accounts and check `profiles.consent_status`;
- `save_progress` is refused while pending;
- the attack suite's cross-account reads return nothing;
- `delete-account` cascades.

---

## 4. SAT Suite launch migrations (new; not created yet)

The filenames are proposed. The timestamp is set when each file is created, and it must sort after `20261113000001`.

### 4.1 `20261117000001_sat_suite_exams.sql`

| | |
|---|---|
| Purpose | Exam identity for the four SAT Suite exams |
| Objects | Table `exams` (comparison, section 5.1); seed of 4 rows (`psat-8-9`, `psat-10`, `psat-nmsqt`, `sat`; `pack_id = 'sat'`; `legacy_variant` `psat89`, `psat10`, `psat`, `sat`; scales 120–720, 160–760, 160–760, 200–800). RLS on; policy `exams_read` (`status <> 'hidden'`); select granted to anon and authenticated; all granted to `service_role` explicitly |
| Depends on | `packs` row `sat` (migration 4) |
| Rollback | Forward revert: `drop table public.exams` (only possible before 4.2, which references it) |
| Validation | `select id, legacy_variant, section_min, section_max from public.exams order by sort;` → 4 rows. `select relrowsecurity from pg_class where oid = 'public.exams'::regclass;` → true. As anon: select returns 4 rows, insert is refused |

### 4.2 `20261117000002_exam_enrolments.sql`

| | |
|---|---|
| Purpose | Several exam enrolments per student, and the active exam |
| Objects | Table `exam_enrolments` (primary key `user_id, exam_id`; comparison, section 5.2). Column `profiles.active_exam_id` (FK → `exams`, on delete set null), with select granted and no update grant. Functions `set_exam_enrolment(p_exam text, p_exam_date date, p_target smallint, p_make_active boolean)` and `my_exam_enrolments()`, both `security definer` with `search_path = ''`, executable by `authenticated` only. RLS: `exam_enrolments_read_own`. Grants: select to authenticated, all to `service_role` |
| RPC rules | Not signed in → `28000`. `can_sync` false → `consent_required` (`42501`). Unknown or hidden exam → `22023`. Date within −1 to +6 years. Target within `section_min*2 … section_max*2`. Upsert on (`user_id`, `exam_id`). `p_make_active` sets `profiles.active_exam_id`. Ensures `enrolments (user_id, 'sat')` exists (`on conflict do nothing`). Returns `my_exam_enrolments()`. With no rows, `my_exam_enrolments()` reports an implied enrolment and stores nothing |
| Depends on | 4.1; `profiles`, `enrolments` and `can_sync` (migrations 1 and 4) |
| Rollback | Forward revert: drop the two functions, `alter table public.profiles drop column active_exam_id`, `drop table public.exam_enrolments` (only before 4.3) |
| Validation | Read-only: table, policy and grant present, and `prosecdef` and `proconfig` set for both functions. Functional (dev, test account): two different exams → 2 rows; the same exam twice → 1 row (upsert); a pending-consent account → `consent_required`; student B can't see A's rows; deleting the account removes the rows |

### 4.3 `20261117000003_practice_sessions.sql`

| | |
|---|---|
| Purpose | Persist each finished practice set and full test, idempotently |
| Objects | Table `practice_sessions` (comparison, section 5.3), with composite FK (`user_id`, `exam_id`) → `exam_enrolments` on delete cascade, and index (`user_id`, `local_day desc`). Function `record_practice_session(p jsonb)`, `security definer`, executable by `authenticated`. RLS: `practice_sessions_read_own`. Grants: select to authenticated, all to `service_role` |
| RPC rules | Consent gate. Validates the payload (mode, section, counts, times, UUID). Materialises the enrolment if it's missing (as revision 2's M2.7). Then `insert … on conflict (id) do nothing`, returning `{ ok: true, duplicate: <bool> }`. If the ID exists for **another** user, the insert is refused without revealing anything (the conflict check compares `user_id`). An `attempts` array in the payload is **ignored** until 4.4 |
| Depends on | 4.2 |
| Rollback | Forward revert: drop the function, then `drop table public.practice_sessions` (only before 4.4) |
| Validation | Functional (dev): the same payload sent 3 times → 1 row with `duplicate: true` on calls 2 and 3; `correct_count > question_count` → refused; another user's session ID → refused; B can't select A's sessions; the cascade on account deletion |

### 4.4 `20261117000004_question_attempts.sql` (**held until D-5 privacy approval**)

| | |
|---|---|
| Purpose | Per-question outcomes for each session |
| Objects | Table `question_attempts` (comparison, section 5.4): primary key (`session_id`, `ordinal`), **unique (`session_id`, `question_id`)**, FK → `practice_sessions` on delete cascade. RLS `question_attempts_read_own` through the session. `create or replace function record_practice_session(p jsonb)` now also inserts `p.attempts`, with `on conflict do nothing` in the same transaction as the session |
| Depends on | 4.3; compliance sign-off; a consent notice version decision (C-6) |
| Rollback | Forward revert: restore the 4.3 body of `record_practice_session`, then `drop table public.question_attempts` |
| Validation | Functional (dev): a 10-question payload → 10 rows; a payload repeating a question ID → the whole call is refused and nothing is written; replay → no new rows; B can't read A's attempts |

### 4.5 What isn't in the launch migrations

- Changes to the four existing files.
- Any universal-catalogue table.
- Payment tables.
- A dashboard table. The dashboard reads `progress`-synced keys (D-6).
- A change to `run_retention()`, which isn't needed because of the cascade.

### Rollback approach for 4.1 to 4.4

- Each forward migration gets a **paired revert script, written and reviewed with it**. The script stays in `docs/` (or a non-migration folder) and is moved into `supabase/migrations/` only if a rollback is approved.
- Reverts run in reverse order (4.4 → 4.1).
- They lose only data in the new tables. Nothing in the baseline is touched.

---

## 5. Full sequence

| Step | What | Writes to remote? | Gate |
|---|---|---|---|
| 0 | Run audit queries Q0–Q15 (read-only) and classify the case | No | — |
| 1 | Local PGlite suites on the four files | No | — |
| 2 | Resolve blockers (extensions, auth rights, default privileges) | Dashboard settings | Approval |
| 3 | Vault secrets | Yes (Vault) | Approval |
| 4 | `db push --dry-run`, then `db push` (case 1) or `migration repair` (case 2) | Yes | **Approval** |
| 5 | Baseline validation (section 3) | No (read-only part) | — |
| 6 | Deploy Edge Functions and secrets; hosted auth settings (SMTP, Google, redirects) | Yes (project config) | Approval |
| 7 | Create 4.1–4.3 locally. Extend the PGlite suites (`phase4c-sql-test.js`, `p4c-sql-attack-test.js`) and the mock (`createMock()`) to match | No | Approval to create files |
| 8 | Push 4.1–4.3 to development, then validate | Yes | **Approval** |
| 9 | Application changes (roadmap S-3–S-6, P-2–P-5, B-3) against development | No (code) | Approval |
| 10 | 4.4 after privacy sign-off | Yes | **Compliance and approval** |
| 11 | Repeat steps 0–8 on production | Yes | Separate approval |

---

## 6. Risks

| Risk | Mitigation |
|---|---|
| The remote isn't actually empty (empty history ≠ empty database) | Step 0 decides the case before any write |
| Migration 1 needs rights in `auth` that the platform may restrict (audit F-1) | Check Q12 first. If anything fails, decide with the owner; don't edit silently |
| Edge Functions lack table access without default privileges (F-2) | Check Q10. New migrations grant `service_role` explicitly |
| The hourly cron job fails before the function is deployed | Vault secrets and the function deploy come before or alongside migration 3. Failures are harmless (log rows only) |
| Retention deletes development test accounts after 30 days pending | Expected. Use confirmed or adult test accounts, or recreate them |
| Mock backend and SQL drift apart | Extend `tests/phase4c-unit-test.js` and the SQL suites in the same change as each migration |

---

## 7. Decisions needed

| # | Decision | Recommendation |
|---|---|---|
| M-1 | Migration strategy | **A**: apply the four files unchanged (case 1) or record them (case 2), then 4.1–4.3 |
| M-2 | Who runs the read-only inspection, and how | The owner, in the SQL Editor, using the audit's wrapped blocks, and shares the results (they contain no personal data). Or approve me to run them through `psql` with `default_transaction_read_only=on` and a connection string you supply in your own shell environment |
| M-3 | Apply migration 3 (cron) on development now, or after the Edge Functions are deployed | Now, after the Vault secrets. A later out-of-order push would need `--include-all` |
| M-4 | Roadmap decisions D-1 (PSAT 10 as its own option), D-3 (new `exam_enrolments` table) and D-5 (attempts held) | As recommended in the roadmap. 4.1–4.4 assume them |
