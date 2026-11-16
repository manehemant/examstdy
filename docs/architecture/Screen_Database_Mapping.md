# Screen to Database Mapping

Part 3 of 8. This document covers Phase 4 (database operations per user action, checked against the source) and Phase 7 (the screen-to-database traceability matrix). Proposed table names are defined in [Existing_vs_Proposed_Database_Mapping](Existing_vs_Proposed_Database_Mapping.md) and drawn in [Database_ERD](Database_ERD.md).

Operation codes: **S** SELECT, **I** INSERT, **U** UPDATE, **D** DELETE, **UP** UPSERT, **RPC**, **EF** Edge Function, **LS** localStorage only, **ST** static file.

## 1. The example lifecycle, checked against the code

The request asks to verify this chain: *select exam → select subject → select topic → fetch questions → create practice session → submit answer → record question attempt → update topic performance → update dashboard statistics*.

| Step in the request | What the code actually does today | Database operation today | Proposed |
|---|---|---|---|
| Select exam | Variant only (`psat89`/`psat`/`sat`) in `sat-prep-profile.test`; no exam switch (E1.8) | none (LS, mirrored as JSONB) | S `enrolments`, `exam_variants`; U `enrolments` |
| Select subject | Section card → `startSection(section)` `script.js:751` | none | (catalogue S `exam_sections`, cached client-side) |
| Select topic | Practice dialog → `savePractice()` :682 → `sat-prep-practice` | none (LS → JSONB) | U `user_settings` or keep as JSONB preference |
| Fetch questions | `ensureSections()` :189 → `LOADER.ensureChunks()` → GET `data/v4/*.json` | **ST** (no DB) | ST (unchanged), optionally signed URLs for paid packs |
| Create practice session | **Not done.** `beginSet()` :908 resets in-memory state | **none** | I `practice_sessions` (client UUID) |
| Submit answer | `handleSubmit()` :1350 | none | — |
| Record question attempt | **Not done.** `answerHistory` in memory only | **none** | I `question_attempts` (batched at set end, or live) |
| Update topic performance | `recordAnswers()` :4425 → `sat-prep-stats.topics[t] {n, c, r}` | none (LS → JSONB `progress`) | UP `student_topic_performance` (same transaction as the attempts) |
| Update mistakes / SRS | `updateReview()` :2033 → `sat-prep-mistakes` | none (LS → JSONB) | UP `review_items` |
| Update dashboard statistics | `sat-prep-daily`, `-activity`, `-badges`, `-plan`, `-scores`, `-level` | none (LS → JSONB) | UP `daily_activity`, `daily_section_activity`, `user_badges`, `study_plan_days`, `skill_levels`; I `score_estimates` |
| (eventually) | `sync.js` uploads every changed key | **RPC `save_progress`** ×N keys (+ `_digest`) | **RPC `record_practice_session`** (one call, one transaction) |

**Conclusion:** today, the only database operation in the whole practice workflow is the deferred, per-key JSONB upsert done by `sync.js`. Sessions and attempts don't exist as entities.

## 2. Operation mapping per user action (current)

