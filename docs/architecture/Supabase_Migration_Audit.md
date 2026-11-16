# Supabase Migration Audit

| | |
|---|---|
| Status | Read-only audit. No SQL executed, no migration changed or created |
| Project | Linked development project (ref in `supabase/.temp/project-ref`). Remote versions from the CLI link metadata (`supabase/.temp`): Postgres 17.11.0.019, GoTrue v2.197.0, PostgREST v14.18, Storage v1.94.2. CLI v3.1.0 |
| Files audited | `supabase/migrations/20261012000001_schema.sql` (879 lines), `20261012000002_consent_ages.sql` (44), `20261012000003_schedule.sql` (32), `20261113000001_platform.sql` (284) |
| Companion documents | [Existing_vs_Target_Schema_Comparison.md](Existing_vs_Target_Schema_Comparison.md), [SATPrep_Initial_Database_Migration_Plan.md](SATPrep_Initial_Database_Migration_Plan.md) |

The remote database has **not** been inspected yet. Section 7 holds the read-only queries to run, and the migration strategy branches on their results ([plan, section 2](SATPrep_Initial_Database_Migration_Plan.md)).

---

## 1. Overview

| # | File | Purpose | Creates | Depends on |
|---|---|---|---|---|
| 1 | `20261012000001_schema.sql` | Accounts, synced progress, parental consent, parent and tutor reports, emailed-link tokens, retention, RLS | 10 tables, 23 functions, 7 triggers (3 on `auth.*`), 8 policies | Supabase `auth` schema (`auth.users`, `auth.identities`, `auth.uid()`); `pgcrypto` in schema `extensions`; roles `anon`, `authenticated`, `service_role` |
| 2 | `20261012000002_consent_ages.sql` | Seed data: consent age per country (generated from `consent.js` by `supabase/build-consent-sql.js`) | 40 rows in `consent_ages` | Migration 1 (`consent_ages`) |
| 3 | `20261012000003_schedule.sql` | Hourly daily-report job and daily retention job | 2 extensions, 2 `pg_cron` jobs | Migration 1 (`run_retention()`). At run time it also needs the Vault secrets `project_url` and `daily_report_cron_secret`, and the deployed `daily-report` Edge Function |
| 4 | `20261113000001_platform.sql` | Exam-pack catalogue, enrolments, entitlements, the progress allowlist as a pattern | 4 tables, 2 profile columns, 4 new functions, 2 replaced functions, 1 trigger, 4 policies | Migration 1 (`profiles`, `progress`, `progress_key_ok`, `progress_limit`, `can_sync`) |

Every file is written to be **re-runnable**:

- `create table if not exists` and `create or replace function`;
- `drop trigger if exists` and `drop policy if exists` before each create;
- `on conflict do nothing` on seeds;
- `delete` then `insert` for consent ages;
- `cron.schedule` by job name, which updates an existing job.

**Caveat:** `create table if not exists` skips a table that already exists **even when its shape differs**. Re-running a file over a hand-made table of the same name hides the drift instead of failing. This is why the remote must be inspected first.

---

## 2. Migration 1: `20261012000001_schema.sql`

### 2.1 Extensions

| Statement | Note |
|---|---|
| `create extension if not exists pgcrypto with schema extensions` | Already present on Supabase projects. Used as `extensions.digest()` and `extensions.gen_random_bytes()` |

### 2.2 Tables

**`public.consent_ages`**: consent age per country.

| Column | Type | Null | Default | Constraint |
|---|---|---|---|---|
| `country` | text | no | | **PK**; check `country = '*' or country ~ '^[A-Z]{2}$'` |
| `age` | smallint | no | | check 10–21 |
| `basis` | text | no | `''` | |

**`public.profiles`**: one row per account.

