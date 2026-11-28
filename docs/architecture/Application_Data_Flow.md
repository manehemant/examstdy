# Application Data Flow

Part 2 of 8. This document lists where every piece of application data lives, what shape it has, which code reads and writes it, and how it travels between the device, Supabase and the Edge Functions. Line numbers refer to `master` at `361e6b5`.

## 1. Storage tiers

| Tier | What lives there | Written by | Read by | Survives |
|---|---|---|---|---|
| **1. Browser localStorage: app keys** (`sat-prep-*`, future `xp.*`) | All learning state: practice, tests, mistakes, stats, plan, goals, settings | `script.js` only (the page never talks to the server) | `script.js`, `sync.js` (merge and upload), the inline theme script | Device; mirrored to `public.progress` when signed in **and** allowed to sync |
| **1b. Browser localStorage: account keys** (`satprep:*`) | Session cache, device owner, sync state, stash of unsynced progress | `account.js`, `sync.js`, supabase-js (`satprep:sb-auth`) | same | Device only |
| **1c. sessionStorage** | `confirm.html` link tokens and page session (`satprep:link:`, `satprep:fresh:`, `satprep:ended:`, card key) | `confirm.html:80-180` | same | Tab only |
| **2. IndexedDB** | (a) **Mock backend only**: database `satprep-mock`, store `kv` (fake users, progress rows, outbox), `backend.js:447-470`. (b) Cache Storage (not IndexedDB, but also in the browser): `satprep-shell-*`, `satprep-data-*`, `satprep-lib-*` from `sw.js` | `backend.js` mock, `sw.js` | same | Device |
| **3. Supabase PostgreSQL** | Accounts, consent, contacts, report log, the **progress mirror** (one JSONB row per localStorage key), pack and bank catalogue, enrolments, entitlements | RPCs (`save_progress`, `complete_profile`, `set_enrolment`), direct updates (3 columns of `profiles`), Edge Functions (service role) | App (own rows, RLS), Edge Functions | Server |
| **3b. Supabase Auth** (`auth.users`, `auth.identities`) | Email, password hash, provider identity; `raw_user_meta_data` keeps sign-up fields and `parent_email` | Supabase Auth, trigger `strip_auth_profile`, Edge `account` (`updateUserById`), `complete_profile` | `handle_new_user`, Edge Functions | Server |
| **4. Static JSON question banks** | SAT: `data/v4/{reading,writing,math}.json` (format 3, about 45k items, 5-7 MB each); `data/legacy/*` (renames, retired IDs, old banks); manifest embedded in `packs/sat/pack.js`. New banks: `content/<bank>/*.jsonl` (source) → `content-dist/` (format 4, not deployed yet) | Build scripts (`build-bank.js`, `tools/build-content.js`) | `core/loader.js` | Git and static host; cached by `sw.js` |
| **5. Edge Function responses** | Consent state, link state and page sessions, Stripe Checkout URL, contact-change results, export data, delete confirmation | `supabase/functions/*` | `backend.js`, `confirm.html` | Not stored by the client (except `account.js` caching the user summary in `satprep:account`) |

**What isn't stored anywhere:** individual answers in a practice set, the set itself, session statistics (`sessionStats`, `script.js:494`), time per question, hint use per question (only a total count), strike-outs, and practice flags. They exist only in memory until the page leaves the results screen. See section 4.

## 2. localStorage key catalogue (`core/storage-keys.js`)

Merge strategies come from `sync.js` (`STRATEGY`): **union** (history: never drops entries), **max** (counters), **lww** (last writer wins, stamped in `satprep:sync:<uid>:w`).