| # | User action | Function | Current storage effect | Current DB operations | Auth | RLS / guard |
|---|---|---|---|---|---|---|
| 1 | Sign up | `backend.signUp` | — | Auth I `auth.users`; trigger I `profiles` | anon | triggers (definer) |
| 2 | Sign in (any method) | `backend.signIn*`, `currentUser` | `satprep:sb-auth`, `satprep:account` | S `profiles`, `parent_contacts`, `consents` | JWT | `*_read_own` |
| 3 | Complete profile | `completeProfile` | — | **RPC** `complete_profile` (U `profiles`, U `auth.users`) | JWT | definer, `auth.uid()` |
| 4 | Request parent consent | `requestConsent` | — | **EF** `account` → S `profiles`, S count `consents`, I `consents`, (D on mail failure), U `auth.users` metadata | JWT | service role |
| 5 | Parent confirms (email plus) | `confirm.html` | sessionStorage | **EF** `links` → RPC `link_state`, `open_link` (I `link_tokens` session), RPC `confirm_consent` (U `consents`, U `profiles`, UP `parent_contacts`, I `consent_records`) | token → session | service role |
| 6 | Parent confirms (card) | `confirm.html` | sessionStorage | **EF** `links` U `consents.card_session_id`; **EF** `stripe-webhook` RPC `confirm_consent`, UP/D `card_refunds` | Stripe signature | service role |
| 7 | Onboarding goal | `onboardForm` submit | LS `sat-prep-profile` | later RPC `save_progress` | JWT (sync) | `can_sync` |
| 8 | Open dashboard | `renderLanding` | LS reads | none | — | — |
| 9 | Change practice options | `savePractice` | LS `sat-prep-practice` | later RPC `save_progress` | JWT | `can_sync` |
| 10 | Start practice set | `startSection` → `saveSeen` | LS `sat-prep-seen` | ST GET chunk; later RPC `save_progress` | — / JWT | — |
| 11 | Submit answer | `handleSubmit` | LS stats, daily, activity, mistakes, badges | later RPC `save_progress` ×(2-6) | JWT | `can_sync`, key allowlist |
| 12 | Use hint | `showHint` | memory `st.hinted`, then `stats.hints` | later RPC | JWT | — |
| 13 | Flag / strike (practice) | `toggleFlag`, `toggleStrike` | memory only | none | — | — |
| 14 | Finish set | `showResults` | LS scores, level, stats, plan | later RPC ×4 | JWT | — |
| 15 | Review weak spots | `startDueReview`, `startBankReview` | LS mistakes | later RPC | JWT | — |
| 16 | Start / resume / discard full test | `startFullTest`, `resumeFullTest` | LS `sat-prep-fulltest` | later RPC | JWT | — |
| 17 | Answer within a module | `selectOption`, `saveTestProgress` | LS `sat-prep-fulltest` (every second) | later RPC (lww; frequent) | JWT | — |
| 18 | Submit module | `submitModule` | LS fulltest | later RPC | JWT | — |
| 19 | Finish full test | `finishFullTest` | LS tests, mistakes, stats, daily, activity, badges | later RPC ×6 | JWT | — |
| 20 | View past test | `showTestReport(entry)` | LS read | none | — | — |
| 21 | Set daily goal / study days | goal dialog | LS `sat-prep-goal` | later RPC | JWT | — |
| 22 | Settings: test, date, target, grade | settings submit | LS `sat-prep-profile` | later RPC | JWT | — |
| 23 | Settings: theme, text size | settings change | LS `sat-prep-settings` | later RPC | JWT | — |
| 24 | Timezone | `setTimezone` | — | U `profiles.timezone` | JWT | column grant + `profiles_update_own` |
| 25 | Report switch | `setReportEnabled` | — | U `profiles.report_enabled` | JWT | same |
| 26 | Add / remove contacts | `saveContacts` | — | **EF** `account` set-contacts → S/D/I `parent_contacts`, I `link_tokens` | JWT | service role; triggers `contacts_limit`, `keep_parent_contact` |
| 27 | Contact confirms / unsubscribes | `confirm.html` | — | **EF** `links` U `parent_contacts` | token | service role |
| 28 | Parent approves / declines / removes / manages | `confirm.html` | — | **EF** `links` U/D `parent_contacts`, RPC `parent_manage` (U `profiles.share_allowed`, U `consent_records`) | token → session | service role |
| 29 | Parent withdraws consent | `confirm.html` revoke | — | **EF** `links` RPC `record_consent_withdrawn`, Auth D user → cascade | token → session | service role |
| 30 | Sync now / background sync | `sync.js run` | `satprep:sync:<uid>` | S `progress` (since), **RPC** `save_progress` ×dirty keys, + `_digest` | JWT | RLS `progress_read_own`; RPC checks consent, key, size, rev |
| 31 | Export data | `exportMyData` | download | S `profiles`, `progress`, `parent_contacts`, `consents`, `report_log` | JWT | `*_read_own` |
| 32 | Delete account | `deleteMyAccount` | clears LS | **EF** `account` → Auth D user → cascade D all per-student tables; trigger U `consent_records` | JWT | service role |
| 33 | Sign out | `signOut` | removes synced LS keys, stash | Auth sign-out (local scope) | — | — |
| 34 | Daily report (cron) | `daily-report` | — | S `profiles` (paged), S `parent_contacts`, S `progress._digest`, Auth S user, I/U `report_log`, I `link_tokens`, S/U `consents`, S/U/D `card_refunds` | cron secret | service role |
| 35 | Retention (cron) | `run_retention()` | — | D `report_log`, `link_requests`, `link_tokens`, `parent_contacts`, `auth.users` | pg_cron | definer |
| 36 | Enrolments | `loadEnrolments`, `setEnrolment` | — | RPC `my_enrolments`, `set_enrolment` — **no UI calls them** | JWT | definer |

## 3. Traceability matrix (current → proposed)

`progress[key]` means the JSONB mirror row in `public.progress` with that key.

