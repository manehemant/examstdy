# Compliance review: M0 launch measurement (branch m0-acquisition)

Date: 2026-11-18
Reviewer: satprep-compliance-reviewer (this is a risk review, not legal advice; nothing here declares anything legally safe)

## Verdict: PASS WITH CHANGES

M0 does what the plan and my 2026-11-17 conditions asked for. It is first-party only, sends nothing to Meta, saves nothing for under-18s, guests or child profiles, never reads fbclid, and ships its notice first with the version bumped. Two notice gaps need fixing **before the migration is applied** (findings 1 and 2). Both are wording changes in `privacy.html`, which has to go out first anyway. Findings 3 to 5 should be fixed soon. Doing them in this same release is cheapest, because the migration hasn't been applied yet and the notice is being changed now.

## Scope

- `git diff b4659fe origin/m0-acquisition`: 6fb9859 (privacy.html M0 row, short-version line, retention line, CONSENT_NOTICE_VERSION 2026-11-e, cache-busters) and 1e2e32a (migration `20261119000002_acquisition.sql`, `account` Edge Function action `acquisition`, `backend.js` acqFromUrl/recordAcquisition/signUp metadata/export, `account.js` dropFbclid + recordAcquisition, admin.html/admin.js "Where adult sign-ups came from", tests, README).
- Context read on the branch: `20261118000001_adults_first.sql` (is_minor_year, handle_new_user, profiles_adults_only), `20261116000001_family.sql` (strip_auth_profile), `20261119000001_site_stats.sql` (admin_aal_ok, admin_require), `track.js`, `sw.js`, `render.yaml` CSP, the full `privacy.html`.
- Against: `marketing/examstdy/ads/2026-11-17-launch-campaign.md` section 2 (M0) and my `reports/compliance/2026-11-17-launch-campaign.md` (C8, C9, C10, G2, G6).
- I did not run the tests. That is the tester's job. Suggested checks are listed under finding 8.

## My earlier conditions

| Condition | Status |
|---|---|
| C8: no under-18 refusal counter | **Met.** Nothing in the diff sends a request or counts anything when an under-18 birth year is entered. `recordAcquisition()` runs only when `adultEntered` is true. Email sign-up throws `adultsOnly()` before `signUp`. |
| C9: notice before code, version bumped | **Met in the commits.** The notice row is in 6fb9859, ahead of the code. `CONSENT_NOTICE_VERSION` is 2026-11-e in both consent.js and templates.js. No browser storage key is used, so none needs naming. Deploy order: see finding 10. |
| C10: fbclid wording and handling | **Met.** Our code never reads fbclid (`acqFromUrl` and `track.js` read only the utm keys). It is removed from the address bar on boot. The Render row in the notice covers host logs. Render's log retention is **still an open question**. |
| G6: M0 only, values whitelisted on the server | **Met.** `acq_source_clean` accepts fb/ig/facebook/instagram only. `acq_tag_clean` accepts `^[a-z0-9-]{1,40}$` and drops runs of 7 or more digits. Column CHECK constraints back this up. |

## Findings

