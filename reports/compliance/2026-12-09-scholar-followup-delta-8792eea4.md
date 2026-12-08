# Compliance review: scholar follow-up, delta 47a2a6f3..8792eea4

**Verdict: PASS** for the exact delta 47a2a6f3..8792eea4 (branch `scholar-followup`). There are no blockers and no new findings. One earlier note (N4) is carried forward unchanged.

Under the reviewer's own scale this is CLEAR. The operator asked for PASS or FAIL.

- **Reviewer:** satprep-compliance-reviewer
- **Date:** 2026-12-09
- **Base:** production 47a2a6f3, the scholarship-only site, passed in `reports/compliance/2026-12-08-scholarship-only-delta-69a6c1b6.md`
- **Rules applied:** ExamStdy owner rules of 2026-11-21 (lean compliance, no disclaimers, never "official", no score, rank or selection promises, India-only sign-ups with children on parent accounts, no age prompts on new surfaces, founder stays anonymous), plus DPDP notice accuracy.

This review flags compliance risks. It is not legal advice.

## Scope

- `git diff 47a2a6f3..8792eea4`, covering:
  - `account.js`, `core/i18n.js`, `core/strings.js`, `core/workspace.js`
  - `index.html`, `privacy.html`, `styles.css`, `sw.js`
  - `supabase/functions/_shared/brand.js`
  - `packs/msse-4`, `packs/msse-7`, `packs/registry.js`
  - version bumps in `admin.html`, `checkout.html`, `confirm.html`, `auth/confirm/index.html` and `trademarks/index.html`
- Tests and reports were read for intent only.
- Developer report: `reports/dev/2026-12-09-scholar-followup.md`.
- Supporting code read at 8792eea4:
  - `account.js` `resolve`/`forVisitor`/`putAside`/`startGuest`/`adultHere`
  - `core/exam-router.js` (paused routing)
  - `core/workspace.js` (`HOME_PLACE`, `showPaused`)
  - `track.js` (`once`, bare/full mode)
  - `core/storage-keys.js` (`keepOnSignOut`)
  - the Settings birth-year control

## Findings

No new findings. Each item checked:

### 1. Sign-in/sign-up non-affiliation line removed (acts on N1): OK
- **Where:** `index.html:279-281`; `brand.js:137-140` no longer fills `[data-tm-plain]`.
- **What remains:** the sign-in screen shows no exam body's mark (tagline "Daily exam practice, explained."), so no College Board/NMSC footnote is required there. The Trademarks link stays.
- **Side effects:** no element still carries `data-tm-plain`, so routing every `[data-tm-line]` to the full `trademarkLine` puts the College Board line on no new surface. The footers that use SAT marks keep their line.
- This matches the owner rule: no precautionary disclaimers, and the footnote only where marks are used.

### 2. Signed-out browser that remembers an account now opens the visitor home at `/`: OK (shared-device check)
- **Where:** `account.js:1081`. The `onExamPage()` condition is dropped, so `forVisitor()` now also applies at the root.
- **Before any app script loads, `forVisitor()` does one of three things:**
  - Owner tag is the remembered account's id: `putAside` copies every progress key into `satprep:stash:<id>`, clears the live keys and the person lists (`satprep:variety`, `satprep:weak-levels`), and sets the owner to `-`.
  - Owner tag is `-` (no one's data, left after a sign-out): it clears the progress.
  - Anything else (no owner tag with progress, or corrupted storage): it returns false, and the sign-in screen shows as before.
- **What the visitor can't do:**
  - `startGuest` installs a write guard that only allows `xp.pf.reports`.
  - No app code reads `satprep:account` except `backend.js:461`, a demo-account email check that is not displayed.
  - The sign-in email is pre-filled only when `appBooted && user`, which is not this path.
  - A visitor therefore can't see a former user's progress, profile, goal or exam choice.
- **What stays live:** only `sat-prep-settings` and `sat-prep-layout` (display preferences, `keepOnSignOut`). This was already the behaviour on exam pages and after sign-out.
- **Tracking:** `adultHere()` needs a signed-in user or an age step in this tab. A returning visitor is therefore in bare (anonymous) count mode, as the notice says.
- **Notice:** this matches `privacy.html:77`, which says data is set aside on the device on sign-out and comes back when that account signs in here.

### 3. Privacy notice N2 (paused exam choice): accurate
- **Where:** `privacy.html:70`.
- **What the code does:**
  - `core/exam-router.js:134` passes over a stored choice of a paused exam.
  - `workspace.js:1083-1091` `keepPaused` keeps the stored choice.
  - The root then opens the home page.

### 4. Privacy notice N3 (home Sign up / Sign in counts): accurate
- **Where:** `privacy.html:88`.
- **What the code does:**
  - `workspace.js:1275-1280` sends `lp_signup_click` with value 30 or 31 through `TRACK.once`, only in scholarship-home mode.
  - In bare mode, `track.js:295-297` de-duplicates in memory (`bareOnce`). That is "at most once per page load", with nothing stored in the browser.
- **New phone button:** the Sign in button (`index.html:376`) carries the same `data-guest-act="signin"` inside `#examPicker`. It is the same event and value, with no new data.
- `PRIVACY_UPDATED` is 2026-12-09 (`brand.js:42`), which is correct for a change in substance.

### 5. Home and landing copy: OK
- **Maharashtra named:** "Choose a class and try questions from Maharashtra's past papers, free." (`core/strings.js:237`, `core/workspace.js:237`, `index.html:367`). This is true: the questions are MSCE past-paper questions, labelled by year and paper under the existing owner rule. There is no coverage or score claim.
- **Official exam names in the landing headline** ("Primary Scholarship Examination (Class 4): how many of these 5 can your child get?", and the Upper Primary (Class 7) and Marathi equivalents; `packs/msse-4/pack.json:2838-2861`, `packs/msse-7/pack.json:2773-2792`, generated `pack.js`):
  - The names say which exam's questions these are. They are descriptive, not branding: the product name stays ExamStdy.
  - The headline is a question, with no "official" and no score, rank or selection promise (CCPA coaching-ad guidelines 2024: https://consumeraffairs.nic.in/).
  - MSCE exam names are not marks under the College Board/ETS rules.
- **Phone Sign in button:** this is a layout change only, with the anonymous count covered in item 4.

### 6. Owner hard limits: none breached
- No "official" wording was added.
- No age, 18+ or birth-year prompt was added on any new surface.
- No founder or personal name was added.
- The sign-up flow is unchanged (India-only, children via parent accounts).

### 7. N4 (birth-year row): still accurate, carried forward as a note
- **Privacy notice:** `privacy.html:63` says the birth year can be corrected in Settings.
- **Code:** the Settings control is unchanged: `index.html:1376-1380` (`#acctBirthEdit`, `#acctBirthSelect`) and `account.js:2009-2037`. The account.js and index.html hunks in this delta don't touch it.
- **Action:** none for this delta. If msse-polish-2 (a2deebd8) later removes the Edit control, row 63 must be rewritten in the same release (279d8b88).

## External requests found

None new. The delta adds no external origins, scripts, fonts, pixels, beacons or `fetch` targets. The only `<script>`/`<link>` changes are same-origin `?v=` cache-busting bumps (brand.js v27, strings.js v9, i18n.js v4, styles.css v75, registry.js v21, workspace.js v39, account.js v50). The external request inventory is the same as in the 2026-12-08 report: Supabase (Mumbai) for auth, sync and first-party counts, and Desmos for paused SAT/JEE practice only.

## Open questions for the owner

None new. N4 stays open as noted in item 7, for whenever the birth-year Edit removal ships.