| Column | Type | Null | Default | Constraint |
|---|---|---|---|---|
| `id` | uuid | no | | **PK**; **FK** → `auth.users(id)` on delete cascade |
| `birth_year` | smallint | yes | | check 1900–2200 |
| `country` | text | yes | | check `^[A-Z]{2}$` |
| `grade` | smallint | yes | | check 1–12 |
| `consent_status` | text | no | `'incomplete'` | in (`incomplete`, `not_required`, `pending`, `confirmed`) |
| `consent_method` | text | yes | | in (`card`, `email_plus`, `email`) |
| `share_allowed` | boolean | no | false | named check `share_needs_card`: `not share_allowed or consent_method = 'card'` |
| `report_enabled` | boolean | no | true | |
| `timezone` | text | yes | | check length ≤ 64 |
| `created_at`, `updated_at`, `last_active_at` | timestamptz | no | `now()` | |

Migration 4 adds `locale` and `active_pack` (section 5.2).

**`public.progress`**: one row per synced localStorage key, plus `_digest`.

| Column | Type | Null | Default | Constraint |
|---|---|---|---|---|
| `user_id` | uuid | no | | **FK** → `auth.users` on delete cascade |
| `key` | text | no | | column check `progress_key_ok(key)`, auto-named `progress_key_check` (dropped by migration 4) |
| `value` | jsonb | yes | | named check `progress_value_size`: `pg_column_size(value) ≤ 2 000 000` |
| `meta` | jsonb | no | `'{}'` | named check `progress_meta_size`: ≤ 65 536 bytes |
| `rev` | bigint | no | 1 | |
| `updated_at` | timestamptz | no | `clock_timestamp()` | |

The primary key is (`user_id`, `key`), with index `progress_user_updated (user_id, updated_at)`.

**`public.parent_contacts`**: parents and tutors who get reports (at most 3).

| Column | Type | Null | Default | Constraint |
|---|---|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | **PK** |
| `user_id` | uuid | no | | **FK** → `auth.users` on delete cascade |
| `email` | text | no | | length ≤ 254 and an email pattern |
| `kind` | text | no | `'contact'` | in (`parent`, `contact`) |
| `approval` | text | no | `'none'` | in (`none`, `requested`, `approved`) |
| `approved_at`, `confirmed_at`, `unsubscribed_at` | timestamptz | yes | | |
| `created_at` | timestamptz | no | `now()` | |

It's **unique** on (`user_id`, `email`). Named check `contact_approved_first`: `approval <> 'requested' or confirmed_at is null`. Four legacy columns are dropped if they exist (`token_version`, `link_token_hash`, `revoke_token_hash`, `approval_token_hash`).

**`public.consents`**: parental consent requests.

| Column | Type | Null | Default | Constraint |
|---|---|---|---|---|
| `id` | uuid | no | `gen_random_uuid()` | **PK** |
| `user_id` | uuid | no | | **FK** → `auth.users` on delete cascade |
| `parent_email` | text | no | | |
| `token_hash` | text | no | | **unique** |
| `token_used_at` | timestamptz | yes | | (also `add column if not exists`) |
| `method` | text | no | `'email_plus'` | in (`card`, `email_plus`, `email`) |
| `notice_version` | text | yes | | |
| `share_allowed` | boolean | yes | | named check `consent_share_needs_card` |
| `card_session_id` | text | yes | | **unique** |
| `sent_at` | timestamptz | no | `now()` | |
| `expires_at` | timestamptz | no | `now() + 7 days` | |
| `confirmed_at`, `plus_due_at`, `plus_sent_at` | timestamptz | yes | | |

Indexes: `consents_user (user_id, sent_at desc)`, and `consents_plus_due (plus_due_at) where plus_sent_at is null`, which is partial.

**`public.consent_records`**: pseudonymised proof of consent that outlives the account. It has **no FK** to `auth.users`, by design.

