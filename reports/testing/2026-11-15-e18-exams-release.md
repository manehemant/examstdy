# Release test: E1.8 exam paths and exam picker (e18-exams @ 928fb3a)

**PARTIAL: paused.** The coordinator stopped the run part-way through (the owner is switching accounts). There is no verdict yet. A resumed tester should continue from "Remaining checks" below.

- Date: 2026-11-15, tester agent
- Tree: a clean `git archive 928fb3a` export at `<scratchpad>/rel`. This is not the agent-ad36cf1e70a07c1c8 worktree. The export has no `.git` (this matters for phase3-test, see below).
- Servers: the branch's `tests/route-server.js` (a Render-like build plus render.yaml's routes and headers).
  - :5602 strict (no compat), used for my probe.
  - :5601 `--compat --dir <same build>`, used for the suites (BASE_URL http://127.0.0.1:5601/).
  - :5605 `--dir` on a copy of the build with `DEMO_MODE: true` in config.js only. It was reached as `demo.examstdy.test` through `--host-resolver-rules`.
  - Port 5500 was not used. All servers are stopped now.
- Tools: SATPREP_TOOLS=/Users/anuppatil/Projects/SATPrep/tests, Chrome via puppeteer-core.

## Passed so far

| Check | Command / method | Result |
|---|---|---|
| Syntax | `node --check` on core/*.js, packs/registry.js, packs/*/pack.js, sw.js, script.js, config.js, account.js | all ok |
| Server routes (curl, :5602) | `/sat`, `/gre` and `/jee-main` redirect 301 to the trailing-slash path. `/jee`, `/jee/x`, `/upsc` and `/mpsc` redirect 301 to the canonical path. All 7 exam paths and deep paths (`/sat/foo/bar`) return 200 with index.html. `/sw.js` and `/packs/gre/pack.js` return 200. `/satx`, `/nope` and `/hi/sat/` return 404 (the language prefix is reserved and not routed yet) | as designed |
| exam-routing-test | `node tests/run-suites.js exam-routing-test` | **113 passed, 0 failed** |
| browser-test | same run, BASE_URL :5601/ | **113 / 0** |
| tour-test | same run | **89 / 0** |
| p4a-test | same run | **105 / 0** |
| phase3-test | same run | 240 / 4. All 4 failures are **environmental**: migration, resume2b, keepspots and oldclient run `git show 9664e89:...` / `git archive` inside the tree, and my export has no `.git`. They need a re-run from a real clone at 928fb3a. Not counted as bugs. |
| Probe `routes` (new) | `ROUTES_URL=http://127.0.0.1:5602 node tests/e18-exams-release-probe.js routes` | **29 / 0**. Paths tested: `/`, `/index.html`, the 7 exam paths with and without the trailing slash, the 3 aliases with and without the slash, and the deep links `/sat/practice/deep?x=1#h`, `/gre/a/b/c`, `/neet/?utm=1`, `/jee-adv/paper/2`, `/upsc-pre/x/`, `/mpsc-pre/y`, `/jee-main/z.q`. Each opens the right screen (picker, SAT onboarding or the coming-soon workspace with its pack loaded) on load and on reload, at the canonical address, with no page errors, console errors, failed requests or 404s. |
| Probe `satuser`, simple seeds | the same probe | Each of these seeds landed in SAT at `/` with source `sat-user`, the address stayed `/`, no activeExam was written and no existing key changed: only scores, only mistakes, only `sat-prep-tests` (lands on onboarding), only an onboarded profile. A settings-only profile gets the picker (it is not a SAT user). The full SAT seed's theme (dark) and text size (L) apply. |
| Probe `picker` (partial) | the same probe | Every option is reachable with Tab, in catalogue order. A focused option shows a focus ring. Enter on GRE stores `activeExam: "gre"`, and that survives a reload at `/`. "Choose another exam" focuses the picker heading. Space on SAT stores `sat`. Double-clicking an option gives one workspace, one chart and a single pack script load. With the switcher on (hook flag), the picker text mentions Settings. The switcher at `/` changes UPSC to MPSC, keeps the address at `/`, closes Settings, and the choice survives a reload. Switching to SAT survives a reload. Opening the deep link `/gre/` and then `/` still gives SAT (visits write nothing). No errors. |

## Bugs and findings so far

### Bug 1 (Low-Medium, accessibility): choosing an exam by keyboard drops focus to `<body>`
- **Steps:** strict server, fresh profile, 1280x800. Open `/`, Tab to "GRE® General Test" and press Enter.
- **Expected:** focus moves into the workspace, for example `#ehTitle`. That element has `tabindex="-1"`, and the picker gets the same treatment, since `showPicker()` focuses `#pickerTitle`.
- **Actual:** `document.activeElement` is `BODY`. A keyboard or screen-reader user loses their place, and the next Tab starts from the top of the document.
- **Cause (from reading the code):** `openExam()` in core/workspace.js calls `showScreen("examHome")` but never focuses `#ehTitle`, unlike `showPicker()`.
- **Evidence:** probe output `info focus after choosing GRE: BODY` / `FAIL picker: after choosing by keyboard, focus moves to the workspace heading "BODY"`.
- **Not yet checked:** whether the switcher in Settings has the same problem.

### To confirm: an existing SAT user's history, mistakes and scores were rewritten on load (`satuser`, "full" seed)
- **What I saw:** with my hand-made full seed, after landing on `/`:
  - `sat-prep-history` was removed (value null).
  - `sat-prep-mistakes` `{"math-q1":{"wrong":1,"right":0}}` became `{}`.
  - Days in `sat-prep-scores` were padded with empty `reading`/`writing`/`irt.rw` arrays.
  - The same happened with the corrupt-enrol, unknown-activeExam and activeExam-gre variants. So it happens whether the route is sat-user or profile, which points to existing SAT start-up code rather than the router.
- **Probably a test-data artefact:** my seed shapes were invented. The history entry and the mistake ID `math-q1` are not the app's real schema, and the 1.5 s legacy-ID migration or normalisation likely dropped or reshaped them. The seeds made only of scores or only of mistakes changed nothing.
- **To resume:** repeat the test with real SAT data. Play one set on master or phase-4c, capture `localStorage`, then load that capture on 928fb3a at `/`. Compare it with the same capture loaded on phase-4c at its root. Only a difference between the two would be a bug in this branch.

### To confirm: a `favicon.ico` 404 on the full-seed run
- The console logged `Failed to load resource: 404` for `http://127.0.0.1:5602/favicon.ico`. It appeared once, in the satuser "full" run (dark theme, text size L). It did not appear in the 29 route loads. Check whether index.html declares an icon link in every theme state. Production would log the same 404 if Chrome requests /favicon.ico. Severity is Low (one console error) if it is confirmed.

### Probe issue (not an app bug)
- The `picker` scenario crashed at "Esc after selecting another exam". My script clicked `#settingsBtn` while `/` showed SAT onboarding, where that button is hidden. Fix the probe, for example by skipping onboarding first, before resuming.

## Remaining checks (not started or not finished)
1. **Suites not run** (the batch was stopped after phase3-test): desktop-retest-test, pwa-test, phase4c-test, qtypes-e22-test. Also re-run phase3-test from a real git clone at 928fb3a, because the 4 failures above need `.git`. Then the golden check at /sat/: `BASE_URL=http://127.0.0.1:<compat port>/sat/ node tests/run-suites.js "golden/golden check"`. Suite logs so far: `/var/folders/sb/1rs4pr_91vv2ptpw_rvcqsw00000gn/T/satprep-runs-V4rzKc`.
2. Probe `picker`: the rest after the crash. That covers Esc on the switcher, then the flag-off case: no switcher in the picker's Settings, and SAT goal fields hidden there.
3. Probe `sw`: needs `SITE_DIR=<build public dir>`; it uses port 5606. It covers:
   - registration at `/sw.js` with scope `/` from `/gre/`
   - caching of the shell, KaTeX and the opened pack
   - offline reloads of `/gre/`, `/gre/deep/link`, `/sat/`, `/jee` (expect `/jee-main/`), `/neet/` (never opened: expect the "couldn't load / try again" message) and `/`
   - after coming back online, `/neet/` recovers
   - the update banner on `/gre/` and on the picker, and the banner's Reload button
4. Probe `katex`: nothing loads on the picker, the SAT dashboard or a SAT Math set; each of the 6 packs loads math-render, KaTeX and mhchem. exam-routing-test already passed its own KaTeX check for SAT and jee-main.
5. Probe `heights`: the collapsed workspace of all 6 packs at 390x844 (target 1.5 screens or less) and 1280x800 (target 1 screen or less), plus 360 and 1920, light and dark. exam-routing-test asserted these targets in its own run and passed (113/0).
6. Probe `keys`: details/summary keyboard access on jee-adv and upsc-pre. Every summary should be a Tab stop with a visible focus ring, open with Enter and close with Space, and expose a name to assistive technology.
7. Probe `layout`: light and dark at 360/390/768/1280/1920, for the picker, Settings with the switcher, and jee-adv/upsc-pre/neet both collapsed and expanded. Check overflow, clipped text, overlaps, contrast and errors. The developer's suite skips 768.
8. Probe `demo` (:5605, mapped host):
   - the picker shows first with no tour over it, and the switcher is visible
   - the GRE workspace shows no SAT tour
   - switching to SAT gives the dashboard and tour step 1, and step 2 highlights the chart after it moves back
   - a reload opens SAT with no second tour
   - a fresh visitor at `/sat/` gets the dashboard and the tour
   - picking SAT on the picker gives the dashboard and the tour
9. Probe `edge`:
   - corrupt or odd `xp.pf.enrol` values
   - Back and Forward between `/gre/` and `/sat/` in the middle of a SAT set (does Back to `/gre/` leave the quiz without a confirm, and is the set lost?)
   - whether the switcher can be reached during a set
   - picker, then JEE Advanced, then Back on an exam path
   - rapid navigation between exam paths
10. Repeat the SAT-user data check with a real captured profile (see "To confirm" above).

## How to resume
```
cd <fresh clone or export of 928fb3a>   # a git clone if you want phase3-test to pass
export SATPREP_TOOLS=/Users/anuppatil/Projects/SATPrep/tests
node tests/route-server.js 5602 &                         # prints its build dir <P>
node tests/route-server.js 5601 --compat --dir <P> &
cp -R <P> <demo> && sed -i '' 's/DEMO_MODE: false/DEMO_MODE: true/' <demo>/config.js
node tests/route-server.js 5605 --dir <demo> &
BASE_URL=http://127.0.0.1:5601/ node tests/run-suites.js desktop-retest-test pwa-test phase4c-test qtypes-e22-test phase3-test
BASE_URL=http://127.0.0.1:5601/sat/ node tests/run-suites.js "golden/golden check"
cp /Users/anuppatil/Projects/SATPrep/tests/e18-exams-release-probe.js tests/
ROUTES_URL=http://127.0.0.1:5602 DEMO_URL=http://127.0.0.1:5605 SITE_DIR=<P> node tests/e18-exams-release-probe.js picker sw katex heights keys layout demo edge
```

## Files
- Probe (new, tester tool): /Users/anuppatil/Projects/SATPrep/tests/e18-exams-release-probe.js
- Screenshots so far: /Users/anuppatil/Projects/SATPrep/tests/screenshots/e18-exams/ (satuser-full-1280.png)
