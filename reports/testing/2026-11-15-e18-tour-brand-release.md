# Release test: E1.6 dashboard + E1.8 tour + ExamStdy rename

- Date: 2026-11-15, tester agent
- Commits: **d46e4c1** (final, as the coordinator asked) and e47624b (first pass). All results below are for d46e4c1 unless marked otherwise. Everything that also ran on e47624b gave the same result there, except the wording checks that d46e4c1 changed.
- Trees: clean `git archive` exports. d46e4c1 is at `scratchpad/rel2`, served on 127.0.0.1:5595. The demo copy (DEMO_MODE true in config.js only, not committed) is at `scratchpad/demo2` on :5596. For e47624b the same layout was used: `rel` on :5593 and `demo` on :5594.
- Tools: SATPREP_TOOLS=/Users/anuppatil/Projects/SATPrep/tests, Chrome via puppeteer-core.

## Verdict: FAIL

Two bugs in the new tour code. Neither is a crash or loses data.

1. **Medium.** On screens narrower than 1024 px, "Show me: Privacy notice" puts the link completely under the bottom sheet. The developer had flagged this one.
2. **Low-Medium.** When the tour opens, keyboard focus starts on "Skip tour" instead of "Next", so pressing Enter right away ends the tour.

Everything else passed: brand checks, demo mode, the regression suites, golden, overflow, and the tour on desktop, tablet and phone in light and dark.

## Tested

| Check | Command / method | Result (d46e4c1) |
|---|---|---|
| Syntax | `node --check` account.js, brand.js, sw.js, core/tour.js, script.js | all ok |
| tour-test | `node tests/run-suites.js tour-test ...` (BASE_URL :5595) | 86 passed, 0 failed |
| browser-test | same run | 113 / 0 |
| p4a-test | same run | 105 / 0 |
| phase4c-test | same run | first run 120 / 2: "consent" and "recovery" crashed with a detached frame and a navigation timeout. The run took 1001 s against the usual 59 s while the machine was loaded. Re-run alone: **187 / 0** (59 s). Treated as environmental flakiness. |
| pwa-test | same run | 38 / 0 (re-run 38 / 0) |
| phase4c-unit-test | same run | 261 / 0 |
| golden check | `"golden/golden check"` | 33 / 0 |
| e47624b, same suites | on :5593 | tour 86, browser 113, p4a 105, phase4c 187, pwa 38, unit 260, golden 33/33, all 0 failed |
| New probe | `node tests/e18-release-probe.js` (new file, below) | d46e4c1: brand, focus, demo, showme and edge 74 passed / 6 failed; tourwidths and sweep 41 / 0 |