| Key | Scope | Sync / merge | Shape | Caps | Writers (`script.js`) | Readers |
|---|---|---|---|---|---|---|
| `sat-prep-profile` | SAT pack | lww | `{ test: "psat89"\|"psat"\|"sat", testDate: "YYYY-MM-DD"\|null, targetScore: int\|null, onboarded: bool, grade: 8..12\|null, gradeAsked: bool }` | — | `saveProfile()` :4104 (onboarding :4325, settings :4053, grade prompt :4248); `account.js applyGrade()` :593 | `loadProfile()` :4094; `sync.js buildDigest()` |
| `sat-prep-goal` | platform | lww | `{ type: "questions"\|"minutes", amount: int, schedule: [{ from: day, days: [0..6] }] }` | — | `saveGoal()` :4421 (goal dialog :4905) | `loadGoal()` :4409, streaks, digest |
| `sat-prep-practice` | SAT pack | lww | `{ <section>: { topics: [topicId], difficulty: "auto"\|"mixed"\|"easy"\|"medium"\|"hard", length: 5\|10\|20, v: 2 } }` | — | `savePractice()` :682 | `loadPractice()` :670 |
| `sat-prep-settings` | platform | lww, kept on sign-out | `{ theme: "system"\|"light"\|"dark", fontSize: "s"\|"m"\|"l" }` | — | `saveSettings()` :3993 | `loadSettings()` :3986, inline boot script |
| `sat-prep-level` | SAT pack | lww | `{ rw: { tier, sets: [{ d: day, n, c, th }], moved, dir }, math: {…} }` | window in `COACH.LEVEL_RULES` | `recordLevelSets()` :4592 (end of a practice set) | `skillLevels()` :4578 |
| `sat-prep-plan` | SAT pack | lww | `{ day, sig, kind, note, tasks: [{ id, label, … }], done: [taskId], log: { day: [planned, done] } }` | log 60 days | `savePlanStore()` :4650, `markPlanTaskDone()` :4767 | `loadPlanStore()` :4637, `planState()` :4692 |
| `sat-prep-fulltest` | SAT pack | lww; holds question IDs | Test in progress: `{ v: 1, test, startedAt: ms, stage: "intro"\|"module"\|"review"\|"break", mod: 0..3, note, breakRemainingMs, timerHidden, modules: [ModuleState ×4] }`. ModuleState: `{ section, n, tier, ids[], topics[], answers[], flagged[], struck[], index, pretest[], params[], limitMs, remainingMs, usedMs, warned, submitted, timeUp, results[], correct, theta? }` (`newModuleState()` :2853) | 1 | `saveFullTest()` :2657 (every change and every second while a module is open) | `loadFullTest()` :2649 |
| `sat-prep-tests` | SAT pack | union by ID; holds question IDs | Array of finished tests: `{ v: 2, id: startedAt, date: day, completedAt: ms, test, missed, sections: { rw\|math: { correct, total, route, theta, se, f, lo, hi } }, modules: [{ section, n, tier, ids[], topics[], answers[], flagged[], results[0\|1], usedMs, limitMs, timeUp, pretest[], params[], theta }] }` (`finishFullTest()` :3368) | **last 20** (`TEST_HISTORY_CAP`) | `saveTestHistory()` :2672 | `loadTestHistory()` :2665, chart, plan, badges |
| `sat-prep-scores` | SAT pack | union (multiset per day) | `{ day: { reading: [f], writing: [f], math: [f], rw?: [f], irt?: { rw: [f], math: [f] } } }` where `f` is a 0-1 position on the scale. One `irt` value per finished practice set and section | daily | `recordDailyScores()` :2337 | `loadScores()` :2273, chart, level estimate, digest |
| `sat-prep-mistakes` | SAT banks | union, 3-way rank merge; holds question IDs | `{ topicId: [{ id, timesMissed, timesFixed, due: day, step?, rel: release }] }` (SRS state from `coach.js`) | — | `saveMistakes()` :1941 via `updateReview()` :2033, `addMistake()` | `loadMistakes()` :1923, `dueItems()`, `renderMistakeBank()` :2063 |
| `sat-prep-seen` | SAT banks | union; holds question IDs | `{ reading: [id], writing: [id], math: [id] }` in the order shown | **3000 per section** | `saveSeen()` :484 (when a set is picked) | `loadSeen()` :456 (avoid repeats) |
| `sat-prep-stats` | platform | max | `{ v: 1, total, correct, sets, tests, hints, bestStreak, since: day, topics: { topicId: { n, c, r: "0110…" (last 20) } } }` | r window 20 | `saveStats()` :4391 via `recordAnswers()` :4425, `recordSetFinished()` :4468, `finishFullTest()` | `loadStats()` :4383, badges, plan ranking |
| `sat-prep-daily` | platform | max | `{ day: { q: answered, c: correct, met?: true, legacy?: true } }` | **400 days** | `saveDaily()` :4400 via `recordAnswers()`, `refreshGoalMet()` :4482 | streaks, goal ring, digest |
| `sat-prep-activity` | platform | max | `{ day: { rw: [answered, correct], math: [answered, correct] } }` | 400 days | `recordActivity()` :4452 | digest (parent report) |
| `sat-prep-study-time` | platform | max per day | `{ day: seconds }` | — | `saveStudyData()` :1806 (study timer) | `loadStudyData()` :1797, goal (minutes), digest |
| `sat-prep-badges` | platform | union (earliest date) | `{ badgeId \| "mastered:<topic>": day }` | — | `saveBadges()` :4507 via `checkBadges()` :4525 | badges dialog |
| `sat-prep-schema` | device only | — | integer (ID-migration version, current 6) | — | `saveSchemaVersion()` :309 | `ensureMigrated()` :331, `sync.js schemaOk()` |
| `sat-prep-mistakes-copy` | device only | — | copy of `sat-prep-mistakes` (protects against old tabs) | — | `saveMistakes()` | `restoreMistakesFromCopy()` |
| `sat-prep-layout` | device only, kept on sign-out | — | `{ paneWidth, side, … }` | — | `saveLayout()` :3830 | `loadLayout()` :3827 |
| `sat-prep-history` | device only (legacy) | — | pre-Phase-2 scaled scores; converted once into `sat-prep-scores` | — | — (removed after migration :2316) | migration |
| `xp.<pack>.*`, `xp.<bank>.*`, `xp.pf.*` | future packs | as SAT equivalents | — | — | **nothing writes them yet** (E1.8) | — |