| Screen | Feature | User action | Current storage | Current table | Proposed table(s) | Operation (proposed) | Relationships |
|---|---|---|---|---|---|---|---|
| A-03 Sign up | Registration | Submit form | Auth + trigger | `auth.users`, `profiles` | `auth.users`, `profiles` (unchanged) | I (Auth), trigger I | `profiles.id` 1:1 `auth.users.id` |
| A-02 Sign in | Login | Password / Google / link | `satprep:sb-auth` | `auth.users`; S `profiles`, `parent_contacts`, `consents` | unchanged | S | — |
| A-04 Complete | Profile | Birth year, country, grade | — | `profiles` via RPC | `profiles` (grade becomes canonical) | RPC | — |
| A-05/06 Consent | Consent | Ask parent, wait | — | `consents`, `auth.users` metadata | `consents` (unchanged); drop `parent_email` from metadata | EF I; S poll | `consents.user_id` → `profiles` |
| C-01/02 Consent page | Consent | Confirm, card check | sessionStorage | `consents`, `profiles`, `parent_contacts`, `consent_records`, `link_tokens`, `card_refunds` | unchanged | EF RPC | `consent_records` deliberately unlinked |
| P-01 Onboarding | Goal | Test, date, target, grade | LS `sat-prep-profile` | `progress[sat-prep-profile]` | `enrolments` (variant, exam_date, target), `profiles.grade` | RPC `set_enrolment`, U `profiles` | `enrolments` → `packs`, `exam_variants` |
| P-02a Banner | Consent / sync state | View | `satprep:account` | `profiles`, `consents` | unchanged | S | — |
| P-02b Report sign | Reports | View | `satprep:account` | `parent_contacts` | unchanged | S | — |
| P-02c Grade prompt | Profile | Pick grade / accept level | LS `sat-prep-profile`, `sat-prep-level` | `progress[…]` | `profiles.grade`, `skill_levels` | U, UP | `skill_levels` → `profiles`, `packs` |
| P-02d Today | Goal ring, streak | View | LS daily, goal, study-time, stats | `progress[…]` | `daily_activity`, `study_goals`, `study_goal_schedules`, `student_progress_summary` | S (view) | per user, per day |
| P-02e Goal card | Countdown | View | LS profile | `progress[sat-prep-profile]` | `enrolments` | S | — |
| P-02f Study timer | Time on task | Timer ticks | LS `sat-prep-study-time` | `progress[…]` | `daily_activity.study_seconds` | UP (max) | — |
| P-02g Plan | Study planner | View, start task, done | LS `sat-prep-plan` | `progress[sat-prep-plan]` | `study_plan_days` | UP | → `practice_sessions.plan_task_id` (soft link) |
| P-02h Practice cards | Subject / section | Start | — | none | `practice_sessions` | I | → `packs`, `exam_sections` |
| D-01 Practice options | Topic selection | Save options | LS `sat-prep-practice` | `progress[…]` | `user_settings.practice` (JSONB) | UP | — |
| P-02i Full test card | Mock exam | Start / resume / discard / past | LS fulltest, tests | `progress[…]` | `test_attempts`, `test_modules`, `score_estimates` | I / U (status) / S | `test_attempts` 1:N `test_modules` |
| P-02j Chart | Analytics | View | LS scores, tests | `progress[…]` | `score_estimates` (+ legacy rows) | S | → `practice_sessions` or `test_attempts` |
| P-02k Weak spots | Mistake bank, SRS | View, review due, review topic | LS mistakes | `progress[sat-prep-mistakes]` | `review_items` | S, UP | → `questions`, `profiles` |
| P-03 Loading | Content | Fetch chunk | Cache Storage | — (static) | static (+ optional `content_releases`) | ST | — |
| P-04 Quiz | Practice | Select, submit | memory; LS seen | `progress[sat-prep-seen]` | `question_attempts` (seen derived) | I | → `practice_sessions`, `questions` |
| P-04 Quiz | Hints | Show hint | memory → stats.hints | `progress[sat-prep-stats]` | `question_attempts.hinted` | I | — |
| P-04 Quiz | Flag, strike | Toggle | memory | none | `question_attempts.flagged` (strike stays memory) | I | — |
| P-04b Feedback | Explanation | View | static content | — | static | ST | — |
| P-04 / handleSubmit | Topic performance | (implicit) | LS stats.topics | `progress[sat-prep-stats]` | `student_topic_performance` | UP | → `topics` |
| P-04 / handleSubmit | Daily counters | (implicit) | LS daily, activity | `progress[…]` | `daily_activity`, `daily_section_activity` | UP | — |
| P-04 / handleSubmit | Badges | (implicit) | LS badges | `progress[sat-prep-badges]` | `user_badges` | I (once) | — |
| P-05 Results | Set results | View | memory, LS scores, level | `progress[…]` | `practice_sessions` (U finished), `score_estimates`, `skill_levels` | U, I, UP | session 1:N attempts |
| P-06..P-09 Test modules | Adaptive test | Answer, submit module, break | LS fulltest | `progress[sat-prep-fulltest]` | `test_attempts.resume_state` (in progress), `test_modules`, `question_attempts` | U (throttled), I | module 1:N attempts |
| P-10 Test report | Results | View | LS tests | `progress[sat-prep-tests]` | `test_attempts`, `test_modules`, `question_attempts`, `score_estimates` | S | — |
| D-02 Settings | Profile, theme | Save | LS profile, settings | `progress[…]` | `enrolments`, `profiles.grade`, `user_settings` | U | — |
| D-02a Account | Timezone, report switch | Toggle | — | `profiles` | unchanged | U | — |
| D-02a Account | Tutor management | Add / remove | — | `parent_contacts`, `link_tokens` | unchanged | EF | contacts → `profiles` |
| D-02a Account | Export | Download | — | 5 tables | + all new per-student tables | S | — |
| D-03 Delete | Deletion | Confirm | — | cascade | cascade (all new tables `on delete cascade`) | EF D | — |
| D-04 Goal dialog | Daily goal | Save | LS goal | `progress[sat-prep-goal]` | `study_goals`, `study_goal_schedules` | UP, I | — |
| D-05 Badges | Badges | View | LS badges | `progress[…]` | `user_badges` | S | — |
| D-06/07/08 Tools | Calculator, reference, layout | Use | LS layout (device) | none | none (stays device-only) | — | — |
| C-03..C-09 Parent pages | Contacts, manage, withdraw | Buttons | sessionStorage | `parent_contacts`, `profiles`, `consent_records`, `link_tokens` | unchanged | EF | — |
| (server) Daily report | Parent reporting | Hourly | — | `progress[_digest]`, `report_log` | view `v_report_day` over `daily_activity`, `daily_section_activity`, `score_estimates`; `report_log` | S, I/U | `report_log` → `parent_contacts` |
| (planned) Pack switcher | Exam selection | Choose exam | — | `enrolments` (unused) | `enrolments`, `exam_variants` | RPC | — |
| (planned) Payments | Subscription | Buy | — | `entitlements` (unused) | `plans`, `payments`, `subscriptions`, `entitlements` | EF (webhook) | entitlement → plan, payment |

