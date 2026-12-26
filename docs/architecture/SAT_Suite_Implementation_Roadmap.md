# SAT Suite Implementation Roadmap (launch scope, payments deferred)

| | |
|---|---|
| Status | **Proposal. Awaiting approval. Nothing in this document has been implemented.** |
| Scope | PSAT 8/9, PSAT 10, PSAT/NMSQT and SAT, on Supabase, with the existing UI |
| Companion | [SAT_Suite_Screen_Database_Integration.md](SAT_Suite_Screen_Database_Integration.md) maps each screen and dashboard component to its data |
| Supersedes | For the launch only: stages M1 to M6 of [Application_Database_Migration_Plan.md](Application_Database_Migration_Plan.md). The universal model ([Universal_Exam_Domain_Model.md](Universal_Exam_Domain_Model.md)) stays the long-term target. Section 7 shows how the launch schema grows into it. |

Labels used throughout:

- **Implemented**: the code exists in the repo today, cited by file and function.
- **Partial**: some of it exists, and the gap is stated.
- **Missing**: no code exists.
- **Proposed**: work this roadmap recommends, not yet done.
- **Assumption** and **Open**: marked where they occur and collected in section 9.

---

## 1. Summary

1. **Most of Phase 1 (authentication) is already built.** `backend.js` `createSupabase()` covers:
   - sign-up with email verification;
   - password, magic-link and Google sign-in;
   - password reset;
   - session persistence and refresh;
   - account deletion through the `account` Edge Function.

   Database triggers create the profile. What's missing is a configured Supabase project:
   - `config.js` has empty `SUPABASE_URL` and `SUPABASE_ANON_KEY`;
   - `DEMO_MODE: true` on master, so the deployed site runs the in-browser mock;
   - Google OAuth and an SMTP sender are dashboard settings that aren't in the repo.

   Phase 1 is therefore mostly **setup and verification**, not new code.
2. **The four exams don't exist as four records.** The app has three test variants. PSAT/NMSQT and PSAT 10 share one: `psat`, labelled "PSAT/NMSQT & PSAT 10", in `packs/sat/pack.json` `variants` and the two `<select data-test-select>` lists in `index.html`. The enrolment key `(user_id, pack_id)` allows **one** SAT-suite enrolment per student. Multiple exam enrolments need a small new table (D-3).
3. **The 10-question selection logic is sound, as far as reading the code shows.** It draws without replacement and never duplicates within a set (section 4.3). It has **not yet been checked by a test run**; item T-9 does that.
4. **A practice set doesn't survive a reload or leaving the quiz.** It lives only in memory (`currentQuestions`, `script.js:523`). Only the full-length test resumes (`sat-prep-fulltest`). "The original question set is retained when resuming" is therefore **true for full tests and missing for practice sets** (D-4).
5. **Dashboard data already reaches Supabase**, but as opaque copies. Every dashboard figure is computed on the device from `sat-prep-*` localStorage keys. `sync.js` mirrors those keys into `public.progress` as JSONB rows and merges them across devices. No individual practice answer or practice-set history is stored as rows (D-5, D-6).
6. **Payments stay out of scope.** The commercial assumptions (INR 500 a month for all four exams) are recorded in section 6. The existing `entitlements` table already fits them, so no payment table is created now.

---

## 2. Current state, checked against the code

### 2.1 Phase 1: authentication

| Requirement | Status | Evidence |
|---|---|---|
| Registration | Implemented | `account.js:323` → `backend.signUp()` → `sb.auth.signUp` with birth year, country, grade, timezone and parent email in user metadata |
| Email verification | Implemented in code. The hosted setting still needs checking | `signUp` returns `needsVerification`. `checkEmail()` `account.js:289` and `resendVerification()` `account.js:283`. `supabase/config.toml` has `[auth.email] enable_confirmations = true`, but that file only configures the local CLI; the hosted project is set in the dashboard |
| Login and logout | Implemented | `signInWithPassword` (`account.js:304`). `signOut()` (`account.js:740`) puts local progress aside per user (`putAside`, `restoreStash`) |
| Google OAuth | Implemented in code. Provider not configured | `signInWithGoogle()` → `signInWithOAuth({provider:"google"})`. The Google client ID and secret are dashboard settings; none are in the repo |
| Password reset | Implemented | `requestPasswordReset()` (`account.js:368`). Reset links are detected by `type=recovery` in the hash (`createSupabase()`), then `updatePassword()` (`account.js:380`) |
| Magic-link sign-in | Implemented | `signInWithMagicLink()` (`account.js:265`), `shouldCreateUser: true` |
| Session persistence | Implemented | `createClient(... persistSession: true, storageKey: "satprep:sb-auth")`. Offline start uses `storedUserId()` and `enterApp({offline})` |
| Session refresh | Implemented | `autoRefreshToken: true`. One tab owns the account at a time (`lockTab()`, `checkTabOwner()`) |
| Account deletion | Implemented | `account.js:970` → Edge `account` `delete-account` → `auth.admin.deleteUser`. Student tables cascade from `auth.users`, and `consent_records` keeps the legal record (trigger `consent_records_on_delete`) |
| Student profile creation | Implemented | Trigger `handle_new_user()` creates `profiles`. `complete_profile()` RPC finishes Google and magic-link accounts (panel `complete`, `account.js:340`) |
| Mock backend preserved | Implemented | `createMock()` (IndexedDB), chosen by `choose()` on localhost, `?backend=mock`, or `DEMO_MODE` |
| Production uses real Supabase | **Missing (configuration)** | `choose()` picks `supabase` only when both keys are set. On master `config.js` has no keys and `DEMO_MODE: true` |