| Column | Type | Null | Default | Constraint |
|---|---|---|---|---|
| `id` | bigint identity | no | | **PK** |
| `subject_hash` | text | no | | index `consent_records_subject` |
| `country` | text | yes | | |
| `age_band` | text | yes | | in (`under-13`, `13-15`, `16-17`, `18+`) |
| `method` | text | no | | in (`card`, `email_plus`, `email`) |
| `notice_version` | text | no | | |
| `share_allowed` | boolean | no | false | |
| `given_at` | timestamptz | no | `now()` | |
| `share_withdrawn_at`, `withdrawn_at`, `deleted_at` | timestamptz | yes | | |

**`public.report_log`**: one row per report email, kept 90 days.

| Column | Type | Null | Default | Constraint |
|---|---|---|---|---|
| `id` | bigint identity | no | | **PK** |
| `user_id` | uuid | no | | **FK** → `auth.users` on delete cascade |
| `contact_id` | uuid | yes | | **FK** → `parent_contacts(id)` on delete set null |
| `report_day` | date | no | | |
| `status` | text | no | `'sending'` | in (`sending`, `sent`, `failed`) |
| `provider_id`, `error` | text | yes | | |
| `created_at` | timestamptz | no | `now()` | index `report_log_created` |

**Unique** index `report_log_once (contact_id, report_day)`.

**`public.card_refunds`**: consent card-check refunds owed. It has no FK, so a refund owed outlives the account.

| Column | Type | Null | Default | Constraint |
|---|---|---|---|---|
| `payment_intent` | text | no | | **PK**; check `^pi_[A-Za-z0-9_]+$` |
| `created_at` | timestamptz | no | `now()` | |
| `attempts` | int | no | 0 | |
| `last_attempt_at`, `alerted_at` | timestamptz | yes | | |
| `last_error` | text | yes | | |

**`public.link_requests`**: rate limiting for "email me my links", kept one day.

| Column | Type | Null | Default |
|---|---|---|---|
| `id` | bigint identity | no | **PK** |
| `email_hash` | text | no | |
| `created_at` | timestamptz | no | `now()` |

Index `link_requests_hash (email_hash, created_at)`.

**`public.link_tokens`**: one-use emailed links and short page sessions. Only hashes are stored.

| Column | Type | Null | Default | Constraint |
|---|---|---|---|---|
| `id` | bigint identity | no | | **PK** |
| `token_hash` | text | no | | **unique**; check `^[0-9a-f]{64}$` |
| `kind` | text | no | | in (`link`, `session`) |
| `purpose` | text | no | | in (`consent`, `manage`, `revoke`, `approve`, `remove`, `contact`, `unsubscribe`) |
| `contact_id` | uuid | yes | | **FK** → `parent_contacts` on delete set null |
| `consent_id` | uuid | yes | | **FK** → `consents` on delete set null |
| `created_at` | timestamptz | no | `now()` | |
| `expires_at` | timestamptz | no | | |
| `used_at` | timestamptz | yes | | |

Named check `link_consent_only_session`: `purpose <> 'consent' or kind = 'session'`. Indexes on `contact_id`, `consent_id` and `expires_at`.

### 2.3 Functions

"Definer" means `SECURITY DEFINER`. Every function sets `search_path = ''`.