### Server-only progress row `_digest`

Built on the device by `sync.js buildDigest()` (:298) from `daily`, `study-time`, `activity`, `scores`, `profile` and `goal`, then uploaded with `save_progress`. The `daily-report` Edge Function reads it, because the server can't interpret the other blobs.

```jsonc
{ "v": 1, "test": { "key": "psat89", "name": "PSAT 8/9", "min": 120, "max": 720 }, "tz": "Asia/Kolkata", "updated": "2026-11-16",
  "days": { "2026-11-15": { "q": 20, "c": 14, "rw": [10, 7], "math": [10, 7], "secs": 1260, "sets": 2, "est": { "rw": 480, "math": 500 } } },  // last 14 days
  "streak": { "current": 4, "best": 9, "asOf": "2026-11-16" } }
```

### Account and device keys (`satprep:*`, `account.js` `device` helper :55-61)

| Key | Content |
|---|---|
| `satprep:sb-auth` | supabase-js session (access and refresh token) |
| `satprep:account` | Cached user summary `{ id, email, provider, profile, consent, contacts, at }` used for offline start (`cacheAccount()` :527) |
| `satprep:owner` | Which account owns the progress on this device (`"-"` when signed out); guards cross-account leaks (`guardWrites()` :88, `checkTabOwner()` :691) |
| `satprep:owner:sat-prep-settings` | Owner of the kept settings |
| `satprep:sync:<uid>` | Sync state `{ v: 1, base: { key: json }, rev: { key: n }, rmtime, mtime, since, initialized, lastSync }` (`sync.js loadState()` :407) |
| `satprep:sync:<uid>:w` | lww write stamps `{ key: ms }` |
| `satprep:stash:<uid>` | Unsynced progress set aside at sign-out `{ at, keys }` (`putAside()` :661) |
| `satprep:signup-grade` | Grade typed at sign-up, applied once to `sat-prep-profile` |
| `satprep:age-entry` | Birth year and country entered (prevents re-entering a different age) |
| `satprep:mock-session` | Mock backend session (mock only) |

## 3. Data flows by workflow

Each block lists: screen → function → action → input → output → storage → keys → backend calls → tables → authentication → RLS.

### WF-01 Sign up (email and password)
- **Screen** A-03. **Function** `account.js` signup handler → `backend.signUp()` (`backend.js` supabase impl `sb.auth.signUp`, passing `birth_year, country, grade, timezone` in user metadata).
- **Input:** email, password, birth year, country, grade. **Output:** "check your email" panel.
- **Storage:** `auth.users` (insert); trigger `strip_auth_profile` (keeps allowlisted metadata); trigger `handle_new_user()` → **INSERT `profiles`** with `consent_status = consent_status_for(year, country)`. Device: `satprep:signup-grade`, `satprep:age-entry`.
- **Auth:** anonymous. **RLS:** none (Auth API); the triggers run as definer.

