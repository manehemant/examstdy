# Release test: E1.8 exam paths and exam picker (e18-exams)

- Final run: **2475a7a** (origin/e18-exams), 2026-11-16, tester agent. This replaces the "PARTIAL: paused" report written on 928fb3a on 2026-11-15.
- Tree: a fresh `git clone` of the repo checked out at 2475a7a, in the scratchpad (`rel3`). It is a real clone, so phase3-test's git steps work. The developer's worktree was not used.
- Servers, all `tests/route-server.js` (render.yaml's build, routes and headers):
  - :5612 strict, used for the probe.
  - :5611 `--compat --dir <same build>`, used for the suites (BASE_URL http://127.0.0.1:5611/).
  - :5615 `--dir` on a copy of the build with `DEMO_MODE: true` in config.js only. Chrome reached it as `demo.examstdy.test` through `--host-resolver-rules`.
  - :5616 the probe's own service-worker server, which it stops to go offline.
  - :5618 a plain static server of the clone, used only for qtypes-e22's harness page (see below). It was never on port 5500.
- Tools: SATPREP_TOOLS=/Users/anuppatil/Projects/SATPrep/tests, Chrome via puppeteer-core.

## Verdict: PASS (app). The regression suite has one date-dependent defect to fix.

Every product check passed on 2475a7a:
- routes and the F1 404s
- deep links and reloads
- the picker, the switcher and activeExam
- an existing SAT user landing at `/` with data unchanged
- the service worker: offline use and the update banner
- KaTeX loading only off-SAT
- heights, keyboard access, layout in light and dark
- demo mode and the tour
- edge cases

Bug 1 from the partial run is fixed. The "data loss" lead from the partial run was confirmed as my made-up seed (see Findings 1).

Not clean:
1. **exam-routing-test is red (162/4), and the probe's `satuser` scenario is 3 failures, for the same reason.** The new fixture `tests/fixtures/sat-profile-real.json` was captured on 2026-11-15. On any later day the app rebuilds `sat-prep-plan` for the new day, so the "byte for byte" checks fail. phase-4c does exactly the same with the same fixture. This is a test defect, not an app bug, but the suite will now fail every day until it is fixed. Severity: Medium (test gate), not blocking for the app.
2. **qtypes-e22-test: 62/1.** At 360 px, KaTeX overflows on two math-in items. Students can't reach them in this release: no non-SAT pack offers practice yet. Severity: Low for this release; must be fixed before math-in practice opens.

## Tested on 2475a7a

| Check | Command / method | Result |
|---|---|---|
| Syntax | `node --check` on core/*.js, packs/registry.js, packs/*/pack.js, sw.js, script.js, config.js, account.js, backend.js, brand.js, the probe | all ok |
| Server routes (curl, :5612) | `/sat`, `/sat/`, `/gre`, `/gre/` | **404** (F1, no redirect) |
| | `/jee` to `/jee-main/`, `/upsc/x` to `/upsc-pre/`, `/neet` to `/neet/` | 301 |
| | `/neet/`, `/jee-adv/a/b` | 200 (index.html) |
| exam-routing-test | `node tests/run-suites.js ...` (BASE_URL :5611/) | **162 / 4.** All 4 are "real SAT profile ... byte for byte", with `{"changed":["sat-prep-plan"]}`. See Findings 1. |
| browser-test | same run | **113 / 0** |
| desktop-retest-test | same run | **331 / 0** |
| pwa-test | same run | **38 / 0** |
| phase4c-test | same run | **187 / 0** |
| phase3-test | same run, from the real clone | **263 / 0.** The 4 environmental failures from the partial run are gone. |
| golden check at `/` | `"golden/golden check"` | **33 / 0** |
| qtypes-e22-test | first in the batch against :5611 | It printed 36/0 and then exited 1. `tests/qtype-harness.html` is not in the Render build, so the route server answers 404 and the harness wait timed out (environmental). Re-run alone against a static server of the clone (`BASE_URL=http://127.0.0.1:5618/`): **62 / 1.** See Findings 2. |
| Earlier on 928fb3a | partial run | tour-test 89/0 and p4a-test 105/0. 2475a7a doesn't touch core/tour.js or the SAT practice code, and browser-test, desktop-retest and golden pass on 2475a7a. |
| Probe | `ROUTES_URL=http://127.0.0.1:5612 DEMO_URL=http://127.0.0.1:5615 SITE_DIR=<build> SW_PORT=5616 node tests/e18-exams-release-probe.js <all scenarios>` | **122 passed, 3 failed.** All 3 failures are the `satuser` fixture issue (Findings 1). By scenario: routes, picker 55/3 (failures in satuser), sw, katex, heights and keys 32/0, layout, demo and edge 35/0. |
| Fixture cross-check | `scratchpad/plancmp.js`: load the same fixture at the root of phase-4c (8470d77, python server on 5617) and of 2475a7a, then diff `localStorage` | phase-4c: changed `[sat-prep-plan]`, added none. 2475a7a: changed `[sat-prep-plan]`, added none. **Identical.** |

### What the probe covered (tests/e18-exams-release-probe.js; developer-adapted for F1, re-reviewed by me)
I diffed the developer's adapted probe against mine. The changes are the F1 path moves (SAT and GRE are opened through the stored exam at `/`), the real fixture, and two new F6 checks. One check was softened: offline `/jee` became an info line. I verified that case by hand from the output: offline, `/jee` opens JEE Main at `/jee-main/` with the "couldn't load / try again" message, and there are no page errors.

- **Routes:**
  - `/sat`, `/sat/`, `/sat/practice/deep`, `/gre`, `/gre/`, `/gre/a/b/c` and `/hi/sat/` return 404.
  - These open the right screen on load and on reload, at the canonical address, with zero console errors, failed requests or 404s: `/`, `/index.html`, the 5 pathed exams with and without the slash, the 3 aliases with and without the slash, and the deep links `/neet/?utm=1`, `/jee-adv/paper/2`, `/upsc-pre/x/`, `/mpsc-pre/y`, `/jee-main/z.q`, `/neet/practice/deep?x=1#h`.
- **Existing SAT user at `/`:**
  - With the real profile, the user lands on the SAT dashboard (source `sat-user`), the address stays `/`, no activeExam is written, and their dark theme and L text size apply. The only key that changes is `sat-prep-plan`, which is the daily rebuild (Findings 1).
  - The single-key profiles (scores, mistakes, tests, an onboarded profile) leave every existing key unchanged.
  - A settings-only profile gets the picker.
  - A corrupt `xp.pf.enrol` or an unknown activeExam falls back to SAT. `activeExam: "gre"` opens GRE.
- **Picker and switcher:**
  - Tab reaches all 7 options, and each shows a focus ring.
  - Choosing by keyboard now moves focus to `#ehTitle` (**bug 1 fixed**).
  - The choice persists over reload.
  - Double-clicking an option opens one workspace and loads the pack once.
  - The switcher at `/` works, persists over reload, and visiting `/neet/` doesn't change the stored exam. Esc and reopening Settings resets the switcher's selection.
  - With the flag off, the picker's Settings show no switcher and hide the SAT goal fields.
- **Service worker:**
  - It registers at `/sw.js` with scope `/` from `/neet/`, and caches the shell, KaTeX and the opened pack.
  - Offline: `/neet/` and `/neet/deep/link` show the full workspace. `/jee` opens `/jee-main/`, and `/jee-adv/` (never opened) shows the "couldn't load / try again" message. Both are reasonable for packs not yet cached. `/` shows the picker.
  - Back online, `/jee-adv/` recovers.
  - The update banner appears on `/neet/` and on the picker, and its Reload button activates the new version and stays on `/neet/`.
  - Screenshots: `sw-update-banner-*.png`, `offline-*.png`.
- **KaTeX:** none on the picker, the SAT dashboard or a SAT Math set. All 6 packs load math-render, KaTeX and mhchem. No CSP reports.
- **Heights of the collapsed workspace,** content end in screens, light and dark identical. Targets are 1.5 screens or less at 390 and 1 screen or less at 1280; all met.

  | Pack | 390x844 | 1280x800 |
  |---|---|---|
  | jee-main | 1.27 | 0.88 |
  | jee-adv | 1.38 | 0.94 |
  | neet | 1.36 | 0.94 |
  | upsc-pre | 1.36 | 0.90 |
  | mpsc-pre | 1.41 | 0.88 |
  | gre | 1.13 | 0.84 |

  At 360x640 the content runs 1.59 to 1.99 screens, for information only. With the site-wide trademark footer, the page is 1.56 to 1.84 screens at 390.
- **details/summary keyboard (jee-adv, upsc-pre):** every summary is a Tab stop with a focus ring, opens with Enter and closes with Space.
- **Layout,** light and dark at 360/390/768/1280/1920, for the picker, Settings with the switcher, and jee-adv/upsc-pre/neet collapsed and expanded: no horizontal overflow, clipped text, overlaps or errors. Contrast of the workspace text is at least 4.76 in light and 5.3 in dark (`.eh-tile dt` is the lowest). Wide pattern tables scroll inside their wrapper. Screenshots: `layout-*.png`. I looked at the 1280 and 360 dark ones, and they are clean.
- **Demo mode (1280 and 390):**
  - The picker shows first, with no tour over it, and its text mentions Settings.
  - The GRE workspace has no tour and no sample chart (F6).
  - The switcher is visible. Switching to SAT shows the dashboard with tour step 1, and step 2 highlights the chart after it moves back (`demo-390-sat-tour2.png`).
  - A reload opens SAT with no second tour.
  - A fresh visitor at `/neet/` gets its workspace with no tour and no sample chart.
  - A fresh visitor who picks SAT gets the dashboard and the tour.
  - No errors.
- **Edge cases:**
  - Corrupt, array, numeric and `"pf"` values of `xp.pf.enrol`, and corrupt SAT profile/scores: all load with no page errors, and choosing an exam replaces the bad enrol value.
  - Picker, then JEE Advanced, then Back on an exam path returns to NEET.
  - Rapid hopping between exam paths ends on the right workspace.
  - Back in the middle of a set, from SAT at `/` to `/neet/`: see Note 1.

## Findings

### 1. The real-profile fixture is date-dependent, so exam-routing-test and the probe's satuser fail from 2026-11-16. Severity: Medium (test gate, not app).
- **Steps:** on any day after 2026-11-15, run `node tests/exam-routing-test.js` (or the probe's `satuser` scenario).
- **Expected:** the "real SAT profile ... byte for byte" checks pass.
- **Actual:** 4 failures (probe: 3), all `changed: ["sat-prep-plan"]`.
- **Cause:** the fixture's plan has `"day":"2026-11-15"`. On a new day coach.js rebuilds the plan (the day moves to 2026-11-16, new tasks, and a log entry for the 15th). phase-4c does exactly the same with the same fixture (cross-check above), so this is not a branch change and no data is lost.
- **Fix (tests only):** run these checks under a fake clock set to the capture date, or leave `sat-prep-plan` (and other day-keyed keys) out of the byte-for-byte comparison.

### 2. KaTeX overflows at 360 px on two math-in items (qtypes-e22 harness). Severity: Low for this release.
- **Steps:** `BASE_URL=http://127.0.0.1:<static server of the repo>/ node tests/qtypes-e22-test.js`
- **Actual:** `FAIL 360px: no horizontal overflow on any item ["math-in:lgz9okmzb0 katex","math-in:y2q6sjqebj katex"]`
- **Impact:** none for students in this release, because every non-SAT pack is "coming soon" with no practice. It must be fixed, for example by letting display maths scroll inside its box or by rewording the items, before math-in practice opens. I did not check whether 928fb3a had the same failure, because the run was paused before this suite.

### Notes (not bugs)
1. **Browser Back in the middle of a SAT set drops the set without a confirm.**
   - Steps: open `/neet/`, choose "Choose another exam", pick SAT (the address becomes `/`), start a set, answer one question, press browser Back.
   - What happens: the NEET workspace opens and the set is gone. The in-app "← Menu" asks to confirm first.
   - Why I don't call it a bug: `showScreen` stops the study and set timers cleanly, and full practice tests are paused and saved. Leaving the site in the middle of a set (closing the tab) has always dropped it without a prompt; the app has no beforeunload confirm.
   - Severity if the owner wants it changed: Low.
2. The summaries' accessible name includes the CSS `▸` glyph ("▸ See the full pattern"). The SAT screens' existing details use the same pattern. Cosmetic for screen readers, Low.
3. qtypes-e22-test can't run its browser part against `tests/route-server.js`, because `tests/qtype-harness.html` isn't published, by design. It needs a static server of the repo tree. Worth a line in the suite header.

## Partial run on 928fb3a (2026-11-15, superseded)
- Bug 1, focus left on `<body>` after choosing an exam by keyboard: **fixed in 2475a7a**.
- Possible SAT data loss with a made-up seed: **not a bug.** phase-4c's own migrations reshape invented data, as the developer said, and the real fixture shows only the daily plan rebuild.
- The favicon.ico 404 came from my probe opening `/sw.js` as a document. It doesn't happen on the app's pages: zero 404s in every route load.

## Not tested
- Real phones, Safari and Firefox; everything ran in headless Chrome with emulated viewports.
- A real screen reader. I checked roles, names and focus through the DOM and the accessibility snapshot only.
- Demo mode on the real examstdy.com host over HTTPS. I simulated it with a mapped host and the secure-origin flag.
- Render's own router. I relied on tests/route-server.js replicating render.yaml. Check on the deploy that `/sat` and `/gre` really return 404 and that `/neet/` deep links are rewritten.
- The compliance content of F2 to F13 (wording, marks and weights). That is compliance's review. I checked only that the new text renders without overflow, clipping or errors.
- tour-test and p4a-test were not re-run on 2475a7a (both passed on 928fb3a; this diff doesn't touch their code).

## Files
- Probe: /Users/anuppatil/Projects/SATPrep/tests/e18-exams-release-probe.js (the branch's adapted version, same as at 2475a7a)
- Screenshots (83, gitignored): /Users/anuppatil/Projects/SATPrep/tests/screenshots/e18-exams/
- Suite logs: /var/folders/sb/1rs4pr_91vv2ptpw_rvcqsw00000gn/T/satprep-runs-S7JrKv
