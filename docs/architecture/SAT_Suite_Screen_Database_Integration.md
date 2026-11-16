# SAT Suite Screen-to-Database Integration Mapping

| | |
|---|---|
| Status | **Proposal. Awaiting approval. Nothing here is implemented beyond what the "Today" columns cite.** |
| Companion | [SAT_Suite_Implementation_Roadmap.md](SAT_Suite_Implementation_Roadmap.md): item IDs (E-, A-, S-, P-, B-, T-) and decisions D-1 to D-7 refer to it |
| Source of screens | The actual markup and code: `index.html`, `account.js`, `script.js`, `backend.js`, `sync.js`, `confirm.html`. Screen IDs follow [Application_Screen_Inventory.md](Application_Screen_Inventory.md). **No new screen is introduced.** |

How to read the tables:

- **Today** is what the code does now, against Supabase when it's configured (`createSupabase()`) and against IndexedDB under the mock (`createMock()`). Both implement the same interface.
- **Launch** is the proposed source after approval. "Unchanged" means no work.
- `progress[k]` means the row with key `k` in `public.progress`, written by `save_progress()` and read by `loadProgress()` through the `sync.js` engine.

---

## 1. Data path, today and at launch

```
            ┌──────────── device ────────────┐                 ┌────────── Supabase ──────────┐
 UI ──reads──► localStorage sat-prep-* keys ◄─┼── sync.js ──────┼─► progress (JSONB per key)    │  today
 (render*)    ▲ written by script.js           │   merge3()      │   _digest → daily-report      │
              │                                │                 │                               │
              └── device outbox (new) ─────────┼── flush ───────►┼─► exam_enrolments  (S-3..S-6) │  launch
                  enrolment changes,           │   idempotent    │   practice_sessions (P-3..P-5)│  (additive)
                  finished sessions            │   RPCs          │   session_answers  (P-6, D-5) │
 auth panels ──── backend.js ──────────────────┼─────────────────┼─► auth.users → profiles       │  today
                                               │                 │   (handle_new_user trigger)   │
```

The dashboard keeps reading localStorage (D-6), and nothing about rendering changes. The new rows are written next to the existing sync, never in place of it.

---

## 2. Authentication screens (`#authScreen`, `account.js`)

| Panel | Action (code) | Today | Launch |
|---|---|---|---|
| `signup` A-03 | Submit → `backend.signUp()` `account.js:323` | `auth.signUp`. Metadata (birth year, country, grade, timezone, parent email) is copied to `profiles` by `handle_new_user()`. `strip_auth_profile()` keeps only allowlisted metadata keys (it drops, for example, a Google name or avatar) | Unchanged. Needs E-2 and E-4 |
| `check-email` A-07 | Resend → `resendVerification()` `account.js:283` | `auth.resend({type:"signup"})` | Unchanged |
| `signin` A-02 | Password → `signInWithPassword()` `:304`; magic link `:265`; Google `:258` | `auth.signInWithPassword` / `signInWithOtp` / `signInWithOAuth` | Unchanged. Google needs E-3 |
| `complete` A-04 | Submit → `completeProfile()` `:340` | RPC `complete_profile()` → `profiles` (birth year, country, grade, timezone, consent status) | Unchanged |
| `consent` A-05, `consent-sent` A-06 | `requestConsent()` `:355`, `watchConsent()` polls `currentUser()` | Edge `account` `request-consent` → `consents`, `link_tokens`, email; status from `profiles.consent_status` | **Unchanged (parental consent preserved)** |
| `forgot` A-08 | `requestPasswordReset()` `:368` | `auth.resetPasswordForEmail` | Unchanged |
| `reset` A-09 | `updatePassword()` `:380`, shown when `backend.recovery` | `auth.updateUser({password})` | Unchanged |
| `loading` A-01 | `resolve()` → `currentUser()` | `profiles`, `parent_contacts`, latest `consents` row (`backend.js` `currentUser`) | Also reads `my_exam_enrolments()` once (S-4), cached in memory |
| (any) sign-out | `signOut()` `account.js:740` | `auth.signOut({scope:"local"})`; the device puts progress aside | Unchanged. The new outbox keys are put aside with progress |
| `google-mock`, mock inbox | mock only | IndexedDB | Unchanged (mock preserved) |