| Function | Lang, volatility | Definer | Executable by | Role |
|---|---|---|---|---|
| `progress_key_ok(text)` | sql, immutable (stable after migration 4) | no | service_role | Progress key allowlist |
| `consent_age_for(text)` | sql, stable | no | anon, authenticated | Age from `consent_ages`, `*` fallback, else 16 |
| `consent_status_for(int, text)` | sql, stable | no | authenticated (anon too, through Supabase default grants; harmless) | `incomplete` / `pending` / `not_required` |
| `consent_method_for(text)` | sql, immutable | no | anon, authenticated, service_role | `card` for the US and territories, else `email_plus` |
| `can_sync(uuid)` | sql, stable | yes | revoked from client roles; used inside definer functions | Consent gate |
| `strip_auth_profile()` | trigger | yes | revoked | Keeps only allowlisted keys in `auth.users.raw_user_meta_data` and `auth.identities.identity_data` |
| `handle_new_user()` | trigger | yes | revoked | Creates `profiles` from sign-up metadata, validated |
| `complete_profile(int, text, int, text, text)` | plpgsql | yes | authenticated | Sets birth year and country once, plus grade and timezone. Computes consent status, and stores the parent email in auth metadata (**updates `auth.users`**) |
| `consent_subject(uuid)` | sql, immutable | no | service_role | SHA-256 pseudonym |
| `confirm_consent(uuid, text, text, boolean, interval)` | plpgsql | yes | service_role | Confirms consent in one transaction: request, profile, parent contact, consent record |
| `link_state(text, text)` | plpgsql, stable | yes | service_role | Checks a link without using it |
| `open_link(text, text, int)` | plpgsql | yes | service_role | Uses up a link and starts a page session |
| `link_session(text, text[], int)` | plpgsql | yes | service_role | Validates and extends a page session |
| `parent_manage(uuid, text, uuid)` | plpgsql | yes | service_role | The parent's manage page. Drops the old `(text, text, uuid)` signature first. Reads `auth.users.email` |
| `parent_access_request(text, text)` | plpgsql | yes | service_role | "Email me my links", rate limited. Drops the old `(text)` signature first |
| `rotate_contact_tokens(uuid)` | plpgsql | yes | service_role | Owner tool: kills a contact's links |
| `record_consent_withdrawn(uuid)` | sql | yes | service_role | Marks consent records withdrawn |
| `consent_records_on_delete()` | trigger | yes | revoked | Marks consent records deleted when a profile goes |
| `save_progress(text, jsonb, jsonb, bigint)` | plpgsql | yes | authenticated | Optimistic-concurrency upsert of one key, behind the consent gate |
| `contacts_limit()` | trigger | no | revoked | At most 3 contacts |
| `keep_parent_contact()` | trigger | no | revoked | The consenting parent can't be removed or changed, except by account deletion (`pg_trigger_depth() > 1`) |
| `progress_limit()` | trigger | no | revoked | At most 64 keys (200 after migration 4), with an advisory lock per user |
| `run_retention()` | plpgsql | yes | no grant (`pg_cron` runs it as `postgres`) | Deletes old logs, tokens and invites, **and deletes `auth.users` rows** for accounts unconfirmed after 30 days or inactive for 24 months |

### 2.4 Triggers

| Trigger | Table | Timing | Function |
|---|---|---|---|
| `strip_auth_profile` | **`auth.users`** | before insert or update of `raw_user_meta_data` | `strip_auth_profile()` |
| `strip_auth_profile` | **`auth.identities`** | before insert or update of `identity_data` | `strip_auth_profile()` |
| `on_auth_user_created` | **`auth.users`** | after insert | `handle_new_user()` |
| `consent_records_on_delete` | `profiles` | after delete | `consent_records_on_delete()` |
| `contacts_limit` | `parent_contacts` | before insert | `contacts_limit()` |
| `keep_parent_contact` | `parent_contacts` | before delete or update | `keep_parent_contact()` |
| `progress_limit` | `progress` | before insert | `progress_limit()` |

### 2.5 RLS and grants

All 10 tables have RLS enabled. All privileges are revoked from `anon` and `authenticated`, then these are granted back:

| Table | Grant | Policy |
|---|---|---|
| `consent_ages` | select to anon, authenticated | `consent_ages_read` using (true) |
| `profiles` | select on 11 columns. Update on (`report_enabled`, `timezone`, `grade`) | `profiles_read_own`, `profiles_update_own`: `id = (select auth.uid())` |
| `progress` | select, delete (writes only through `save_progress`) | `progress_read_own`, `progress_delete_own` |
| `parent_contacts` | select on 9 columns | `contacts_read_own` |
| `consents` | select on 10 columns (not `token_hash` or `card_session_id`) | `consents_read_own` |
| `report_log` | select on 5 columns | `report_log_read_own` |
| `consent_records`, `card_refunds`, `link_requests`, `link_tokens` | none | none: service role and definer functions only |

