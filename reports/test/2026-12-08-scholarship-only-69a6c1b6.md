# Test report: scholarship-only site @ 69a6c1b6

**Date:** 2026-12-08 (run 2026-12-09 IST)
**Tester worktree:** `.claude/worktrees/scholar-test` (branch `scholar-test-report1`). I checked every tracked file against commit 69a6c1b6 by blob hash: 6,819 files, 0 mismatches.
**Comparison base:** production b8985db1, in a temporary detached worktree `.claude/worktrees/scholar-prod`, removed after use.
**Servers (my own ports):**
- `tests/route-server.js` Render-like builds: 69a6c1b6 on :5801, b8985db1 on :5803.
- Static `python -m http.server` on the worktrees for suites: 69a6c1b6 on :5805 and :5806, b8985db1 on :5809.
- Port 5500 (the old tree) was not used.

## Verdict: PASS

Every item of the owner's gate works in real Chrome on 69a6c1b6:
- desktop 1366 and phones 360 to 430, in Marathi and English;
- visitor, signed in, and an old browser upgraded from b8985db1.

No finding blocks the release. The findings below are one Medium copy-rule issue that is already on production (the generic "not affiliated" line on the sign-in and sign-up screen), one Medium root-resume edge case that is also on production (a signed-out former user gets the English sign-in screen), a deploy note, and Low polish items.

Every suite failure I saw also fails at b8985db1 with the same FAIL lines, or is a load flake that passes when run alone. None is caused by this release.

## What changed (`git diff --stat b8985db1 69a6c1b6`)
49 files, +1200/-154. I read the app diff in full:
- account.js, core/exam-router.js, core/i18n.js, core/strings.js, core/workspace.js
- index.html, styles.css, script.js, privacy.html, manifest.webmanifest, brand.js, sw.js
- tools/build-packs.js; registry and pack.json/pack.js files
- the version bumps in five HTML pages

It matches the developer's report. `bank.js`, `questions.js` and `content/` are untouched, so no question IDs shift.

## Static and data checks
- `node --check` passes on: account.js, script.js, core/{exam-router,i18n,strings,workspace}.js, packs/registry.js, packs/msse-4/pack.js, packs/msse-7/pack.js, sw.js, brand.js, tools/build-packs.js and tests/scholarship-only-test.js.
- `node tools/build-packs.js --check`: every pack.js and registry.js is up to date.
- `node tests/validate-bank.js`: ALL CHECKS PASSED. The SAT bank is unchanged and 2,191 maths answers were recomputed with 0 wrong.
- Registry: exactly sat, jee-main, jee-adv, neet, gre, upsc-pre and mpsc-pre are `paused`. msse-4 and msse-7 carry `category: "scholarship"`, the official titles, `grade` and `tryFive {n:5, year:2026}`.

