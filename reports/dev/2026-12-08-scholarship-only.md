# Scholarship-only site (backlog item 0): developer handover

**Date:** 2026-12-08
**Branch / worktree:** `scholarship-only`, `.claude/worktrees/scholar`, HEAD 5b4853ba (two WIP commits, d6e1cd43 and 5b4853ba, on production b8985db1). This session continued from that WIP and discarded nothing. Its own edits are uncommitted in the worktree, for the operator to commit.
**Not touched:** `content/`, `supabase/migrations/`, edge-function code. `bank.js` and `questions.js` are unchanged, so no question IDs shift and saved mistake banks are unaffected (bank.js size and question count unchanged).
**Static only.** No migration, no function deploy needed (see "brand.js" below).

## What the release contains (WIP commits plus this session)

### Done in the WIP commits (reviewed in full this session, kept as is)
- **Pause:** `"paused": true` in `packs/{sat,jee-main,jee-adv,neet,gre}/pack.json`, the same flag UPSC/MPSC use. `tools/build-packs.js` strips the note from the published block, so every pack.js is byte-identical apart from the registry's `paused`. Content files, `data/v4`, content-dist chunks and every localStorage key stay.
- **Router** (`core/exam-router.js`): a stored `activeExam` that is paused or hidden is passed over (the root opens the home page, never a paused message, never SAT). SAT for an old SAT user (`satUser`) applies only while SAT is offered. A paused exam's path or alias still resolves to `{ paused }`, so the existing paused page shows. SAT and GRE have no path, so `/sat/` and `/gre/` are 404, as before.
- **account.js:** a signed-out device whose only progress is SAT's (`sat-prep-*`) gets the visitor home page at the root instead of the sign-in screen. Nothing is written; that progress uploads on that person's first sign-in, as before.
- **script.js:** the SAT badge toast doesn't show while SAT is paused. Without the workspace script, SAT starts only if not paused. `index.html` `#landing` (the SAT dashboard) starts `hidden`, so it can't flash while scripts load.
- **The scholarship home** (`index.html #schHome`, `core/workspace.js renderScholarship`, `styles.css` block at the end): shown while every exam on offer is in the registry's `category: "scholarship"`.
  - Marathi first (`core/i18n.js site()`: when every exam on offer shares a default language, the home page and paused page use it, with the parents' wording). English is one tap away in the top bar.
  - Parents' headline: "तुमचे मूल शिष्यवृत्ती परीक्षेचे खरे प्रश्न सोडवू शकेल का?" / "Can your child solve real scholarship exam questions?" Signed in: "Which scholarship exam is your child preparing for?"
  - A "Scholarship exams" catalogue with one card per scholarship pack whose practice is open, built from `packs/registry.js` (`category`, `grade`, `title`, `tryFive` from pack.json via build-packs). A third pack gets a card with no page change; the test proves this both in a copied build and in the browser.
  - Each card shows the official name in the page's language with the other language under it. A visitor's card reads "२०२६ च्या पेपरमधील ५ प्रश्न सोडवा →" and opens that exam's five past-paper questions (the existing landing) at `/msse-4/` or `/msse-7/`; Back returns home. A signed-in parent's card reads "सराव सुरू करा →".
  - The multi-exam home (search, Popular exams, exam grid, sales bands, long footer) is hidden by `body[data-home="scholarship"]` and comes back by itself if a non-scholarship exam is ever offered again.
  - Fits one screen at 360x640, 390x664 and 1366x768. Headline 28px on phones, 36-40px on desktop; body 19px; card names 19px.
  - Funnel: a card click is `exam_picked` (with the exam) then the landing's `lp_shown`. The top bar's and footer's Sign up and Sign in are `lp_signup_click` 30 and 31. These are existing event types and values in range, so there is no server change.
- **Official names:** `picker.title` in both msse pack.json files: प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ४) / Primary Scholarship Examination (Class 4), and उच्च प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ७) / Upper Primary Scholarship Examination (Class 7). "MSSE" appears in no user-facing string.
- **Copy:** page title "शिष्यवृत्ती परीक्षा सराव · Scholarship exam practice" (brand.js prefixes "ExamStdy · "). Meta description, manifest description and brand.js description are all the same scholarship line. Sign-in bullet "For Maharashtra's scholarship exams". Eyebrow, search placeholder and hint are neutral. "with timed practice tests once its practice is open" is gone. The footer's hard-coded JEE/NEET/SAT links are removed (they are drawn from the registry, so none show). Privacy notice opening line: scholarship exams only, and the other exams' practice data is still kept. `PRIVACY_UPDATED` is 2026-12-08 and the phase4c-unit pin is updated.
- **Disclaimer removed** (owner 20:30): `core/workspace.js syncFooter` writes no line for a `category: "scholarship"` exam, so the exam page, landing, practice and mock footers show only "Privacy notice · Trademarks". The scholarship home's footer has links only: Privacy notice, Trademarks and disclaimers, privacy@examstdy.com, Don't count my visits, Sign in. Nothing replaces the line.
- **Folded in from msse-polish-2:** the Settings sync line redraws on a language switch (account.js `I18N.onChange`), and route-server request paths use forward slashes on Windows (this fixes exam-routing-test's 11 PC-only failures).

### This session
- Reviewed the whole WIP diff against item 0, ran every suite (below), compared each failure with production b8985db1 in a temporary worktree `.claude/worktrees/scholar-base` (removed afterwards), and fixed the tests this release legitimately broke:
  - `tests/onboarding-test.js`: "the page's one h1" now counts only h1s on show. `#schTitle` is a second h1 in the markup, hidden whenever the multi-exam home shows, which is what this suite tests by bringing the paused exams back.
  - `tests/p4a-test.js`, `tests/p4a-upgrade-test.js`: the tab title is now "ExamStdy · शिष्यवृत्ती परीक्षा सराव · Scholarship exam practice", so the check is "starts with ExamStdy, no Grade 8" instead of `=== "ExamStdy"`.
  - `tests/p4c-tester-browser-test.js` [devices]: a device whose only progress is SAT's from before accounts now gets visitor mode at the root instead of the sign-in screen. That is spec point 4 (WIP account.js `onlyOldSatProgress`). The check now asserts visitor mode, no sign-in panel, and the device's SAT keys byte-identical. The scenario's later checks (the first sign-in merges stats by max, keeps weak spots and seen questions from both devices) are unchanged and pass, so the "uploads on first sign-in" claim is tested.
  - `tests/xbrowser-test.js`, `tests/xbrowser-keys-test.js` (Playwright) and `tests/admin-dashboard-test.js` (one guest page): these set their own test hook, which replaced tests/lib.js's `paused: false`, so they met the scholarship home instead of SAT or NEET. Their hooks now carry `exam: "sat", paused: false` (Playwright) or `paused: false` (admin guest), as the WIP did for adults-first, i18n and no-psat89. All assertions are unchanged.
- Ran `validate-content --all`, `build-packs --check` and `node --check` (results below).
- **Not folded in: the Settings birth-year Edit removal (msse-polish-2 a2deebd8).** It isn't a clean cherry-pick. It sits in one mixed commit with the i18n pattern change, backend.js wording and a 62-line age-unlock-test rework, and it overlaps this branch's account.js sync-line hunk. Removing the control also makes privacy.html's birth-year row ("You can correct your birth year in Settings") untrue, so it needs 279d8b88's privacy rewrite and a new pin on top of this branch's privacy change. Per the brief, I skipped it, along with the Marathi singular and the country/menu leftovers.

## How each spec point is met
| # | Spec | Where | Proof |
|---|---|---|---|
| 1 | SAT, JEE Main, JEE Adv, NEET-UG, GRE paused with UPSC/MPSC's flag; nothing deleted | pack.json `paused`, registry | scholarship-only unit: exactly 7 paused; pack.js unchanged by the note; manifests and chunks present; data/v4 present |
| 2 | Absent from home, Popular, picker, search, See all, Settings switcher | `catalog()` excludes paused; sch home hides the legacy home | unit: search for sat/psat/jee/iit/neet/medical/gre/upsc/mpsc/ias finds nothing; browser: page text has no paused name at 3 sizes in 2 languages; Settings switcher and My exams list only msse-4 and msse-7 |
| 3 | Paused paths get the paused page | router `parse().paused` | browser: /jee-main/, /jee-adv/, /neet/, /jee, /upsc-pre/ show the paused message in Marathi, and its button goes home; /sat/ and /gre/ are 404 |
| 4 | Root opens scholarship even with SAT history or a paused activeExam | router, account.js, script.js | unit: 7 stored-state cases at /, /index.html and /mr/ go to the home page with storage unchanged; browser: signed in with SAT keys, a stored SAT, JEE Main or UPSC choice (phone and desktop) shows the home page and keeps storage; a signed-out device with SAT progress gets the visitor home page with SAT keys untouched; a stored msse-7 still opens msse-7 |
| 5 | Scholarship platform redesign | #schHome | browser checks above, plus the large-type and one-screen checks, the third-pack card, and the funnel events |
| 6 | No entrance/JEE/NEET/SAT wording on user-facing surfaces | index.html, strings.js, manifest, brand.js, privacy.html | unit copy ban on the shell markup, title, description = manifest = brand.js, tagline, and every home/auth/sign-in/paused string in both languages; browser: rendered text in both languages |
| 7 | MSCE disclaimer removed from home, landing pages, signed-in home; Privacy and Trademarks links kept | syncFooter, #schHome footer | browser: no "not affiliated / independent practice site / endorsed by / Government of Maharashtra" (English or Marathi) on the home page, the msse-4 landing, its practice footers, or the signed-in msse-7 page; links present |
| 8 | No coming soon / downplaying / 18+ / "official" / promises; founder anonymous; no easy questions | copy ban list; no-easy-test | BANNED list in the test (coming soon, early practice, so far, not covered, MSSE, official, अधिकृत, 18+, adults only, easy); no-easy-test passes |
| 9 | Tests | tests/scholarship-only-test.js (355 checks) and the updated suites | below |

## Existing tests changed and why
From the WIP commits:
- `civil-pause-test.js`: a stored UPSC choice now opens the home page at the root (owner, 2026-12-08), not the paused message. The paused message is checked on /upsc-pre/ itself. Home lists are the scholarship cards. English is chosen explicitly because the site now opens in Marathi. All UPSC/MPSC assertions are kept.
- `exam-routing-test.js`: the title check accepts "ExamStdy · …" with no exam mark. A scholarship exam's footer line must be empty; other exams keep the one-notice check.
- `i18n-test.js`, `adults-first-test.js`, `no-psat89-test.js`: their pages use the hook's `paused: false` (as `tests/lib.js` already does for every suite), so they keep testing the paused exams' code.
- `age-unlock-test.js`: chooses English, because the site opens in Marathi now. The "usual line" accepts the parents' wording.
- `msse-test.js`: the official names.
- `pack-test.js`: compares the registered SAT pack with pack.json as published (without the "paused" note).
- `phase4c-unit-test.js`: privacy pin and date, and the sign-in bullet.
- `platform-practice-test.js`: the new privacy opening line and sign-in bullet.

From this session: `onboarding-test.js`, `p4a-test.js` and `p4a-upgrade-test.js` (see above). No unrelated assertion was weakened.

## Suite results
**How they were run.**
- All 137 `tests/*-test.js` suites ran through `tests/run-suites.js` / `tests/r5-env.js`.
- The browser suites used `BASE_URL=http://127.0.0.1:5790/`, a static server on this worktree. **Watch out on this PC: the shell profile already sets `BASE_URL=http://127.0.0.1:5500/`, and port 5500 serves an older tree (styles.css?v=71).** Suites that build their own server (landing-g3, onboarding) need `BASE_URL=` (empty).
- Every failure was compared with production b8985db1, run the same way from a temporary worktree on port 5791.
- Suites that failed while two batches ran in parallel were re-run alone. The Python server's small backlog gave ERR_CONNECTION_REFUSED and ERR_NO_BUFFER_SPACE under load. Only the solo results are listed.
- Static checks: `node --check` passes on script.js, questions.js, build-bank.js, account.js, core/{workspace,i18n,strings,exam-router}.js, packs/registry.js, tools/build-packs.js, sw.js and brand.js. `node tools/build-packs.js --check`: every pack.js and registry.js is up to date. **`node tools/validate-content.js --all`: 0 errors, 0 warnings** in all 14 banks (msse-en 675 items, msse-intel 705, msse-math 619, msse-mr 653, and the 10 others).

**Pass (0 failed)**

| Batch | Suite: passed |
|---|---|
| Release and touched suites | scholarship-only 355 (unit alone: 92) · civil-pause 190 · i18n 63 · msse 121 · msse-practice 30 · msse-polish 33 · practice-marathi 151 · exam-routing 162 (was 151/11 on this PC; the route-server slash fold-in fixes it) · adults-first 150 · age-unlock 22 · phase4c-unit 276 · platform-practice 182 |
| Landing, sign-up, routing | landing-fit 983 · landing-funnel 34 · landing-v2 125 · landing-g3 44 · question-link 140 · intent 50 · signup-first 71 · signup-fast 101 · pwa 38 · csp 49 · picker-polish 38 · practice-nav 63 · practice-option-marks 30 · pyq 39 · preview 42 · mock 255 · m0-signup-flow 61 |
| Node and unit | build-packs-safety 8 · coach 45 · scoring 30 · spr 14 · irt-sim 19 · math-quality 14 · content-toolchain 267 · site-stats 168 · seen 5 · variety 16 · cap-monotonic (ok) · p4c-edge 96 · p4c-final-exponent 15 · p4c-final-harder 13 · p4c-r2-row-gone 8 · p4c-sync-sim 9 · parent-nopin-edge 18 · payments-edge 99 · perf 1 · scoring-identity 25 · pyq-key-multi 4 · pyq-key-shift 5 · family-pin-reset 48 · family-pin-reset-edge 28 · ops-issue-edge 16 · inapp 26 · acquisition 96 · india-signup 30 |
| SQL (pglite) | birth-year 20 · content-agents 54 · content-reports 48 · family-picker 99 · family 122 · ops-issues 22 · p4c-sql-attack 90 |
| SAT and layout browser suites (paused exams brought back by the test hook) | browser 113 · desktop 224 · desktop-retest 331 · layout 32 · chip 12 · bar 42 · doubletap 5 · fig-layout 5 · float-usefulness 23 · width-sweep 93 · phase2-extra 51 · phase2-layout 32 · phase2b 105 · phase2b-extra 47 · phase3-extra 26 · phase3-layout 9 · p2c-retest 66 · p4a-level 57 · qtypes-e22 63 · repetition-browser 14 (needs `REPBR_PORT`; 5749 is held by an old tester server) · slow-timer 17 · no-easy 37 · auth-confirm 40 · r5-sw-update 6 · admin-dashboard 100 · xbrowser 66 · xbrowser-keys 40 |

**Fail, with the same failing checks at production b8985db1 (pre-existing on this PC; none involve this release's code)**

| Suite | This branch | b8985db1 | Cause |
|---|---|---|---|
| onboarding | 198/2 | 198/2 | "Exams" nav link 43x44 at 360 and 390 |
| p4a | 97/8 | 97/8 | SAT dashboard widths, phone scenario |
| p4a-upgrade | 13/1 | 13/1 | satprep:weak-levels written on load |
| p4a-explore | 159/12 | 143/14 | the same nav-label clip checks (base had extra load flakes) |
| phase2 | 87/4 | 87/4 | filtered-pool and shortcut-hint checks |
| phase2b-upgrade / phase3-upgrade / p4-upgrade / upgrade | fail | same checks | old-ref fetch and resume checks |
| phase2c-upgrade | 29/1 (half-done test resume) | 18/1 (crash at `.mb-topic`) | fails at both; the same old-ref upgrade path, flaky on this PC |
| phase2c | 182/1 | 173/3 | "table threw" protocol timeout |
| phase3 | 261/2 | 261/2 | plan goal checks |
| phase4c | 7/8 | 7/8 | sign-in screen expected first |
| p4c-tester-browser | 59/5 | 59/5 | consent, layout, and three suites needing a real Supabase on 5510 |
| p4c-xbrowser, p4c-r2-xb-consent, p4c-r6-links, p4c-final-parent, p4c-final-upgrade, p4c-r2-break, p4c-retest1 | fail | same | flows removed earlier (parent sign-up, outside-India sign-up), or LAN_URL |
| pack | 53/33 | 53/33 | views vs script.js@6c0320d |
| loader | 56/7 | 56/7 | vs expandSection@04e7ca4 |
| dashboard-pack | 52/3 | 52/3 | SAT chart vs 6d06eb5 |
| qtypes | fail | same | vs script.js@88298ca |
| banner-layout | 38/16 | 38/16 | SAT landing banner overlap |
| no-psat89 | 26/1 | 26/1 | Settings test select at Large, 360px |
| tour | 88/1 | 81/3 | expects "PSAT 8/9" (removed 2026-11-29) |
| settings | stops after 11 | same | `.mb-topic[data-bank-topic="geometry"]` |
| ops | 12/1 | 12/1 | insights/index.html links admin.html |
| exam-builder | 120/8 | 120/8 | Olympiad request flow |
| migration | fail | same | legacy fetch list |
| tmp-hygiene | 4/4 | 4/4 | Windows signals |
| meta-ads-budget-floor | 1/2 | 1/2 | `python3` not on PATH |
| payments | 18/1 | 18/1 | msse packs not in plans.json sellable list |
| landing-funnel-sql, one-step-signup-sql, phase4c-sql | 1 fail each | same | migration-count pins (msse_packs migration) |
| r6-sw-update | 2/10 | 2/10 | needs two different SHELL_VERSIONs |
| r5-edge-links, r5-links-browser, r5-real-client, r5-second-browser, level-parity, p4c-final-newq, p4c-r2-mock-atomic | crash | same | need SB_BASE_URL, OLD_URL/NEW_URL, port 5520, or data/v3 on origin/master |

So nothing fails because of this release. The pre-existing PC failures above are not fixed here; they are outside item 0.

## brand.js (supabase/functions/_shared/brand.js)
Only `description` (meta, manifest) and `PRIVACY_UPDATED` changed. The functions never read either one; templates.js uses `trademarkEmailLines` and the name, which are unchanged. The pages load brand.js as a static file (`?v=26`), so the release works without a function redeploy. A later redeploy only syncs the bundled copy, with no change to emails.

## For the tester and compliance: look hard at these
1. **The sign-in/sign-up screen still has its short line**: "ExamStdy is an independent practice site, not affiliated with any exam body." (`[data-tm-plain]`, brand.js). The owner's 20:30 instruction named the MSCE line on the home page, landing pages and signed-in home, and those are done. This generic line on the shared sign-in screen is outside that list, so I left it. Under the owner's lean-compliance rule it may also need to go: it is a one-line change in brand.js `apply()` (or `index.html` line 294) plus the phase4c-unit check, if compliance agrees.
2. **"Every click is tracked":** card clicks, Sign up and Sign in (top bar and footer) are counted. The language switch and the footer's Privacy, Trademarks, email and opt-out links are not, because there is no event type for them. Adding one needs a migration (site_events type check), which this static release must not have.
3. **Headline hook:** the headline asks whether the child can solve real exam questions, and each card's button opens the five real 2026 past-paper questions (verified per question id against content-dist `pyq.year`). If the landing-hook rules mean a real question inside the headline itself, that is a design follow-up.
4. **Settings switcher** (behind `FEATURES.examSwitcher`, off in production): with a stored SAT choice its select is empty and "My exams" says "No exams yet." in English. It isn't reachable in production.
5. Root resume at phone and desktop, signed in and out, in both languages. Back from `/msse-4/` to `/`. Paused paths and aliases. One-screen fit at 360, 390 and 1366.
6. **For whenever SAT is un-paused (not now):** account.js `onlyOldSatProgress` doesn't know whether SAT is paused, because the registry loads only after sign-in. A signed-out device with only old SAT progress would still get visitor mode rather than the sign-in screen. Revisit it with any un-pause.
7. The privacy notice's new opening line ("Practice for the other exams it offered before 8 December 2026 is paused; … that practice data is still kept …") is a factual data statement, not a coverage disclaimer; compliance should confirm the wording.

## Housekeeping
- The temporary base worktree `.claude/worktrees/scholar-base` (b8985db1, detached) was used for the comparisons and then removed (`git worktree remove`, `git worktree prune`). `git worktree list` now shows only the main checkout and `scholar`.
- Files changed this session (uncommitted): `tests/onboarding-test.js`, `tests/p4a-test.js`, `tests/p4a-upgrade-test.js`, `tests/p4c-tester-browser-test.js`, `tests/xbrowser-test.js`, `tests/xbrowser-keys-test.js`, `tests/admin-dashboard-test.js`, and this report. No app file changed this session, so no cache-buster bump was needed beyond the WIP's (styles v74, strings v8, i18n v3, registry v20, router v10, workspace v38, script v49, account v49, brand v26, SHELL_VERSION 129).
- The two local static servers (ports 5790 and 5791) end at their background time limit.
- Probes are in %TEMP% (`scholar-probe*.js`), not in the repo. Screenshots `tests/screenshots/scholarship-*.png` are ignored by git.
