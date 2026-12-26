# Application Screen Inventory

Part 1 of 8 of the application-to-database architecture study. Companion documents:
[Application_Data_Flow](Application_Data_Flow.md) ·
[Screen_Database_Mapping](Screen_Database_Mapping.md) ·
[Existing_vs_Proposed_Database_Mapping](Existing_vs_Proposed_Database_Mapping.md) ·
[Data_Normalization_Analysis](Data_Normalization_Analysis.md) ·
[Database_ERD](Database_ERD.md) ·
[Application_Database_Migration_Plan](Application_Database_Migration_Plan.md) ·
[Database_Architecture_Gap_Analysis](Database_Architecture_Gap_Analysis.md)

**Status:** design proposal for review. Nothing has been changed in the application or database.

## 1. Scope and method

- **Baseline:** `master` at commit `361e6b5`. Feature branches (`e18-tour`, `brand-examstdy`, `phy-fix*`, `mathin-fix2`, `production`) were not analysed. `e18-tour` holds an unmerged "dashboard tour" (E1.8), so it's listed below as planned.
- **Method:** the screens were found by reading the DOM containers in `index.html`, `confirm.html` and `privacy.html`. Each container was then traced to the code that shows it (`showScreen()`, `script.js:596`; `showPanel()`, `account.js:99`) and to the event handlers that act on it. Filenames weren't taken on trust.
- **Legend:**
  - **Implemented:** the code ships on `master` and a user can reach it.
  - **Partial:** some of it exists, but not the whole feature as named.
  - **Planned:** described in `ops/platform-plan.md` or `ops/backlog.md`, but no user-facing code yet.
  - **Absent:** neither the code nor the plan has it.

## 2. Application shell and boot sequence

| # | Element | Container / file | Shown by | Notes |
|---|---|---|---|---|
| S-00 | Page bootstrap | `index.html:17-27` inline script | page load | Applies theme and font size from `sat-prep-settings` before first paint |
| S-01 | Sign-in gate (auth screen) | `index.html:33` `#authScreen` | `account.js` `boot()` :1108, `route()` :480, `showPanel()` :99 | App scripts are `type="text/plain"` placeholders (`index.html:1057-1067`). They're injected by `loadAppScripts()` (`account.js:603`) only after sign-in and the first sync merge |
| S-02 | App main | `index.html:202` `#appMain` | `enterApp()` `account.js:533` | Holds every `.screen` section |
| S-03 | Demo banner | created at runtime, `backend.js:147-160` | `DEMO_MODE` in `config.js` | The deployed demo runs the IndexedDB mock backend |
| S-04 | Mock inbox panel | `account.js` `mockInbox()` :1006 | mock backend only | Shows emails the mock "sent" (sign-up, consent, reports) |
| S-05 | Update banner | `index.html:1049` `#updateBanner` | `script.js` service-worker section :5017 | Offers a reload when `sw.js` changes |
| S-06 | Toast / celebration | `index.html:1047` `#toast` | `celebrate()` `script.js:4544`, `toast()` `account.js:645` | Feedback only |

## 3. Account screens (`#authScreen` panels, `account.js`)

| # | Panel (`data-panel`) | Purpose | Main functions | Status |
|---|---|---|---|---|
| A-01 | `loading` | Wait while the session resolves | `boot()`, `resolve()` :428 | Implemented |
| A-02 | `signin` | Email + password, magic link, Google | handlers around `account.js:250-310` → `backend.signInWithPassword / signInWithMagicLink / signInWithGoogle` | Implemented |
| A-03 | `signup` | Email, password, birth year, country, grade | `readProfileFields()` :201, `backend.signUp()` :323, `saveSignupGrade()` :413 | Implemented |
| A-04 | `complete` | Finish the profile for Google and magic-link accounts (birth year, country, grade) | `backend.completeProfile()` :340 → RPC `complete_profile` | Implemented |
| A-05 | `consent` | Under the consent age: ask for a parent's email | `backend.requestConsent()` :355/:509 → Edge `account` `request-consent` | Implemented |
| A-06 | `consent-sent` | Waiting for the parent; polls status | `showConsentSent()` :405, `watchConsent()` :623 (polls every 60 s) | Implemented |
| A-07 | `check-email` | "Check your email" after sign-up or a magic link | `checkEmail()` :289, `backend.resendVerification()` :283 | Implemented |
| A-08 | `forgot` | Request a password reset | `backend.requestPasswordReset()` :368 | Implemented |
| A-09 | `reset` | Set a new password (from the reset link) | `backend.updatePassword()` :380 | Implemented |
| A-10 | `google-mock` | Fake Google chooser (mock backend only) | `account.js` around :390 | Dev and demo only |
| A-11 | `notice` | Generic message panel (account deleted, not set up, errors) | `notice()` :161 | Implemented |