### Tour (tests/e18-release-probe.js `tourwidths`, `focus`, `edge`)
- Sizes 1920x1080, 1280x800, 1024x768, 1023x768, 900x1200, 820x1180, 768x1024, 430x900, 390x844 and 360x640, each in light and dark. All 5 steps were shown, with no horizontal scroll, the card fully on screen and no clipped text. On desktop the pop-over never covers its target. Below 1024 px a bottom sheet is used, and the target's top stays above the sheet on every step. Buttons are at least 60x44. No console errors and no failed requests. PASS.
- A new profile sees the tour once after onboarding, whether it is skipped or submitted. After a reload it does not come back, and the profile stores `tourSeen: 1`. A returning user with scores never gets it. An onboarded profile from before E1.8 (no tourSeen, no scores) gets no tour on load. PASS.
- Keyboard: ArrowRight and ArrowLeft move between steps. Tab and Shift+Tab stay inside the tour. Enter on Next reaches step 5, and Enter there starts today's set. Skip moves focus to #settingsBtn. "Take the tour" works by keyboard, and Esc returns focus to #settingsBtn. PASS, except the initial focus (Bug 2).
- Roles: the tour is a modal `dialog` (`:modal` true). Its name is "Quick tour" (sr-only h2) and its description is the step text. The step line is `aria-live=polite`. The "Where do I find…?" panel is modal and named, focus goes to its labelled search field, the close button is labelled "Close", "no results" is `role=status`, and each Show me button is labelled "Show me: <task>". Esc on the panel returns focus to "Where do I find…?". Got it after a Show me moves focus to the control it pointed at (e.g. #goalEditPlan, #settingsTest, #acctExport). PASS.
- Tour text on d46e4c1: step 3 reads "Timed practice tests that follow the PSAT 8/9 format." PASS.
- Edge cases: resizing 1280 to 390 with the tour open switches it to a sheet, and resizing back restores the pop-over. Three rapid Next clicks land on step 5 without starting practice. Double-clicking "Start today's practice" gives one quiz screen. Replaying after leaving a set mid-way works. Double-clicking "Take the tour" opens one tour dialog. With prefers-reduced-motion it still opens as a sheet. Corrupted `sat-prep-profile` / `sat-prep-settings` values still load (onboarding screen, no page errors). PASS.

### Tablet 768–1023 (bottom sheet)
At 1023x768, 900x1200, 820x1180 and 768x1024 the tour is a full-width bottom sheet, 132 px tall. Every tour step's target sits above the sheet. PASS. Show me fails only for Privacy notice (Bug 1).

### Show me (`showme`)
All 9 tasks were tested at 1920, 1280, 1023, 768, 430, 390 and 360: Change exam, Set my exam date, See my mistakes, Take a full mock test, Change my daily goal, Parent report, Download my data, Privacy notice, Dark theme or text size.
- Desktop (1920, 1280): all 9 are highlighted with the pop-over beside the target. PASS.
- Below 1024: 8 of 9 pass, including Download my data and Parent report near the bottom of Settings. **Privacy notice fails at every narrow width** (Bug 1).

### Brand (`brand`, d46e4c1 wording)
- The page title is "ExamStdy". The visible header brand is "ExamStdy". The privacy title names ExamStdy and its body has the notice. The confirm page title is "ExamStdy · Confirm". apple-mobile-web-app-title is ExamStdy.
- The manifest name and short_name are "ExamStdy". The description "Adaptive exam practice with instant feedback and timed practice tests." is identical in brand.js, the meta description and the manifest, with no SAT or GRE.
- The tagline exactly matches the coordinator's wording.
- Trademark notice, read live:

  > SAT®, PSAT™ 10 and PSAT™ 8/9 are trademarks registered or owned by the College Board, which is not affiliated with, and does not endorse, this product. PSAT/NMSQT® is a registered trademark of the College Board and the National Merit Scholarship Corporation, which are not affiliated with, and do not endorse, this product. GRE® is a registered trademark of ETS. This product is not endorsed or approved by ETS. JEE (Main) and NEET (UG) are conducted by the National Testing Agency (NTA), and JEE (Advanced) by the Indian Institutes of Technology under the Joint Admission Board; UPSC and MPSC are the Union and Maharashtra Public Service Commissions. ExamStdy is not affiliated with, endorsed by or approved by any of these bodies, or by the National Medical Commission; their names are used only to describe the exams the practice is for.

  Every notice on the page has the same text. It includes the ETS sentence and the JAB wording.
- No visible "SAT Prep" on the sign-in page, dashboard, Settings, the find panel, the quiz screen, privacy.html or confirm.html (innerText scan). In source files it appears only in code comments (build-bank.js, sw.js header).
- The data download is named `examstdy-my-data-2026-11-15.json`.
- PASS.

### Demo mode (`demo`)
How it was simulated: config.js DEMO_MODE true in an uncommitted copy. Chrome mapped the host `demo.examstdy.test` to 127.0.0.1 (`--host-resolver-rules`), so the host counts as non-local, and treated that origin as secure.

Checked at 1280 and 390:
- `isDemo()` is true and the visitor lands on the dashboard with no onboarding.
- The banner reads "Demo: progress stays in this browser only."
- The chart shows 2 sample lines labelled "Sample data: finish a set to see yours".
- The tour opens at Step 1 of 5 on the first view. Step 2 highlights the sample chart.
- The tour does not come back on the second visit.
- No errors and no failed requests.

PASS.

### No horizontal overflow (`sweep`)
- Tested widths 320, 360, 375, 390, 414, 430, 480, 600, 700, 768, 820, 900, 1000, 1023, 1024, 1100, 1280, 1440, 1680 and 1920. At each width I checked the tour at step 1 and at step 5, the dashboard, the Settings dialog content and the find dialog.
- The sign-in page and privacy.html were checked at 320, 360, 390, 768, 1024 and 1920.
- No overflow anywhere. PASS.

## Bugs

### Bug 1: "Show me: Privacy notice" hides the link under the bottom sheet below 1024 px. Severity: Medium.
- **Steps:** 390x844 (also 360x640, 430x900, 768x1024, 1023x768). Open Settings, choose "Where do I find…?", then "Show me" next to Privacy notice.
- **Expected:** the Privacy notice link is outlined and visible above the sheet.
- **Actual:** the sheet ("Settings, at the end of Account." / Got it) covers the link and its outline completely. At 390 the link is at top 765 / bottom 809 and the sheet top is 736. At 360x640 the link top is 560 and the sheet top is 532.
- **Cause:** the Settings dialog is already scrolled to its end (scrollTop 547 = max 547). `scrollToTarget()` in core/tour.js cannot scroll the dialog further, and nothing adds room under the last item.
- **Evidence:**
  - Screenshots: tests/screenshots/e18-release/e18-bug-privacy-under-sheet-390.png and e18-showme-{360,390,430,768,1023}-privacy.png.
  - The probe's `showme` scenario fails with "target under the sheet".
  - The other bottom-of-Settings items pass at every width. Download my data and Parent report are visible above the sheet (e18-showme-360-export.png).

### Bug 2: the tour opens with focus on "Skip tour", not "Next". Severity: Low-Medium (accessibility).
- **Steps:** new profile at 1280 or 390. Skip onboarding, mouse or keyboard. When the tour appears, press Enter.
- **Expected:** focus on Next, which is what the module header and `render()` intend. Enter moves to step 2.
- **Actual:** `document.activeElement` is `.tour-skip`, so Enter closes the tour after step 1. The same happens for "Take the tour" from Settings. Show me is fine (focus goes to Got it).
- **Cause:** `showModal()` focuses the first focusable element in the dialog (Skip). `render()` only moves focus to Next when focus is outside the dialog or on a disabled button.
- **Evidence:**
  - Probe `focus`: "FAIL initial focus on Next "link-btn tour-skip"".
  - A separate probe shows that after pressing Enter the tour is closed.
  - Screenshot tests/screenshots/e18-release/e18-demo-1280-tour1.png shows the focus ring on Skip tour.
  - tests/tour-test.js only checks that focus is inside the dialog, so it misses this.

### Notes (not bugs)
- I first tried running from the pre-existing worktree `scratchpad/deploy-master`. Another session checked it out to 7d22f86 and edited files in it during my first suite run (13:05), so I threw those results away. Every result in this report comes from clean archives of the stated commits. I removed my untracked files from that worktree.
- The tour's mock step and the dashboard use "PSAT 8/9" without ™. This was already the case on the dashboard before this release; it is for compliance to decide.
- The demo banner (bottom-left, pointer-events none) sits over a corner of the Practice cards at 1280. This was already the case before this release and is cosmetic.

## Not tested
- A real screen reader (VoiceOver, NVDA). I checked roles and names through the DOM only.
- The tour without the test hook in a non-automated browser (it is off under webdriver by design). Demo mode on the real examstdy.com host over HTTPS: I simulated it with a mapped host and the secure-origin flag.
- Safari and Firefox, and real phones. Everything here was Chrome headless with emulated viewports.
- The study timer's IST-midnight reset and the mistake-bank flows were covered only by browser-test and p4a-test (passing). Nothing in this release changes them.
- Content files changed between e47624b and d46e4c1 (content/math-in, content/phy, tools/). These are not part of this UI release and I did not validate them.

## Files
- Probe (new): /Users/anuppatil/Projects/SATPrep/tests/e18-release-probe.js. Usage: `EXPECT_BRAND=d46 BASE_URL=... DEMO_URL=... node tests/e18-release-probe.js [tourwidths showme focus brand demo sweep edge]`
- Screenshots (d46e4c1): /Users/anuppatil/Projects/SATPrep/tests/screenshots/e18-release/ (127 files, gitignored)