**Implicit dependency.** The migrations never grant table privileges to `service_role`. The Edge Functions (`account`, `links`, `daily-report`, `stripe-webhook`) rely on Supabase's **default privileges**, which give `service_role` all privileges on new `public` objects. `BYPASSRLS` skips policies but not grants. If the project's default privileges differ, the Edge Functions fail with "permission denied". Query Q10 checks this.

---

## 3. Migration 2: `20261012000002_consent_ages.sql`

- It runs `delete from public.consent_ages;` and then inserts 40 rows: `*` = 16, the US and territories = 13, the GDPR countries at 13–16, GB = 13, IN = 18.
- It's marked "GENERATED … DRAFT for legal review". Re-running it resets the table to these rows.
- It creates no other object and depends only on migration 1.

---

## 4. Migration 3: `20261012000003_schedule.sql`

| Object | Detail |
|---|---|
| Extensions | `create extension if not exists pg_cron`, `create extension if not exists pg_net` (README §2: if this fails, enable both under Database → Extensions) |
| Job `satprep-daily-report` | `5 * * * *`: `net.http_post` to `<project_url>/functions/v1/daily-report` with header `x-cron-secret`. Both values are read from `vault.decrypted_secrets` **when the job runs** |
| Job `satprep-retention` | `30 3 * * *`: `select public.run_retention()` |

Runtime prerequisites, which aren't schema dependencies:

1. Vault secrets `project_url` and `daily_report_cron_secret` must exist (README §3). Without them, the hourly job fails each run with a null URL. That's harmless, but it fills `cron.job_run_details`.
2. The `daily-report` function must be deployed, with `CRON_SECRET` equal to the Vault secret.
3. On a development project, the retention job really does delete accounts left `pending` or `incomplete` for 30 days, including test accounts.

---

## 5. Migration 4: `20261113000001_platform.sql`

### 5.1 New tables

**`public.packs`** (seeded with `sat`, status `live`)

| Column | Type | Null | Default | Constraint |
|---|---|---|---|---|
| `id` | text | no | | **PK**; check `^[a-z0-9][a-z0-9-]{1,19}$` and `<> 'pf'` |
| `status` | text | no | `'hidden'` | in (`live`, `beta`, `hidden`) |
| `audience_min_age` | smallint | no | 0 | check 0–99 |
| `languages` | text[] | no | `{en}` | check pattern, 1–8 codes |
| `created_at` | timestamptz | no | `now()` | |

**`public.banks`** (seeded with `sat-r`, `sat-w`, `sat-m`): the same shape as `packs`, without `audience_min_age`.

**`public.enrolments`**

| Column | Type | Null | Default | Constraint |
|---|---|---|---|---|
| `user_id` | uuid | no | | **FK** → `auth.users` on delete cascade |
| `pack_id` | text | no | | **FK** → `packs(id)` (no action) |
| `variant` | text | yes | | check `^[a-z0-9][a-z0-9-]{0,31}$` |
| `stage` | text | yes | | same check |
| `exam_date` | date | yes | | 2000-01-01 to 2100-12-31 |
| `target` | numeric(8,2) | yes | | 0–100 000 |
| `active` | boolean | no | true | |
| `created_at`, `updated_at` | timestamptz | no | `now()` | |

The primary key is (`user_id`, `pack_id`), so there's **one row per pack**.

**`public.entitlements`** (service role only; no grant, no policy)

| Column | Type | Null | Default | Constraint |
|---|---|---|---|---|
| `id` | bigint identity | no | | **PK** |
| `user_id` | uuid | no | | **FK** → `auth.users` on delete cascade; index `entitlements_user` |
| `pack_id` | text | yes | | **FK** → `packs` (null means every pack) |
| `plan` | text | no | | check `^[a-z0-9][a-z0-9-]{0,31}$` |
| `source` | text | no | | in (`stripe`, `razorpay`, `grant`, `trial`) |
| `starts_at` | timestamptz | no | `now()` | |
| `ends_at` | timestamptz | yes | | named check `entitlement_period`: `ends_at is null or ends_at > starts_at` |
| `created_at` | timestamptz | no | `now()` | |