## 4. Student application screens (`#appMain`, `script.js`)

| # | Screen | Container | Main functions (`script.js` line) | Status |
|---|---|---|---|---|
| P-01 | First-run onboarding ("Let's set your goal") | `#onboarding` `index.html:204` | `onboardForm` submit :4325 → `saveProfile()` :4104 | Implemented |
| P-02 | Dashboard / landing | `#landing` `index.html:250` | `renderLanding()` :644, `showScreen()` :596 | Implemented |
| P-02a | Account banner (consent pending, sync state) | `#accountBanner` | `renderBanner()` `account.js:869` | Implemented |
| P-02b | Report sign ("Daily reports go to …") | `#reportSign` | `renderReportSign()` `account.js:830` | Implemented |
| P-02c | Grade prompt and level offer | `#gradePrompt` | `renderGradePrompt()` :4208, click handler :4248 | Implemented |
| P-02d | Today: goal ring, streak, badges button | `#goalRing`, `#streakText`, `#badgesBtn` | `renderToday()` :4794, `streakNow()`, `refreshGoalMet()` :4482 | Implemented |
| P-02e | Goal card: countdown to the test date, target | `#goalCard` | `renderGoal()` :4294 | Implemented |
| P-02f | Study timer (today) | `#studyTimerValue` | `todayStudySeconds()` :1878, `startStudyDisplayLoop()` :1902 | Implemented |
| P-02g | Today's plan and week view | `#todayCard`, `#planTasks`, `#weekView` | `planState()` :4692, `COACH.buildPlan`, `COACH.weekView`, `startPlanTask()` :4774, `markPlanTaskDone()` :4767 | Implemented |
| P-02h | Practice section cards and skill level | `#practiceHead`, `.section-card`, `#skillLevel` | `startSection()` :751, `renderSkillLevel()` | Implemented |
| P-02i | Full practice test card: start, resume, discard, past tests | `#fullTest`, `#ftResume`, `#ftHistory` | `renderFullTestCard()` :2879, `startFullTest()` :2920, `resumeFullTest()` :2931 | Implemented |
| P-02j | Progress chart (daily score estimate) | `#progressChart` | `renderProgressChart()` :2353 | Implemented |
| P-02k | Weak spots (mistake bank) with spaced review | `#mistakeBank`, `#mbDue`, `#mbTopicList` | `renderMistakeBank()` :2063, `startDueReview()` :2237, `startBankReview()` :2146 | Implemented |
| P-03 | Loading (question data) | `#loading` | `showLoading()` :215, `ensureSections()` :189 | Implemented |
| P-04 | Question / quiz | `#quiz` `index.html:447` | `beginSet()` :908, `renderQuestion()` :1070, `selectOption()` :1211, `toggleStrike()` :1228, `toggleFlag()` :1244, `showHint()` :1266, `handleSubmit()` :1350, `nextQuestion()` :1637 | Implemented |
| P-04a | Question navigator | `#navPanel` | `renderNavigator()` :1319, `goToQuestion()` :1339 | Implemented |
| P-04b | Feedback and explanation | `#feedback` | `showAnswered()` :1610, `revealFeedback()` :1512, `choiceNotesHtml()` :1595 | Implemented |
| P-04c | Typed answer (student-produced response) | in `#options` | `renderSprEntry()` :1126, `spr.js` | Implemented |
| P-04d | Set timer | `#setTimer` | per-set timer :1846-1916 | Implemented |
| P-05 | Practice results | `#results` `index.html:534` | `showResults()` :1696, `renderPsatScores()` :2488, `renderSessionProgress()` :2524, `renderInsights()` :2554 | Implemented |
| P-06 | Test intro (before each module) | `#testIntro` | `showTestIntro()` :2939, `beginModule()` :2973 | Implemented |
| P-07 | Test module (the quiz in test mode) | `#quiz` with `testMode` | `enterModule()` :3063, `testTick()` :3162, `saveTestProgress()` :3106 | Implemented |
| P-08 | Module review page | `#moduleReview` | `showModuleReview()` :3238, `submitModule()` :3290 | Implemented |
| P-09 | Break between sections | `#testBreak` | `showTestBreak()` :3335, `endBreak()` :3351 | Implemented |
| P-10 | Test score report | `#testReport` | `finishFullTest()` :3368, `showTestReport()` :3419 | Implemented |