Observation, not a change request: the client uses `flowType: "implicit"`, so tokens arrive in the URL hash. PKCE is Supabase's recommended flow for browser apps. Switching affects how magic-link, reset and OAuth redirects are handled (`detectSessionInUrl`, the `type=recovery` check), so it's listed as optional hardening item A-7, not as part of launch.

### 2.2 Phase 2: student management

| Requirement | Status | Evidence |
|---|---|---|
| Student profile | Partial (by design) | `profiles` holds birth year, country, grade, timezone, locale and consent status. The app has no profile screen. Profile fields sit in Settings (`#settingsDialog`) and its Account section (`renderAccount()` `account.js:771`). No new screen is proposed |
| Profile completion | Implemented | Panel `complete` → `complete_profile()` |
| SAT Suite exam selection | Partial | Onboarding `#onboardTest` and Settings `#settingsTest` offer 3 options, stored in `sat-prep-profile.test` (`saveProfile()` `script.js:4104`). Grade suggests the test (`pack.json onboarding.grade.test`) |
| Multiple exam enrolments | **Missing** | `public.enrolments` has primary key `(user_id, pack_id)`, and all four exams belong to pack `sat`. `backend.setEnrolment()` exists, but nothing calls it (`backend.js` header comment) |
| Active exam selection | Partial | The active test is `sat-prep-profile.test`, one value per account. `profiles.active_pack` exists for pack switching (unused) |
| Student preferences | Implemented | `sat-prep-settings` (theme, text size), `sat-prep-goal` (daily goal, study days) and `sat-prep-practice` (set options) sync as "last write wins" rows. `profiles.locale` and `report_enabled` |
| Account settings | Implemented | Settings → Account: contacts, reports switch, export, sign out, delete |

### 2.3 Phase 3: practice engine

| Requirement | Status | Evidence |
|---|---|---|
| 10 questions per paper | Implemented | `QUESTIONS_PER_SET = PACK_VIEWS.practice.questionsPerSet` (10). The student may choose 5, 10 or 20 (`setLengths`) |
| Unique IDs, no duplicates within a paper | Implemented (by reading; untested) | Section 4.3 |
| Same set when resuming | Partial | Full test: yes (`sat-prep-fulltest`, `resumeFullTest()`). Practice set: no. Leaving asks "Leave this set…?" (`script.js:587`) and discards it |
| Answer submissions recorded | Partial | Each answer updates `sat-prep-stats`, `-activity`, `-mistakes` and `-seen` (`handleSubmit()` → `updateReview()`, `recordAnswers()`). Each finished set updates `-scores`, `-level` and `-badges` (`showResults()`). These are aggregates; there's no per-answer record for practice sets |
| Practice session history persisted | **Missing** for practice sets | Only full tests keep history (`sat-prep-tests`, last 20, each with question IDs and results) |
| Question-level performance (subject to privacy approval) | Partial | The server already stores question IDs inside `sat-prep-seen`, `sat-prep-mistakes` and `sat-prep-tests` (JSONB). It has no per-answer rows |
| Dashboard statistics | Implemented | Computed on the device from the keys above |
| Offline sync | Implemented for keys | `sync.js`: dirty-key scan, three-way merge per key strategy, `save_progress()` with `base_rev` concurrency |
| No duplicate attempts from repeated calls | Implemented for keys | Merges are idempotent (multiset union, max, last write wins), and `save_progress` rejects a stale `base_rev`. Not yet applicable to rows, because none exist |

### 2.4 Phase 4: dashboard

Every dashboard component is implemented and reads localStorage. The full per-component mapping is in the companion document, section 4.