### 5.2 Changes to existing objects

| Object | Change |
|---|---|
| `profiles` | Adds `locale text` (check `^[a-z]{2}(-[A-Z]{2})?$`) and `active_pack text` (FK → `packs` on delete set null). Grants select (`locale`, `active_pack`) and update (`locale`) |
| `progress` | Drops `progress_key_check`. Adds `progress_key_shape check (progress_key_shape_ok(key))` |
| `progress_key_ok(text)` | Replaced: shape **and** catalogue lookup; now stable |
| `progress_limit()` | Replaced: 200 keys |

### 5.3 New functions and triggers

| Function | Definer | Executable by | Role |
|---|---|---|---|
| `progress_key_shape_ok(text)` | no (immutable) | service_role | The 17 SAT keys, `xp.pf.enrol`, `xp.pf.locale`, and the `xp.<pack>.*` and `xp.<bank>.*` patterns |
| `my_enrolments()` | yes (stable) | authenticated | Enrolments, or an implied `sat` enrolment when there are no rows |
| `set_enrolment(text, text, text, date, numeric, boolean, boolean)` | yes | authenticated | Consent gate, age gate, validation, upsert on (`user_id`, `pack_id`). Materialises the implied `sat` row and sets `active_pack` |
| `enrolment_removed()` | yes (trigger) | revoked | Clears `active_pack` when its enrolment is deleted |

Trigger `enrolment_removed`: after delete on `enrolments`.

### 5.4 RLS and grants

| Table | Grant | Policy |
|---|---|---|
| `packs`, `banks` | select to anon, authenticated | `packs_read`, `banks_read`: `status <> 'hidden'` |
| `enrolments` | select, delete to authenticated | `enrolments_read_own`, `enrolments_delete_own` |
| `entitlements` | none | none |

---

## 6. Findings

| # | Severity | Finding | Effect on the plan |
|---|---|---|---|
| F-1 | **Verify** | Triggers on `auth.users` and **`auth.identities`**, plus `update auth.users` (`complete_profile`) and `delete from auth.users` (`run_retention`), all need the migration role (`postgres`) to hold those rights in the `auth` schema. Supabase supports triggers on `auth.users`. Rights on `auth.identities`, and update and delete on `auth.users`, depend on the platform's current grants | Q12 checks the privileges before anything is applied. If any are missing, migration 1 fails part-way and needs a decision (not an edit) |
| F-2 | **Verify** | The `service_role` table privileges come from default privileges, not from the migrations (section 2.5) | Q10 |
| F-3 | Info | `create table if not exists` hides drift if a same-named table already exists | This is why the inspection comes first |
| F-4 | Runtime | Migration 3 needs Vault secrets and the deployed function. Retention deletes stale test accounts | Order the secrets first ([plan, section 3](SATPrep_Initial_Database_Migration_Plan.md)) |
| F-5 | Low | No index on `report_log.user_id`, `enrolments.pack_id` or `entitlements.pack_id` (foreign-key columns) | Negligible at launch volumes. Not worth changing tested migrations |
| F-6 | Info | `consent_status_for` stays executable by `anon` through Supabase default grants (only the `authenticated` grant is explicit) | Pure function on public data: harmless |
| F-7 | Info | Migration 4 includes multi-exam scaffolding (`xp.*` key patterns, `banks`, `packs.audience_min_age`) beyond the SAT Suite launch | Harmless and inactive (only `sat` is seeded). Removing it would mean editing a migration. Keep |
| F-8 | **Conflict** | `enrolments` primary key (`user_id`, `pack_id`) allows one SAT-suite enrolment, but the launch needs four exams per student | Handled additively by a new table (comparison, section 3) |
| F-9 | Info | All four files were tested together in PGlite (`tests/phase4c-sql-test.js`, `p4c-sql-attack-test.js`, `p4c-edge-test.js`) with stand-ins for the Supabase-provided parts | Run them locally before applying anything (plan, step 1.2) |