---

## 3. Onboarding and settings (exam selection and preferences)

| Screen / element | Code | Local key | Today (server) | Launch (server) |
|---|---|---|---|---|
| P-01 onboarding: test `#onboardTest`, grade, date, target | `onboardForm` submit `script.js:4325` → `saveProfile()` `:4104` | `sat-prep-profile` `{test, testDate, targetScore, grade, gradeAsked, onboarded}` | `progress['sat-prep-profile']` (last write wins) | Unchanged, **plus** `set_exam_enrolment(exam, date, target, make_active ⇒ true)` via the outbox (S-3). The test value maps to an exam as in roadmap 5.2 |
| `#onboardTest` / `#settingsTest` options | `index.html:224-226`, `:803`; filled by `script.js:4140-4195` | — | — | If D-1 (a): 4 options; `psat10` added to `pack.json` `variants` (S-2). Option text only |
| D-02 Settings: test, date, target, grade | `settingsForm` change `:4045`, submit `:4053` → `saveSettings()` `:3993`, `saveProfile()` | `sat-prep-profile`, `sat-prep-settings` | `progress` rows | Changing the test fills date and target from that exam's `exam_enrolments` row when one exists (S-4). Saving calls `set_exam_enrolment` (S-3). The previous exam stays enrolled |
| D-02 Settings: theme, text size | `saveSettings()` | `sat-prep-settings` | `progress['sat-prep-settings']` | Unchanged |
| D-04 daily goal and study days | `goalForm` submit → `saveGoal()` `:4421` | `sat-prep-goal` | `progress['sat-prep-goal']` | Unchanged |
| D-01 practice options | `savePractice()` `:682` | `sat-prep-practice` | `progress['sat-prep-practice']` | Unchanged |
| P-02c grade prompt and level offer | `renderGradePrompt()`, click handler | `sat-prep-profile`, `sat-prep-level` | `progress` rows | Unchanged. If the student accepts a suggested test, the same S-3 call applies |
| Timezone | `enterApp()` → `setTimezone()` `account.js:585` | — | `profiles.timezone` | Unchanged |
| Interface language | `setLocale()` (no caller yet) | — | `profiles.locale` | Unchanged (not in launch scope) |

**Active exam:** today the active exam is `sat-prep-profile.test`, one value per account. At launch it's mirrored in `profiles.active_exam_id`, set by `set_exam_enrolment(... make_active)`. If the two disagree (an offline change not yet flushed), the device value wins and the outbox corrects the server.

---

## 4. Dashboard (`#landing`, P-02): component by component

Every component below is rendered on the device. "Server source" is where the data comes from on a new device or after sign-in: the `progress` row that `sync.js` downloads and merges into the local key before the app scripts start (`loadAppScripts()` runs after the first sync, `account.js:603`).