## 4. Findings from the matrix

### Features with no database persistence
- **Practice sets and per-question answers:** `answerHistory` and `sessionStats` are in memory only. This is the largest gap.
- Practice flags and strike-outs (memory only).
- Time spent per question (not measured in practice; tests keep only `usedMs` per module).
- Session insights (`renderInsights`), recomputed and discarded.
- Device layout and calculator state (`sat-prep-layout`, device only by design).

### Workflows that rely entirely on localStorage (the database holds only an opaque mirror)
Onboarding goal, practice options, practice, results, weak spots and SRS, full tests, chart, plan, goal and streaks, badges, skill level, settings. Every one of these is stored in `public.progress` as **one JSONB document per key**, which the server can't query except in `daily-report` (via the client-built `_digest`).

### Tables with no UI workflow (unused or only indirectly used)
- `enrolments`: RPCs exist; no caller (`backend.js` comment, E1.8).
- `entitlements`: no writer or reader at all.
- `packs`, `banks`: used only by `progress_key_ok()` to validate `xp.*` keys; no UI reads them.
- `profiles.locale`, `profiles.active_pack`: always null.
- `profiles.grade`: written at sign-up; the app reads it once (`applyGrade()`) and from then on uses `sat-prep-profile.grade`.
- `consent_ages`: grants allow the client to read it, but `consent.js` carries its own copy. SQL is generated from `consent.js`, so the table is a server-side copy.

### Missing persistence for important student activity
1. Attempt-level history (question, response, correctness, time, hint, session).
2. Practice session records (what was practised, when, which options, which score).
3. History beyond the caps: tests (20), daily (400 days), plan log (60 days), seen (3000 per section), topic recent window (20). Older data is dropped by design.
4. Students waiting for consent: everything stays on the device until a parent confirms. If the device is lost or cleared, the data is gone (intended by the consent rules, but worth stating).