---

## 7. Read-only inspection queries

### 7.1 How to run them safely

- **SQL Editor (dashboard):** paste one block at a time, wrapped as shown. `begin read only` makes Postgres refuse any write in the block, and `rollback` ends it.
- **psql:** use the connection string from the dashboard, never stored in the repo. Set `PGOPTIONS='-c default_transaction_read_only=on'` so the whole session is read-only.
- **Optional schema dump** for diffing: `supabase db dump --linked -f <scratch path>/remote_schema.sql` (schema only by default). It writes a local file and changes nothing remotely. Don't commit the file.
- The queries return **counts and metadata only, never row contents**. Vault returns secret **names**, never values.
- Queries Q6, Q8, Q9 and Q11 read schemas that may not exist on a new project (`supabase_migrations`, `cron`, `vault`). Run Q0 first, and skip any query whose schema is missing. Otherwise the error aborts the read-only block, which is harmless but means re-running the rest.

```sql
begin read only;

-- Q0  Which optional schemas exist
select n as schema_name, to_regnamespace(n) is not null as present
from unnest(array['supabase_migrations','cron','net','vault','extensions','auth','storage']) as n;

-- Q1  Non-system schemas and how many objects each holds
select n.nspname as schema, c.relkind, count(*) as objects
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname not in ('pg_catalog','information_schema','pg_toast')
  and n.nspname not like 'pg_temp%' and n.nspname not like 'pg_toast_temp%'
group by 1,2 order by 1,2;

-- Q2  Tables in public: RLS flags, estimated rows (no data read), owner
select c.relname as table_name, c.relrowsecurity as rls_enabled, c.relforcerowsecurity as rls_forced,
       c.reltuples::bigint as est_rows, pg_get_userbyid(c.relowner) as owner
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind in ('r','p') order by 1;

-- Q3  Columns in public
select table_name, ordinal_position, column_name, data_type, udt_name, is_nullable, column_default
from information_schema.columns where table_schema = 'public'
order by table_name, ordinal_position;

-- Q4  Constraints in public (PK, FK, unique, check)
select conrelid::regclass as table_name, conname, contype, pg_get_constraintdef(oid) as definition
from pg_constraint where connamespace = 'public'::regnamespace
order by conrelid::regclass::text, contype, conname;

-- Q5  Indexes in public
select tablename, indexname, indexdef from pg_indexes where schemaname = 'public' order by 1,2;

-- Q7  RLS policies (all schemas the app touches)
select schemaname, tablename, policyname, cmd, roles, permissive, qual, with_check
from pg_policies where schemaname in ('public','storage') order by 1,2,3;

-- Q8a Functions in public: signature, security, volatility, settings, owner
select p.proname, pg_get_function_identity_arguments(p.oid) as args, l.lanname,
       p.prosecdef as security_definer, p.provolatile, p.proconfig, pg_get_userbyid(p.proowner) as owner
from pg_proc p join pg_namespace n on n.oid = p.pronamespace join pg_language l on l.oid = p.prolang
where n.nspname = 'public' order by 1,2;

-- Q8b Who may execute each public function
select routine_name, grantee, privilege_type from information_schema.routine_privileges
where routine_schema = 'public' and grantee in ('anon','authenticated','service_role','public')
order by 1,2;

-- Q9a Triggers on public and auth tables (not internal)
select n.nspname as schema, c.relname as table_name, t.tgname, pg_get_triggerdef(t.oid) as definition, t.tgenabled
from pg_trigger t join pg_class c on c.oid = t.tgrelid join pg_namespace n on n.oid = c.relnamespace
where not t.tgisinternal and n.nspname in ('public','auth') order by 1,2,3;

-- Q10 Table privileges for the API roles, and the default privileges new objects get
select table_name, grantee, string_agg(privilege_type, ',' order by privilege_type) as privileges
from information_schema.role_table_grants
where table_schema = 'public' and grantee in ('anon','authenticated','service_role')
group by 1,2 order by 1,2;
select table_name, column_name, grantee, privilege_type from information_schema.column_privileges
where table_schema = 'public' and grantee in ('anon','authenticated') order by 1,2,3;
select pg_get_userbyid(defaclrole) as owner, defaclnamespace::regnamespace as schema, defaclobjtype, defaclacl
from pg_default_acl order by 1,2,3;

-- Q12 Can the migration role do what migration 1 needs in auth? (F-1)
select current_user,
  has_table_privilege('auth.users', 'TRIGGER')      as users_trigger,
  has_table_privilege('auth.users', 'UPDATE')       as users_update,
  has_table_privilege('auth.users', 'DELETE')       as users_delete,
  has_table_privilege('auth.identities', 'TRIGGER') as identities_trigger;

-- Q13 Extensions installed and available
select e.extname, e.extversion, n.nspname as schema from pg_extension e join pg_namespace n on n.oid = e.extnamespace order by 1;
select name, default_version, installed_version from pg_available_extensions
where name in ('pgcrypto','pg_cron','pg_net','supabase_vault','pg_graphql') order by 1;

-- Q14 Accounts and storage: counts only
select (select count(*) from auth.users) as auth_users,
       (select count(*) from auth.identities) as auth_identities,
       (select count(*) from storage.buckets) as storage_buckets;

-- Q15 Views, sequences, types and publications in public
select table_name as view_name from information_schema.views where table_schema = 'public' order by 1;
select sequence_name from information_schema.sequences where sequence_schema = 'public' order by 1;
select t.typname, t.typtype from pg_type t where t.typnamespace = 'public'::regnamespace and t.typtype in ('e','d','c')
  and not exists (select 1 from pg_class c where c.reltype = t.oid) order by 1;
select pubname, schemaname, tablename from pg_publication_tables order by 1,2,3;

rollback;
```