### WF-02 Sign in / Google / magic link / password reset
- **Screen** A-02, A-07 to A-09. `backend.signInWithPassword|signInWithOtp|signInWithOAuth|resetPasswordForEmail|updateUser`.
- **Storage:** `satprep:sb-auth`. Then `currentUser()` → **SELECT** `profiles` (own), `parent_contacts` (own), `consents` (latest, own). Cached in `satprep:account`.
- **Auth:** Supabase Auth. **RLS:** `profiles_read_own`, `contacts_read_own`, `consents_read_own`.

### WF-03 Complete profile (Google / magic-link accounts)
- **Screen** A-04. `backend.completeProfile()` → **RPC `complete_profile`** (locks birth year and country, computes consent status, may store `parent_email` in `auth.users` metadata).
- **Tables:** `profiles` (UPDATE or INSERT), `auth.users` (UPDATE metadata). **Auth:** JWT. **RLS:** bypassed by `SECURITY DEFINER`; the function filters on `auth.uid()`.

### WF-04 Parental consent request and confirmation
- **Student (A-05):** `backend.requestConsent()` → **Edge `account` `request-consent`** → SELECT `profiles`; COUNT `consents` (rate limit 24 h); RPC `consent_method_for`, `consent_age_for`; **INSERT `consents`** (token hash); Resend email; on failure DELETE `consents`; `auth.admin.updateUserById` (metadata `parent_email`).
- **Student waits (A-06):** `watchConsent()` polls `currentUser()` every 60 s.
- **Parent (C-01):** `confirm.html` → **Edge `links`** `check` (RPC `link_state`) → `consent` with `preview`, then `consent` → RPC **`confirm_consent`**: UPDATE `consents`, UPDATE `profiles` (`consent_status = confirmed`, `consent_method`, `share_allowed`), **UPSERT `parent_contacts`** (kind `parent`), **INSERT `consent_records`**.
- **Parent, card check (C-02):** `consent-card` → Stripe Checkout (UPDATE `consents.card_session_id`) → Stripe → **Edge `stripe-webhook`** → RPC `confirm_consent(method card)` → refund → `card_refunds` UPSERT/DELETE on failure and retry.
- **Follow-up:** `daily-report` sends due confirmations (`consents.plus_due_at`) → UPDATE `consents.plus_sent_at`.
- **Auth:** student JWT; parent by token → session (`link_tokens`). **RLS:** service role only for writes; the student can SELECT own `consents` columns.

### WF-05 First-run onboarding (goal)
- **Screen** P-01. `onboardForm` submit (:4325) → `saveProfile({ test, testDate, targetScore, grade, onboarded: true })`.
- **Storage:** localStorage `sat-prep-profile` only. Later mirrored to `progress` (key `sat-prep-profile`) by `sync.js`. **Not** written to `profiles.grade` or `enrolments`.

### WF-06 Dashboard render
- **Screen** P-02. `renderLanding()` → `renderToday`, `renderGoal`, `renderProgressChart`, `renderMistakeBank`, `renderFullTestCard`, `renderSkillLevel`, `planState`.
- **Reads (localStorage only):** profile, goal, daily, study-time, stats, badges, plan, level, scores, tests, mistakes, fulltest. **No database read** at render time; the server data arrives through sync (event `satprep:progress-updated`, `account.js onApplied()` :617).

### WF-07 Start a practice set
- **Screen** P-02h / D-01. `startSection(section)` :751 → `loadPractice()` → `ensureSections(sectionsFor())` → `LOADER.forPack("sat").ensureChunks()` → **GET** `data/v4/<section>.json` (static, then cached by `sw.js`) → `practicePool()` → `pickPracticeSet()` (level-aware via `sat-prep-level`, avoids `sat-prep-seen`) → `saveSeen()` → `beginSet()`.
- **Storage written:** `sat-prep-seen`; `sat-prep-practice` (if the options were changed in D-01).
- **No session record is created anywhere.**

### WF-08 Answer a question
- **Screen** P-04. `handleSubmit()` :1350.
- **Input:** selected option index or typed answer. **Output:** feedback, explanation, per-choice notes.
- **Writes:**
  1. `updateReview(id, topic, isCorrect)` → `sat-prep-mistakes` (+ `-copy`) on a miss, or for a due weak spot answered right.
  2. `recordAnswers([{ topic, isCorrect, hinted }])` :4425 → `sat-prep-stats` (totals, `topics[t].n/c/r`), `sat-prep-daily[today].q/c`, `sat-prep-activity[today][rw|math]`, then `refreshGoalMet()` (`daily[today].met`) and `checkBadges()` (`sat-prep-badges`).
  3. In memory only: `answerHistory.push(historyRecord())` (question, options, picked, response, correct, topic, difficulty, explanation), `sessionStats` (by section, by topic, IRT responses).
