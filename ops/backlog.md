# Platform backlog

> **Dhruv's PC is retired (2026-11-13).** Operator on the PC, if it ever runs: start no work, change no files except your cycle report, and write a one-line report saying the backlog is paused. All development runs in the owner's Mac session.

Plan: `ops/platform-plan.md` (architecture, phases, content strategy, open questions). SATPrep is being turned into a multi-exam platform (SAT first pack; then JEE Main, NEET, GRE, UPSC and MPSC Prelims, JEE Advanced). SATPrep's own launch is paused; SAT content is frozen during Phase 1 except bug fixes.

## Now: Phase 1, platform core (SAT on the pack model, zero behaviour change)
Gate for the phase: every suite in `reports/testing/2026-11-13-baseline.md` still passes with the same counts; golden master identical; pixel diff zero at the standard widths; `data/v4` checksums unchanged; compliance on brand, trademarks, privacy key list and the new SQL.
- E1.0 **Baseline fixes (small, after E1.1 records).** From `reports/testing/2026-11-13-baseline.md`: MEDIUM long email addresses overflow `#cfTitle` on the Approve/Decline/Remove pages at 360/390 (`overflow-wrap: anywhere`); LOW a non-array `satprep:opened-links` value throws at `confirm.html:147` (validate and reset); note the Firefox guard race. Gate: tester (`p4c-r6-tester-layout`, `p4c-r6-tester-probe`).
- E1.1 **Golden master.** Seeded, scripted sessions recording question picks, scores, plan, chart SVG and localStorage; pixel baselines (desktop and phone shots); `data/v4` checksums. Tests only, no app changes. Gate: runs green twice in a row on the unchanged app.
- E1.2 **SAT exam pack.** `packs/sat/pack.json` + `pack.js`; `script.js` constants become views built from the pack. Gate: golden master + all suites.
- E1.3 **Loader + manifest.** `core/loader.js` `ensureChunks`; SAT manifest wraps the 3 `data/v4` files; build checks move to the manifest. Gate: as E1.2 plus `validate-bank`, `id-stability-check`.
- E1.4 **Question-type registry** with `mcq-single` and `numeric` (SPR); SAT render identical. Gate: as E1.2.
- E1.5 **Scoring core.** `irt.js` → `core/scoring.js` + SAT config facade (`IRT` global kept). Gate: as E1.2 plus `irt-sim-test`, `phase2c-test`.
- E1.6 **Pack-driven dashboard.** Chart series/scale/legend, estimate card, level and plan from the pack; same look. Gate: as E1.2 plus pixel diff.
- E1.7 **Storage keys, sync allowlist, SQL.** Pattern allowlist in `sync.js`, `backend.js`, SQL; `packs`, `enrolments`, `entitlements` tables with RLS; mock parity. Gate: tester + compliance (SQL, RLS).
- E1.8 also: generalise `EXAM_PACKS.views()` / `check()` in `core/exam-packs.js` beyond SAT's shape (it needs `onboarding.grade.test`; the new packs use the plan's shape with chapters, variants with papers, object-form partial marking, `numeric`/`matchList`/`set` section settings, `exam` and `sources` blocks — see the proposed extensions in each `packs/<id>/facts.md`), and add a `select-sentence` qtype for GRE select-in-passage.
- E1.8 notes from E1.7 (3fea874): before writing enrolments (exam, variant, stage, exam date, target) or locale, add them to the privacy notice table and decide on a consent-notice bump; add enrolments to `exportMyData` (entitlements via an Edge Function); compliance to decide whether keys for hidden packs should sync (currently accepted, capped at 200 keys).
- E1.8 notes from E1.6 (pack-driven dashboard): the chart, legend, estimate card, score history, skill levels, level estimate and plan take a pack (`renderProgressChart(pack)`, `renderEstimateCard(pack)`, `planState(pack)`, ...; default the active pack). Still SAT-only, for the switcher or the runner: the chart's title and note in `index.html` ("Daily progress · PSAT 8/9 score estimate", "◆ full practice test"), Auto-level practice (`pickByLevel`, `difficultySummary`, `syncPracticeLevelNote`), `sessionStats.bySection`/`renderSessionProgress`, the full-test report card, `migrateProgress`, `currentPlan`'s plan store (`sat-prep-plan`). `EXAM_PACKS.check()` should validate the `dashboard` block (series key/color/label/classKey/weight/oldKeys; chartScale "variant" or {min, max, unit, round, name}; thresholds [{value, label, series}]; estimateCard {total "sum" | "none" | series key, showBand, band [[marks, percentile]], passChip series key}; locale). Percentile bands read an inline `estimateCard.band` until E2.3's yearly tables. A new pack's stage comes from `xp.<pack>.profile.stage` (no onboarding UI yet).
- E1.8 **Exam URLs (owner-approved 2026-11-15): paths, not subdomains.**
  - One origin: examstdy.com/sat, /jee, /neet, /upsc, /mpsc, /olympiad.
  - render.yaml rewrites `/<exam>/*` → index.html.
  - Make asset paths root-absolute (or use `<base href="/">`), including sw.js precache and `register("/sw.js")`.
  - Boot picks the exam from the path, then from the profile's `activeExam`, then shows the picker.
  - Add an `activeExam` storage key that syncs.
  - Each exam path gets its own landing page; the root is "pick your exam".
  - Languages come later as /hi/…, /mr/….
  - Subdomains are kept only for institute white-labels or an app/marketing split.
  - Full reasoning: owner plan "humming-swinging-badger".
  - Built on branch `e18-exams` (2026-11-15, awaiting tester + compliance). Routes are the pack ids, canonical with a trailing slash: /sat/, /jee-main/, /jee-adv/, /neet/, /upsc-pre/, /mpsc-pre/, /gre/ (/sat → /sat/). Aliases /jee, /upsc, /mpsc redirect to /jee-main/, /upsc-pre/, /mpsc-pre/. /olympiad has no pack yet, so it has no route. render.yaml has the routes plus the app's CSP and no-cache headers per exam. index.html has `<base href="/">`, and sw.js serves exam navigations from the cached index.html. activeExam is a field of the already-synced `xp.pf.enrol`, so no new key or SQL. It is written only when the student picks or switches an exam, never on a visit. The picker sits at the root after sign-in. The switcher in Settings is behind `FEATURES.examSwitcher` (config.js): null means on in demo only. Non-SAT packs open a coming-soon workspace showing the pack's chart, pattern and syllabus. See core/exam-router.js and tests/exam-routing-test.js. Still open: an onboarding UI for the new packs, the tour for non-SAT workspaces, i18n, and /hi and /mr routes.