Run these only if Q0 shows the schema exists:

```sql
begin read only;
-- Q6  Migration history (supabase_migrations)
select version, name, array_length(statements, 1) as statement_count from supabase_migrations.schema_migrations order by version;
rollback;

begin read only;
-- Q9b pg_cron jobs and the last runs (cron)
select jobid, jobname, schedule, active, left(command, 80) as command_start from cron.job order by jobid;
select jobid, status, start_time, left(return_message, 120) as message from cron.job_run_details order by start_time desc limit 20;
rollback;

begin read only;
-- Q11 Vault secret names only, never values (vault)
select name, created_at from vault.secrets order by name;
rollback;
```

### 7.2 What to look for

| Query | Expected on a new project | If it differs |
|---|---|---|
| Q1, Q2 | No tables in `public` | Objects exist despite the empty history: compare with section 2 (case B or C in the plan) |
| Q6 | Table missing or empty | Rows mean someone applied migrations by another route |
| Q9a | Only Supabase's own triggers in `auth` (if any) | A `strip_auth_profile` or `on_auth_user_created` trigger means migration 1 was pasted by hand |
| Q10 (default ACL) | Entries granting `anon`, `authenticated` and `service_role` on tables, sequences and functions in `public` | No `service_role` entry → F-2 applies: the Edge Functions would need explicit grants |
| Q12 | All `true` | Any `false` → F-1: migration 1 can't apply as written |
| Q13 | `pgcrypto` installed in `extensions`. `pg_cron` and `pg_net` available | `pg_cron` or `pg_net` not available → migration 3 fails until they're enabled in the dashboard |
| Q14 | 0 users | Users exist → it isn't a clean development database. Stop and confirm which project this is |