### Dialogs and side panels

| # | Dialog | Container | Main functions | Status |
|---|---|---|---|---|
| D-01 | Practice options (topics, difficulty, set length) | `#practiceDialog` | `openPractice()` :789, `readPracticeForm()` :827, `savePractice()` :682 | Implemented |
| D-02 | Settings: test, test date, target, grade, theme, text size | `#settingsDialog` | `settingsForm` change :4045 and submit :4053, `saveSettings()` :3993 | Implemented |
| D-02a | Settings → Account: email, sync status, "Sync now", report contacts, report switch, export, sign out, delete | `#accountSettings` | `renderAccount()` `account.js:771`, `saveContacts()` :889, `exportData()` :931, `signOut()` :740 | Implemented |
| D-03 | Delete account confirmation | `#deleteDialog` | `account.js` around :960-990 → `backend.deleteMyAccount()` | Implemented |
| D-04 | Daily goal and study days | `#goalDialog` | `openGoalDialog()` :4889, `goalForm` submit :4905 | Implemented |
| D-05 | Badges | `#badgesDialog` | badges dialog :4928, `loadBadges()` :4500 | Implemented |
| D-06 | Graphing calculator (Desmos) | `#calcPanel` | math tools :3677 | Implemented (third-party) |
| D-07 | Reference sheet | `#refPanel` | math tools :3677 | Implemented (static) |
| D-08 | Keyboard shortcut list, pane divider | desktop layout :3823 | `saveLayout()` :3830 | Implemented |

## 5. Parent and contact pages (`confirm.html`, Edge Function `links`)

There's no signed-in parent account. Every parent and tutor screen is reached through an emailed link. The token is exchanged for a 30-minute page session (`link_state`, `open_link`, `link_session` in the schema migration).

| # | Mode (`?a=`) | Who | What it does | Status |
|---|---|---|---|---|
| C-01 | `consent` | Parent | Shows the masked student email and confirms consent ("email plus") | Implemented |
| C-02 | `consent` → card checkout / `card-return` | Parent (US) | Card check through Stripe Checkout; the payment is refunded | Implemented (needs Stripe keys) |
| C-03 | `contact` | Tutor or teacher | Confirms they want the reports | Implemented |
| C-04 | `approve` / `decline` | Consenting parent | Approves or declines another adult the student added | Implemented |
| C-05 | `remove` | Consenting parent | Removes an approved adult | Implemented |
| C-06 | `manage` | Consenting parent | "Manage your consent": reports on or off, sharing off, approve or remove adults | Implemented |
| C-07 | `unsubscribe` | Any recipient | Stops reports (also RFC 8058 one-click) | Implemented |
| C-08 | `revoke` | Consenting parent | Withdraws consent; **deletes the student account** | Implemented |
| C-09 | `parent-access` | Parent | "Email me my links again" | Implemented |
| C-10 | `privacy.html` | Everyone | Privacy notice (marked DRAFT) | Implemented (static) |

### Emails (user-facing output, `supabase/functions/_shared/templates.js`)

These are consent request, consent confirmation (immediate, or 24 h later for "email plus"), contact invitation, parent approval request, daily progress report, "your links again", and the operator alert for a stuck card refund. Supabase Auth sends sign-up confirmation, magic link and password reset.

## 6. Checklist against the requested feature list

