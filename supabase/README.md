# Backend (Supabase + Resend): setup

Phase 4c adds accounts, synced progress, parental consent and daily parent/tutor
reports. The browser side is already in the app (`config.js`, `consent.js`,
`backend.js`, `sync.js`, `account.js`, `confirm.html`, `privacy.html`). This folder
is the server side:

| Path | What it is |
| --- | --- |
| `migrations/20261012000001_schema.sql` | Tables, Row Level Security, `save_progress()`, `complete_profile()`, consent rules, retention |
| `migrations/20261012000002_consent_ages.sql` | Consent age per country. **Generated** from `consent.js` by `node supabase/build-consent-sql.js`; don't edit by hand |
| `migrations/20261012000003_schedule.sql` | pg_cron jobs: hourly daily-report run, daily retention |
| `migrations/20261113000001_platform.sql` | Platform E1.7: `packs`, `banks`, `enrolments` (`my_enrolments()`, `set_enrolment()`), `entitlements`, `profiles.locale` / `active_pack`, the progress allowlist as a pattern, 200-key cap |
| `migrations/20261116000002_content_reports.sql` | Platform P8: `content_reports` ("Report a problem": insert by a signed-in student for themselves, 20 a day and 3 a day per item; read and triaged only by the admin role, never with the sender's id), `staff` (who has the admin role), `is_content_admin()`, `admin_content_reports()`, `admin_set_report_status()`, daily retention |
| `migrations/20261117000001_payments.sql` | Platform P7, plans and payments: `payments` (Razorpay order, payment and subscription ids, plan, exam, amount, status; never card data), `payment_events` (webhook deliveries handled), entitlements read own / parent reads child, `purchase_check()` (no under-18 buys), `create_payment()`, `record_payment()` (idempotent grant), `end_subscription()`, `refund_payment()`. See "Payments (Razorpay)" |
| `migrations/20261119000001_site_stats.sql` | The owner's admin dashboard (admin.html): `site_events` (first-party, anonymous visit counts; no IP, user agent, cookie or lasting id; 90 days), `site_daily` (daily rollup, 25 months), `account_daily` (sign-ups by method, deletions, under-18 sign-ups stopped at the birth year; triggers on auth.users), `cost_entries` (the cost ledger), `track_event()` (service role), `site_stats_maintain()` (pg_cron `examstdy-site-stats`, daily 03:50 UTC), `admin_traffic_stats()`, `admin_learning_stats()`, `admin_account_stats()`, `admin_content_stats()`, `admin_money_stats()`, `admin_add_cost()`, `admin_delete_cost()` (admin role only) |
| `migrations/20261120000001_content_agents.sql` | The content agents on Render (`workers/`): `content_priorities` (nightly ranked work, 60 days), `content_batches` (batches waiting for the owner; only `admin_decide_batch()` can approve or reject, a trigger refuses every other way, the service role's included), `agent_runs` (each job run: cost, tokens, summary; 400 days), `agent_locks` (the publish lease); service role: `agent_priority_signals()` (aggregates only, no report comments), `agent_spend()`, `agent_sync_cost()` (one `cost_entries` AI row per day), `agent_try_lock()`, `agent_unlock()`, `agent_batch_transition()`, `purge_content_agents()` (pg_cron `examstdy-content-agents-retention`, daily 04:00 UTC); admin role (two-step session when set up): `admin_list_batches()`, `admin_get_batch()`, `admin_decide_batch()` |
| `migrations/20261123000001_acquisition.sql` | M0 launch measurement: `profiles.acq_source` (facebook/instagram), `acq_campaign`, `acq_content` (our link's utm tags, whitelisted), saved only on a new adult student's profile by `save_acquisition()` (service role): from the email sign-up's metadata (`auth_users_take_acq` holds them, `strip_auth_profile` drops them from the metadata) or the `account` function's `acquisition` action (Google / email link); in the export, deleted with the account, cleared 90 days after sign-up by `purge_acquisition()` (pg_cron `examstdy-acquisition-retention`, daily 03:55 UTC); `admin_acquisition_stats()` (admin role only; activation for tagged sign-ups only). Also redefines `admin_aal_ok()` / `admin_require()` to fail closed without an `aal` claim. Deploy after the privacy notice row (consent notice 2026-11-e) |
| `migrations/20261124000001_minors_phase0.sql` | Parent accounts, Phase 0 (no change while `app_settings.minor_accounts` is off): `handle_new_user()` gives role parent only to an adult birth year (not `is_minor_year()`); `count_signup()` / `count_account_deleted()` skip child profiles (`@children.invalid`, role child; `is_child_user()`); `admin_learning_stats()` leaves out children and under-18s; `admin_account_stats()` adds `now.parents` and `now.children` (counts); `agent_priority_signals()` never reads a child's or an under-18's practice or reports; `is_team_account()` also covers a team parent's children (`account_daily_net()` doesn't subtract them) |
| `migrations/20261125000001_family_picker.sql` | Parent accounts, stage 2 (the family picker; nothing changes while `app_settings.minor_accounts` is off, except that under-18s are refused in either position): under-18s never own an account (`consent_status_for`, `profiles_adults_only`, `can_sync`, `account_held`); parents India-only adults (`handle_new_user`); 4-digit PINs (`child_pin_ok`, `pin_lock_minutes`); `family_pins` with `set_parent_pin()`, `check_parent_pin()`, `parent_pin_set()`; `add_family_child()` (service role: name + PIN, no birth year or code; `child_profiles.code` and `birth_year` nullable); `check_child_pin()` and `child_save_progress()` on the parent's session; `add_child_profile()` and `child_signin_check()` removed |
| `migrations/20261126000001_family_lock.sql` | The family lock (tester and compliance reviews 2026-11-19): `family_sessions` (per session, from the JWT's `session_id`): `check_parent_pin()` / `set_parent_pin()` unlock it for 30 minutes (renewed by parent actions), `check_child_pin()` puts it in child mode, `lock_family_session()`, `family_session_state()`; `update_child`, `reset_child_pin`, `add_family_child` (new `p_session`, `p_age_band`), the `family` function's add/remove-child, `account` delete-account and `payments` create-order/cancel need the unlock (`parent_unlocked_for()`); `child_save_progress` and `child_submit_report` only for the session's child; `progress_read_children` only unlocked or the session's child; a child PIN never equals the parent PIN; child reports stored on the child, no free text; 13-17 parent attestation (`age_band`, `age_source`); re-verification cut-off `app_settings.parent_verify_by` / `parent_delete_after`, `profiles.identity_checked_at`, `families_to_notify()`, `purge_unverified_families()` (pg_cron `examstdy-unverified-families`, daily 04:05 UTC) |
| `migrations/20261127000001_parent_pin_reset.sql` | "Forgot PIN?" for the parent PIN (owner approved; compliance r2 S2): `parent_pin_reset_tokens` (SHA-256 of a one-time link, 30 minutes, once), `parent_pin_reset_log` (90 days), `parent_pin_reset_allowed()` (5 password tries, 3 links an hour), `parent_pin_reset_apply()` (new PIN never a child's, lockout cleared, the caller's session unlocked), `parent_pin_reset_token_add()`, `parent_pin_reset_redeem()`, `purge_parent_pin_resets()` (pg_cron `examstdy-parent-pin-resets`, daily 04:10 UTC); all service role, driven by the `family` function (`pin-reset-password`, `pin-reset-email`, `pin-reset-redeem`) |
| `migrations/20261128000001_family_limits_atomic.sql` | Round 3 fix (tester r3 B1): "Forgot PIN?" attempts are claimed atomically before the password check or the email (`parent_pin_reset_claim()`: a transaction lock per parent and route, pending attempts count; `parent_pin_reset_finish()`), so parallel requests can't pass the hourly limits; `parent_pin_reset_apply()` / `parent_pin_reset_token_add()` take the claim; `request_exam_build()` locks per caller before its daily count |
| `migrations/20261129000001_consent_record_retention.sql` | Parent accounts launch: `run_retention()` now deletes `consent_records` 3 years after the profile was deleted or consent withdrawn (privacy.html) |
| `migrations/20261129000002_parent_no_pin_account.sql` | Parent accounts launch (tester B1): a parent with no parent PIN and no children counts as unlocked for their own account actions (delete account, data export, change password, cancel a plan), never for child actions: `parent_account_unlocked_for()` (service role; the account and payments functions) and `family_session_state().account_unlocked` (the page) |
| `migrations/20261202000001_birth_year_edit.sql` | Birth year editable in the account (owner, 2026-11-19): `update_my_birth_year(year)` (signed in; an adult student or parent, to another adult year only; an under-18 year, or an account whose year is an under-18's, refused with "If your birth year is wrong and you're under 18, email privacy@examstdy.com"; a parent through the family lock's own-account rule; 5 changes a day); `birth_year_changes` (old, new, when; read by its account and in the data export; kept 24 months by `run_retention()`, redefined here; deleted with the account). Country stays locked; still no client update grant on `profiles.birth_year`. Runs after 20261201000001 (ops_issues, on its own branch) |
| `migrations/20261130000001_switch_on_minor_accounts.sql` | **SWITCH-ON**: `app_settings.minor_accounts = true` (parent accounts for everyone). Only this; hold it back to ship the rest with parent accounts off. Pair with config.js production `FEATURES.minorAccounts: true`. Off again: `update public.app_settings set minor_accounts = false` |
| `migrations/20261201000001_ops_issues.sql` | The admin page's Deploys tab: `ops_issues` (the deployer agent's issues for the owner: kind, release, commit, title, body as text, options, recommendation; open, resolved or dismissed with the owner's note; staff read only, two-step session when set up); `ops_issue_file()` (service role, the `ops-issue` function: validates every field, 20 an hour and 100 a day, the same open issue returns its id); admin role: `admin_list_ops_issues()`, `admin_resolve_ops_issue()`; `purge_ops_issues()` (decided issues after 400 days; pg_cron `examstdy-ops-issues-retention`, daily 04:15 UTC) |
| `migrations/20261206000001_real_signups.sql` | Real sign-ups on the admin dashboard (owner, 2026-11-21): a sign-up is an account with its email confirmed (or Google) and a birth year given, counted once when it finishes (`count_finished_signup()`; the `count_signup` trigger on every auth.users insert is dropped); `account_daily.team` labels each count (team account or a test address, `is_test_email()`), `signup_counted` (RLS, no grants) remembers the count so a deletion is `deleted` or `dropped_unfinished` and marking a team account moves it; `account_daily_net()` leaves team rows out unless own accounts are included; `admin_account_stats()` adds `still_unfinished` and `started_not_finished`; `admin_acquisition_stats()` (Campaigns) counts the same sign-ups, with deleted-since ones in an `unknown` row. Backfill: rows relabelled from the accounts still there; pre-launch rows (India days up to 2026-11-20) treated as team/testing |
| `functions/ops-issue` | Public (`--no-verify-jwt`), for the deployer's script only (`tools/file-ops-issue.js`): `Authorization: Bearer <OPS_ISSUE_TOKEN>` (a function secret of 32+ characters, compared in constant time; 503 until it is set; 20 wrong tokens a minute block it for the minute), a JSON body of at most 64 KB; files through `ops_issue_file()` |
| `functions/track` | Public (`--no-verify-jwt`): one visit-count event from the pages (track.js); always 204; drops other sites' pages (SITE_ORIGINS / SITE_URL), bots and oversized bodies; never reads the caller's address; `TRACK_ENABLED=0` turns it off |
| `functions/account` | Signed-in actions: send the consent request, set tutor/teacher emails (or request them from the parent), delete account |
| `functions/links` | Public: consent (with the card check), the parent's approve/decline of other adults, the parent's "manage your consent" page, "email me my links again", contact confirmation, unsubscribe, withdraw consent (called by `confirm.html` and by mail clients' one-click unsubscribe) |
| `functions/daily-report` | Hourly job: sends due consent confirmation emails, retries failed card-check refunds, then each student's report via Resend |
| `functions/stripe-webhook` | Public, Stripe-signed: confirms a card-check consent when Stripe reports the payment, emails the parent, and refunds it |
| `functions/payments` | Signed-in: create a Razorpay order (yearly) or subscription (monthly) for a plan, the amount from `plans.json`; confirm Checkout's answer (signature verified); cancel a monthly plan |
| `functions/razorpay-webhook` | Public, Razorpay-signed: records payments and grants plans idempotently, renewals, cancellation, halt, refunds; one receipt email per payment |
| `functions/_shared` | Shared code. `brand.js` (the product name, trademark notice and operator details), `report-core.js`, `templates.js` and `contacts-core.js` are also used by the pages, the mock backend and the tests; `stripe.ts` talks to Stripe; `consent-mail.ts` sends the consent confirmations |
| `config.toml` | CLI settings: which functions skip JWT checks, auth redirect URLs |

Until `config.js` has a URL and key, the app runs on the in-browser **mock
backend** (see "Mock backend and test hook" below). Nothing here is live yet.

## What you need to provide

1. A Supabase project (free tier is fine to start).
2. A Resend account and a sending domain you control (DNS access needed).
3. A Google Cloud project for "Continue with Google".
4. A Stripe account (for the parents' card check; see "Card check" below).
5. Legal review of `privacy.html` (marked DRAFT) and of the ages in `consent.js`.
6. The operator's details, which every page and email shows: legal name, postal
   address, telephone number and privacy email. They are placeholders in
   `[brackets]` in one place, `OPERATOR` in `functions/_shared/brand.js`.
7. The new product name (see "Name and trademarks"), before registering the
   Google OAuth app, the Resend sender and the Stripe statement descriptor.
8. An address for operator alerts (stuck card-check refunds): the
   `OPS_ALERT_EMAIL` function secret (step 7), not shown on any page.
9. A production Desmos API key (`DESMOS_API_KEY` in `script.js`; the demo key
   is there now).

## Name and trademarks

The product name is `BRAND.name` in `functions/_shared/brand.js`; the pages, the
emails and the mock all read it from there. To rename: change it (and `mark`, the
logo letter) there and in `manifest.webmanifest` (`name`, `short_name`: JSON
can't read brand.js; `tests/phase4c-unit-test.js` fails if they differ), then
bump the cache versions (`brand.js?v=` in `index.html`, `confirm.html`,
`privacy.html`, and `SHELL_VERSION` in `sw.js`). The name is ExamStdy (since
2026-11-15; site https://examstdy.com). It must not contain an exam's mark
("SAT", "PSAT", "GRE" and the like). Wherever this README says "the
product name", use that name, never "SAT Prep".

College Board marks are written with their symbol on first use (`SAT®`,
`PSAT/NMSQT®`, `PSAT™ 10`, `PSAT™ 8/9`; `brand.js` `MARKS`, `testsLine`) and every
page and email ends with one line (`trademarkLine`: an independent practice site,
not affiliated with any exam body) linking to the full non-affiliation notice
(`trademarkNotice`) on its own page, `/trademarks/` (owner, 2026-11-17). Have the
lawyer confirm each symbol and the notice's wording against the College Board's
current trademark list, and whether the College Board's required PSAT/NMSQT®
sentence may live on that page rather than next to each use of the mark.

## 1. Create the Supabase project

1. https://supabase.com/dashboard → **New project**. Pick a region close to most
   students (an EU region keeps EU data in the EU; note it in `privacy.html`).
2. Save the database password somewhere safe.
3. **Project Settings → API**: copy the **Project URL** and the **anon / publishable
   key**. (The `service_role` / secret key never goes into `config.js`.)

## 2. Run the migrations

Either with the CLI (recommended):

```sh
npm i -g supabase            # or: brew install supabase/tap/supabase
cd /path/to/SATPrep
supabase login
supabase link --project-ref <project-ref>
supabase db push             # runs the seven files in supabase/migrations in order
```

or by pasting each file, in order, into **SQL Editor → New query → Run**.

`20261012000003_schedule.sql` enables `pg_cron` and `pg_net`. If it fails with a
permissions message, enable both under **Database → Extensions** and run it again.

**Adults first (`20261118000001_adults_first.sql`, ops/launch-adults-first.md).**
Accounts are for students aged 18 and over until parent verification is settled.
The one-row `app_settings.minor_accounts` is `false` after this migration: the
database refuses under-18 birth years at sign-up and on every birth-year change,
`consent_status_for()` says `not_allowed` for them, `can_sync()` holds any
under-18 or child account made before, the family functions refuse, and the
`family` Edge Function answers `feature-off` to every action. Parent and child
accounts come back with both switches, together:

```sql
update public.app_settings set minor_accounts = true, updated_at = now();
```

and `FEATURES.minorAccounts: true` in config.js. Everything below about
parental consent, the card check and family accounts applies only then.

`20261118000002_reports_skip_held.sql` adds `account_held()`: while the setting
is off, the `daily-report` function sends nothing for a held account (an
under-18, a child profile, a parent account). `20261118000003_purge_unfinished_signups.sql`
adds `purge_unfinished_signups()`, which `daily-report` runs every hour: a
Google or email-link sign-up with no birth year after a day is deleted (among
them an under-18's whose deletion from the page failed). Deploy `daily-report`
after these two migrations, not before.

**The admin role (admin.html, the content-status page).** After you have signed
up in the app with the account you'll use as admin, give it the role in the SQL
Editor (it runs as the service role; no app screen can do this):

```sql
insert into public.staff (user_id)
select id from auth.users where email = 'admin@examstdy.com';
```

Then open `/admin.html` (it isn't linked anywhere) and sign in there with that
account's email and password: the dashboard keeps its own sign-in in that tab
only (sessionStorage), not the app's. An account that signed up with Google
sets a password first (the app's "Forgot password?"). Anyone without the role
sees "This page isn't available."

**The dashboard's visit counts (`20261119000001_site_stats.sql`, `functions/track`).**
The pages (track.js) send anonymous events to the `track` function, which
needs `SITE_ORIGINS` (or `SITE_URL`) to list the site's origin, e.g.
`https://examstdy.com` (and `https://www.examstdy.com` if that serves the
site). The migration schedules `site_stats_maintain()` daily with pg_cron (no
Vault secret: it runs in the database). Costs are entered on the dashboard's
Money tab; nothing is seeded.

**Where adults came from (`20261123000001_acquisition.sql`, M0).** Deploy only
after the privacy notice's M0 row is live (compliance C9). Then redeploy the
`account` function (its `acquisition` action). Nothing to configure: the
values come from the page's own address at sign-up; nothing goes to Meta.

## 3. Store the two Vault secrets the schedule uses

In **SQL Editor**:

```sql
select vault.create_secret('https://<project-ref>.supabase.co', 'project_url');
select vault.create_secret('<a long random string, e.g. from: openssl rand -hex 32>', 'daily_report_cron_secret');
```

Keep the random string; it's also the function secret `CRON_SECRET` (step 7).

## 4. Resend (email)

1. https://resend.com → **Domains → Add domain** (e.g. `mail.yourdomain.com`), add
   the SPF, DKIM and (recommended) DMARC DNS records it shows, wait for "Verified".
2. **API Keys → Create** (sending access): this is `RESEND_API_KEY`.
3. Supabase Auth also sends emails (sign-up confirmation, sign-in link, password
   reset). Its built-in sender is heavily rate-limited, so point it at Resend:
   **Authentication → Emails → SMTP Settings → Enable custom SMTP**:
   host `smtp.resend.com`, port `465`, username `resend`, password = the API key,
   sender `<the product name> <no-reply@mail.yourdomain.com>`.
4. The Auth email templates: see **Auth emails** below (they don't use
   `{{ .ConfirmationURL }}` any more).

### Auth emails (deliverability, 2026-11-19)

Gmail put Auth's emails in spam: authentication (DKIM, SPF, DMARC) passes, so the
cause was the content (a bare "Confirm your email address" with no sender
context) and the link, which went to `<project>.supabase.co`, a different domain
from the From address. Now:

- **Templates** in `supabase/templates/` (confirmation, magic_link, recovery,
  email_change, invite, reauthentication; subjects in `config.toml`): the
  ExamStdy name, one line on why the email came, the button **and** the link as
  text, what to do if it wasn't you, a footer (why you got it, privacy@examstdy.com).
  Plain HTML: no images, no remote fonts, no tracking pixel.
- **Links on our own domain**: `{{ .SiteURL }}/auth/confirm/?token_hash={{ .TokenHash }}&type=<type>&next={{ .RedirectTo }}`.
  The page `auth/confirm/index.html` (`auth-confirm.js`) says what the link is
  for and spends the token only when the button is pressed (Auth's `verifyOtp`
  with `token_hash`), so a mail scanner opening the link can't use it up. Then it
  goes to `next` (only a page on this site; else the root): the exam path the
  sign-up started on with its ad tags (adults; M0 rules unchanged: an
  under-18's or a parent's link has none), the site root for a parent or a
  password reset. A reset lands with `#type=recovery` ("Choose a new password");
  that session's `amr` is `recovery`, so the `recovery-password` fallback works.
- **Old links keep working** during the switch (`<project>.supabase.co/auth/v1/verify`
  then the app's `#access_token` return, `detectSessionInUrl`): emails sent
  before the templates change can still be used until they expire.
- The reauthentication email carries a code (`{{ .Token }}`), no link. The app
  has no email-change screen; the email_change template is there for completeness
  (check it on a real change before relying on it: with "Secure email change"
  Auth emails both addresses).

**Owner, once per project (examstdy-prod; the dev project too if you test there):**
1. **Authentication → URL Configuration**: Site URL `https://examstdy.com` (no
   trailing slash: the templates add `/auth/confirm/`); Redirect URLs include
   `https://examstdy.com/**`.
2. Put the templates in, either way:
   - Dashboard → **Authentication → Emails → Templates**: for each type paste the
     subject (from `supabase/config.toml`) and the whole file from
     `supabase/templates/<type>.html` (Confirm signup = confirmation, Magic Link =
     magic_link, Reset Password = recovery, Change Email Address = email_change,
     Invite user = invite, Reauthentication = reauthentication); or
   - with a personal access token (Dashboard → Account → Access Tokens; only in
     the environment of this one command, never saved; revoke it after):
     ```sh
     node tools/auth-email-templates.js --project-ref oegcdncigoicbfofmocl            # dry run, checks the files
     SUPABASE_ACCESS_TOKEN=<token> node tools/auth-email-templates.js --project-ref oegcdncigoicbfofmocl --apply
     ```
3. **Resend**: Domains → examstdy.com → turn **off click tracking and open
   tracking** (they rewrite the links to Resend's domain and add a pixel, which
   undoes the point above).
4. Deploy the site first (the page `/auth/confirm/` must exist before the new
   templates send links to it), then step 2. Then send yourself a sign-up, an
   email sign-in link and a password reset (to Gmail), and check each lands in the
   inbox and opens the right page. If one goes to spam, use "Report not spam"
   once and check the headers show `dkim=pass` for examstdy.com.

## Existing accounts at sign-up (owner, 2026-11-19)

With Auth > Email > "Confirm email" on (it must be), Supabase Auth's sign-up
for an email that already has a **confirmed** account doesn't fail: to make
account enumeration harder it answers like a new sign-up but with an empty
`user.identities` list and no session, sends no email and changes nothing
(not the password, not the metadata). An unconfirmed account gets the
confirmation email again. `backend.js` reads that answer (`signUpAnswer()`;
with "Confirm email" off it is the `user_already_exists` error instead) and the
page says **"You already have an account with this email"** on the sign-in form,
with the email filled in and "Forgot password?". This tells the visitor nothing
beyond what Auth's own API already returns to anyone who calls it (the empty
`identities`), and sign-ups stay under Auth's rate limits (Auth > Rate Limits),
so no new way to test addresses is opened. A Google sign-in with an address
that already has an account signs in to that account (Supabase links a verified
email identity), so it never makes a second one either.

The age screen keeps no birth year or country on the device any more: the
visitor enters them each time, and the routing decides (account.js removes the
old `satprep:age-entry` key on load). An under-18 entry leaves only
`satprep:minor-seen` = "1" (compliance C3): it switches tracking off on that
browser (no Google script, no full visit events) and never blocks the age step
or a sign-up; an adult account signing in clears it.

## 5. Auth settings and redirect URLs

**Authentication → URL Configuration**:

- **Site URL**: `https://satprep-hd7s.onrender.com/`
- **Redirect URLs** (add all three):
  - `https://satprep-hd7s.onrender.com/**`
  - `http://localhost:5500/**`
  - `http://127.0.0.1:5500/**`

**Exam paths and ad tags (M0, 20261123000001).** A new student's email
confirmation, email sign-in link and Google redirect return to the exam path
they signed up on, with our link's utm tags (`backend.js` `returnUrl()`, e.g.
`https://examstdy.com/upsc-pre/?utm_source=ig&utm_campaign=…`). Auth accepts
any address on the **Site URL's host**; any other host needs a matching
Redirect URL. So on the production project either set the Site URL to
`https://examstdy.com/`, or add `https://examstdy.com/**` (the `**` matches
paths and the query) to the Redirect URLs; best do both. With only
`https://examstdy.com/` listed and a different Site URL, Auth would send people
to the Site URL instead (wrong host).

**Authentication → Providers → Email**: enabled, minimum password length 8.
**Confirm email: off for the hosted project from 2026-12-13** (owner: the
one-screen sign-up signs the parent in at once and returns them to the question
they were on; 4 of 7 people who pressed Create stopped at "check your email").
The page copes with either setting: with no session after a sign-up it says
plainly that one last step is left (account.js, `check.madeLink`). `config.toml`
(the local stack only) still has `enable_confirmations = true`, which is what the
SQL and mock suites expect. **Consequence:** with Confirm email off Auth sets
`email_confirmed_at` at sign-up without anyone opening a link, so the `family`
function's "confirmed address" check for adding a child (the first step of
"email plus") no longer proves the address. Family accounts are parked
(`FEATURES.minorAccounts` off), so nothing uses it today; before they open again,
add a confirmation of the parent's address that doesn't gate sign-in.

## 6. Google sign-in

1. https://console.cloud.google.com → create or pick a project.
2. **APIs & Services → OAuth consent screen**: External; app name: the product
   name, ExamStdy; support email; scopes `openid` and `email` only (the app
   asks for no others: `backend.js` passes no `scopes`, and the name and picture
   aren't wanted); add your privacy notice URL
   (`https://satprep-hd7s.onrender.com/privacy.html`). Publish it.
3. **Credentials → Create credentials → OAuth client ID → Web application**:
   - Authorized JavaScript origins: `https://satprep-hd7s.onrender.com`,
     `http://localhost:5500`, `http://127.0.0.1:5500`
   - Authorized redirect URI: `https://<project-ref>.supabase.co/auth/v1/callback`
4. Copy the client ID and secret into **Supabase → Authentication → Providers →
   Google**, enable it.

Google sends the user's name and picture with every sign-in. The trigger
`strip_auth_profile` (schema migration) removes them, and every other profile
field, from `auth.users.raw_user_meta_data` and `auth.identities.identity_data`
as they are written, keeping only the provider's account id (`sub`,
`provider_id`, `iss`), the email and its verified flags, and the sign-up form's
own fields. **Check on the real project** after the first Google sign-in (SQL
editor): `select raw_user_meta_data from auth.users` and `select identity_data
from auth.identities` must show no `name`, `full_name`, `picture` or
`avatar_url`. If Supabase ever refuses the trigger on `auth.identities`, tell the
developer: the privacy notice says these are not stored. Google may still send
the name and picture with `openid email` (Supabase can add `profile` itself); the
trigger removes them either way.

## 7. Function secrets

`SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` are provided to functions
automatically. Set the rest:

```sh
supabase secrets set \
  RESEND_API_KEY=re_xxxxxxxx \
  EMAIL_FROM="<the product name> <reports@mail.yourdomain.com>" \
  EMAIL_REPLY_TO="support@yourdomain.com" \
  SITE_URL="https://satprep-hd7s.onrender.com/" \
  SITE_ORIGINS="https://satprep-hd7s.onrender.com,http://localhost:5500,http://127.0.0.1:5500" \
  CRON_SECRET="<the same random string as in step 3>" \
  REPORT_LOCAL_HOUR=7 \
  STRIPE_SECRET_KEY=sk_live_xxxxxxxx \
  STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxx \
  TOKEN_SECRET="$(openssl rand -hex 32)" \
  OPS_ALERT_EMAIL="[operator alert email]"
```

(Stripe values: see "Card check" below; use `sk_test_`/test-mode values first.)

- `TOKEN_SECRET` (required): the key of the address hash in `link_requests`
  (rate limiting "email me my links"). The links in emails no longer depend on
  it (each is a random token, see "The parent's own links"); changing it only
  resets that day's rate limit. Without it "email me my links" refuses to answer.
- `OPS_ALERT_EMAIL` (required before live Stripe keys): the owner's address for
  operator alerts, not shown to anyone. Today: card-check refunds that failed 3
  times or more (see "Refunds" below). Not in `brand.js`, which every visitor
  downloads.
- `LINKS_ACCESS_MIN_MS` (optional, default 1500): the shortest time the "email
  me my links" request takes to answer, known address or not.

(or **Edge Functions → Secrets** in the dashboard). `REPORT_LOCAL_HOUR` is the
student's local hour at which the report about their previous day is sent.

## 8. Deploy the functions

```sh
supabase functions deploy account
supabase functions deploy links --no-verify-jwt
supabase functions deploy daily-report --no-verify-jwt
supabase functions deploy stripe-webhook --no-verify-jwt
supabase functions deploy family --no-verify-jwt
supabase functions deploy payments
supabase functions deploy razorpay-webhook --no-verify-jwt
supabase functions deploy track --no-verify-jwt
supabase functions deploy ops-issue --no-verify-jwt
```

`links` has no user (parents aren't signed in), `daily-report` checks
`x-cron-secret` itself, `stripe-webhook` checks Stripe's signature and `family`
runs the child sign-in before anyone is signed in (its "add-child" checks the
parent's JWT itself), hence
`--no-verify-jwt` (also set in `config.toml`). `ops-issue` is called by the
deployer's script, not a signed-in user; it checks `OPS_ISSUE_TOKEN` itself.

**The Deploys tab's filing secret (owner, once):** make a random token, set it
as the function secret, and give the same value to the deployer in the
gitignored `ops/.env` (never in the repo, a report or a chat):

```sh
TOKEN=$(openssl rand -hex 32)
supabase secrets set OPS_ISSUE_TOKEN="$TOKEN" --project-ref oegcdncigoicbfofmocl
printf 'OPS_ISSUE_TOKEN=%s\n' "$TOKEN" > ops/.env && chmod 600 ops/.env
unset TOKEN
```

Then `node tools/file-ops-issue.js --kind info --title "Filing works"` should
print `filed #1`, and the issue shows on admin.html#deploys. To rotate, run the
same lines again (the old token stops working at once).

Check the report job without sending anything (dry run for every student, ignoring
the hour):

```sh
curl -X POST "https://<project-ref>.supabase.co/functions/v1/daily-report?force=1&dry=1" \
  -H "x-cron-secret: <CRON_SECRET>"
```

`&user=<uuid>` limits it to one student; drop `dry=1` to really send.

## 9. Point the app at the project

`config.js` has two profiles, picked by the page's host name:

- **DEVELOPMENT** is used on `http://localhost:<port>` only. It points at the
  development project, so developers open the app at http://localhost:5500.
- **PRODUCTION** is used on every other host: the live site, and the
  `127.0.0.1` / `file:` pages the automated tests use, which keep the mock.

While PRODUCTION is empty, the live site keeps running the demo
(`DEMO_MODE: true`), so `config.js` is safe to merge to `master`. To go live,
fill in PRODUCTION with the **production** project, never the development one:

```js
SUPABASE_URL: "https://<project-ref>.supabase.co",
SUPABASE_ANON_KEY: "<anon / publishable key>",
SITE_URL: "https://satprep-hd7s.onrender.com/",
DEMO_MODE: false,
```

Then narrow the site's Content-Security-Policy to this project (render.yaml's
`connect-src`, which Render serves as written and which can't read config.js):

```sh
node tools/csp-connect.js          # writes https://<project-ref>.supabase.co (and wss://) into render.yaml
node tools/csp-connect.js --check  # tests/phase4c-unit-test.js runs this: it fails until they match
```

Commit render.yaml with config.js. With `SUPABASE_URL` empty it keeps the
placeholder `*.supabase.co`.

Test locally first (`python3 -m http.server 5500 --bind 127.0.0.1`, open
http://localhost:5500): sign up, confirm the email, sign in with Google, add a
parent email, confirm it from the email, and run the dry-run curl above.

**Going live:** `master` auto-deploys to Render. Merge the `phase-4c` branch (with
`config.js` filled in) only when everything above works and the privacy notice has
been reviewed. From then on **sign-in is required** for everyone; existing
students' progress on their device is merged into their account the first time they
sign in on it.

## Card check (Stripe): parental consent for US students under 13

Students in the US **and its territories** (PR, GU, VI, AS, MP, UM: COPPA covers
them too) use the card check (`consent.js` `consentMethod()`,
`consent_method_for()`). COPPA (16 CFR 312.5(b)(2)(ii)) accepts "a credit card,
debit card, or other online payment system that provides notification of each
discrete transaction to the primary account holder" used in connection with a
transaction (the current CFR text says "transaction"; the FTC's COPPA FAQ I.4
says "monetary transaction"). The simplest flow that does this:

1. The consent email goes to the parent with the full notice. On `confirm.html`
   they read it again, choose whether to allow sharing with tutors or teachers
   (off by default), and press **Continue to the card check (USD 0.50, refunded)**.
2. `links` (`consent-card`) creates a **Stripe Checkout Session** for USD 0.50
   (`mode=payment`, cards only; the consent's id, the sharing choice and the
   notice version in the metadata, so nobody can change the choice between
   checkout and payment) and the page goes to Stripe's hosted checkout. We never
   see or store card details; only the latest session id is kept
   (`consents.card_session_id`, deleted with the account). Stripe's
   `success_url` carries only the session id (`confirm.html?a=card-return`),
   never the consent token; the page keeps the token in the tab's
   sessionStorage so a cancelled check can be retried.
3. When it's paid, Stripe sends `checkout.session.completed` to `stripe-webhook`,
   which checks the signature, calls `confirm_consent(..., 'card', ...)`, emails
   the parent the **confirmation with the manage and withdraw links** and
   **refunds the payment at once**. The parent's return to `confirm.html` also
   checks the session with Stripe (`card-return`), so the page can say
   "confirmed" even if the webhook is slow. Both are idempotent.
4. The card issuer notifies the account holder of the charge (and the refund),
   which is what makes this method "reasonably calculated" to reach the parent.

**Refunds.** Each refund is written to `card_refunds` before Stripe is called and
the row is deleted once Stripe confirms it (an "already refunded" answer counts).
If it fails, the webhook answers 500 so Stripe sends the event again, and every
hourly `daily-report` run retries it (up to 48 tries); its answer reports
`refunds: { retried, refunded, stuck }` and `refundAlert: { due, alerted }`.
From the 3rd failed try, `daily-report` **emails `OPS_ALERT_EMAIL`** the payment
intents and Stripe's last error (no family data), at most once a day per refund
(`card_refunds.alerted_at`) until the row is gone (`alertStuckRefunds()` in
`_shared/stripe.ts`; pg_cron discards the job's answer, so this email is the
alert). Refund those by hand in the Stripe dashboard, then
`delete from card_refunds where payment_intent = '<pi_…>'`. If `OPS_ALERT_EMAIL`
isn't set, the answer has `refundAlert.error` and the log says so.
**Weekly check, as well:** `select * from card_refunds` (should be empty) and
`card check refund failed` or `refund alert email failed` in the function logs.

A declined or cancelled card leaves the account pending; the parent can try
again. Ask the lawyer to confirm that a refunded USD 0.50 charge qualifies (the
alternative is to keep the charge and credit it to the plan once paid plans
exist), whether prepaid cards, Stripe Link and wallets are acceptable, and
whether Stripe is an independent controller or a processor for the payment data
(the privacy notice has a placeholder for it).

Owner setup:
1. Create a Stripe account; complete activation (business details, bank) so live
   payments work. Make sure the statement descriptor says who you are and does
   **not** contain "SAT" or "PSAT" (College Board marks; use the product name).
2. **Developers → API keys**: copy the secret key into the `STRIPE_SECRET_KEY`
   function secret (step 7). The publishable key can go in `config.js`
   (`STRIPE_PUBLISHABLE_KEY`), but the redirect flow doesn't need it.
3. **Developers → Webhooks → Add endpoint**:
   `https://<project-ref>.supabase.co/functions/v1/stripe-webhook`, events
   `checkout.session.completed` and `checkout.session.async_payment_succeeded`.
   Copy its signing secret into `STRIPE_WEBHOOK_SECRET`.
4. Test in test mode first (`sk_test_...`, card `4242 4242 4242 4242`; a declined
   card: `4000 0000 0000 0002`), then switch both secrets to live values.
5. Stripe fees on a refunded charge are not returned: budget for them.

In the mock backend the card step is a fake checkout page
(`confirm.html?a=card-checkout`) with "Pay (succeeds)" and "Decline (fails)".

## Email plus (everyone else under their country's consent age)

The parent confirms with the button on `confirm.html` (after the same notice).
Email plus can't cover a disclosure (16 CFR 312.5(b)(2)(viii)), so **an
email-plus consent never allows sharing** with tutors or teachers: the page
doesn't offer the choice, `confirm_consent()` stores `share_allowed = false`
whatever it is passed, a check constraint refuses `share_allowed` without method
`card`, and the account function refuses contact requests (`sharing-off`).
`confirm_consent()` records method `email_plus` and sets `consents.plus_due_at` to
24 hours later; the hourly `daily-report` run sends the confirmatory email
("consent was given on <date>; if it wasn't you, withdraw here") with the
withdraw and manage links and the notice that the parent can revoke the consent
at any time. The mock waits 30 seconds instead (the mock inbox shows it).

**India (TODO, DPDP Rules 2025, Rule 10; expected around May 2027, verify in the
Gazette):** a parent of an Indian student (under 18) must be verified as an
identifiable adult (identity and age details already held, or a virtual token from
an authorised entity such as DigiLocker). Plan: add a `verified_adult` method in
`consent.js` (`consentMethod("IN")`, see the TODO there) and in
`consent_method_for()`, and implement it behind the backend adapter like the card
check. Until then Indian parents use email plus.

## The parent's own links (manage, withdraw, get them again)

Every email the consenting parent gets (the confirmation, each report, each
approval request, each "email me my links") has two links: **Manage your
consent** (`confirm.html?a=manage`: stop or restart their own reports, turn
sharing off, approve, decline or remove an adult; `parent_manage()`) and
**Withdraw consent and delete the account** (`a=revoke`). Their reports list
everyone else who gets reports. The student's "send the daily report" switch
doesn't stop the parent's reports (`contacts-core.js` `reportRecipients()`), and
a parent who pressed "Stop these emails" can turn them back on from the same page.

**Each link works once and for 7 days** (H1: a child on a shared computer must not
be able to reopen the parent's page from the browser's history). Every email gets
freshly minted links (`_shared/util.ts` `mintLink()`; table `link_tokens`, which
keeps only each token's SHA-256). When `confirm.html` loads with one, it takes the
token out of the address bar and only **checks** it (`links` `check`, the read-only
`link_state()` function): mail scanners open links and some run the page's
JavaScript, and must not use one up. The page shows what the link is for (the
manage link: an "Open my settings" step) and keeps the unused token in the tab's
`sessionStorage`. Only the parent's button press exchanges it with `links` (`open`,
the `open_link()` function) for a **page session**: the link is used up, and the page
keeps the session in the tab's `sessionStorage` (never in an address), so a
reload or back/forward works; the session ends 30 minutes after its last use
(`link_session()`). The manage page's Withdraw button opens `a=revoke` with no
token and uses the manage page's session. Opening a used link again (from history,
or the same email) says "This link has been used" with a button to get a new one;
an expired link and a timed-out page say the same; reloading any of these final
pages shows it again (the tab remembers the state, never the token). The manage
page's Withdraw control is a button, not a link: the withdraw page needs this
tab's session, which a new tab doesn't have (opened there with no link it says
how to open it). Approve and decline links work the same way but only for **2
days**, once (`LINK_TTL_DAYS.approve`); a request still open after that can be
approved or declined from the manage page. The approve page has both Approve and
Decline, so one visit decides. **Every approval** (from the approve page or the
manage page) **is emailed to the consenting parent at once** (`templates.js`
`contactApprovedEmail`, with fresh manage and withdraw links to remove that adult):
a link loaded but not pressed stays live in that browser's history, so on a shared
computer someone else could press it (compliance R5-1). Nothing is recorded when a
page only checks a link: a "first viewed" clock would let mail scanners start it. The consent request's own link
(`consents.token_hash`) is **not** used up: it only ever leads to the consent step,
so it works (in any browser, any number of times) until consent is confirmed or the
request expires after 7 days; each press gives a new page session, and
`token_used_at` notes the first. A tutor's confirm-your-email link
lasts 14 days (the life of an invite).

**A parent's link loaded but not pressed (R5-1).** Because only the press spends a
link, a parent's link (manage, withdraw, approve, decline, remove) that was loaded
and left would stay live in the browser's global history. `confirm.html` therefore
notes, in the browser's `localStorage` (`satprep:opened-links`, 8 days), a short
fingerprint of each such link it loads and the tab that loaded it. Loaded again in
another tab, or after that tab was closed (history, or the same email again), it
shows "This link was opened before" with the way to new links; and an unpressed
page lasts 30 minutes from loading ("This page has timed out"). Nothing of this is
sent to or recorded by the server, so a mail scanner, which loads the link in its
own browser, still uses nothing up.

**Unsubscribe links are the exception.** The "Stop these emails" link and the
`List-Unsubscribe` header (one-click, RFC 8058: `POST …/links?action=unsubscribe&token=…`
with `List-Unsubscribe=One-Click`) carry the same per-email token, which is
reusable for 60 days (mail providers and CAN-SPAM expect it to keep working) and
can only stop, or on its page restart, that contact's reports. It never opens the
manage page and can't withdraw or delete anything.

There is always a way back: `confirm.html?a=parent` (linked from every
`confirm.html` page, the privacy notice and the consent notice) lets a parent
enter their email address; `parent_access_request()` finds the accounts that
address consented for and `links` emails freshly minted links to that address
only. The page answers the same whether or not the address is known, and takes
the same time (at least `LINKS_ACCESS_MIN_MS`; the email is sent in the
background with `EdgeRuntime.waitUntil`); at most 3 requests per address a day
(`link_requests`, an HMAC of the address with `TOKEN_SECRET`, kept one day). New
links don't cancel the earlier ones (anyone who knows the address can ask; each
expires by itself). To invalidate all of a contact's links and open pages on
purpose (a forwarded or leaked email), run
`select public.rotate_contact_tokens('<parent_contacts.id>')` in the SQL editor.

## Approving tutors and teachers (students who needed a parent)

On the card-check consent page the parent separately chooses "Allow my child to
share progress with tutors or teachers I approve" (unticked by default). If they
didn't, or the consent was by email plus, the student can't add anyone
(`sharing-off`). If they did, each email the student
adds is stored as a **request** (`parent_contacts.approval = 'requested'`) and
nothing at all is sent to that adult; the consenting parent gets an email with
approve and decline links (one use each, 2 days). Each approval is emailed to the
parent straight away, with a link to remove that adult. Only after approval does
the adult get the confirm-your-email invite, and only after they confirm do they
get reports. After every approval (the approve link or the manage page) the
parent also gets **"You approved …"** (`contactApprovedEmail`) with a fresh
one-use **remove** link (`confirm.html?a=remove`, `link_tokens.purpose = 'remove'`,
7 days) that removes that adult with one press, in case someone else approved
at the parent's computer. The consenting parent (`kind = 'parent'`) can't be removed by the
student, by an Edge Function or by any direct delete (`keep_parent_contact`);
only deleting the account removes it. Students old enough for their country add
contacts themselves as before (each contact confirms their own email). The rules
are in `functions/_shared/contacts-core.js`, shared with the mock and tested.
Turning sharing off (from the parent's manage page) removes every other adult
and sets `consent_records.share_withdrawn_at`.

## Consent records (evidence that survives deletion)

`consent_records` keeps one pseudonymised row per consent: `consent_subject(user
id)` (a SHA-256 hash), country, age band, method (`card`, `email_plus`, `email`),
notice version (`CONSENT_NOTICE_VERSION` in `consent.js` and `templates.js`;
change both whenever the notice wording changes), the sharing choice, `given_at`,
`share_withdrawn_at`, `withdrawn_at` and `deleted_at`. It isn't linked to `auth.users`, so deleting an
account (by the student, the parent's withdrawal or retention) leaves it, marked
deleted. Nobody but the service role can read it. **Retention: [legal to set]**;
nothing deletes these rows yet. When the lawyer sets the period, add a line to
`run_retention()`.

## Family accounts (platform P2-P4: parents, child profiles, child code + PIN)

**Go-live order for the parent-accounts release (compliance launch review,
reports/compliance/2026-11-19-minors-launch.md):**
1. `supabase migration list --project-ref oegcdncigoicbfofmocl` (read-only):
   the latest applied migration must be earlier than 20261124000001.
2. Migrations first, the switch last: `supabase db push --project-ref
   oegcdncigoicbfofmocl` (the owner adds `--yes` after the dry listing):
   20261124000001_minors_phase0, 20261125000001_family_picker,
   20261126000001_family_lock, 20261127000001_parent_pin_reset,
   20261128000001_family_limits_atomic, 20261129000001_consent_record_retention,
   20261129000002_parent_no_pin_account, then 20261130000001_switch_on_minor_accounts.
3. The production page deploy (merge into `production`; Render), with
   config.js v14 (FEATURES.minorAccounts true), backend.js v40, account.js v32
   (SHELL_VERSION 76) and privacy.html / notice 2026-12-a.
4. The Edge Functions: `supabase functions deploy --project-ref
   oegcdncigoicbfofmocl` (all of them; `_shared` changed: `parentLocked()`'s
   own-account rule for a parent with no PIN and no children is used by
   `account` and `payments`, and needs 20261129000002 first).
5. Turn on hosted Auth "Require current password when updating", then do one
   live password reset and one live "Forgot PIN?".

**Hosted Auth settings on examstdy-prod (owner, 2026-11-19): "Secure email
change" ON and "Secure password change" ON.** "Require current password when
updating" is OFF; it can be turned on (checked against our code, 2026-11-19):
the family parent's change-password (account function) and a parent's or
anyone's reset by the `recovery-password` fallback use the service role's
admin API, which that setting doesn't apply to; the Forgot-PIN password check
is a sign-in, also unaffected; and a password-reset link's session tries
Supabase Auth's `updateUser` first and, if Auth answers that the current
password is needed, falls back to the account function's `recovery-password`
(only for a session a reset link opened in the last hour: the JWT's `amr`
has `recovery`). After turning it on, test a password reset once on the live
site. (Earlier note: "Secure password change" means a change needs a recent
sign-in.) The family lock refuses a parent's password change from the
page unless the session is unlocked with the parent PIN, but Supabase Auth's
`updateUser` can't read that lock, so this setting is the server-side guard
against a child changing the parent's password from child mode. Same for an
email change ("Secure email change", on by default).

A family parent's password change from the page goes through the `account`
function's `change-password` (compliance r2 R1): it needs the session unlocked
with the parent PIN and the current password, then sets it with the service
role; a reset link's session still uses Supabase Auth directly. Supabase Auth's
own `updateUser` stays callable with a session token, so the hosted setting
above is still needed (and a live test of whether a session under 24 hours old
is asked to re-authenticate). The app has no email-change screen; with "Secure
email change" on, a change needs both mailboxes.

**The family lock (20261126000001_family_lock.sql).** Child mode runs on the
parent's session, so every parent action is checked against a per-session
record (`family_sessions`, keyed by the JWT's `session_id`): unlocked for 30
minutes by the parent PIN, or in child mode for one child. See the migration
table above for the list of calls that need it.

**The family picker (20261125000001_family_picker.sql; owner decisions
2026-11-19) replaces the sign-in described below for new children.** Under-18s
never have an account of their own, in any country and either switch position
(`consent_status_for()` says `not_allowed`, `profiles_adults_only` refuses the
birth year). Parents are adults in India only (`handle_new_user()`). A child is a
name and a 4-digit PIN (`add_family_child()`, service role, called by `family`
`add-child`; no birth year, no code, no email). The parent sets a parent PIN
first (`family_pins`; `set_parent_pin()`, `check_parent_pin()`,
`parent_pin_set()`). A child practises only on a device where the parent is
signed in: "Who's practising?" on the page, `check_child_pin(child, pin)` under
the parent's session (5 wrong in a row lock, 15 minutes doubling to a day), and
`child_save_progress()` writes the child's rows (reading them was already
allowed, `progress_read_children`). The linked auth user per child stays, as the
owner of the child's progress, plans, reports and deletion; nobody signs in to it
any more. Child-code sign-in is removed (`family` `child-signin` answers 410,
`child_signin_check()` and `add_child_profile()` answer `removed`). The rest of
this section describes profiles made before.

Behind `FEATURES.firstVisit` in `config.js` (null: on only in a demo deployment).
Migration `20261116000001_family.sql`, Edge Function `family`, shared rules in
`functions/_shared/family-core.js` (also loaded by the page and the mock).

- **Who signs up.** The birth year decides (`consent.js`; India 18). Students old
  enough sign up with their own email, as before. Younger students never do: a
  parent or guardian signs up (`profiles.role = 'parent'`, only granted when the
  sign-up's birth year and country make them an adult), confirms their email, and
  adds each child from their parent page. A Google or email-link sign-up that turns
  out to be under the age is deleted and sent to the parent route. Accounts from
  before (students who asked a parent by email) keep working unchanged.
- **Child profiles.** `child_profiles` (parent, name or nickname, birth year,
  exams, report setting, child code, bcrypt `pin_hash`, failed attempts,
  `locked_until`, consent method and notice version). Each child has a linked auth
  user with a made-up address on the reserved `.invalid` domain (never shown, never
  mailed; **no child email is collected**), so `save_progress()`, RLS and sync work
  for children exactly as for students. The child's profile row is `role child`,
  consent `confirmed`, method `email_plus`, the parent's country.
- **Child sign-in (the choice made).** A linked auth user per child, not a custom
  JWT: a custom JWT's subject isn't in `auth.users`, so it couldn't own progress
  rows. `family` → `child_signin_check(code, pin)` (service role only) and, when it
  passes, an admin magic-link token for the child's user exchanged at once with
  `verifyOtp` (nothing is emailed); the app keeps the session with
  `auth.setSession`. Rate limits, server-side: 5 wrong PINs in a row lock the
  profile for 15 minutes, doubling each time up to a day (a right PIN resets);
  guessed codes are braked per code prefix, never globally (so nobody can lock
  every child out): 20 unknown codes in 10 minutes, or 60 in an hour, starting
  with the same 2 characters pause only codes with that prefix until those misses
  age out (`child_signin_misses`: a prefix, a minute and a count, nothing else;
  20261116000003). The function also limits each caller address, in memory only:
  20 tries in 10 minutes, then a 1-minute wait that doubles each time, up to an
  hour. Codes: 8 characters from 31 with no look-alikes (31^8 ≈ 8.5 ×
  10^11). A parent's PIN reset unlocks.
- **RLS.** A parent reads only their own children's `child_profiles` (never
  `pin_hash`), progress, profiles and enrolments, read only; changes go through
  `update_child`, `reset_child_pin` and `remove_child`, which check the child is
  theirs. A child reads only their own row. Adding a child (it creates an auth user)
  and the code check are service role only. A parent account holds no progress
  (`can_sync()` is false for it). `tests/family-sql-test.js` tries the attacks.
- **Removing.** `remove_child()` deletes the child's auth user and everything of
  theirs; deleting the parent's account deletes every child profile
  (`child_profile_removed()`). Consent records stay, marked deleted.
- **Sync allowlist per profile (decision, compliance P2 F9).** Students and
  children sync the 17 Phase 4c keys, `xp.pf.enrol` (with "My exams") and
  `xp.pf.locale`, and every catalogue pack's and bank's xp keys: since
  20261116000003 that is all seven packs (GRE hidden) and their banks, so
  `xp.<pack>.(scores|level|plan|practice)` and `xp.<bank>.(seen|mistakes)` sync
  for JEE, NEET, UPSC and MPSC too (`STORAGE_KEYS.SCOPES` and the mock list the
  same ids). `xp.<pack>.mocks` and `xp.pf.reports` stay on the device. A parent
  reads a child's rows read-only (the parent page shows each exam's progress);
  parent accounts sync nothing. The data export lists a parent's child profiles,
  each with its progress. Children's data is shown only to their parent and never
  used for marketing, advertising or profiling.
- **Reports.** `child_profiles.report_frequency`: off, daily or weekly (Mondays),
  sent to the parent only, with `childReportEmail()` (`templates.js`; the daily one
  is the parent report, the weekly one sums `buildWeekSummary()`). The hourly
  `daily-report` run sends them after the students' reports (`childReports` in its
  answer; one per child, day and frequency in `child_report_log`); the mock's
  `runDailyReport` does the same.
- **Exam requests (the exam builder, 20261118000004_exam_builder.sql).** A search
  with no match offers "Request <exam>". `request_exam_build(name, notify)` (anon
  and signed in) counts per name in `exam_build_requests` (status `queued`,
  `checking`, `rejected`, `building`, `review`, `live`); names are 2 to 80 letters
  (Latin or Devanagari), digits, spaces and `& ( ) - .`, never contact details, at
  most 2,000 names, at most 5 requests a day per account and per IP address (kept
  only as a code keyed with a random daily key, 2 days). With `notify` a signed-in
  adult whose account isn't held gets a row in `exam_build_waiters`; nobody else
  does. `my_exam_requests()` and `stop_exam_request(id)` are Settings' "Exams you
  asked for". The owner, in the SQL editor (service role):
  `select * from public.list_exam_build_queue();` and
  `select public.set_exam_build_status('<id>', 'live', '<pack id>', null, '<curated exam name>');`
  (the "ready" email shows that name, never the visitor's text; or
  `'rejected', null, '<reason shown to those waiting>'`). Rejected requests are
  deleted 30 days after rejection and requests never acted on after 180 days.
  Names that look like contact details or a message about a person are refused. The hourly `daily-report`
  run emails each adult waiting on a live request once (`examReadyEmail`,
  `_shared/exam-build-mail.ts`), deletes the waiter, and deletes waiters 180 days
  old (`purge_exam_build_waiters()`). The earlier `request_exam(name)` and its
  `exam_requests` counts were migrated into `exam_build_requests`;
  `request_exam()` stays as a name-only wrapper for cached pages. Checking that a
  name is a real public exam before building is phase 2.
- **Verifiable parental consent: PENDING LEGAL.** DPDP Rule 10 asks for consent
  from a parent who is an identifiable adult. For now a child is added with
  `email_plus`: the parent's own email confirmed at sign-up, the consent box with the
  versioned notice (`familyConsentNotice()`, `CONSENT_NOTICE_VERSION` in `consent.js` and `templates.js`, now 2026-11-e)
  each time, and a confirmation email (`childAddedEmail()`) with how to remove the
  child. The check constraint already allows a `verified_adult` method
  (DigiLocker or identity already held) for when the lawyer's view arrives. **Real
  accounts for under-18s in India wait for that view.** US children under 13 also
  get `email_plus` on this route (internal use only, no disclosure); confirm with
  counsel.

## Payments (Razorpay)

Platform P7. Plans: **Free** (20 practice questions a day across the exams other
than the SAT, 1 mock test a month per exam), **one exam** (monthly or yearly) and
**all exams** (monthly or yearly). A parent buys for a child; nobody under 18
buys; the SAT stays free and uncapped. Everything is in **TEST MODE** until you
add live keys. No key or secret is in the repository.

**Where things live**
- Prices: `functions/_shared/plans.json`, the one place. They are **placeholders**
  (`"placeholder": true`, shown as ₹— on every page) until you set them: change
  `amountPaise` (paise; ₹499 = 49900), set `placeholder` to `false`, deploy the
  site and `supabase functions deploy payments razorpay-webhook`. The free tier's
  limits (`free`) and the cancel/refund wording (`terms`, marked [legal review])
  are there too.
- Rules: `functions/_shared/plans-core.js` (page and functions); server logic:
  `functions/_shared/payments-core.js` (Razorpay calls, signatures, webhook events)
  and `razorpay.ts` (the API client, secrets, receipt email `paymentReceiptEmail()`
  in `templates.js`).
- Errors: Razorpay's own error text is logged in the function's log; the browser
  gets a generic message.
- Pages: `core/plans.js` (the Plans dialog, "Plan and billing" in Settings, the
  upgrade cards; the parent page's "Choose a plan" per child) and `checkout.html` +
  `checkout.js`, **the only page that loads Razorpay Checkout**
  (`https://checkout.razorpay.com/v1/checkout.js`). Its CSP in `render.yaml` allows
  Razorpay's script (`checkout.razorpay.com`), frames (`api.razorpay.com`,
  `checkout.razorpay.com`), API and telemetry calls (`api.razorpay.com`,
  `lumberjack.razorpay.com`) and images (`*.razorpay.com`); no other page allows
  anything from Razorpay. If Razorpay changes what Checkout loads, the browser
  console on `checkout.html` names the blocked address: add it to that page's CSP
  only. `config.js` `RAZORPAY_KEY_ID` gates it: empty, the page says payments
  aren't set up and never loads Razorpay.
- Flags (`config.js` `FEATURES`): `plans` (Plans and billing; `false` in the
  PRODUCTION profile until prices are set, default otherwise on in the demo and with
  real accounts) and `paywall` (the free tier's limits; default on only with real
  accounts, a **live** key (`rzp_live_…`) **and** every price in `plans.json` set,
  never in the demo: a test key never caps anyone). The demo stays unlocked; preview
  the upgrade cards there with `?paywall=preview` (`?paywall=off` ends it).
- Child profiles and under-18s are never shown prices or plans: at a limit they
  get "You've reached today's practice limit. More tomorrow." Plans are shown only
  to adults and on the parent page.
- Cancelling: the payer cancels a monthly plan under Plan and billing (Settings), or
  for a child on the child's plan line on the parent page. Deleting an account
  (`account` function) or removing a child (`family` function, "remove-child")
  first cancels the payer's subscriptions at Razorpay at once
  (`cancel_at_cycle_end: 0`, `subscriptions_to_cancel()`); a charge that slips
  through is still cancelled and refunded by the webhook. Deploy `account` and
  `family` again after this change: they now import `razorpay.ts`.

**How a payment flows.** Buy → `checkout.html?plan=…&pack=…[&child=…]` → the
`payments` function checks the buyer (`purchase_check()`), creates the Razorpay
order (or subscription) for `plans.json`'s amount and records it (`create_payment()`)
→ Razorpay Checkout → its handler answer goes to `payments` ("confirm"), which
verifies the signature (HMAC-SHA256 of `order_id|payment_id`, or
`payment_id|subscription_id`, with the key secret), captures the payment if needed
and grants the plan (`record_payment()`). The webhook does the same from Razorpay's
side; whichever arrives second changes nothing. Monthly plans renew through
`subscription.charged` (the period runs to Razorpay's `current_end`); cancelling
stops renewal at the end of the paid period; a halted, completed or expired
subscription ends the plan at once; a plan simply stops counting once its
`ends_at` has passed (no job needed). A charge for a deleted account or a removed
child is cancelled at Razorpay and refunded.

**Owner steps**
1. Create a Razorpay account (business KYC; settlement bank account). Stay in
   **Test Mode** for everything below until the test run passes.
2. **API keys** (Dashboard → Account & Settings → API Keys): generate a test key.
   Put the key id (`rzp_test_…`) in `config.js` `RAZORPAY_KEY_ID` (public by design)
   and the secret in Supabase only:
   ```sh
   supabase secrets set RAZORPAY_KEY_ID=rzp_test_xxxxxxxx RAZORPAY_KEY_SECRET=xxxxxxxx
   ```
3. **Payment capture**: Account & Settings → Payment Capture → automatic (the
   function also captures an authorized payment itself).
4. **Monthly plans** (Subscriptions → Plans): create one Plan per monthly plan in
   `plans.json` (`exam-monthly`, `all-monthly`), period monthly, interval 1, the
   **same amount** (the function refuses to sell if they differ), then:
   ```sh
   supabase secrets set RAZORPAY_PLAN_IDS='{"exam-monthly":"plan_xxxx","all-monthly":"plan_yyyy"}'
   ```
   Enable UPI Autopay / e-mandates for subscriptions if you want UPI recurring.
5. **Webhook** (Account & Settings → Webhooks → Add): URL
   `https://<project-ref>.supabase.co/functions/v1/razorpay-webhook`, a secret you
   generate (`openssl rand -hex 32`), and the events `payment.captured`,
   `payment.failed`, `subscription.charged`, `subscription.cancelled`,
   `subscription.halted`, `subscription.completed`, `subscription.expired`,
   `refund.processed`. Then:
   ```sh
   supabase secrets set RAZORPAY_WEBHOOK_SECRET=<that secret>
   ```
6. While prices are placeholders, test mode can charge them with
   `supabase secrets set PAYMENTS_ALLOW_PLACEHOLDER=1` (ignored with a live key).
7. Run `supabase db push` (the payments migration) and deploy the two functions
   (step 8). Test in test mode with Razorpay's test cards and UPI ids: a yearly
   plan for yourself, a monthly one, cancel it, a parent buying for a child.
8. **Going live**: set real prices in `plans.json` (`placeholder: false`), create
   live-mode Plans and webhook, then replace the secrets with the live ones
   (`rzp_live_…` id in `config.js`, the live secret, live webhook secret, live
   plan ids) and unset `PAYMENTS_ALLOW_PLACEHOLDER`. Before that: the refund and
   cancellation wording ([legal review] in `plans.json` `terms`), GST
   registration and invoices, and how long payment records are kept (open
   questions below).

**Open questions for the owner**: prices; currencies other than INR; GST
registration and whether we issue tax invoices (the receipt email says it isn't
one); the refund policy (draft in `plans.json`); how long payment records must be
kept for tax law (today they are deleted with the account, like everything else);
whether family pricing differs; whether UPI Autopay is required at launch.

## How it fits together

- **Consent.** `consent.js` holds the age per country (US 13, UK 13, EU 13–16 per
  member state, India 18, everyone else 16). Only the birth year is collected, so a
  student counts as under the age in the year they reach it. The database computes
  `profiles.consent_status` (`incomplete`, `not_required`, `pending`, `confirmed`);
  clients can't set it. While `pending`, `save_progress()` refuses, so progress stays
  on the device, no contacts can be added and no reports are sent. The parent's
  confirmation (card check for US students, email plus elsewhere; never just
  opening the link) sets `confirmed` through `confirm_consent()`, makes the parent
  the first report contact and writes a consent record. A consent link works for
  7 days; unconfirmed accounts are deleted after 30 days. The sign-up form never
  changes with the birth year (a neutral age screen): the student learns that a
  parent must agree only after the birth year is saved, and can't change it.
  The device also remembers an under-age entry (compliance F2; `account.js`
  `satprep:age-entry` in localStorage: only the year and country): a later
  sign-up on that device can't use an older birth year, or an entry that would
  skip the parent, and is told neutrally to sign in to the account set up there.
  Known limits: another browser, a private window or clearing site data starts
  without it, and on a shared family computer an adult who wants their own
  account after a child signed up there has to use another browser.
- **Sync.** One `progress` row per synced localStorage key, plus `_digest` (the
  daily report's input). Only the keys `progress_key_ok()` allows are accepted:
  the 17 SAT keys (`sync.js` `STRATEGY` and `_digest`), and since platform E1.7
  the pattern keys of other exam packs (`xp.<pack>.profile|scores|tests|fulltest|level|plan|practice`,
  `xp.<bank>.seen|mistakes`, `xp.pf.enrol|locale`) whose pack or bank is in
  `public.packs` / `public.banks`. The rule lives in `core/storage-keys.js`, which
  `sync.js` and the mock use; the unit and SQL tests check all three agree. A new
  key kind stays on the device until it is added to all three, the privacy
  notice and, for a new kind of data, the consent notice version. At most 200
  keys per student (`progress_limit()`). Writes go through `save_progress(key,
  value, meta, base_rev)` with optimistic concurrency; the merge rules are in `sync.js`.
- **Exam packs and enrolments** (platform E1.7; no app screen uses them yet).
  `packs` and `banks` are a public catalogue (hidden ones aren't listed; only
  the service role edits it). Adding a pack: insert its row (and its banks') in a
  new migration and add it to `core/storage-keys.js` `SCOPES` and the mock's
  `MOCK_PACKS` / `MOCK_BANKS` (the unit test checks they match). `enrolments`:
  one row per pack a student enrolled in, read and deleted by the student,
  written only by `set_enrolment()` (refused while consent is pending or the
  birth year is missing, for hidden or unknown packs and below a pack's
  `audience_min_age`). An account with no rows is in `sat` implicitly
  (`my_enrolments()` returns it with `implied: true`; nothing is stored), so
  current SAT accounts need no backfill and sign-up is unchanged. `entitlements`
  (paid access per pack): service role only. All of these go with the account.
- **Reports.** Hourly at :05, `daily-report` picks students whose local time is
  `REPORT_LOCAL_HOUR`, builds yesterday's summary from `_digest` and emails each
  recipient (`reportRecipients()`: confirmed, subscribed; the student's switch
  covers the other adults, never the consenting parent; one per contact per day,
  `report_log`). Every report has unsubscribe (one-click `List-Unsubscribe` too)
  and, for the consenting parent, "Manage your consent", "Withdraw consent and
  delete the account" and the list of other recipients. Reports pause after 7
  days without practice.
- **Retention** (`run_retention()`, daily 03:30 UTC): report logs 90 days,
  tutor/teacher requests not approved and invites not confirmed 14 days,
  unconfirmed accounts 30 days, accounts inactive 24 months, link requests 1 day,
  emailed links and page sessions (`link_tokens`) a day after they expire.
  Consent records are kept ([legal to set]); `card_refunds` rows go when the
  refund goes through. Enrolments and entitlements are deleted with the account
  (on delete cascade), whichever way it is deleted.

Changing the consent ages: edit `consent.js`, run `node supabase/build-consent-sql.js`,
then run the regenerated `20261012000002_consent_ages.sql` in the SQL editor (it
replaces the rows). `node tests/phase4c-unit-test.js` fails if the two disagree.

Scale notes: `daily-report` sends one email at a time (about 2 per second, Resend's
default limit) and pages through students 500 at a time; past a few thousand
reports per hour, switch to Resend's batch endpoint or raise the limit.

## Mock backend and test hook

On a local page only (localhost, 127.0.0.1, [::1] or file:), with `config.js`
empty or with `?backend=mock`, the app uses a fake server in the browser
(IndexedDB `satprep-mock`). Every flow works: sign-up with email confirmation,
sign-in links, password reset, "Google" (asks which email to pretend), consent,
contacts, reports. Emails appear in the **Mock inbox** (the "Open mock inbox"
button in the demo note above the sign-in card, and in Settings → Account) and in
the console; the inbox can also run the daily report now and simulate being offline.
The US card check opens a fake checkout page (pay or decline) and the parent's
confirmation email arrives at once; the email-plus follow-up arrives 30 seconds
after a parent confirms, and the parent's approve/decline emails for tutors
appear in the parent's inbox entries. Calls to the mock's server are queued one
at a time (and across tabs with a Web Lock), like transactions.
Mock-only methods for tests: `mockPay(session, ok)`, `mockCardSession(id)`,
`mockFailRefunds(on)`, `pendingRefunds()`, `runRefundRetries()`,
`runConsentFollowUps({ now })`, `runRetention({ now })` (invite expiry),
`consentRecords()`. `tests/phase4c-unit-test.js` drives the mock from node.

On any other host the mock and the test hook never run: with `config.js` empty
the app shows a "not set up" screen.

For automated tests:

- `?backend=mock&autologin=<grade>` signs in an adult test account at load
  (`autologin-grade<grade>@example.test`). It lives in memory only, so every page
  load starts with an empty server and nothing is written to localStorage beyond
  what the app itself writes: existing test suites behave exactly as before.
- `&consent=pending` makes it a 14-year-old in India, waiting for consent.
- `&persist=1` keeps the account and its server data in IndexedDB across loads.
- The same options can be set before the page loads as
  `window.SATPREP_TEST_HOOK = { backend: "mock", autologin: "9", consent, persist }`.
  `tests/lib.js` does this for every page (default grade 9). Set
  `SATPREP_AUTOLOGIN=off` (or `launch({ autologin: false })`) to see the real
  sign-in screen, as `tests/phase4c-test.js` does.

## Tests for this phase

- `node tests/phase4c-unit-test.js`: consent table vs SQL, every merge rule, the
  sync engine with two simulated devices, digest, report summary and email templates.
- `node tests/family-sql-test.js`: the family migration in PGlite: roles, child
  profiles, bcrypt PINs, the code + PIN check and lockout, and RLS attacks between
  families, children, students and anon.
- `node tests/onboarding-test.js`: the first-visit flow, family accounts and the
  parent page in Chrome on the mock (serves its own Render-faithful build).
- `node tests/phase4c-sql-test.js`: runs the five migrations in PGlite (real
  Postgres in WebAssembly) with stand-ins for Supabase's auth schema, Vault, pg_cron
  and pg_net, and checks RLS, grants, `save_progress()`, consent, retention and the
  cron jobs. Needs `cd tests && npm i --no-save @electric-sql/pglite`.
- `node tests/p4c-edge-test.js`: the four Edge Functions' own code, run in Node
  (TypeScript stripped) against the migrations in PGlite, with stand-ins for
  supabase-js's service-role client, Deno, Resend and Stripe: card check, refunds
  and their retry, email plus, who gets reports, the parent's manage page, "email
  me my links", unsubscribe and resume, withdrawal, CORS. Needs PGlite too.
- `node tests/phase4c-test.js`: the whole flow in Chrome on the mock backend, at
  1280x800, 390x844 and 360px.
- `node tests/csp-test.js`: every page under render.yaml's headers (served by
  `tests/csp-server.js`, which also collects CSP violation reports) in Chrome:
  the inline-script hashes, the app with the Desmos calculator, the sign-in
  screen, `confirm.html` and `privacy.html` with no CSP violation; the marks and
  footnote on each screen; the token leaving `confirm.html`'s address bar.
- `node tests/payments-test.js`: plans (P7): plans.json and plans-core, the
  Plans dialog and billing, the free tier's caps and upgrade cards (never in the
  middle of a set), buying on the mock (the test checkout), a parent buying for a
  child, under-18s and children blocked, the demo staying unlocked, only
  `checkout.html` allowing Razorpay; it runs `node tests/payments-edge-test.js`
  first: the `payments` and `razorpay-webhook` functions in Node against the
  migrations in PGlite with a stubbed Razorpay and test secrets (orders, signature
  checks, idempotent grants, renewals, cancellation, expiry, refunds, a removed
  child's subscription) and RLS for entitlements and payments.
- `PLAYWRIGHT=… node tests/p4c-final-history-probe.js`: Chrome and Firefox with
  real profiles: a manage link opened, then reopened from the profile's history,
  opens nothing (used), and the Withdraw button leaves no token in history.

Not covered anywhere here: Supabase Auth itself, PostgREST, real pg_cron / pg_net /
Vault, Deno itself and the deployed Edge Functions, Resend delivery, real Stripe and
Google OAuth. Those need the real project (steps above).