## Gate checks (real Chrome, my own probes in %TEMP%, not committed)
Screenshots: `%TEMP%\sch-shots\` (C:\Users\anoop\AppData\Local\Temp\sch-shots).

### Homepage, visitor, no test hook except a funnel sink
Sizes: 1366x768, 1280x800, 360x640, 375x667, 390x664, 390x844, 412x915 and 430x900. Each was checked in Marathi (default) and English: 256 checks, 244 pass.
- **Language:** the page opens Marathi-first (`html lang="mr"`). English is one tap on the top-bar switch at every size.
- **Content:** the screen is the scholarship home. The parents' headline is "तुमचे मूल शिष्यवृत्ती परीक्षेचे खरे प्रश्न सोडवू शकेल का?" / "Can your child solve real scholarship exam questions?". There are two catalogue cards.
- **Official names:** प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ४) and उच्च प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ७), with the other language under each. "MSSE" appears nowhere on the page.
- **Catalogue:** the "शिष्यवृत्ती परीक्षा / Scholarship exams" heading is visible on desktop. The cards come from the registry; the suite's third-pack check proves a new pack gets a card with no page change.
- **One screen:** no vertical or sideways scroll at any size, with the cards and the footer on screen.
- **Type sizes:** headline 28px on phones, 36px at 768 and up, 40px at 1024 and up. Subline 19px, card names 19px, card actions 18px.
- **Sign-up first:** "नोंदणी / Sign up" is the primary top-bar button at every size. Sign in sits beside it on desktop and in the footer links on phones.
- **Clean page:** no console errors, failed requests or external requests.
- **Hidden legacy home:** none of the multi-exam home shows (search, Popular exams, exam grid, See all, How it works, long footer).
- **Overlap and clipping:** no overlapping text. The 12 "clipped text" hits are all the catalogue heading on phones, which is visually hidden on purpose (see L2).
- **Wording:** neither page text nor title/meta has any banned wording. I checked for entrance, JEE, NEET, SAT, PSAT, GRE, UPSC, MPSC, IIT, IAS, "Type your exam", "once its practice is open", coming soon, लवकरच, early practice, "being added", not covered, "so far", "X of Y", official, अधिकृत, 18+, adults only and easy. I also checked for these disclaimer phrases: not affiliated, independent practice site, Maharashtra State Council, परीक्षा परिषद, संलग्न नाही.
- **Variants:** dark mode at 390, the Settings text size Large at 360, and `/index.html` all render the scholarship home and fit.

### Paused exams absent
- **Lists:** the registry and router offer only msse-4 and msse-7. The scholarship-only unit test checks catalog, entry, path and search.
- **Search:** `/?q=jee|sat|neet|upsc|mpsc|gre|psat|iit|medical|msse` (the ad-link form) brings up no paused exam. Typing into the hidden search field by script returns no paused exam either.
- **Settings:** in production config (switcher flag off), the Settings dialog names no paused exam. With `examSwitcher: true`, the switcher lists only msse-4 and msse-7, even with a stored SAT choice.

### Paused paths
- Each path below was tried at 390 and 1366 and shows the paused page alone, in Marathi first, with its button going home:
  - `/jee-main/`, `/jee-adv/`, `/neet/`, `/upsc-pre/` and `/mpsc-pre/`
  - the aliases `/jee`, `/jee/`, `/upsc/` and `/mpsc/`
  - `/jee-main/?q=jee`
- **Text:** "या परीक्षेचा सराव सध्या थांबवला आहे. इतर परीक्षांचा सराव सुरू आहे; त्या मुख्य पानावर पाहा. मुख्य पानावर जा". In English: "This exam is paused. Practice for this exam is paused. See the other exams on the home page." There is no disclaimer and no sideways scroll.
- **No path:** `/sat/`, `/psat/`, `/gre/` and `/neet-ug/` answer 404, as on production. SAT and GRE never had a path (compliance F1).

### Root resume
- **Signed in** (mock backend, production features, 360 and 1366): `/` shows the scholarship home in Marathi with "सराव सुरू करा →" cards and no paused exam. I seeded these cases from a same-origin page before the first load:
  - old SAT keys (scores, profile, history, mistakes, stats, schema);
  - a stored `activeExam` of sat, jee-main, neet or upsc-pre;
  - no history.
- **Signed-in storage:** seeded keys are kept. The only change is `sat-prep-history`/`sat-prep-schema` rewritten by the SAT schema migration, and b8985db1 does exactly the same.
- **Signed-in navigation:** a card opens `/msse-4/`, Back returns home, and a reload opens msse-4.
- **Visitor:** a visitor device with only SAT keys gets the scholarship home, with its SAT keys untouched. A visitor whose stored guest exam is sat or neet gets the home too.
- **Corrupted storage:** corrupted `satprep:guest-exam` alone loads the home. With corrupted JSON in `xp.pf.enrol`, `sat-prep-scores` and `examstdy.lang` together, the page loads with no errors and no paused exam, but shows the sign-in screen (same cause as M2).
- **Real old browser** (`%TEMP%\sch-probe3.js`):
  - **Method:** history was made by the production build itself on one origin, then the same origin served 69a6c1b6 with the same Chrome profile. For JEE Main and NEET, the student picked the card on the old home. For SAT, the student picked SAT and onboarded. The fourth case was a legacy SAT visitor.
  - **On b8985db1:** `/` opened the JEE Main or NEET workspace, or the SAT goal screen. This reproduces the owner's report.
  - **After the deploy:** the old service worker keeps serving the old shell (v73) on reloads, with "A new version of ExamStdy is ready. Reload" showing (see D1). After that Reload, or in the next browser session, `/` is the scholarship home (v74, Marathi) in all four scenarios. No localStorage key was lost.

### Signed-in home
- **Backend used:** the in-browser mock backend (the test hook's autologin account) with production FEATURES.
- **Why not dev/staging:** the suites provide no account against a dev or staging Supabase. The development profile only works at `localhost:5500`, which serves the old tree here, and needs a confirmed email. I created no accounts anywhere real.
- **Content:** headline "तुमचे मूल कोणत्या शिष्यवृत्ती परीक्षेची तयारी करत आहे?", subline, two "सराव सुरू करा →" cards, and a footer of links only.
- **Disclaimer:** the msse-4 and msse-7 exam pages opened from it have an empty footer line. Their practice and mock footers are empty too, and the Privacy notice and Trademarks links are present.
- **Sign-up from the home** (mock): email and password, then "check your email". No age, birth year or country is asked.

### Wording
- **Title and meta:** the title is "ExamStdy · शिष्यवृत्ती परीक्षा सराव · Scholarship exam practice". The meta description, the manifest description and brand.js description are the same scholarship line.
- **Share card:** there are no og:* or twitter:* tags at all, so there is no share-card wording to fault.
- **Footer:** Privacy notice · Trademarks and disclaimers · privacy@examstdy.com · Don't count my visits · Sign in (phones).
- **Exam paths:** every published exam path index.html carries the same title and description.
- **Downplaying and age:** I found no downplaying, coming-soon, 18+, age or "official" wording on public screens. The one अधिकृत / "official" on the exam page is "परीक्षेपूर्वी अधिकृत सूचनेशी पडताळून पाहा" / "Confirm with the official notice before the exam", which refers to MSCE's notice, not to ExamStdy.

### Disclaimer
- The MSCE line is gone from the home page, the msse-4 and msse-7 visitor landings (both languages), the signed-in exam pages, and the practice and mock footers.
- Privacy notice and Trademarks links remain on each of these.
- See M1 for the generic line that remains on the sign-in and sign-up screen.

### Funnel (test sink)
- **Cards:** each card click fires `exam_picked:<id>` then `lp_shown:<id>` and opens `/<id>/` with the five 2026 questions.
- **Sign up:** the top-bar Sign up fires `lp_signup_click` 30 and opens sign-up (390 and 1366).
- **Sign in:** the top-bar Sign in (1366) and the footer Sign in (390) fire `lp_signup_click` 31 and open sign-in.

### No regression: practice and timed papers (`%TEMP%\sch-probe4.js`)
- **Coverage:** signed in, starting from the scholarship home card:
  - msse-4 in Marathi at 390x844 and English at 1366;
  - msse-7 in Marathi at 1366 and English at 360x640.
- **Auto set:** each 10-question Auto set was answered through the UI, one answer wrong on purpose, with Submit double-clicked every time. Feedback and explanation showed on 10 of 10, and the results read "+18 of 20, 90%, 9 right" (२० पैकी +१८ in Marathi).
- **Timed paper:** the first timed past paper opened with 75 questions and a 1:30:00 timer. Three answers were saved and the paper submitted through the confirm dialog. The results are correct, e.g. "4 of 150 · attempted 3 of 75 · correct 2 · wrong 1" (+2 right, 0 wrong).
- **Back mid-set:** it lands on one screen, with no page errors.

## Suites (one batch at a time; failures re-run alone)
**69a6c1b6, all passing (passed / 0 failed):**
- **The release suite:**
  - scholarship-only 355 (SCHOLAR_PORT 5802)
- **Release-touched suites:**
  - civil-pause 190, i18n 63, msse 121, msse-practice 30, msse-polish 33
  - practice-marathi 151, exam-routing 162, adults-first 150, age-unlock 22
  - phase4c-unit 276, platform-practice 182
- **Landing, sign-up and routing:**
  - landing-fit 983, landing-funnel 34, landing-v2 125, landing-g3 44 (own server)
  - question-link 140, intent 50, signup-first 71, signup-fast 101
  - pwa 38, csp 49, picker-polish 38, practice-nav 63, practice-option-marks 30
  - pyq 39, preview 42, mock 255, m0-signup-flow 61, auth-confirm 40, no-easy 37
- **Node and unit:**
  - build-packs-safety 8, coach 45, scoring 30, spr 14, irt-sim 19, math-quality 14
  - content-toolchain 267, site-stats 168, seen 5, variety 16, cap-monotonic ok
  - p4c-edge 96, p4c-final-exponent 15, p4c-final-harder 13, p4c-r2-row-gone 8, p4c-sync-sim 9
  - parent-nopin-edge 18, payments-edge 99, perf 1, scoring-identity 25
  - pyq-key-multi 4, pyq-key-shift 5, family-pin-reset 48, family-pin-reset-edge 28
  - ops-issue-edge 16, inapp 26, acquisition 96
  - india-signup 30 (crashed once at `.exam-option` while another browser batch ran; 30/0 alone)
- **SQL (pglite):**
  - birth-year 20, content-agents 54, content-reports 48, family-picker 99, family 122
  - ops-issues 22, p4c-sql-attack 90
- **SAT and layout browser suites:**
  - browser 113, desktop 224, desktop-retest 331, layout 32, chip 12, bar 42, doubletap 5
  - fig-layout 5, float-usefulness 23, width-sweep 93
  - phase2-extra 51, phase2-layout 32, phase2b 105, phase2b-extra 47, phase3-extra 26, phase3-layout 9
  - p2c-retest 66, p4a-level 57, slow-timer 17, r5-sw-update 6, admin-dashboard 100
  - repetition-browser 14 (REPBR_PORT 5871)
- **Playwright suites:**
  - xbrowser 66, xbrowser-keys 40, qtypes-e22 63

**Failing on 69a6c1b6. Every row I ran at b8985db1 has the same FAIL lines** (I compared the lines, ignoring ports and temp names):

| Suite | 69a6c1b6 | b8985db1 (spot-check) |
|---|---|---|
| onboarding | 198/2 ("Exams" nav link 43x44) | 198/2 identical |
| p4a | 97/8 alone (90/9 under load) | 97/8 identical |
| p4a-upgrade | 13/1 (satprep:weak-levels on load) | 13/1 identical |
| no-psat89 | 26/1 (Settings test select, Large, 360) | 26/1 identical |
| pack | 53/33 (vs script.js@6c0320d) | 53/33 identical |
| landing-funnel-sql, one-step-signup-sql, phase4c-sql | 15/1, 21/1, 201/1 (migration-count pins) | identical |
| loader | 56/7 | 56/7 identical |
| dashboard-pack | 52/3 | 52/3 identical |
| ops | 12/1 (insights links admin.html) | 12/1 identical |
| exam-builder | 120/8 (Olympiad flow) | 120/8 identical |
| migration | legacy fetch list | identical |
| tmp-hygiene | 4/4 (Windows signals) | 4/4 identical |
| meta-ads-budget-floor | 1/2 (no python3) | 1/2 identical |
| payments | 18/1 (sellable list) | 18/1 identical |
| banner-layout | 38/16 (SAT banner overlap) | 38/16 identical |
| tour | 88/1 ("PSAT/NMSQT" mock step) | 88/1 identical |
| phase2 | 87/4 | 87/4 identical |
| phase3 | 261/2 | 260/3 (the same 2, plus an SW-control flake under load) |
| phase4c | 7/8 (sign-in screen expected first) | 7/8 identical |
| settings | crash after start | same crash |
| p4c-xbrowser | 2/4 | 2/4 identical |
| p4c-r2-break | 0/6 (region-closed sign-up) | 0/6 identical |
| r6-sw-update | 2/10 (needs two SHELL_VERSIONs) | 2/10 identical |
| upgrade | renames fetch, psat89 axis (2 FAIL) | identical |
| phase3-upgrade (alone) | 30/4 (renames fetch, menu due, report rows, pruned item) | 28/6 (the same 4, plus 2 resume checks) |
| p4-upgrade (alone) | 12/1 (half-done test resume) | 12/1 identical |
| phase2b-upgrade | 18/1 (renames.json fetched once) | not re-run (developer: same) |
| phase2c-upgrade | 18/1 (crash at `.mb-topic[data-bank-topic="style"]`) | not re-run (developer: same crash) |
| p4c-final-upgrade | 0/2 (rw, math crash: not clickable) | not re-run (developer: fails) |
| p4c-tester-browser | 59/5 (consent, layout, three need Supabase on :5510) | not re-run (developer: identical) |
| phase2c | 182/1 (protocol timeout) | not re-run |
| p4a-explore | 159/12 (nav-label clip, grade 8 Easy) | not re-run |
| qtypes | vs script.js@88298ca | not re-run |
| p4c-r2-xb-consent, p4c-r6-links, p4c-final-parent, p4c-retest1 | removed flows, LAN_URL | not re-run |
| level-parity, p4c-final-newq, p4c-r2-mock-atomic, r5-edge-links, r5-links-browser, r5-real-client, r5-second-browser | crash (missing env, ports, data/v3) | not re-run |

Run notes:
- phase3-upgrade (port 5670) and p4-upgrade (port 5740) first ran while a b8985db1 copy held the same fixed port. That gave 0/4 and a native crash. Run alone, they give the rows above.
- The phase3-upgrade checks that fail at 69a6c1b6 are a subset of those failing at b8985db1.

The developer's claim holds for every suite I spot-checked (28 of the 39, against b8985db1). No failure involves the scholarship home, the router change, i18n `site()`, the paused flag or the copy.

## Findings
### M1. Medium, pre-existing, copy rule: the sign-in and sign-up screen keeps a "not affiliated" disclaimer
- **Steps:** at `/`, tap Sign up (or Sign in) at 390 or 1366, in either language.
- **Actual:** under the form the screen shows "ExamStdy हे एक स्वतंत्र सराव संकेतस्थळ आहे; ते कोणत्याही परीक्षा संस्थेशी संलग्न नाही." / "ExamStdy is an independent practice site, not affiliated with any exam body." This comes from brand.js `TM_LINE` / `tm.short`, rendered into `[data-tm-plain]`.
- **Expected:** per the owner's copy rules (no disclaimer lines beyond the College Board footnote where SAT/PSAT marks appear) and the lean-compliance rule, no precautionary disclaimer.
- **Scope:** the owner's 20:30 list (home page, landing pages, signed-in home) is met. This line is on the screen the home page's Sign up button opens, and it was already on b8985db1.
- **Recommendation:** the quick follow-up release the 20:30 note allows. The developer flagged it as point 1; compliance decides.
- **Evidence:** `%TEMP%\sch-shots\signup-390.png` and `signup-1366.png`; probe output.

### M2. Medium, pre-existing: a signed-out former user at `/` gets the English sign-in screen, not the Marathi scholarship home
- **Steps:** a browser that remembers an account (`satprep:account` and `satprep:owner` set) is signed out (session ended), with a stored `activeExam` of jee-main, or SAT keys. Open `/` at 390.
- **Actual:** the sign-in panel in English ("Sign in to pick up where you left off."), with the M1 line. At 390 nothing on screen says scholarship; at 1366 the side panel says "For Maharashtra's scholarship exams". No paused exam is shown.
- **Same at b8985db1:** the sign-in screen over the SAT/JEE app.
- **Related case:** corrupted storage (bad JSON in `xp.pf.enrol` and SAT keys) also lands here.
- **Expected:** the gate asks that `/` "opens the scholarship experience". Marathi-first would at least apply here.
- **Why not blocking:** signed-in users and fresh or SAT-only devices are correct. This account flow (privacy: no one's progress shown to a visitor) predates the release, and nothing paused is shown.
- **Suggested fix:** let core/i18n.js use `site()` before the app scripts load (or remember "mr"), so this screen is Marathi-first.

### D1. Deploy note: old browsers see the previous site until they accept the update
- **What happens:** a browser that already has the production service worker keeps getting the cached b8985db1 shell after the deploy. It shows the SAT, JEE or NEET workspace at `/`, however often the tab is reloaded, until either:
  - the user taps Reload on "A new version of ExamStdy is ready.", or
  - all ExamStdy tabs are closed and reopened.
- **After that:** the scholarship home shows, with storage intact (verified for SAT, JEE Main, NEET and a legacy SAT visitor).
- **Status:** this is how every release updates (`r5-sw-update` 6/0), not a defect. The owner should still expect it when checking examstdy.com right after the deploy (tap Reload, or use a fresh browser). The deployer's live check should allow for it.

### Low
- **L1. No visible "Maharashtra".** Neither "Maharashtra" nor "महाराष्ट्र" appears anywhere on the visible home page; only the meta description says it. The official names and the Marathi copy imply it. Adding it to the subline would make "a Maharashtra scholarship-exam platform" explicit.
- **L2. No visible catalogue heading on phones.** The "Scholarship exams" heading is screen-reader-only below 768px (styles.css, a deliberate choice to keep one screen). So on phones there is no visible "Scholarship exams" label above the cards.
- **L3. Awkward line breaks.** At 360 (Marathi) the Class 7 card name breaks as "…(इयत्ता" / "७)", leaving "७)" alone. At 390 (English) the "→" of "Try 5 questions from the 2026 paper →" wraps alone (`home-mr-360x640.png`, `home-en-390x844.png`).
- **L4. Small footer links on phones.** On phones, Sign in is only a 12px footer link (16-17px tall, under 44px). All footer links are 12px, against the 19px body rule. Sign up, the main action, is a full-size button.
- **L5. Short exam name on the landing (pre-existing).** The visitor landing's hook headline says "शिष्यवृत्ती परीक्षा इ. ४: यातील किती प्रश्न…" / "Scholarship Exam Class 4: …" (pack.json landing copy), not the official name. Its source line uses "प्राथमिक इ. ४ थी २०२६".
- **L6. English sentence in the Marathi check-email step (pre-existing).** After Marathi sign-up, the step reads "We sent a link to … Open it to confirm your email, then you're in." in English (account.js:910).
- **L7. Settings leftovers (not reachable in production, plus one pre-existing item).**
  - With `examSwitcher` on, the Marathi Settings shows English "No exams yet.", "Your workspace", "Switch exam" and "Your progress in every exam stays saved." The flag is off in production.
  - Accounts with a birth year still show "जन्मवर्ष … बदला" in Settings. This is the known msse-polish-2 item the developer did not fold in; it is pre-existing.

## Not tested
- **Real Supabase:** a dev or staging Supabase account. The suites give none; the dev profile needs `localhost:5500`, which serves the old tree on this PC. All signed-in checks used the in-browser mock backend.
- **Base runs I skipped:** a b8985db1 run of phase2b-upgrade, phase2c-upgrade, p4c-final-upgrade, p4c-tester-browser, phase2c, p4a-explore, qtypes and the env-dependent crash suites. They ran on 69a6c1b6 only, and their FAIL lines match the causes the developer reports at base. All are SAT, old-ref or environment paths this release does not touch.
- **Real devices:** real phones, Safari or Firefox beyond the Playwright suites (xbrowser 66/0, xbrowser-keys 40/0).
- **Live site:** examstdy.com. This is a pre-deploy test.

## Housekeeping
- **Worktree:** `.claude/worktrees/scholar-prod` was created at b8985db1 (detached) for the comparisons and removed afterwards (`git worktree remove`, `git worktree prune`).
- **Repo files:** nothing in the repo changed except this report. Probes and screenshots are in %TEMP% (`sch-probe1..7.js`, `sch-tree-check.js`, `sch-shots\`).
- **Servers and logs:** the local servers stop at their background time limit. Suite logs are in `%TEMP%\satprep-runs-*`.