| # | Component (element) | Render function | Reads (local) | Written by | Server source today | Launch |
|---|---|---|---|---|---|---|
| P-02a | Account banner `#accountBanner` | `renderBanner()` `account.js:869` | user object, sync status | `account.js` | `profiles.consent_status`, `consents` | Unchanged |
| P-02b | Report sign `#reportSign` | `renderReportSign()` `account.js:830` | user contacts | — | `parent_contacts`, `profiles.report_enabled` | Unchanged |
| — | Hero badge `#heroBadge` ("PSAT 8/9 practice") | `renderTestLabels()` `script.js:4281` (`markedName()`); it also sets the chart title | `sat-prep-profile.test` | `saveProfile()` | `progress['sat-prep-profile']` | Follows the active exam (B-2). PSAT 10 shows its own name if D-1 (a) |
| P-02c | Grade prompt `#gradePrompt` | `renderGradePrompt()` | `sat-prep-profile`, `sat-prep-level` | prompt handler | `progress` rows | Unchanged |
| P-02d | Goal ring `#goalRing`, streak `#streakText`, badges `#badgesBtn` | `renderToday()` `:4794` | `sat-prep-daily`, `sat-prep-goal`, `sat-prep-stats`, `sat-prep-badges` | `recordAnswers()` `:4425`, `recordSetFinished()` `:4468` | `progress` rows (daily: max per day; badges: union) | Unchanged |
| P-02e | Goal card `#goalCard`: countdown and target | `renderGoal()` `:4294` | `sat-prep-profile.testDate`, `.targetScore` | `saveProfile()` | `progress['sat-prep-profile']` | Unchanged reader. Values are kept equal to the active `exam_enrolments` row (S-3, S-4) |
| P-02f | Study timer `#studyTimerValue` | `todayStudySeconds()`, `startStudyDisplayLoop()` | `sat-prep-study-time` | timer loop | `progress['sat-prep-study-time']` (max per day) | Unchanged |
| P-02g | Today's plan `#todayCard`, `#planTasks`, week view | `planState()` `:4692` → `COACH.buildPlan`, `COACH.weekView` | `sat-prep-plan`, `-goal`, `-profile`, `-stats`, `-tests` | `markPlanTaskDone()`, `startPlanTask()` | `progress` rows | Unchanged. Plan sets also produce a `practice_sessions` row with `mode = 'plan'` (P-4) |
| P-02h | Section cards and skill level `#skillLevel` | `renderSetupSummaries()`, `renderSkillLevel()` `:4616` | `sat-prep-practice`, `-level`, `-scores`, `-tests`, `-plan` | `savePractice()`, `recordLevelSets()` `:4591` | `progress` rows | Unchanged |
| P-02i | Full test card `#fullTest`, resume `#ftResume`, history `#ftHistory` | `renderFullTestCard()` `:2879` | `sat-prep-fulltest` (in progress), `sat-prep-tests` (last 20, each with its `test`) | `saveTestProgress()`, `finishFullTest()` | `progress['sat-prep-fulltest']` (last write wins), `progress['sat-prep-tests']` | Unchanged. Each finished test also writes a `practice_sessions` row with `mode = 'full_test'` (P-4) |
| P-02j | Progress chart `#progressChart` (title names the test) | `renderProgressChart()` `:2354` | `sat-prep-scores` (scale fractions per day), `sat-prep-tests` | `recordDailyScores()` `:2337` | `progress['sat-prep-scores']` (union per day) | Unchanged. Redrawn on the active exam's scale (already the case when the test changes, D-2) |
| P-02k | Weak spots `#mistakeBank`, due count `#mbDue`, topics | `renderMistakeBank()` `:2063` | `sat-prep-mistakes` | `updateReview()` `:2034` | `progress['sat-prep-mistakes']` (three-way merge) | Unchanged |
| — | Seen-question memory (not displayed; drives selection) | `pickRandomQuestions()` `:945` | `sat-prep-seen` (cap 3000 per section) | `saveSeen()` `:484` | `progress['sat-prep-seen']` (union, capped) | Unchanged |