### 2.5 Testing assets already in the repo

| Asset | What it covers |
|---|---|
| `tests/phase4c-sql-test.js` | Migrations in PGlite (real Postgres in WebAssembly) with Supabase stand-ins: RLS, grants, `save_progress`, `complete_profile`, consent rules |
| `tests/p4c-sql-attack-test.js` | Student A tries to read or change student B's rows |
| `tests/phase4c-unit-test.js` | Mock backend, SQL allowlist and `core/storage-keys.js` agree |
| `tests/browser-test.js`, `p4c-*`, `r5-*` | Puppeteer runs against the mock backend (`?backend=mock&autologin=`) |
| `tests/seen-test.js`, `validate-bank.js` | Seen-question behaviour; bank integrity |

These suites can't cover GoTrue, PostgREST, Edge Functions or real email delivery (stated in the `phase4c-sql-test.js` header). Those are tested by hand against a staging project (T-1 to T-5).

---

## 3. Decisions needed before implementation

| # | Decision | Options | Recommendation |
|---|---|---|---|
| **D-1** | Show PSAT 10 and PSAT/NMSQT as separate choices? | (a) Split the shared option into two in both `<select data-test-select>` lists and add a `psat10` variant to `pack.json`, with the same scale (160–760) and blueprint. (b) Keep one UI option and record both exams behind it | **(a).** It changes the option text only, not the layout. The four exams then match the product scope, and later pricing or reporting can tell them apart. The existing `psat` value maps to PSAT/NMSQT (D-1b) |
| D-1b | What existing `psat` students become | PSAT/NMSQT or PSAT 10 | **PSAT/NMSQT**, which keeps the variant ID `psat`, so stored data needs no rewrite. The student can change it in Settings |
| **D-2** | Do the four exams keep separate progress? | (a) One shared SAT-suite record for seen questions, weak spots, skill level and topic stats, with per-exam goal, date, target, score scale and full-test history. (b) Fully separate progress per exam | **(a).** All four use the same question bank and the same skill model (`script.js:1736`: "the questions are PSAT 8/9 level whichever test is chosen; the test only sets the score scale"). Daily scores are already stored as scale fractions, so the chart redraws on the new scale. (b) would split every `sat-prep-*` key per exam, which changes localStorage structures and every dashboard reader |
| **D-3** | How to store several exam enrolments | (a) New table `exam_enrolments (user_id, exam_id)`, keeping `enrolments` as the pack-level row. (b) Change the `enrolments` primary key to `(user_id, exam_id)`, the staged change in revision 2's M2 | **(a).** It's purely additive, with no primary-key change on a live table. It also follows decision D1 of the domain model (a pack is not an exam): `enrolments` remains the pack, the unit of content, offline download and payment |
| **D-4** | Resume a practice set after a reload or after leaving | (a) Device-only key `sat-prep-practice-set` holding the question IDs, answers and index, restored on next open (same pattern as `sat-prep-fulltest`, but not synced). (b) Keep today's behaviour: the set is fixed in memory, and leaving discards it | **(a)**, if "retained when resuming" is meant to cover reloads. It adds one device-only localStorage key and **doesn't change any existing key**. Because the key isn't synced, the server allowlist (`progress_key_shape_ok`) is unchanged. The leave prompt would offer to keep the set; that wording needs the product owner's approval |
| **D-5** | Store question-level answers (privacy) | (a) Session summaries only until compliance approves, then per-answer rows behind a server flag. (b) Per-answer rows from the start | **(a).** Most students are minors: grade 8 is about age 13, and under India's DPDP Act everyone under 18 counts as a child. Per-answer rows with timestamps are a new kind of data. `sync.js` says a new kind of data requires updating the privacy notice and the consent notice (`CONSENT_NOTICE_VERSION = "2026-10-c"`). Whether existing parental consents cover it is a compliance question (O-2) |
| **D-6** | Where the dashboard reads from at launch | (a) Keep local-first: the dashboard reads localStorage, which `sync.js` fills from `progress`, and the new rows add exam enrolments and session history. (b) Rebuild the dashboard from relational tables (revision 2's M6 read switch) | **(a).** It works offline, needs no change to the dashboard code paths, and is already Supabase-backed through `loadProgress`. (b) belongs to the multi-exam phase |
| D-7 | Retention for the new tables | Follow `run_retention()` (inactive accounts) or keep until account deletion | Follow `run_retention()`, plus the cascade on deletion |

The owner also has to **provide** these. They are not decisions but blockers:

- a Supabase **staging** project, and a production project (or confirmation that one exists);
- a Google Cloud OAuth client;
- an SMTP provider for auth emails. Supabase's built-in sender is rate-limited and meant for testing (**Assumption A-1**).

---

## 4. Roadmap by phase

Each item says what changes, where, and how it's verified. "Code change" means application code. Nothing is implemented before approval. Effort uses rough sizes: S under a day, M one to three days, L more.

### Phase 0: environment (owner and developer; no app code)

| # | Item | Done when | Size |
|---|---|---|---|
| E-1 | Create the **staging** Supabase project. Apply the 4 existing migrations plus the launch migration (section 5) to staging only | `supabase db push` to staging succeeds, and the PGlite suites pass on the same files | S |
| E-2 | Hosted auth settings: email confirmations on, minimum password length 8 (matching `config.toml`), Site URL and redirect URLs, JWT expiry (default 3600 s) | Settings match `supabase/config.toml` | S |
| E-3 | Google provider: OAuth client, authorised redirect `https://<project>.supabase.co/auth/v1/callback`, Site URL allow-list | Google sign-in round-trip works on staging | S |
| E-4 | Custom SMTP sender and branded auth email templates (confirm sign-up, magic link, reset) | Emails arrive and their links open the app | S |
| E-5 | Deploy the Edge Functions (`account`, `links`, `daily-report`, `stripe-webhook` for the consent card only) with secrets in Supabase, never in `config.js` | `delete-account` and `request-consent` work on staging | S |
| E-6 | **Environment-specific `config.js`.** The production build carries the production URL and anon key and `DEMO_MODE: false`. The demo deploy keeps `DEMO_MODE: true` with no keys. Local development keeps empty keys, so the mock runs | Production loads `kind: "supabase"`. There's no demo banner, and `?backend=mock` is ignored off localhost (`choose()`: `mockAllowed` is false) | S |

E-6 is how "production uses real Supabase, and the mock stays for development" is met **without changing `backend.js`**: `choose()` already decides on configuration. The anon key is public by design (comment in `config.js`). The service-role key must never be in the client.

### Phase 1: authentication (verification, plus small fixes only if found)

| # | Item | Code change | Size |
|---|---|---|---|
| A-1 | Run T-1 to T-6 (section 8) on staging, both through the UI and against the API | None expected | M |
| A-2 | Confirm `handle_new_user()` creates `profiles` for all three sign-up routes (password, magic link, Google), and that `complete` appears for the last two | None expected | S |
| A-3 | Confirm account deletion removes the new tables' rows (each must reference `auth.users ... on delete cascade`, section 5) | None | S |
| A-4 | Confirm session refresh: keep a tab open past the JWT expiry, then sync and save | None expected | S |
| A-5 | Confirm a deleted account on another device: `currentUser()` → `account-deleted` → `forgetDeletedAccount()` | None expected | S |
| A-6 | Fix only defects found in A-1 to A-5. Each fix is listed and approved separately | Only if needed | — |
| A-7 | *(Optional hardening, not launch)* Move to the PKCE flow | `backend.js` init and the recovery detection | M |

### Phase 2: student management

| # | Item | Code change | Size |
|---|---|---|---|
| S-1 | Launch migration part A: `exams` (4 rows), `exam_enrolments`, `profiles.active_exam_id`, RPCs `my_exam_enrolments()` and `set_exam_enrolment()` (section 5) | New migration file only. Existing migrations untouched | M |
| S-2 | If D-1 (a): add variant `psat10` to `packs/sat/pack.json` (regenerating `pack.js`), and split the option text in both test selects. Check `scoring.js` (`psat` blueprint and scale reused for `psat10`), `brand.js` (`markTest` names) and the `report-core.js` default | `pack.json`/`pack.js`, `index.html` (2 option lines), `packs/sat/scoring.js` (alias), `_shared/brand.js` | S |
| S-3 | Wire exam selection to enrolments. When onboarding (`onboardForm` submit, `script.js:4325`) or Settings (`saveSettings()` / `saveProfile()`) changes test, date or target, also call `backend.setExamEnrolment({exam, examDate, target, makeActive: true})`. Offline, the call is queued (S-5). `sat-prep-profile` keeps its shape and remains what the dashboard reads | `script.js` (call sites), `backend.js` (new method in `createSupabase()` **and** `createMock()`) | M |
| S-4 | Switching exam restores that exam's own date and target. When Settings changes the test to an exam the student is already enrolled in, the date and target fields are filled from that `exam_enrolments` row (read at sign-in, cached in memory). This is the "multiple enrolments" behaviour inside the existing Settings dialog, with no new screen | `script.js` settings handlers | S |
| S-5 | Offline queue for enrolment changes: a device-only outbox key flushed by the sync engine's `run()`. The RPC is idempotent (upsert on `(user_id, exam_id)`), so a replay is harmless | `sync.js` (flush hook), new device-only key | M |
| S-6 | Backfill on first sign-in: an account with no `exam_enrolments` row gets one from `sat-prep-profile.test`, `testDate` and `targetScore` (variant → exam mapping, section 5.2) | Inside `set_exam_enrolment()` (materialise on first write, as revision 2's M2.7) | S |

Not proposed: a profile screen, an exam-picker screen, or a category browser. The product owner said not to redesign the UI, and the existing Settings dialog already carries the controls.

### Phase 3: practice engine integration (keep the engine)

| # | Item | Code change | Size |
|---|---|---|---|
| P-1 | **Verify** selection uniqueness with a test (T-9). Run `pickPracticeSet` many thousand times over real banks for every section and difficulty (including Auto, with SPR mixing and short pools) and assert set length = min(n, pool) and unique `_id`. Also assert that bank `_id`s are unique across the reading, writing and math chunks | New test only | S |
| P-2 | If D-4 (a): save the open practice set to `sat-prep-practice-set` (IDs, index, answers, timer) on each answer, restore it on open, and clear it on results or discard. The restored set uses the **saved IDs**, never a new draw | `script.js` (`beginSet`, `handleSubmit`, `showResults`, leave handler), `core/storage-keys.js` (`LOCAL_ONLY`) | M |
| P-3 | Launch migration part B: `practice_sessions` (summary per finished set or test) and RPC `record_practice_session(p jsonb)` (section 5) | New migration file | M |
| P-4 | Record each finished set. `showResults()` builds a session payload: a client-generated UUID (made when the set starts and kept in the saved set from P-2), exam, section, mode (practice, review, plan, full test), question count, correct count, scale fraction, start and end times, local day. It goes into a device-only outbox and is flushed by sync | `script.js` (`showResults()`, `finishFullTest()`), `sync.js` (outbox flush), `backend.js` (method in both backends) | M |
| P-5 | **Idempotency.** `practice_sessions.id` is the client UUID and the RPC does `insert … on conflict (id) do nothing`. A retried, replayed or double-tapped submit (see `tests/p4c-final-dblsubmit-probe.js`) creates no second row. The outbox removes an entry only after the server acknowledges it | Part of P-3 and P-4 | — |
| P-6 | *(Only after D-5 approval)* `session_answers` rows: question ID, ordinal, outcome, hinted, time. Primary key `(session_id, ordinal)` plus **unique `(session_id, question_id)`**, so the database itself refuses a duplicate question in a paper. A server flag (`app_settings.question_level_enabled`) gates the RPC | Migration part C, `record_practice_session` | M |
| P-7 | Keep every existing local key and merge rule. Dashboard statistics stay as they are, and P-4 adds to them without replacing anything | None | — |

What's deliberately **not** done: no new practice engine, no change to `pickPracticeSet`, `pickByLevel` or `pickRandomQuestions`, and no change to set lengths or the SPR share.

### Phase 4: dashboard integration

| # | Item | Code change | Size |
|---|---|---|---|
| B-1 | Keep the dashboard reading local keys filled by `progress` sync (D-6). Verify that every component renders the same after sign-in on a new device (T-12) | None expected | S |
| B-2 | Goal card, hero badge and chart title follow the **active exam enrolment**: test, date and target come from `sat-prep-profile`, kept in step with `exam_enrolments` by S-3 and S-4 | Covered by S-3 and S-4 | — |
| B-3 | Include the new tables in **Export my data** (`exportMyData()`, `backend.js`): `exam_enrolments` and `practice_sessions` (plus `session_answers` if enabled) | `backend.js` (both backends), `account.js` `exportData()` unchanged | S |
| B-4 | *(Optional)* Daily report: include session counts from `practice_sessions` in addition to `_digest` | `supabase/functions/_shared/report-core.js` | S |

### Phase 5: subscription architecture (documentation only)

No code, tables, checkout, webhooks or payment integration. Section 6 records the assumptions and the extension path. The parental-consent card check (`stripe-webhook`, `card_refunds`, USD 0.50 refunded) stays as it is and stays separate.

### Phase 6: database

A single **new** migration file (proposed name `20261120000001_sat_suite.sql`) in three parts. Part C ships only after D-5. Section 5 has the details. Existing migrations are not edited, no existing table is dropped or rewritten, and no data is changed except the additive backfill inside RPCs.

### Phase 7: testing

Section 8.

### Order and dependencies

```
E-1..E-6 ─► A-1..A-6 ─┬─► S-1 ─► S-2 ─► S-3 ─► S-4/S-5/S-6 ─┐
                      └─► P-1 (any time)                      ├─► B-1..B-3 ─► T-full regression
                          P-2 ─► P-3 ─► P-4/P-5 ──────────────┘
                          P-6 only after D-5 + compliance sign-off
```

---

## 5. Launch database (illustrative DDL; not executed)

Kept to the launch needs. Every name below is new; nothing existing changes except one added column on `profiles`.

### 5.1 Part A: exams and enrolments

```sql
-- The four SAT Suite exams. Catalogue only; read by everyone.
create table public.exams (
  id            text primary key check (id ~ '^[a-z0-9][a-z0-9-]{1,31}$'),   -- 'psat-8-9', 'psat-10', 'psat-nmsqt', 'sat'
  pack_id       text not null references public.packs (id),               -- 'sat' for all four
  family        text not null,                                             -- 'sat-suite'
  name          text not null,
  legacy_variant text not null,                                            -- pack variant: psat89, psat10, psat, sat
  section_min   smallint not null, section_max smallint not null,          -- 120/720, 160/760, 160/760, 200/800
  grades        smallint[] not null,                                       -- e.g. {8,9}, {10}, {10,11}, {11,12}  (Assumption A-2)
  status        text not null default 'live' check (status in ('live','beta','hidden')),
  sort          smallint not null default 0,
  unique (pack_id, legacy_variant)
);

-- One row per student per exam. Several per student; one is active (profiles.active_exam_id).
create table public.exam_enrolments (
  user_id    uuid not null references auth.users (id) on delete cascade,
  exam_id    text not null references public.exams (id),
  exam_date  date check (exam_date between date '2000-01-01' and date '2100-12-31'),
  target     smallint,                                   -- scaled total; range checked against the exam in the RPC
  status     text not null default 'active' check (status in ('active','paused')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, exam_id)
);
alter table public.profiles add column if not exists active_exam_id text references public.exams (id) on delete set null;
```

RPCs, following the pattern of `set_enrolment()`: `security definer`, `search_path = ''`, refused with `consent_required` while `can_sync()` is false, and audience age checked.

- `set_exam_enrolment(p_exam, p_exam_date, p_target, p_make_active)`:
  - upserts on `(user_id, exam_id)`;
  - validates the target against `section_min*2 … section_max*2`;
  - sets `active_exam_id`;
  - writes the pack-level `enrolments` row for `sat` if it's missing, through the existing logic, so `enrolments` stays consistent;
  - returns `my_exam_enrolments()`.
- `my_exam_enrolments()` returns `{ active_exam_id, enrolments: [...] }`. With no rows it reports an implied enrolment from the client's current test, as `my_enrolments()` does today.

RLS:

- `exams`: select for anon and authenticated, `using (status <> 'hidden')`.
- `exam_enrolments`: select and delete own (`user_id = (select auth.uid())`); writes only through the RPC, as `enrolments` today.
- `profiles.active_exam_id`: select granted; no update grant (the RPC sets it).

### 5.2 Variant to exam mapping (backfill and client)

| `sat-prep-profile.test` | Exam | Note |
|---|---|---|
| `psat89` | `psat-8-9` | |
| `psat` | `psat-nmsqt` | D-1b |
| `psat10` (new, D-1) | `psat-10` | Same blueprint and scale as `psat` |
| `sat` | `sat` | |
| missing or unknown | `psat-8-9` | Same fallback as `loadProfile()` (`DEFAULT_TEST`) |

### 5.3 Part B: practice sessions

```sql
create table public.practice_sessions (
  id              uuid primary key,                       -- generated on the device; idempotency key
  user_id         uuid not null references auth.users (id) on delete cascade,
  exam_id         text not null references public.exams (id),
  mode            text not null check (mode in ('practice','review','plan','full_test')),
  section         text not null check (section in ('rw','math','mixed','reading','writing','full')),
  question_count  smallint not null check (question_count between 1 and 200),
  correct_count   smallint not null check (correct_count between 0 and question_count),
  scale_fraction  numeric(5,4) check (scale_fraction between 0 and 1),   -- IRT estimate on 0–1, as sat-prep-scores
  started_at      timestamptz not null,
  finished_at     timestamptz not null check (finished_at >= started_at),
  local_day       date not null,
  client_version  text,
  created_at      timestamptz not null default now()
);
create index practice_sessions_user_day on public.practice_sessions (user_id, local_day desc);
```

`record_practice_session(p jsonb)`:

- consent gate;
- the exam must be one the student is enrolled in, or the implied enrolment is materialised;
- the counts must be consistent;
- `on conflict (id) do nothing`;
- it returns `{ ok, duplicate }`, so the client's outbox can drop the entry either way.

RLS: select own only, with no direct insert, update or delete grant (the account cascade handles deletion).

### 5.4 Part C: question-level answers (only after D-5)

```sql
create table public.session_answers (
  session_id  uuid not null references public.practice_sessions (id) on delete cascade,
  ordinal     smallint not null check (ordinal between 0 and 199),
  question_id text not null check (question_id ~ '^[A-Za-z0-9._:-]{1,64}$'),
  topic       text,
  outcome     text not null check (outcome in ('correct','wrong','skipped')),
  hinted      boolean not null default false,
  time_ms     integer check (time_ms between 0 and 86400000),
  primary key (session_id, ordinal),
  unique (session_id, question_id)          -- the database refuses a repeated question in one paper
);
```

There's no `user_id` column (it comes from the session, 3NF). RLS checks `exists (select 1 from practice_sessions s where s.id = session_id and s.user_id = (select auth.uid()))`. It isn't stored when the server flag is off.

### 5.5 What's not created now

The rest of the universal catalogue isn't created now. That covers:

- exam versions, stages, papers and sections;
- syllabus versions, syllabus nodes and the syllabus mappings;
- the content registry;
- scoring tables;
- enrolment topic performance;
- review items;
- plans, subscriptions and payments.

All four SAT Suite exams share one blueprint per scale. That already lives in `packs/sat/scoring.js` and `pack.json`, which stay the source.

---

## 6. Subscription architecture (future scope; not implemented)

### 6.1 Commercial assumptions recorded

| Item | Value |
|---|---|
| Starting price | INR 500 |
| Billing interval | Monthly |
| Currency | INR |
| Access | All four SAT Suite offerings: PSAT 8/9, PSAT 10, PSAT/NMSQT, SAT |
| Open | Whether INR 500 includes GST (O-4); trial length; what a non-subscriber can use (O-5); payment provider (Razorpay or Stripe India; `entitlements.source` already allows both) |

### 6.2 How it fits what exists

- **The `entitlements` table exists** (`20261113000001_platform.sql`). It's service-role only, with no client grant, and has `pack_id` (null means every pack), `plan`, `source`, `starts_at` and `ends_at`. A SAT Suite subscription is one row with `pack_id = 'sat'` and `plan = 'sat-suite-monthly'`. Because all four exams belong to pack `sat`, **one entitlement covers all four with no schema change**. That's why the pack stays the payment unit (D-3).
- **Future tables**, all service-role written and not created now:
  - `plans`: code, name, `access_scope` (pack IDs).
  - `plan_prices`: `amount_minor` (50000 paise), currency, interval month, interval count 1, active-from, active-to; prices change without code.
  - `subscriptions`: user, plan price, provider IDs, status (trialing, active, past_due, cancelled, expired), current period, `cancel_at_period_end`.
  - `payments`: provider payment ID (unique), amount, currency, status, paid at.
  - `payment_refunds`: kept **separate from `card_refunds`**, which belongs to parental consent.
  - `billing_events`: the webhook inbox, unique on the provider event ID, for idempotency.
- **Lifecycle**: renewal extends `entitlements.ends_at`, expiry is `ends_at` passing, cancellation sets `cancel_at_period_end` so access lasts to period end, and a refund can end the entitlement early. A single SQL function `has_access(user, exam)` reads `entitlements`. Until payments launch, it isn't created and everything is available (O-5).
- **Separation from consent**: the consent card check (`stripe-webhook`, `card_refunds`, `confirm_consent(... 'card')`) stays unchanged and in its own tables and function. Payments for subscriptions would use a different Edge Function and webhook secret.
- **Minors**: a paying adult (parent) may differ from the student account. Who pays and who consents are open (O-6).

---

## 7. How the launch schema grows into the universal model

| Launch object | Later (universal model) |
|---|---|
| `exams` (4 rows, flat) | Gains `category_id` and `authority_id`, and gets `exam_versions` and the rest of the hierarchy as new tables. Existing rows keep their IDs |
| `exam_enrolments (user_id, exam_id)` | Gains `id uuid` and `exam_version_id` as nullable additions. CBSE, UPSC and the others become new exam rows; no table is replaced |
| `practice_sessions` | Becomes the root of the universal practice engine (sessions, then `session_sections`). `mode` and `section` widen through check constraints |
| `session_answers` | Becomes `question_attempts` (adding `marks_awarded` and a marking-scheme snapshot when non-SAT scoring arrives) |
| `entitlements` | Unchanged. Plans and subscriptions add around it |
| `progress` key sync | Stays the source for local-first data until the read switch (revision 2's M6) |

Adding CBSE, ICSE, UPSC, MPSC or Olympiads later means adding catalogue rows and packs. None of the launch tables needs a destructive change.

---

## 8. Test plan (Phase 7)

"Staging" means the staging Supabase project. **No test touches production data.**

| # | Area | How | Pass criteria |
|---|---|---|---|
| T-1 | Registration | Manual on staging (password; adult and under-consent-age); PGlite for `handle_new_user` | Profile row created; consent panel for under-age |
| T-2 | Email verification | Manual with the real SMTP sender | Unverified sign-in → `email-not-confirmed`; the link signs in |
| T-3 | Login and logout | Manual plus browser test (mock) | Sign-out puts progress aside; signing back in restores it |
| T-4 | Google sign-in | Manual on staging | New account → `complete` panel; returning account goes straight in |
| T-5 | Password reset and magic link | Manual on staging | Reset link → `reset` panel → new password works; magic link signs in or creates the account |
| T-6 | Profile creation and completion | PGlite (`complete_profile`) plus manual | `consent_status` correct for age and country |
| T-7 | Exam selection | PGlite (`set_exam_enrolment`: upsert, active, age gate, consent gate, target range); browser test with mock | Four exams selectable; switching keeps each exam's date and target |
| T-8 | Practice paper generation | Browser test (mock) | Set starts for each section and difficulty |
| T-9 | Ten-question uniqueness | New Node test over the real banks (P-1); with Part C, a SQL test that a duplicate `(session_id, question_id)` is refused | 0 duplicates in all runs; length = min(n, pool) |
| T-10 | Answer persistence and resume | Browser test: answer 4, reload, resume (D-4) | Same 10 IDs, same order, same 4 answers |
| T-11 | Practice history | PGlite plus browser: finish a set → `practice_sessions` row | One row per finished set |
| T-12 | Dashboard statistics | Browser: device A practises; device B signs in | Device B's dashboard matches A (scores, streak, goal, weak spots, full tests) |
| T-13 | Offline sync and duplicates | Browser: go offline, finish 2 sets, come online, replay the outbox twice; double-tap submit | Exactly 2 rows; local stats counted once |
| T-14 | RLS and isolation | Extend `p4c-sql-attack-test.js` to the new tables and RPCs | Student A can't read, write or infer B's enrolments, sessions or answers; anon reads only `exams` |
| T-15 | Regression | Existing suites (`tests/run-suites.js`), consent flows (`p4c-r6-links-test.js`, `r5-links-browser-test.js`) | No regressions; parental consent unchanged |
| T-16 | Mock parity | Extend `phase4c-unit-test.js` | The mock's `setExamEnrolment` and `recordPracticeSession` match the SQL behaviour |
| T-17 | Production configuration | Load the production build | `backend.kind === "supabase"`; no demo banner; `?backend=mock` ignored |

---

## 9. Assumptions and open questions

| # | Item |
|---|---|
| A-1 | **Assumption.** Production needs a custom SMTP sender; Supabase's built-in sender is for testing |
| A-2 | **Assumption, unverified against College Board.** Typical grades: PSAT 8/9 for 8–9, PSAT 10 for 10, PSAT/NMSQT for 10–11, SAT for 11–12. They're used only for suggestions (as `pack.json` `onboarding.grade.test`), never to refuse an enrolment |
| A-3 | **Assumption.** PSAT 10 and PSAT/NMSQT use the same blueprint and 160–760 scale, as `packs/sat/scoring.js` already treats them. Only the label differs. The National Merit Selection Index isn't computed |
| A-4 | **Assumption.** The production Supabase project either doesn't exist yet or holds no student data. If it does hold data, the backfill in S-6 applies to it, and only additively |
| O-1 | Does "retained when resuming" include a reload or app restart (D-4), or only returning within the same visit? |
| O-2 | Privacy and compliance: may per-answer rows be stored for minors under the current consent notice (`2026-10-c`), or do they need a new notice version and re-consent? This is revision 1's Q1 and revision 2's U4. Send it to `satprep-compliance-reviewer` before P-6 |
| O-3 | Should practice-session history appear anywhere in the UI? Nothing shows it today, and none is proposed: it's stored for restore, reports and later analytics |
| O-4 | Is INR 500 inclusive of GST? |
| O-5 | At launch everything is free. When payments arrive, what does a non-subscriber keep? |
| O-6 | For students under the consent age, who is the paying customer, and does payment require the consenting parent? |
| O-7 | Revision 1's Q4 (where coaching rules run) and Q6 (billing model) are answered for launch: coaching stays on the client, and billing is per pack (the SAT Suite). Confirm |