- E1.8 **First-time guidance (owner-requested 2026-11-15).**
  - `core/tour.js`: coach marks with at most 5 steps, starting after the first exam pick. Steps: Today's plan, progress chart, mocks, exam switcher/menu, then end on "Start today's practice". Skip and Esc always work.
  - Phones: bottom sheet.
  - Account menu: "Take the tour" plus a searchable "Where do I find…?" panel with Show-me highlights.
  - Explanatory empty states on every card.
  - One-time feature hints, at most one per screen.
  - Store `tourSeen: <version>` in the profile (synced).
  - Strings in i18n; exam wording from the pack.
  - No analytics. Off under `?notour=1` and in golden/browser tests.
  - Gate: tester (a11y, 390/1280, every pack's targets exist) + compliance.
- E1.8 **i18n + brand + pack switcher.** `core/i18n.js`, English string extraction, umbrella brand in `brand.js` (placeholder name until the owner decides), pack switcher behind a flag. Gate: tester + compliance.

## Active in parallel (owner, 2026-11-13: "build the entire platform, not just SAT")
Lanes run side by side on disjoint files:
- **Core lane:** E1.4, then E1.6, E1.8, then E2.2 question types and runner, E2.3 raw-marks scoring.
- **Exam-pattern lane:** `packs/{jee-main,jee-adv,neet,gre,upsc-pre,mpsc-pre}/` facts and pack.json; shared syllabi in `content/<bank>/syllabus.json`.
- **Content toolchain lane:** E2.1 (`tools/`, `content/` schema, validator, build, KaTeX/mhchem).
- **Content lanes (start when E2.1 lands):** one per bank (`phy`, `chem`, `math-in`, `bio`, `gre-q`, `gre-v`, `gs`, `csat`, `mh-gs`), each author → item-solver → fact-checker (factual banks) → content reviewer, writing only `content/<bank>/` and `reports/content/`.
New agents: `xp-exam-pattern-analyst`, `xp-content-author`, `xp-item-solver`, `xp-fact-checker` (in `.claude/agents/`).

Content toolchain follow-ups: (0) `choiceValue` must parse `{,}` thousands separators inside `$...$` (such options are shuffled instead of sorted); (1) a `cue-consensus` validator check for match-list items whose key is the modal pairing per entry across the options (distractors should differ from the key in 2–3 pairs, not 1); (2) an originality check — fuzzy-match each authored item's distinctive expressions against a local index of known past-paper problems the solvers have flagged, and require `provenance.pyq` or a rewrite.

## Next: Phase 2 (see the plan)
E2.1 content toolchain; E2.2 new question types, form runner, OMR mode, GRE calculator; E2.3 raw-marks scoring and percentile bands; E2.4 content for Physics, Chemistry, JEE Maths, GRE; E2.5 `gre` and `jee-main` packs; E2.6 INR payments. New agents from plan section 7 are created at the start of Phase 2.

## Later
Phase 3 (NEET Biology, UPSC Prelims, MPSC content, current-affairs pipeline), Phase 4 (JEE Advanced), Phase 5 (Hindi, Marathi), Phase 6 (Mains evaluation).

## SATPrep items (paused; parts are reused by the platform)
Fix round 6 is done (bank `50ee7d1`, app `d9548ab`; content re-audit 6 PASS, compliance round 6 PASS with conditions); its tester recheck is folded into the 2026-11-13 baseline run.

### Was Now
2. [mac] **Close Phase 4c fix round 6 (the last items from round 5's final checks).** Round 5 itself is done (see Done). Still open:
   - (a) **R5-1, an approve link opened but not pressed stays live in browser history for 7 days** (MEDIUM in `reports/testing/2026-10-26-phase-4c-round5-final.md` bug 2; compliance "fix soon" in `reports/compliance/2026-10-26-phase-4c-round5.md`). On a shared computer a child could approve an adult. Stricter default: after an approval, email the parent "You approved X" with a remove link. Consider also shortening the life of unpressed approve, manage and withdraw links. Add N5-2: `privacy.html:73` should say the device's `age-entry` flag survives deletion.
   - (b) Tester LOW bugs 3 and 4 from the same report: reloading "Already confirmed" or "Link used" gives "doesn't work"; Withdraw opened in a new tab gives "doesn't work".
   - (c) Content re-audit 5 majors (`reports/content/2026-10-26-reaudit5.md`, 16 items, all from before this round): the blush/laugh sibling distractor (11), its/his for an animal (4), we827795493 "restore". Re-tag the 49 week-frame items easy and the 2 Anthony items medium. Add an S-curve class to `tests/id-stability-check.js`.
   - Then run a tester recheck (consent pages and bank), compliance on (a), and a content audit of the changed items.
   - Gate: tester PASS with no MEDIUM; compliance has no code blocker; content has zero known critical faults and the 16 majors fixed.
3. [mac] **Prepare the release PR (don't merge).** When item 2 passes, write `reports/ops/release-phase-4c.md`: what changed since master, the effect on live users' saved progress, the deploy steps from `supabase/README.md`, and the owner's pre-launch checklist from the latest compliance report. Gate: none (document only); then add an `[owner]` item for the owner to review and merge.

### Was Next
4. **Payments (Family Plus) against the mock.** Free tier plus Family Plus USD 9.99/mo and 59/yr (owner hasn't confirmed 59 vs the 39 season pass: build both as config), regional prices, Stripe Checkout and webhooks, entitlement checks, in the mock and in Supabase. No real keys. Gate: tester and compliance (payments, children's data, advertising claims).
5. **Low-priority app items.** Sliding level window flips about 1 in 25 sets for between-level students (consider non-overlapping 40-answer windows); progress chart doesn't fill its card at 1920 px; screen readers read superscripts as plain digits ("x 2"); keep study-passage scenarios from repeating within a practice set; exposure caps; the degenerate sum-of-roots item. Gate: tester; content reviewer for bank changes.
5a. **Test-harness follow-ups (low).** From `reports/testing/2026-10-26-windows-suites-recheck.md`: `tests/seen-test.js:31` use `seed.slice(-(3000 - 10))` (rare false failure); `p4c-sql-attack-test` reports every PGlite import error as "not found" (show the real error when the module exists); add a sync-sim case for a page write landing while a save is in flight (`sync.js:546-550`, not caught by either version); optional `tests/setup-servers.js` for the 5510/5600/5730 servers; add PGlite to the `satprep-ops-deployer` tool list. From the 2026-10-26 cycle: `csp-test` port clashes with the tester's 5520 build server (make `CSP_PORT` settable from `run-suites.js`); the many `tests/r5-*` probes could be folded into `run-suites.js`; `p4a-explore-test` refused connections on 5500 once (Windows server limit). Gate: tester.
5b. **Content minors from re-audits 5 and 6.** Re-audit 6 (`reports/content/2026-10-26-reaudit6.md`, fix list): two titles for the reading-score metric and 110 distractors above the axis; Shape B half-supported leftovers (face-warm 17, guessed 22, heard-before 74) into the `supported` rule; lemonade scatter at 45 to 50 °C (4); mostly-indoor trip lists (159); odd-one-out cue in wd6b03d8ab2. Re-audit 5 (`reports/content/2026-10-26-reaudit5.md`, fix list items 6 to 9): random person/setting pairs (1,070), odd trip activities (166), half-true siblings, scatter predictions off the axis (47), reading scores of 100 out of 100, plus the carried-over re-audit 4 minors (proposal-frame exposure 721, critic lead, noun mismatches) and the word-choice easy/medium split. Gate: content reviewer.
6. **Marketing drafts (no publishing).** Done so far:
   - The lead magnet, guide and held email (`marketing/2026-10-25-*`). N1 and N2 are closed (`reports/compliance/2026-10-25-marketing-lead-magnet-recheck.md`).
   - The February push plan, `marketing/2026-10-26-february-push-plan.md`. Compliance CLEAR WITH NOTES: `reports/compliance/2026-10-26-marketing-february-plan-recheck.md`.

   Remaining:
   - `satprep-campaign-manager`: apply recheck notes R1 to R10. R1 is a landing URL per ad variant. R4 is listing only the markets that passed G11 on `/parents`.
   - The renamed build must drop the marks on the screens the creatives show (R2).
   - `satprep-growth-writer`: per-market parent landing pages (owner approval A4 first) and more guide pages. Use the placeholder product name from `supabase/functions/_shared/brand.js` (the owner is renaming the product; never use "SAT" in a name, domain or ad). Gate: compliance review of every draft.

### Was Later
7. **Teacher view** (class codes, class progress). Gate: tester and compliance.
8. **Phase 4b: PSAT/NMSQT- and SAT-level content.** SAT-hard (toughness 4 to 5) items in every reading and writing topic, plus deeper hard pools. Gate: content reviewer every batch.
9. **AI explanations** (needs a backend endpoint and API budget: add an `[owner]` item for the budget decision before building).

## Parent accounts: the family picker (owner decisions 2026-11-19; branch minors-picker)

- [ ] **Re-verify every existing parent by March 2027** with the stronger method
  (verified adult, e.g. DigiLocker token) before DPDP Rule 10 applies on
  13 May 2027. Until then: email_plus (confirmed email + notice tick box), as
  the owner accepted.
- [ ] Compliance review of docs/parked/privacy-minor-accounts.html and
  docs/parked/family-consent-notice-draft.md; then bump CONSENT_NOTICE_VERSION
  (consent.js, templates.js) with the new notice text (TODO in templates.js)
  before switching minor accounts on.
- [ ] Later (not now): "move [child] to their own account" when they turn 18.
- [x] Server-side parent unlock (family lock, 20261126000001): parent actions
  need a session unlocked with the parent PIN; child mode is per session.
- [ ] Hosted Supabase Auth: turn on "Secure password change" before switch-on
  (the database can't gate `updateUser`; supabase/README.md).
- [x] Forgotten parent PIN: "Forgot PIN?" (20261127000001_parent_pin_reset.sql):
  the account password again, or a one-time emailed link.
- [ ] Live test (hosted): whether Supabase Auth asks a session under 24 hours
  old to re-authenticate before `updateUser({ password })` (compliance r2 R1).
- [ ] The identity check itself (DigiLocker / aggregator) and setting
  `profiles.identity_checked_at`; the notice emails start 45 days before
  `app_settings.parent_verify_by` (default 2027-03-31). Start provider
  onboarding now (compliance C1).
- [ ] Read-only gaps (compliance, lower): in child mode the session can still
  read the parent's own profile row and the children's names (RLS for the
  parent); a child could copy the parent's refresh token to another device.
  Consider shorter sessions and an "active sessions" list on the parent page.
- [ ] Hindi versions of the family consent notice and privacy notice (written
  by a person, not machine-translated).
- [ ] Turning 18: annual parent re-confirmation that the child is still under
  18, or a school-class field (lawyer, compliance Q5).
- [ ] Server-side check that a child's exams are packs with minorsExpected true
  (today only the parent page filters them).
- [ ] Child mode offline: a child can't start practising while offline (the
  picker needs the server); once open it keeps working and syncs later.

## Owner (blocked on a third party; see reports/ops/needs-owner.md)
- [owner] Umbrella brand name and domain (no exam marks in it; needed before Phase 1 ends); then Google OAuth app, Resend sender and Stripe statement descriptor under it.
- [owner] Operator identity, address, phone, privacy email, and where the operator is established.
- [owner] Lawyer review of the privacy and consent notices, consent ages, trademark footnote, EU/UK lawful basis, Stripe's role, DPDP, retention periods.
- [owner] Written security programme, retention policy, DPIA, and DPAs with Supabase, Resend, Stripe, Render and Desmos.
- [owner] Keys and secrets: Supabase project and keys, Resend key and verified domain, Google OAuth client, Stripe keys and webhook, `TOKEN_SECRET`, `OPS_ALERT_EMAIL`, Desmos production key and terms.
- [owner] Platform open questions in `ops/platform-plan.md` section 8 (subject-expert budget, DPDP points, past-paper licensing, India payments, token budget, cloud scheduling, signed URLs).
- [owner] Human spot check of the questions the content reviewer set aside (ids in `reports/content/queue.md`).

## Done
- 2026-10-26: Phase 4c fix round 5 closed (old item 2). Gates met:
  - **Bank fix round 4:** `reports/content/2026-10-26-bank-fix-round4.md`. Content re-audit 5 PASS with zero known critical faults: `reports/content/2026-10-26-reaudit5.md`.
  - **Consent links:** a link is spent only when the parent presses a button; the consent link stays reusable until confirmed or expired; the real client now sends `purpose`. Report: `reports/testing/2026-10-26-app-fix-round5-dev.md`.
  - **Tester:** the final pass was a narrow FAIL (`reports/testing/2026-10-26-phase-4c-round5-final.md`). After the contrast and wording fixes and shell version 16, the recheck PASSED: `reports/testing/2026-10-26-phase-4c-round5-recheck.md`.
  - **Compliance:** CLEAR WITH NOTES, no code blocker: `reports/compliance/2026-10-26-phase-4c-round5.md`.
  - Follow-ups are in item 2.
- 2026-10-26: February push plan draft (part of item 6). Compliance CLEAR WITH NOTES: `reports/compliance/2026-10-26-marketing-february-plan-recheck.md`.
- 2026-10-26: Every test suite runs on Windows (item 1). Harness fixes in `tests/`, PGlite in the PC's tools folder. Tester PASS: `reports/testing/2026-10-26-windows-suites-recheck.md` (first run: `reports/testing/2026-10-25-windows-suites.md`).
- 2026-10-25/26: Phase 4c fix rounds 3 and 4, bank integration (release 4, schema 6), bank fix rounds 1 to 3. Reports in `reports/testing/`, `reports/compliance/`, `reports/content/`.

## Content toolchain follow-ups (from 2026-11-15 final audits; after phy-fix3 and mathin-fix2 land)
- **cue-subset** (`tools/content-schema.js`): also warn when every statement in more than half the options is in the key, or when the key ties for the top statement-frequency score with at most one other option. The bio audit found this in 2gihoqsoan and p7mosptuex.
- **generator-sweep:** warn when more than one distractor equals a value printed in the stem. The bio audit found this in the respiratory-volumes expiratory-capacity template.
- **Count-option match-lists** ("how many pairs"): ship the options in fixed natural order (Only one / two / three / All four), not shuffled. The gs audit raised this.
- **Hint-cue check:** add "does the hint plus the options leave only the key?" to xp-item-solver's checklist and to the content reviewer's audit. Hints that give away answers were found in bio, chem and gs, and `script.js` counts a hinted answer as correct, so these hints inflate mastery data.
- **Pack REVIEW.md:** add one per pack, and add `gs1` toughness bands to the upsc-pre and mpsc-pre pack.json.
- **Statement and pair numbering:** the statement-count and match-list renderer (E1.8/E2.2) must number statements and pairs, because explanations refer to "statement 2" and "pair 4".
- **Chem batch 2 follow-ups (from round 6):**
  - the limiting-reagent MCQ chain rule: when it applies (about 10% of draws) it picks the key 46% of the time; fixing it regenerates the reviewed items enp83ep64k and jl80dfybvf;
  - jl80dfybvf's stem-echo slip;
  - the u2nvf7dfwb why (C or O atoms);
  - mcq-multi keys never at A;
  - the NaCl "leaving out the chlorine" slip;
  - the 7c2gynbvel label.
- **E2.2 follow-ups (merged b153b8a):** done on branch `e25-practice` (2026-11-15): `select-sentence` in SCHEMA.md and content-schema.js (fixedOrder true required, `sentence` warning); `guessFloor` in `SCORING.itemParams`; hinted answers count as not mastered for platform packs (SAT unchanged); pack marking via `SCORING.marks`.
- **E2.5 compliance fixes (`e25-compliance`, 2026-11-16; report reports/compliance/2026-11-16-e25-practice-release.md):** F1 GRE held back by `contentHold` in packs/gre/pack.json (remove it and rebuild once the originality search is in reports/content/; then set GRE to beta and add it back to the brand.js tagline), SE directions reworded (rev 2, no reset); F4 status beta, "Early practice" with "n of K chapters" (registry `coverage`); F5 rough-estimate wording on results, home and chart; F6 UPSC/MPSC `practice.coverageNote`; F7, F8 (tagline, privacy line, PRIVACY_UPDATED 2026-11-16), F10 noindex on /content-dist/*. Still open from the report: F2 (stock aptitude items, originality search before promotion), F9 conditions for the account launch.
- **E2.5 practice engine (`e25-practice`, awaiting tester + compliance):** core/runner.js runs the six non-SAT packs from their approved content (content-dist/, manifests embedded in pack.js; `node tools/build-content.js` refreshes manifests, pack.js and registry.js). `--include-reviewed` is a dev/test build into content-test/ (never published). Tests: tests/platform-practice-test.js. Open:
  - compliance: whether the new packs' xp keys (scores, level, plan, practice; bank seen, mistakes) should sync (they are device-only: not in STORAGE_KEYS.SCOPES or the SQL seed);
  - full tests (form runner, OMR) and percentile bands are still to come; the chart value is expected marks on the series' paper sections at the set's ability estimate (b from the pack level, a = 1), to be recalibrated;
  - sets of reviews ("Review weak spots" in the plan) use the same runner; there is no separate weak-spots card for these packs yet.
- **math-in batch 2:** xb9rputx80 held in draft (two-way scaled share hub, see 2026-11-15-mathin-fix5-solve.md); redesign lim-factor. Every slip keeps the key's numerator or its denominator, so shared-part rules keep pointing back to the key. v5 still shows: the key is one of two denominator summands 72% of the time (in 22% of items); numerators all equal in 47% of items; a tied share-hub pair excludes the key about 85% of the time.

## E1.9 First-visit flow: search, try, sign up (owner decision, 2026-11-16)
Replaces the e18 picker grid as the first screen. Build after e18-exams and e25-practice merge.
1. **Landing = exam search.** One search box ("Which exam are you preparing for?") with forgiving matching: aliases and common words (IIT→JEE, medical→NEET, IAS or civil services→UPSC, MPSC Rajyaseva), Hindi and Marathi names, and typos. The 6-8 popular exams show as cards under the box. "Can't find your exam? Request it" stores the request (counted for planning; no personal data unless the visitor adds an email with consent). Results open the exam's page (/jee-main/ etc.; SAT and GRE at the root through activeExam, per compliance F1).
2. **Try before sign-up.** Up to 10 practice questions without an account. Progress stays in the browser (device-only) and moves into the account at sign-up. No tracking (DPDP s.9).
3. **Sign up: birth year decides the path,** not the exam (consent.js already has country age thresholds; IN 18, US 13).
   - **18 or over:** the student signs up with their own email.
   - **Under 18:** the PARENT signs up with their own email, gives consent, then adds one or more child profiles. Each child signs in with a short **child code + PIN** the parent sets; no child email is collected. The parent sees reports, and can reset the PIN or remove the child.
   - **Legal point:** DPDP "verifiable" parental consent. The lawyer must confirm what is enough (email_plus interim vs a DigiLocker/verified-adult check). This blocks real accounts in India until settled.
4. **Several exams per student.** "My exams" list with progress kept per exam; "Switch exam" in the header or Settings, and "Add an exam".
5. **Backend:** demo mode works on the mock backend. Real accounts need the owner's Supabase project (third-party dependency). New SQL tables: parent and child profiles, child credentials (hashed PIN), enrolments (exists). RLS so a parent sees only their children. Compliance and tester gates; privacy notice update (child profiles, PIN, requests); consent-version bump.
- **Owner, 2026-11-16:** admin@examstdy.com is monitored (compliance C2, met). The F8.2 privacy sentence "we don't use your exam choice for marketing" is NOT to be added for now (owner: "not now"), so it stays a condition before accounts open.
- **CSAT generators, batch 2:** `validate-content csat --strict --sweep` reports 18 pre-existing cue-rank errors (ratio-difference, avg-teacher, mixture-replacement, trains-crossing, work-leaves, ci-si-difference, markup-discount, lcm-bells, prob-two-draws) plus a frozen cue-structure warning. Their approved items stay; give the templates a straddle fix before any new CSAT generated items are drawn.
- **Originality search is now a required approval step** (compliance E25 F1/F2): exact-phrase web searches by an agent that has WebSearch (xp-item-solver or xp-content-author), recorded per item, before content ships. Add it to content/SCHEMA.md's approval checklist.
- **Blind-solve stripping:** also drop `review.log[].note` and `revisions[].note`, which can state the key (the singular `note` field was missed). Update the solver strip scripts and checklist.

## Platform completion (owner, 2026-11-16): "focus on completing the platform; exams and questions plugged in later"
Content work is paused, apart from what already ships. Build in this order:
- **P1. Ship the practice engine (E2.5).** Tester and compliance re-check of phase-4c, then deploy. GRE stays held (contentHold).
- **P2. First-visit flow (E1.9):**
  - exam search with aliases and popular cards, plus "request an exam";
  - 10 guest questions (RUNNER.start guest/cap) carried into the account;
  - birth-year sign-up: 18+ use their own email; under-18 is parent-first, adding child profiles with a child code + PIN;
  - several exams per student, with a switcher.
- **P3. Account backend for P2:**
  - Supabase SQL and RLS for parent and child profiles, child credentials (hashed PIN, sign-in through an Edge Function), enrolments, and xp.* sync allowlist decisions;
  - mock-backend parity;
  - ready to switch on when the owner adds Supabase keys.
- **P4. Parent dashboard:** children list, per-exam progress, reports, PIN reset, add or remove a child.
- **P2-P4 built on branch `p2-onboarding` (2026-11-16, awaiting tester + compliance).** Behind `FEATURES.firstVisit` (config.js; null: on only in demo). Exam search (core/exam-search.js) replaces the picker grid (cards kept); guest mode loads the app with every progress write dropped, 10 questions per device (satprep:guest), carried into a student's or child's xp keys at sign-in; birth year first: 18+ own sign-up, under 18 parent-first (role parent), child profiles with code + bcrypt PIN, lockout 5 tries / 15 min doubling; My exams in Settings (xp.pf.enrol.exams); parent dashboard (parent.js); family migration, "family" Edge Function (linked auth user per child), child reports in daily-report; consent notice 2026-11-a; privacy updated. Tests: tests/onboarding-test.js, tests/family-sql-test.js. Open: verifiable parental consent (lawyer), whether non-SAT xp keys sync (compliance), SAT has no guest questions (its runner saves as it goes), sign-out now sets device-only xp progress aside instead of wiping it.
- **P5. Full mock tests per pack:** the paper pattern from pack.json (sections, timing, navigator/OMR, marking), results with sections and an estimate (labelled rough), review, and history.
  - P5 follow-ups (coordinator, 2026-11-16; branch p5-mocks, core/mock.js):
    - MPSC CSAT "Decision Making & Problem Solving" has no negative marking (scheme §6.2.2), stated only as free text in packs/mpsc-pre/pack.json; mocks apply −0.625 to every wrong CSAT answer until facts.md schema proposal 2 gives a structured exception, then mark those questions wrong = 0.
    - TODO before GRE mocks open (compliance F5, reports/compliance/2026-11-16-p5-mocks-release.md): the running paper (#mkTest) would show "GRE® General Test" in its bar with no trademark notice on that screen; add `<p class="tm-notice mk-tm" data-tm-notice></p>` to #mkTest (or drop the mark from the label), together with the E2.5 R2 GRE conditions.
    - JEE Advanced qualifying (subject and aggregate minimum percentages per rank list) isn't shown on mock results: it needs both papers, and mocks are per paper. Add a two-paper view or a combined result later.
- **P6. i18n framework:** core/i18n.js, string extraction across pages, emails and the runner; locale switch; RTL-safe; ready for hi/mr catalogues.
- **P7. Plans and payments:**
  - plans per exam or bundle, and entitlements gating practice and mocks (free tier: daily cap);
  - Razorpay checkout in test mode (server-side order plus webhook in an Edge Function);
  - going live needs the owner's Razorpay account.
  - Built on branch p7-payments (2026-11-16, awaiting tester + compliance): plans in supabase/functions/_shared/plans.json (placeholder prices, ₹— until set; free tier 20 questions a day + 1 mock a month per exam; SAT free), plans-core.js, core/plans.js (Plans dialog, Plan and billing, upgrade cards; gating at set/mock start in core/runner.js and core/mock.js), checkout.html/checkout.js (the only page with Razorpay in its CSP), migration 20261117000001_payments.sql (payments, payment_events, entitlements read-own/parent-reads-child, purchase_check: no under-18 buys), Edge Functions payments and razorpay-webhook (payments-core.js), receipt email, privacy rows. Flags: FEATURES.plans, FEATURES.paywall (off in the demo; ?paywall=preview). Tests: tests/payments-test.js, tests/payments-edge-test.js. Owner steps: supabase/README.md "Payments (Razorpay)". Open: prices, refund policy [legal review], GST/invoices, payment-record retention, other currencies.
  - P7 go-live TODOs (compliance reports/compliance/2026-11-16-p7-payments-release.md; owner decisions; payments stay off until done):
    - F3: Terms of Sale page (plans, price, renewal, cancellation, refunds, account deletion, governing law, grievance redressal), operator legal name and address in brand.js, a published grievance officer; link them from checkout.html and the Plans dialog.
    - F4: payment-record retention for GST/income tax (CGST s.35-36): a de-linked ledger kept on account deletion, its period in privacy.html and the delete copy.
    - F8: GST registration; prices shown "incl. GST"; tax invoices (receipt says it isn't one).
    - F9: refund and cancellation terms approved by counsel (drop [legal review]), shown uncollapsed above Pay with an unticked "I agree to the Terms of Sale"; EU/UK withdrawal waiver or India-only sales.
    - F11: RBI e-mandates: confirm Razorpay's pre-debit notices, choose the mandate length (total_count is 120), add the pre-debit line to the renewal copy.
    - F7 (owner): 13-17-year-olds with their own accounts outside India get only the neutral limit message; decide whether they get a parent purchase path or no paywall.
    - F6: decide with counsel whether parents who consented under 2026-11-b need the 2026-11-c notice before limits apply (today only new consents carry the new version).
    - Refund wording in the delete and remove dialogs ("Time already paid for isn't refunded automatically; contact us about refunds") and the plans.json terms are drafts [legal review]: is a pro-rata refund owed when an account is deleted or a child removed mid-period (compliance re-check N3, open question 2)?
    - N7 (note): a child using the parent's signed-in device sees the parent page, with "Choose a plan" and prices. Add a line to the parent page's help ("sign out before your child uses this device") and check that a child-code sign-in replaces the parent's session rather than layering on it.
    - N2 follow-up: the inactivity purge now keeps accounts with a paid plan (has_paid_plan()); decide (owner/counsel) whether a paying but inactive account may ever be deleted, and whether the purge should cancel at Razorpay through an Edge Function instead.
- **P8. Operations:** "Report a problem" on every question (to content_reports), and an admin content-status page (reads build manifests and reports; owner-only).
  - Built on branch p8-ops (2026-11-16): core/report.js, content_reports migration, admin.html; tests/ops-test.js and tests/content-reports-sql-test.js. Mock review hook pending core/mock.js (P5): one REPORT.linkHtml call in its reviewItem.
  - At account launch (owner decision 2026-11-16): the account Edge Function's exportMyData must include the user's own content_reports (students can't read them back through RLS, so the export has to come from the server side).

Gates for each: tester + compliance; golden master; no student data loss.
- **E2.5 compliance re-check: PASS WITH CONDITIONS (2026-11-16).**
  - C1 (content, before promotion or social links): run the exact-phrase search on all 123 approved bio and chem items and the csat generator families.
  - C2: master/production keep DEMO_MODE true.
  - C3 (before GRE opens):
    - finish the 3 gre-q drafts (patch in ops/handoff/csat-markup-wip-2026-11-16.patch covers csat only);
    - decide on gre-q:cfahrpift9 and gre-v:unzfg24a91;
    - the gre-q search already covered all 69, so tell compliance;
    - then a short re-check.
  - C4 (before accounts): operator address and phone; DPDP verifiable parental consent; consent-version bump with the exam list and the "What we collect"/"Why" wording; parent/tutor report rows labelled "all exams", and the estimate row naming its exam; a privacy line that non-SAT practice stays on the device; the owner's no-marketing commitment.