- **Database:** nothing directly. The changed keys sync later through `save_progress` (one RPC per key).

### WF-09 Finish a practice set (results)
- **Screen** P-05. `showResults()` :1696 → `recordDailyScores()` (`sat-prep-scores[today].irt[rw|math].push(f)`), `recordLevelSets()` (`sat-prep-level`), `recordSetFinished()` (`stats.sets++`, `markPlanTaskDone()` → `sat-prep-plan`), then renders `renderPsatScores`, `renderSessionProgress`, `renderInsights` from in-memory `sessionStats` and the review list from `answerHistory`.
- **Lost when the screen is left:** the per-question record of the set.

### WF-10 Review weak spots (spaced repetition)
- **Screen** P-02k. `startDueReview()` :2237 / `startBankReview(topic)` :2146 → loads the chunks holding the IDs (`LOADER.locate`) → quiz (`currentSection = "due"` or `"bank:<topic>"`) → answers as WF-08 (`updateReview` moves the SRS step; a cleared item is deleted from the key). Reviews don't move the skill level (`countsForLevel()` :4587).

### WF-11 Full practice test
- **Start** P-02i → `startFullTest()` :2920 → `sat-prep-fulltest` = new test state.
- **Each module** P-06/P-07 → `beginModule()` picks items (blueprint in `irt.js`/`core/scoring.js`), answers stay ungraded; `saveTestProgress()` / `saveFullTest()` every change and every second.
- **Submit module** P-08 → `submitModule()` :3290 → grades (`results[]`, `correct`), Module 1 θ (`IRT.eap`) → route Module 2 tier.
- **Finish** → `finishFullTest()` :3368 → section estimates (`IRT.estimate`) → append to `sat-prep-tests` (cap 20) → `addMistake` / `updateReview` per item → `stats.tests++` → `recordAnswers(answered)` → badges → clear `sat-prep-fulltest` → `showTestReport()`.
- **Database:** none directly; `sat-prep-fulltest` (lww) and `sat-prep-tests` (union) sync.

### WF-12 Daily goal, streak, badges, plan
- **Goal dialog** D-04 → `saveGoal()`. Streak = `COACH.streakInfo(daily, goal.schedule, today)` computed on read, `bestStreak` kept in `sat-prep-stats`. Badges = `COACH.earnedBadges` → `sat-prep-badges`. Plan = `COACH.buildPlan(...)` from stats, level, mistakes, tests, profile → `sat-prep-plan`. All localStorage.

### WF-13 Settings
- **D-02:** test, date, target, grade → `sat-prep-profile`; theme and text size → `sat-prep-settings`.
- **D-02a timezone:** `backend.setTimezone()` → **UPDATE `profiles.timezone`** (column grant).
- **Report switch:** `backend.setReportEnabled()` → **UPDATE `profiles.report_enabled`**.

### WF-14 Report contacts (tutors and teachers)
- **D-02a** `saveContacts()` `account.js:889` → **Edge `account` `set-contacts`** → SELECT `parent_contacts`; DELETE removed (never the parent, trigger `keep_parent_contact`); INSERT new (trigger `contacts_limit`, max 3); mint `link_tokens`; email invitation (old enough) or approval request to the parent (minor with card consent and sharing allowed).
- **Parent / contact** C-03 to C-06 → Edge `links` → UPDATE or DELETE `parent_contacts`, RPC `parent_manage`, `consent_records.share_withdrawn_at`.

### WF-15 Daily parent and tutor report (server)
- pg_cron hourly (`20261012000003_schedule.sql`) → `net.http_post` → **Edge `daily-report`**: consent follow-ups, refund retries, then per page of `profiles` (consent ok) in the right local hour → SELECT `parent_contacts`, SELECT `progress` row `_digest`, `auth.admin.getUserById` → `buildSummary` → INSERT `report_log` (claim, unique per contact and day) → mint `link_tokens` → Resend → UPDATE `report_log`.

### WF-16 Export my data
- **D-02a** `exportData()` `account.js:931` → `backend.exportMyData()` → SELECT `profiles`, `progress`, `parent_contacts`, `consents`, `report_log` (own) → JSON download. **Doesn't include** `enrolments` (noted in backlog E1.8).

