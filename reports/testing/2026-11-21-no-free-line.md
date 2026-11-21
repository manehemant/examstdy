# Tester report: no-free-line, 9d63f7f (2026-11-21)

**Verdict: PASS**

Worktree: scratchpad/nfl, detached at 9d63f7f977be97a670faf5c9a4a4d6cd55807d11. Commit changes: core/workspace.js (picker sub-line), index.html (How it works step 1; workspace.js?v=24), sw.js (SHELL_VERSION 93), tests/onboarding-test.js (assertion updated).

## Tested
- `node --check` core/workspace.js, sw.js, tests/onboarding-test.js: all OK.
- New probe `tests/no-free-line-probe.js` (route-server on 127.0.0.1:6795, Chrome, signed-out visitor, no exam chosen), 12/12 PASS:
  - 1440x900 and 390x844: no "try up to" or "10 questions" in the page's visible text or its HTML.
  - Hero sub-line (#pickerSub) is exactly "Pick your exam and sign up free. Every set adjusts to how you're doing, and your progress follows you to every device." and shows.
  - Step 1 is exactly "Search for your exam and sign up free." and shows.
  - No horizontal overflow (scrollWidth <= clientWidth, no offenders from lib overflowReport); neither line is clipped; no console errors or failed requests.
  - Screenshots: tests/screenshots/nfl-home-1440.png, tests/screenshots/nfl-home-390.png (checked by eye, layout fine).
- Shell upgrade for returning visitors:
  - sw.js source has SHELL_VERSION "93" (was "92"); SHELL_FILES lists "core/workspace.js" (lookups use ignoreSearch, so ?v=24 hits it). render.yaml replaces SHELL_VERSION with a cksum that includes public/core/workspace.js, so on Render the version changes too: the 699ee29 build gives 3923415346, the 9d63f7f build gives 874887220.
  - New probe `tests/no-free-line-upgrade-probe.js`, 4/4 PASS: built 699ee29 and 9d63f7f with route-server, served the old build on :6796 and loaded it until the SW controlled the page (old copy shows), then served the new build on the same origin. On reload the update banner appears; after clicking Reload the cache is satprep-shell-874887220 only (the old cache is deleted) and the home page shows both new lines with no "try up to" text.
- Suites (non-default ports, 127.0.0.1):
  - onboarding (ONBOARD_PORT=6741): 213 passed, 0 failed
  - exam-routing (ROUTES_PORT=6762): 159 passed, 0 failed
  - landing-g3 (G3_PORT=6751): 50 passed, 0 failed
  - csp (CSP_PORT=6720): 49 passed, 0 failed
  - phase4c-unit: 276 passed, 0 failed
  - browser-test (BASE_URL=http://127.0.0.1:6797/, route-server): 113 passed, 0 failed. The "404" console lines in the corrupted-localStorage cases are expected: the test first opens /favicon-probe-404 to seed storage.

## Bugs
None blocking for this commit.

## Observations (not part of this change)
- Visitor practice still works on this branch: onboarding's guest scenario still passes "Enter opens NEET with 10 free questions" and "cap 10". The exam workspace and privacy.html line 55 ("You can try up to 10 practice questions without an account") still describe it. This matches the code on this branch. The owner's sign-up-first decision is handled on the separate signup-first branch, which needs to update privacy.html when visitor practice is removed.
- Out-of-date comments: core/workspace.js:152 and account.js:37 still talk about free questions without an account. They are comments only and never shown to users.

## Not tested
- Production (Render) deploy: not deployed by this run. The upgrade was simulated locally with Render's build steps (route-server).
- Exam-path homes (/jee-main/ and so on) were not checked one by one in my probe. They are copies of index.html, and exam-routing covers loading them.