**What's missing for the dashboard at launch:** nothing needs a new query to render. The launch work is keeping the active exam's date and target consistent (S-3, S-4) and adding session history rows. A relational dashboard query (revision 2's `my_dashboard(enrolment)`) is deferred (D-6).

---

## 5. Practice flow (P-04, P-05) and full test (P-06 to P-10)

| Step | Code | Local effect | Server today | Launch |
|---|---|---|---|---|
| Start set (quick start or dialog) | `startSection()` `:751` → `practicePool()` → `pickPracticeSet()` `:969` (`pickByLevel` `:989` or `pickRandomQuestions` `:945`) → `beginSet()` | `currentQuestions` (memory); `sat-prep-seen` updated at pick time | via `progress['sat-prep-seen']` | Unchanged selection. If D-4 (a): `sat-prep-practice-set` (device only) saved with the picked IDs and a new session UUID (P-2) |
| Answer | `handleSubmit()` `:1350` | `sat-prep-stats`, `-activity`, `-daily` (`recordAnswers`); `sat-prep-mistakes` (`updateReview`); `answerHistory` (memory) | `progress` rows | Unchanged. If D-4 (a): the saved set records the answer |
| Leave mid-set | leave handler `:580-592` | the set is discarded | — | If D-4 (a): the set is kept for resume; resuming restores the **same IDs and order** |
| Finish set | `showResults()` `:1696` → `recordDailyScores()`, `recordLevelSets()`, `recordSetFinished()` | `sat-prep-scores`, `-level`, `-badges`, `-stats` | `progress` rows | Unchanged, **plus** a session summary into the outbox → `record_practice_session()` → `practice_sessions` (P-4). With D-5 approval, it also writes `session_answers` (P-6) |
| Weak-spot review sets | `startDueReview()` `:2237`, `startBankReview()` `:2146` | as above | as above | Session row with `mode = 'review'` |
| Full test: modules, break, report | `startFullTest()` `:2920`, `submitModule()` `:3290`, `finishFullTest()` `:3368` | `sat-prep-fulltest` (resume state), `sat-prep-tests` (history with IDs and results) | `progress` rows | Unchanged, plus a session row with `mode = 'full_test'` and `section = 'full'` |

**Duplicate protection:**

- Within a paper: unique by construction (selection) and, with Part C, by `unique (session_id, question_id)`.
- Across retries: `practice_sessions.id` is the client UUID with `on conflict do nothing`, and the outbox removes an entry only after the server acknowledges it.
- Local stats: the existing merge rules (`sync.js` strategies) already prevent double counting across devices.

---

## 6. Account settings (D-02a, D-03)

| Element | Code | Today | Launch |
|---|---|---|---|
| Email, provider, sync status, "Sync now" | `renderAccount()` `account.js:771`, `renderSyncStatus()` `:853` | auth session; `sync.js` status | Sync status also counts pending outbox entries |
| Report contacts (max 3) | `saveContacts()` `:889` → Edge `account` `set-contacts` | `parent_contacts`, `link_tokens`, emails | Unchanged |
| Daily report on or off | `setReportEnabled()` `:919` | `profiles.report_enabled` | Unchanged |
| Export my data | `exportData()` `:931` → `exportMyData()` | `profiles`, `progress`, `parent_contacts`, `consents`, `report_log` | **Adds** `exam_enrolments`, `practice_sessions` (and `session_answers` if enabled) (B-3) |
| Delete account | `#deleteDialog` → `deleteMyAccount()` `:970` → Edge `delete-account` | `auth.admin.deleteUser`; cascades | New tables cascade from `auth.users` (A-3) |

---

## 7. Parent and contact pages (`confirm.html`, Edge `links`)

All modes (consent, card check, approve, decline, remove, manage, unsubscribe, revoke, parent access) are **unchanged**. The only interaction with launch work: `revoke` deletes the student account, and the new tables cascade with it (covered by A-3 and T-14).

---

## 8. Database objects by screen (reverse index)

| Object | Read by | Written by |
|---|---|---|
| `auth.users`, `profiles` | `currentUser()` (all panels, banner, account section) | sign-up trigger, `complete_profile`, `setTimezone`, `setReportEnabled`, `set_exam_enrolment` (`active_exam_id`) |
| `progress` | `sync.js` `run()` on sign-in, online, visibility and timer | `sync.js` `syncKey()`, `pushDigest()` |
| `exams` *(new)* | `my_exam_enrolments()`; anon for future marketing | migration seed only |
| `exam_enrolments` *(new)* | sign-in (S-4), export | onboarding and settings via outbox → `set_exam_enrolment` |
| `practice_sessions` *(new)* | export; optional daily report (B-4) | results and full-test report via outbox → `record_practice_session` |
| `session_answers` *(new, gated)* | export | `record_practice_session` when enabled |
| `enrolments`, `packs`, `banks` | `my_enrolments()` (no UI caller) | `set_exam_enrolment` keeps the `sat` row present |
| `entitlements` | none (future `has_access`) | none until payments |
| `consents`, `parent_contacts`, `link_tokens`, `consent_records`, `report_log`, `card_refunds` | consent and parent pages, daily report | Edge Functions; **unchanged** |

---

## 9. Mock backend parity

Each new backend method is added to both `createSupabase()` and `createMock()`, so development and the existing Puppeteer suites keep working offline:

- `setExamEnrolment`
- `loadExamEnrolments`
- `recordPracticeSession`
- the export additions

The mock stores the new records in its IndexedDB `db` object, applies the same validation (consent gate, target range, idempotent session ID), and seeds `MOCK_EXAMS` from the migration (T-16 checks the mock and SQL agree, as `phase4c-unit-test.js` does today for packs and keys).