### 1. No GDPR/UK legal basis is stated for M0 (fix before the migration)
- Rule: GDPR/UK GDPR Art. 13(1)(c) and (d), which require the purpose and legal basis, and the legitimate interests pursued, at the time of collection (https://gdpr-info.eu/art-13-gdpr/).
- Where: `privacy.html` "Legal bases" (about line 133 on the branch). It names contract, consent for daily reports, and the bases for visit counts. Ad attribution is none of these, and it isn't needed to provide the service, so "contract" doesn't fit.
- Risk: a UK or EU adult's sign-up source is processed with no stated basis.
- Fix: add one sentence, for example: "Where you came from (the source, campaign and ad name of our link): our legitimate interest in knowing which of our ads work, so we spend less on the ones that don't. You can object at any time (email privacy@...), and we'll remove them from your account." For India the general DPDP consent sentence already covers it, because the purpose is listed in the notice. See also open question 1.
- Severity: fix before deploy (wording only).

### 2. Activation reads every adult's practice data, including people who didn't come from an ad (fix before the migration)
- Rule: purpose limitation and transparency (GDPR Art. 5(1)(b) and Art. 13; DPDP Act s.5 and s.6, consent only for the specified purpose, https://www.meity.gov.in/data-protection-framework).
- Where: `admin_acquisition_stats()` (migration lines about 152 to 200). The `acc`/`act` CTEs compute `activated` for **all** adult student accounts, so untagged sign-ups appear as the "(none)" row and in `totals.activated`. The M0 row in privacy.html starts "If you came to ExamStdy from one of our ads or links". The practice-progress row's Why is "To show your progress, adapt practice to you, and keep it in step across your devices". Neither tells an organic sign-up that their practice data feeds marketing totals.
- On the developer's question 1: for people who **did** come from an ad, linking acquisition to activation is covered ("sign up and start practising") and proportionate. It uses data already held, looks only at whether a scored set exists within about 24 to 48 hours, returns aggregates only, and only the admin sees it. The gap is the untagged users.
- Fix, either:
  - (a) add to the practice-progress Why: "and, as totals only with nothing about who, to see how many new accounts start practising (also per ad, see below)"; or
  - (b) compute `activated` only for tagged rows and show the untagged row as a sign-up count only.
  - (a) is simpler, and it also covers the existing Learning tab (`admin_learning_stats`), which aggregates progress too and which this notice doesn't clearly mention either.
- Severity: fix before deploy (wording, or a one-line SQL change).

### 3. Retention "as long as the account exists" is longer than the purpose needs (fix soon; best done now)
- Rule: storage limitation (GDPR Art. 5(1)(e); DPDP s.8(7), erase once the purpose is no longer served).
- Where: privacy.html retention line "Where you came from ... as long as the account exists; deleted with it". The columns on `profiles`.
- On the developer's question 4: deleting with the account and including the values in the export are both correct. But the purpose ("which ads bring people who sign up and start practising") is fully served within days of sign-up. The plan decides at day 14 of a ₹4,200 starter test. Keeping each adult's ad origin for the account's whole life (up to 24 months of inactivity, longer while a plan is active) is hard to justify.
- Fix: clear the three columns a fixed time after sign-up (I suggest 90 days, matching site_events), using the existing daily maintenance job. If longer history is needed, roll the counts up first into a per-day, per-source/campaign/ad aggregate table with no user id. Change the notice line to match. Shortening retention later is privacy-enhancing and can ship after the code, but doing it in this release avoids a second notice change.
- Severity: fix soon.

### 4. No opt-out, and DNT/GPC aren't honoured, unlike visit counts (fix soon)
- Rule: GDPR Art. 21 (the right to object to legitimate-interest processing); consistency with the notice's own opt-out stance ("Don't count my visits", Do Not Track, Global Privacy Control for visit details).
- Where: `backend.js` `signUp` and `recordAcquisition` send the tags regardless of `navigator.doNotTrack` / `globalPrivacyControl` and of `examstdy.nocount`. `track.js` checks all three.
- Risk: an adult who has said "don't track me" is still attributed. It's low-impact (campaign-level tags, first-party), but it's inconsistent and easy to fix.
- Fix: skip `acqFromUrl()` (return `{}`) when DNT, GPC or `examstdy.nocount` is set. Say so in the M0 row, together with the objection route from finding 1. A "Forget where I came from" action in Settings is optional; email plus account deletion is enough for now.
- Severity: fix soon.

### 5. `admin_aal_ok()` fails open on a missing `aal` claim (fix soon, low; developer's question 3)
- Where: `20261119000001_site_stats.sql`, `admin_aal_ok()`: `return aal = 'aal2';`. If `aal` is NULL the function returns NULL, `if not NULL` doesn't raise, and `admin_require()` lets the call through for an admin account that has a verified factor.
- Who could reach it: the caller must already pass `is_content_admin()` (auth.uid() is in `public.staff`). Every access token Supabase Auth issues carries `aal` ("aal1" or "aal2"). An aal1 session therefore gets `false` and is refused correctly. A missing claim would need a token minted with the project's JWT secret (which already means a full compromise), a custom access-token hook that drops the claim, or a future change in how Auth fills claims.
- Severity: low today. It is still a fail-open pattern in a security gate in front of data about users, and M0 adds one more function behind it.
- Fix: in this migration (it isn't applied yet), `create or replace` both functions: `return coalesce(aal = 'aal2', false);` and, as a second guard, `if not coalesce(public.admin_aal_ok(), false) then raise ...`. Add a test with claims that have no `aal` key.
- Severity: fix soon. I recommend it goes in with M0.

### 6. The short-version line is accurate, but the full notice should say what Meta sees on its own (fix soon)
- The line "We advertise on Facebook and Instagram, but we don't send Meta anything about you" is accurate for our code. The diff adds no new external request. There is no Pixel, SDK, Conversions API or Meta domain in the code or in the CSP. The tags never leave our database.
- Risk: readers may take it to mean Meta learns nothing. Meta knows its user clicked its ad, and its in-app browser can inject scripts our CSP can't block (S6 in my 2026-11-17 report).
- Fix: add to the full notice (the "Who processes" area, or a short "Our ads" paragraph): "When you click one of our ads, Meta records that click under its own privacy policy. If you open our site inside the Facebook or Instagram app, Meta's in-app browser may collect data itself; we don't control that, and opening the link in your usual browser avoids it."
- Rule: transparency (GDPR Art. 13); truth in advertising does not apply here, but notice accuracy does.
- Severity: fix soon.

### 7. "aren't kept in your browser" needs to be narrower (note)
- Where: the M0 row ("They're read from the page's address when you create an account and aren't kept in your browser").
- The code keeps nothing in browser storage, and `sw.js` caches pages without the query string (`req.url.split("?")[0]`). The tags do stay in the address bar, are carried across exam paths (`core/workspace.js` pushState plus `location.search`), and end up in browser history like any link.
- Fix: "our code doesn't save them in your browser's storage".
- Severity: note.

### 8. Saving at email sign-up, before email confirmation, is acceptable (note; developer's question 2)
- Flow checked:
  - `auth_users_take_acq` (BEFORE INSERT) copies the `acq_*` keys into a transaction-local setting.
  - `strip_auth_profile` (BEFORE INSERT or UPDATE of raw_user_meta_data) keeps only its allow-list, so the `acq_*` keys are never written to `auth.users`. The name order (a before s) is right, and they are the only BEFORE INSERT triggers on auth.users in the migrations.
  - `handle_new_user` inserts the profile with consent_status `not_required` for an adult.
  - `profiles_acq_from_signup` calls `save_acquisition()`, which checks the id, then the age, role, status, 1-day window and write-once rule again.
  - An under-18 year makes `profiles_adults_only` roll the whole transaction back.
  - Before the migration runs, the existing strip trigger already drops the keys, so client code that ships early is inert.
- Residuals:
  - An account that is never confirmed keeps its tags until the unconfirmed-account purge (30 days, per supabase/README.md). The privacy notice's retention list doesn't state that 30-day rule. That gap predates M0, but add a line.
  - The dashboard counts unconfirmed accounts as sign-ups. This is data quality, not privacy, but bots could inflate an ad's numbers. Consider filtering on `auth.users.email_confirmed_at is not null` or showing confirmed sign-ups separately.
  - The tester should confirm after a real sign-up that `auth.users.raw_user_meta_data` and `auth.audit_log_entries` hold no `acq_` keys or values.
- Severity: note (the 30-day retention line: fix soon).

### 9. DPDP s.9: nothing for under-18s or guests (note)
- Rule: DPDP Act s.9 (verifiable parental consent under 18; no tracking, behavioural monitoring or targeted ads directed at children).
- Checked:
  - `is_minor_year()` is year-based and conservative (anyone who could still be 17 counts as a minor), and it doesn't depend on the `minorAccounts` switch. `save_acquisition()` and `admin_acquisition_stats()` both require `not is_minor_year`, `role = 'student'` and `consent_status = 'not_required'`, so turning minor accounts on later won't start attributing teens.
  - The Edge Function refuses held, child, non-student and no-birth-year profiles before the RPC.
  - Guests send nothing.
  - Child profiles are excluded by role.
- Residual: age is self-declared, as for every account. A teen who lies about their year will be attributed. That is the same accepted risk as the adults-first launch, and it's mitigated by the 19+ JEE/NEET targeting (C7).
- Severity: note.

### 10. Deploy order (G2) works (note)
- Both commits are on one branch, and the static files go out together when it's merged to `production`. That's fine, because nothing is stored until the migration runs:
  - old database: `strip_auth_profile` drops the `acq_*` metadata;
  - old `account` function: returns 400 "Unknown action", which `recordAcquisition().catch()` absorbs.
- Required sequence:
  1. Merge to production and wait for Render.
  2. `curl https://examstdy.com/privacy.html` and confirm the M0 row (and the changes from findings 1 and 2) are live.
  3. Apply `20261119000002_acquisition.sql`.
  4. Deploy the `account` function.
- Never apply the migration before step 2 passes.
- Severity: note.

### 11. Notice date (note)
- `PRIVACY_UPDATED` stays 2026-11-18. If an earlier 2026-11-18 version is already live (the "Don't count my visits" change), someone who read it this morning has no sign that it changed. That's acceptable on the same day. If the release slips past today, update the date.
- Severity: note.

### 12. Possible functional gap, for the tester (note, not a compliance issue)
- `recordAcquisition()` reads `location.search` after the Google flow. `signInWithOAuth` redirects to `siteUrl()` without the query, so Google redirect sign-ups may never be tagged. That's harmless for privacy (less data), but it could skew the per-ad numbers. Tester to confirm.

## External requests found

None added by this diff. For reference, the existing ones on these pages (CSP in `render.yaml`), unchanged:

| Domain | Purpose | Data it could receive |
|---|---|---|
| oegcdncigoicbfofmocl.supabase.co | our database, auth, `account` and `track` functions | IP, user agent, account data; now also the three cleaned tags (our own processor, Mumbai) |
| accounts.google.com/gsi | Google sign-in button on the sign-in/sign-up screens | IP, browser details, Google cookies (disclosed) |
| www.desmos.com | calculator, on demand | IP, browser details (disclosed) |
| checkout.razorpay.com, api.razorpay.com, lumberjack.razorpay.com | checkout page only | payer and device data (disclosed) |
| Render (host) | serves the site | IP, full request URL including utm and fbclid in access logs (disclosed in general terms; retention unknown) |

No Meta domain, Pixel, SDK or beacon anywhere.

## Open questions for the owner or a lawyer

1. **DPDP s.6(1), bundled consent.** Sign-up consent now also covers ad attribution, which isn't necessary for the service. Is a single sign-up consent valid for this purpose, or does DPDP need a separate, refusable choice? (Finding 4's opt-out narrows the gap.) Also confirm when the DPDP Rules 2025 obligations commence. Source: https://www.meity.gov.in/data-protection-framework
2. **ePrivacy Art. 5(3) and URL tags (EU/UK).** EDPB Guidelines 2/2023 on the technical scope of Art. 5(3) cover some URL-based tracking. Our tags are campaign-level (not unique to a person) and are read by our own page, so they look outside its scope, but please confirm. Source: https://www.edpb.europa.eu/our-work-tools/documents/public-consultations/2023/guidelines-22023-technical-scope-art-53-eprivacy_en
3. **Render access-log retention for examstdy.com** (still open from C10). The logs hold utm and fbclid for every clicker, teens included.
4. **Admin data and AI agents.** Do the nightly Render content agents or the 7am digest read the admin stats endpoints? If they do, the per-ad aggregates (small cells at ₹300/day can be 1 or 2 people) go to the model provider as a processor. That should either not happen or be disclosed.
5. Owner: accept 90 days (or choose another limit) for finding 3.

---

## Recheck 2026-11-18

Reviewer: satprep-compliance-reviewer (risk review, not legal advice).
Scope: `origin/m0-acquisition` at 81e993e. `git diff b4659fe origin/m0-acquisition -- privacy.html` (b079fad, notice only) and `git diff 1e2e32a origin/m0-acquisition` (81e993e: account.js, backend.js, track.js, admin.js/html, migration `20261119000002_acquisition.sql`, account function comment, supabase/README.md, sw.js and cache-busters, tests). Context read: `run_retention()` (20261117000001_payments.sql), `purge_unfinished_signups()` (20261118000003), `admin_aal_ok()`/`admin_require()` (20261119000001), render.yaml headers. Production is on consent notice 2026-11-d, so 2026-11-e (now including b079fad) has not been shown to anyone yet. No version bump needed beyond -e. I did not run the tests.

### Verdict: PASS (CLEAR WITH NOTES)

Findings 1 to 7 are resolved, and the notice matches the code. Item 8 is correctly left out: the line would have been false. It leaves a gap that existed before M0 and needs an owner decision (R1 below). It doesn't block M0. Carrying the tags in auth redirect URLs raises nothing blocking (R2). The deploy order in finding 10 still applies: notice live first, then the migration, then the `account` function.

### Finding by finding

| # | Status | Evidence |
|---|---|---|
| 1 Legal basis | **Resolved** | "Legal bases": legitimate interest for source, campaign and ad name on adults' accounts, scoped to GDPR/UK GDPR, with objection by email to privacy@ and removal. India stays on the sign-up consent (open question 1 still stands). |
| 2 Activation for untagged | **Resolved (option b)** | `win.tagged`; `act ... where w.tagged`; `grp` left join with `activated` null for the untagged row; `totals.activated` removed. admin.js shows a dash. The notice row says "for accounts that came from one of our links". Untagged accounts' progress is not read by this function. (`admin_learning_stats`, from before M0, still aggregates everyone's progress under the practice-progress Why. That is a separate, older note. Consider option (a)'s wording at the next notice change.) |
| 3 Retention | **Resolved** | `purge_acquisition()` clears the three columns where `created_at < now() - 90 days`. Service role only. pg_cron `examstdy-acquisition-retention` runs daily at 03:55 UTC. The notice row says "cleared from your account **90 days** after you sign up". The retention list says the same, "whether or not the account's email address was confirmed", which is accurate because the purge keys on `profiles.created_at`, not on confirmation. The export and deletion are unchanged. The dashboard note explains why older sign-ups show as (none). Owner open question 5 is answered by implementation (90 days). Owner to confirm. |
| 4 Opt-outs | **Resolved** | `TRACK.declined()` = `optedOut() \|\| dnt()`, and `dnt()` covers doNotTrack, msDoNotTrack and `globalPrivacyControl === true`. `acqFromUrl()` returns `{}` when declined, and also when track.js isn't loaded, so it fails closed: checkout.html and confirm.html load backend.js without track.js and so send nothing. Both senders go through `acqFromUrl()`: the email `signUp` metadata (line 533) and `recordAcquisition()` (line 649). So does `acqQuery()`. The check runs at call time, so the script order (backend.js before track.js) doesn't matter. The notice row and "Legal bases" both state it. `keptTags()` in account.js doesn't check the opt-outs, but it only rebuilds the address bar and saves and sends nothing, so that's fine. |
| 5 Admin gate | **Resolved** | `return coalesce(aal = 'aal2', false)` and `if not coalesce(public.admin_aal_ok(), false)`. Execute is revoked from public, anon and authenticated again. The callers are security definer, so they are unaffected. Residual, by design from before: an admin with **no** verified factor still passes (`return true`). Enrol TOTP on the admin account before M0 data accumulates. |
| 6 Meta's own data | **Resolved** | The new "Our ads" paragraph covers Meta's own record of the click, the in-app browser, and the advice to use your usual browser. "Our pages send Meta nothing: there is no Meta pixel or code on them" is true for the code: no Meta domain in the diff or the CSP, and the short-version line is unchanged. |
| 7 Browser wording | **Resolved** | "our code doesn't save them in your browser's storage (like any link, they stay in the address bar and your browser history)". This is true: no storage key, `sw.js` caches pages without the query, and `keptTags()` and the redirect URLs only keep them in the address. |
| 8 30-day line | **Correctly omitted** | `run_retention()` deletes only `consent_status in ('pending','incomplete')` after 30 days. `purge_unfinished_signups()` deletes only `incomplete`, no birth year, after 1 day. An unconfirmed adult (`not_required`, `email_confirmed_at` null) is removed only by the 24-month inactivity rule. See R1. |
| Write-once window 1 hour | **Fine, privacy-enhancing** | SQL and mock both use 1 hour. The account function comment is updated. Not stated in the notice, and it doesn't need to be. |

### R1. Unconfirmed adult accounts (owner decision; fix soon, not a blocker for M0)
- Rule: storage limitation and data minimisation (GDPR Art. 5(1)(c) and (e), https://gdpr-info.eu/art-5-gdpr/; DPDP s.8(7), https://www.meity.gov.in/data-protection-framework).
- Where: `run_retention()` (20261117000001_payments.sql, about lines 329 to 358). An email/password sign-up that is never confirmed keeps its email, birth year, country, grade and time zone, and since M0 its tags until day 90, for up to 24 months. The email may belong to someone else (a typo, or a bot using a real person's address).
- Risk: holding data for 24 months for an account that never started, and possibly a third party's email address. This predates M0. M0 doesn't make it worse beyond 90 days, because the tags are cleared regardless.
- Suggested fix (owner to choose the period): add to `run_retention()` a delete of `auth.users` where `email_confirmed_at is null`, `created_at < now() - interval '30 days'` (or 7 or 14), and `not has_paid_plan`. A paid plan needs an account, so it should never match. Then add the notice line ("Accounts whose email address is never confirmed: deleted after **N days**"). Removing data sooner is privacy-enhancing, so the code can ship before the notice line. Put the line in the next notice version.
- Also: `supabase/README.md` lines about 727 and 770 say "unconfirmed accounts are deleted after 30 days". That means parental-consent pending/incomplete accounts, not unconfirmed email addresses. Reword it ("accounts still waiting for a parent's consent") so nobody copies it into the notice later.

### R2. Dashboard: confirmed sign-ups (recommend; data quality, not privacy)
- Yes, count confirmed accounts as sign-ups, or show "sign-ups (confirmed)" beside the total. Otherwise bots and mistyped addresses inflate an ad's numbers. The day-14 spend decision rests on these figures, and an inflated "sign-up" figure in the owner's own decision-making isn't an advertising claim, but it shouldn't be quoted anywhere public.
- Implementation: join `auth.users` in the `acc` CTE (`u.email_confirmed_at is not null`). Google sign-ups are confirmed when created. Owner: check whether "Confirm email" is turned on in Supabase Auth for the project. If it's off, `email_confirmed_at` is set at once and the filter does nothing.
- Correction to my first report, finding 9: `admin_acquisition_stats()`'s `acc` CTE doesn't filter on `consent_status = 'not_required'`. Only `save_acquisition()` does. That's harmless (minors are excluded by `is_minor_year`, and tags can only exist on `not_required` profiles), but add the filter if the CTE is touched for R2.

### R3. Tags in auth redirect URLs (note; nothing blocking)
Checked `acqQuery()` on `signInWithOtp.emailRedirectTo` and `signInWithOAuth.redirectTo`, and `keptTags()` on the two `location.replace` restarts:
- **Host:** `siteUrl()` is the site's own folder or SITE_URL. Only the query is added, built with URLSearchParams (encoded, each value at most 100 characters). There's no new redirect target and no open redirect. If the Supabase redirect allow-list doesn't accept a query on the site URL (for example `https://examstdy.com/**`), Auth falls back to the Site URL and the tags are lost. That's harmless for privacy. Tester to confirm.
- **Google:** Supabase Auth (current `supabase/auth` `internal/api/external.go`) sends Google a flow-state UUID as `state` and keeps `redirect_to` server-side in `auth.flow_state.referrer`. So Google doesn't receive the tags. The navigation from index.html sends only the origin as Referer (browser default; index.html has no explicit Referrer-Policy). Owner: confirm the hosted Auth version behaves the same (older GoTrue put the referrer inside a JWT state).
- **Our processors:** the tags now also sit (a) in `auth.flow_state` rows, (b) in Supabase's API/auth request logs, which record the `/authorize?...redirect_to=` query and the email link's `/verify?...redirect_to=`, and (c) for email-link sign-ins, in the email body: our email processor and the person's own mailbox. All of these are campaign-level values, not unique to a person, and held by processors already disclosed. "Aren't shared with Meta or anyone else" still reads correctly, because processor handling isn't sharing. Optional wording at the next notice change: "during sign-in they also pass through our sign-in and email providers". Severity: note.
- **Opt-outs:** `acqQuery()` respects `declined()`, so a DNT/GPC user's redirect URL carries no tags. `keptTags()` keeps any `utm_*` key that was already in the address bar, but only there. Nothing is saved or sent.
- **Existing users:** an email link or Google sign-in by an existing account also carries the tags, but `save_acquisition()` refuses them (write once, profile older than 1 hour). Fine.

### Tester checks (carry over)
1. After a real email sign-up and a Google sign-up: `auth.users.raw_user_meta_data` and `auth.audit_log_entries` have no `acq_` keys.
2. With GPC or DNT on, or "Don't count my visits" set: no `acq_*` in the sign-up body, no `acquisition` call, no tags in `redirect_to`.
3. The Google redirect returns to `/?utm_...#access_token=...`, and the profile is tagged after the birth year. The redirect allow-list accepts the query.
4. `purge_acquisition()` clears a profile created more than 90 days ago and leaves a newer one alone. The cron job is listed in `cron.job`.
5. An admin call with claims that have no `aal`, for an admin with a verified factor, is refused.

### Open questions (updated)
- Questions 1 to 4 of the first report are still open (DPDP bundled consent; ePrivacy Art. 5(3); Render log retention; whether the AI agents or the digest read the admin stats).
- Question 5: answered by implementation (90 days). Owner to confirm.
- New: the purge period for unconfirmed adult accounts (R1), and whether the dashboard should count confirmed accounts only (R2).
- New: is "Confirm email" turned on in Supabase Auth, and does the hosted Auth keep `redirect_to` out of the OAuth `state` (R3)?

## Recheck 2 (round 3) 2026-11-18

Reviewer: satprep-compliance-reviewer (risk review, not legal advice).
Scope: `git diff 81e993e origin/m0-acquisition`: 3a44adb (privacy.html, one row) and 3b86d75 (backend.js `returnBase()`/`returnUrl()`, admin.js/html, migration `20261119000002_acquisition.sql` (confirmed column, `consent_status` filter, `admin_session_ok()`, content-report admin functions and policies), supabase/README.md, sw.js and cache-busters, tests). Context read: `core/exam-router.js` (`parse`, `hasPath`, `pathFor`), account.js age gate, config.js `minorAccounts`, consent.js notice version. Read from git objects only; nothing checked out. I did not run the tests.

### Verdict: PASS (CLEAR WITH NOTES)

The notice row is accurate, and on Google it errs towards saying more than happens. The return-address change adds no open redirect and nothing new reaches any party not already disclosed. R2 is done. My earlier findings don't regress. The deploy order is unchanged: notice 2026-11-e live first, then the migration, then the `account` function. The notice is still unshown version -e, so the extra sentence needs no version bump.

### Notice (3a44adb)
- **Whitelist sentence:** matches `acq_source_clean()`/`acqClean()` (fb/facebook and ig/instagram only) and `acqTag()` (`^[a-z0-9-]{1,40}$`). "Short" is fair for 40 characters. The code also drops values with 7 or more digits in a row. The notice doesn't mention that, but it only means less is kept, so the notice still holds. Accurate.
- **Pass-through sentence:** Supabase gets the tags in the `/authorize` and `/verify` `redirect_to` and in `auth.flow_state`. Resend gets them because Supabase Auth's SMTP goes to `smtp.resend.com` (README section 4), and the sign-up confirmation now carries them too. Both are already listed as processors (privacy.html line 108). On "Google during a Google sign-in": per my R3, hosted Auth keeps `redirect_to` server-side and sends Google only a flow-state ID, so Google probably doesn't receive the tags. Saying it might is over-disclosure, which is acceptable and safer than the reverse while the hosted-Auth behaviour is unconfirmed (open question below). No change needed.
- "Aren't shared with Meta or anyone else" still reads correctly beside it: these are processors acting for us. No Meta domain was added.

### Return addresses (3b86d75): open redirect and privacy
- **Host is fixed:** `new URL(path, siteUrl())`. `path` comes only from `pathFor(id, lang)`, where `id` must pass `hasPath()` against the offered catalogue (aliases resolve to their canonical ID) and `lang` must be in `LANGS` (hi, mr). Nothing from the visitor's address is copied into the path. An unknown or root path gives the root. sat and gre have no path (NO_PATH), so they go to the root, which keeps compliance F1 (no SAT in a path). The query is `acqQuery()` only: URLSearchParams-encoded, each value at most 100 characters, and empty when `declined()` (DNT/GPC/opt-out) or when track.js is missing. Not an open redirect.
- **New data in links:** the exam path, which is already on the profile, and the campaign tags in the sign-up confirmation email, which before carried only the root. Both are disclosed (see above).
- **Minors:** `minorAccounts` is false in both configs and the account form refuses under-18s, so no minor's confirmation link carries tags today. Note for when minor accounts are switched on: `signUp` and `resendVerification` build `returnUrl()` without checking the birth year, so a teen's (or a parent-flow) confirmation link would carry the campaign tags through Supabase and Resend. The server would still refuse to save them. Suggested: when `C.isUnder18(birthYear)`, use `returnBase()` with no tags, and drop the `acq_*` metadata as well. Severity: note, and a gate item for the minor-accounts release.
- The mock `authLink` is test-only.

### R2 and the gate
- **R2 done:** `acc` joins `auth.users`, so `confirmed` = `email_confirmed_at` is not null. It adds `consent_status = 'not_required'` (my correction to finding 9), and the dashboard text says to judge an ad on Confirmed. Nothing personal is added: totals per tag only, admin-gated, and `admin_require()` is unchanged.
- **`admin_session_ok()`:** it returns `is_content_admin() and admin_aal_ok()`, and the coalesce means it never returns null. It is granted to authenticated, which only tells callers whether they themselves are an admin in an accepted session. `admin_content_reports()`, `admin_set_report_status()` and both `content_reports_admin_*` policies now need the two-step session. This is a tightening, with no new data exposed. The residual from before still holds: an admin with no verified factor passes. Enrol TOTP before M0 data builds up.
- **Earlier findings 1 to 7:** no regressions. The tags still aren't saved in the browser, the opt-outs still fail closed, the 90-day purge and the export are unchanged, and the untagged rows still give `activated` null.

### Owner dashboard actions (Supabase, production project)
1. **Authentication → URL Configuration → Site URL:** `https://examstdy.com/`.
2. **Redirect URLs:** add `https://examstdy.com/**`. It covers only our own host, so it is fine. Also **remove any `http://localhost:5500/**` and `http://127.0.0.1:5500/**` entries from the production project** if they were copied there (README lists them for local dev). Otherwise a crafted sign-in link could send a production session token to a local server on the victim's machine. Note, low.
3. **Providers → Email → Confirm email: on.** Without it, `email_confirmed_at` is set at once and the Confirmed column (R2) means nothing. README already says it must stay on for the parent flow.
4. Tester, after the above: an email sign-up on `/upsc-pre/?utm_source=ig&utm_campaign=x` confirms back to `https://examstdy.com/upsc-pre/?utm_source=ig&utm_campaign=x`. With GPC on, it confirms to the same path with no query. On `/sat/` (or the root) it confirms to the root.

### Open questions (updated)
- Still open: questions 1 to 4 of the first report, R1 (purge period for unconfirmed adult accounts, and the README wording), and whether the hosted Auth keeps `redirect_to` out of the OAuth `state` (R3). If it does, the notice's "and Google" could later be dropped, but it is fine to keep.
- New, for the minor-accounts release: strip tags from under-18 confirmation links (above).