| # | Requested feature | Status | Evidence / notes |
|---|---|---|---|
| 1 | Landing page | **Implemented** as the post-sign-in dashboard; the public landing is the sign-in page's marketing column | `#landing`, `#authScreen` left column (`index.html:33-48`). There's no separate public marketing site |
| 2 | Registration | **Implemented** | A-03 `signup`, A-04 `complete`; trigger `handle_new_user()` creates `profiles` |
| 3 | Login | **Implemented** | A-02: password, magic link, Google |
| 4 | Student onboarding | **Implemented** | P-01 (test, test date, target, grade) plus the sign-up profile fields and the grade prompt P-02c |
| 5 | Exam selection | **Partial** | Only SAT-family **variants** (`psat89`, `psat`, `sat`) in `sat-prep-profile.test` (P-01, D-02). The pack switcher across exams is E1.8, **planned** |
| 6 | Student dashboard | **Implemented** | P-02 and its parts |
| 7 | Practice dashboard | **Implemented** within the dashboard (P-02h) | There's no separate practice screen |
| 8 | Subject selection | **Implemented** as **section** choice (Reading & Writing, Math, Mixed) | Section cards → `startSection(section)` |
| 9 | Topic selection | **Implemented** | D-01 topic chips → `sat-prep-practice[section].topics` |
| 10 | Question practice | **Implemented** | P-04 |
| 11 | Answer submission | **Implemented** | `handleSubmit()` :1350; test mode grades on `submitModule()` :3290 |
| 12 | Explanation and feedback | **Implemented** | P-04b, with per-choice rationales (`_why`) and hints (`COACH.hintText`) |
| 13 | Bookmark questions | **Absent** | `toggleFlag()` marks a question for the current set's navigator only. It's persisted only inside a full test's module state (`flagged[]`). There's no saved bookmark list and none is planned |
| 14 | Mistake bank | **Implemented** | P-02k, `sat-prep-mistakes` |
| 15 | Spaced repetition | **Implemented** | `updateReview()` :2033, `COACH.srsMiss/srsCorrect`; intervals 1, 3, 7, 14, 30 days |
| 16 | Mock examinations | **Implemented** | Full-length adaptive test, P-06 to P-10 |
| 17 | Adaptive tests | **Implemented** | Module 2 routed by the Module 1 θ (`IRT.route`, `submitModule()`), plus adaptive practice difficulty ("Auto" follows the skill level) |
| 18 | Test results | **Implemented** | P-05 (practice) and P-10 (full test); past tests listed in P-02i |
| 19 | Performance analytics | **Partial** | Progress chart, skill level, insights on the results page, per-topic mastery badges. No analytics screen with history by topic over time; analytics are computed on the device from aggregates |
| 20 | Study planner | **Implemented** | P-02g, `COACH.buildPlan`, `sat-prep-plan` |
| 21 | Student profile | **Partial** | No profile screen. Profile data is split between Settings (D-02) and the account section (D-02a) |
| 22 | Parent dashboard | **Absent** (by design) | Parents get the daily report email and the `manage` page (C-06). There's no parent login or dashboard |
| 23 | Tutor management | **Implemented** | D-02a contacts (max 3) → Edge `account` `set-contacts`; parent approval C-04 |
| 24 | Consent management | **Implemented** | A-05, A-06, C-01, C-02, C-06, C-08 |
| 25 | Subscription and payment | **Absent** (planned E2.6) | The only payment is the refundable consent card check. `entitlements` table exists with no writer or reader |
| 26 | Account settings | **Implemented** | D-02, D-02a |
| 27 | Account deletion | **Implemented** | D-03 → Edge `account` `delete-account`; also by parent withdrawal C-08 and by retention |
| 28 | Offline mode and synchronisation | **Implemented** | `sw.js` caches, `sync.js` merge engine, offline start in `account.js` `enterApp({offline})` |

## 7. Planned features (not implemented)

| Feature | Source | Notes |
|---|---|---|
| Exam-pack switcher and multi-exam onboarding | backlog E1.8 | `backend.loadEnrolments / setEnrolment / setLocale` exist, but nothing calls them (`backend.js:39-41` comment) |
| Internationalisation (Hindi, Marathi) | E1.8, Phase 5 | `profiles.locale` column exists, unused |
| Dashboard tour / first-time guidance | branch `e18-tour` | Not merged |
| New exam packs (JEE Main/Advanced, NEET, GRE, UPSC, MPSC) | Phases 2-4 | `packs/*/pack.json` and `content/<bank>/*.jsonl` exist as source; not shipped (only `packs/sat/pack.js` is deployed per `render.yaml`) |
| New question types, form runner, OMR mode, GRE calculator | E2.2 | `core/qtypes.js` has the registry; only `mcq-single` and `numeric` used by SAT |
| Raw-marks scoring and percentile bands | E2.3 | |
| INR payments, plans, entitlements enforcement | E2.6 | |
| Current-affairs pipeline, Mains evaluation (`written` qtype) | Phases 3 and 6 | |

## 8. Assumptions and open points

1. **Exam selection** here means "which test variant of the SAT pack". When the multi-exam switcher lands, it becomes "which pack plus which variant".
2. **Practice dashboard** and **student dashboard** are the same screen today.
3. The **mock inbox** and the **google-mock** panel are development and demo tools. They're inventoried but not mapped to the database.
4. The `confirm.html` modes are counted as screens because they're distinct user-facing workflows, even though they share one page.