### WF-17 Delete account / withdrawal / retention
- **Student** D-03 → **Edge `account` `delete-account`** → `auth.admin.deleteUser` → cascades through every per-student table; trigger `consent_records_on_delete` marks the pseudonymous record `deleted_at`.
- **Parent** C-08 `revoke` → RPC `record_consent_withdrawn` → `auth.admin.deleteUser`.
- **Retention** pg_cron daily → `run_retention()` → DELETE from `report_log`, `link_requests`, `link_tokens`, stale `parent_contacts`, and **`auth.users`** for unconfirmed (30 days) and inactive (24 months) accounts.
- **Device:** `forgetDeletedAccount()` :716 clears local progress.

### WF-18 Offline and synchronisation
- **Engine** `sync.js createEngine()` :354. Triggers: start, every 60 s while visible, `online`, `visibilitychange`, localStorage write (debounced), "Sync now".
- **Cycle** `run()` :577:
  1. If the account isn't allowed to sync (`canSync`: consent pending) → state `local`, nothing leaves the device.
  2. **SELECT `progress`** `where updated_at > since - 15 s`.
  3. For each dirty or pulled key: 3-way merge (`merge3()` :270) against `base` → **RPC `save_progress(key, value, meta {mtime, schema}, base_rev)`** (optimistic concurrency on `rev`; on conflict, the server row comes back and the merge is retried).
  4. Upload `_digest`.
  5. Save state in `satprep:sync:<uid>`.
- **Sign-out** `signOut()` :740: synced keys removed from the device; unsynced ones stashed in `satprep:stash:<uid>`; settings kept.
- **Offline start:** `enterApp(u, { offline: true })` when the server is unreachable and the cached account matches.

### WF-19 Question content delivery
- `core/loader.js` reads the manifest embedded in `packs/sat/pack.js`, fetches the chunk files (format 3 decoder `DECODERS[3]` :97), and builds `{ questions, byId, byTopic }`. Question fields used by the UI: `_id, _topic, _section, _difficulty, question, passage, options, correct | answers, tolerance, explanation, tip, fig, _hint, _why`. IRT parameters for SAT items are **derived** from difficulty and question type by `IRT.itemParams(q)` (pack config), not stored per item.
- **ID stability:** `data/legacy/renames.json` and `retired-v4.json`; the device migrates stored IDs (`ensureMigrated()` :331, `SCHEMA_VERSION = 6`) before `sync.js` uploads ID-bearing keys.

## 4. Persistence summary by data item

| Data item | localStorage | IndexedDB | PostgreSQL | Static JSON | Edge response |
|---|---|---|---|---|---|
| Account, auth session | `satprep:sb-auth`, `satprep:account` | mock only | `auth.users`, `profiles` | — | — |
| Birth year, country, consent status | `satprep:age-entry` (entry guard) | mock only | `profiles` | — | — |
| Grade | `sat-prep-profile.grade` | — | `profiles.grade` (sign-up value; **two copies**) | — | — |
| Test variant, test date, target | `sat-prep-profile` | — | only inside `progress` JSONB (`enrolments` unused) | — | — |
| Practice answers (per question) | **none** (memory) | — | **none** | — | — |
| Practice set / session | **none** | — | **none** | — | — |
| Seen questions | `sat-prep-seen` | — | `progress` JSONB | — | — |
| Weak spots + SRS state | `sat-prep-mistakes` | — | `progress` JSONB | — | — |
| Full test in progress | `sat-prep-fulltest` | — | `progress` JSONB | — | — |
| Finished tests with per-item answers | `sat-prep-tests` (last 20) | — | `progress` JSONB | — | — |
| Daily score estimates | `sat-prep-scores` | — | `progress` JSONB, `_digest` | — | — |
| Topic performance | `sat-prep-stats.topics` | — | `progress` JSONB | — | — |
| Daily counts, activity, study time | `sat-prep-daily`, `-activity`, `-study-time` | — | `progress` JSONB, `_digest` (14 days) | — | — |
| Goal, plan, level, badges, settings | respective keys | — | `progress` JSONB | — | — |
| Parent and tutor contacts | `satprep:account.contacts` (cache) | — | `parent_contacts` | — | set-contacts result |
| Consent | — | — | `consents`, `consent_records`, `profiles` | — | links answers |
| Question content | — | Cache Storage | — | `data/v4`, `content-dist` | — |
| Enrolments, entitlements | — | — | tables exist, **empty / unused** | — | — |
