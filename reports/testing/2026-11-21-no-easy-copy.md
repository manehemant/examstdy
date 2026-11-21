# Testing: no-easy-copy (0ac562f): PASS

Tester, 2026-11-21. This is a delta test of branch `no-easy-copy` at exact commit **0ac562f** against c4a33aa, which I passed in `reports/testing/2026-11-21-no-easy-r2.md`.

Setup:
- Own worktree `SATPrep-test-noeasy`, detached at 0ac562f. `tests/node_modules` is symlinked to the main repo's.
- Real Chrome and the mock backend.
- Branch served on port 5541. For the SW check, production 9b31e0e and 0ac562f were built the way Render does (git archive, then render.yaml's buildCommand).

**Verdict: PASS.** No bugs found.

## The diff only touches what was described
`git diff c4a33aa..0ac562f` changes 14 files:
- **index.html:** the same new `<li>` in both "How this estimate works" lists (lines 1020 and 1169). Also mock.js?v=11, account.js?v=37 and brand.js?v=16.
- **core/mock.js:** ROUGH gains one sentence: "Unlike the real paper, our mocks leave out easy questions, so they may feel harder; the estimate allows for each question's difficulty." It says "paper/mocks" rather than "test/tests", which suits the non-SAT mocks.
- **privacy.html:** only the practice-progress row changed (one word-diff hunk), plus brand.js?v=16.
- **brand.js:** PRIVACY_UPDATED is now 2026-11-21.
- **phase4c-unit-test.js:** the new PRIVACY_PIN. I recomputed the hash myself and got the same value, f7aa884c….
- **account.js:** forgetDeletedAccount also removes `satprep:variety` and `satprep:weak-levels`.
- **sw.js:** SHELL_VERSION is **91**, not 90 as the brief said. This doesn't matter: the Render build stamps its own hash.
- **brand.js?v=16 bump** in admin.html, auth/confirm, checkout.html, confirm.html and trademarks/index.html. No old `?v=` references remain.
- **My two probes:** committed byte for byte as I wrote them.

No pack, data or script.js changes.

## Results (0ac562f)
| Check | Result |
|---|---|
| `node --check` (account.js, core/mock.js, sw.js, brand.js, the changed tests) | ok |
| phase4c-unit | 276/0, including the privacy "Last updated" pin |
| validate-bank | ALL CHECKS PASSED |
| csp | 49/0 |
| browser-test | 113/0 |
| mock-test | 259/0 |
| golden check | 33/0 (28 identical screenshots) |
| no-easy-test | 37/0 on the second run (see the note below) |
| no-easy-ui-probe | 76/0 |
| no-easy-weak-levels-probe | 17/0 |
| no-easy-resume-probe | 8/0 |
| no-easy-sat-plan-review-probe | 3/0 |
| no-easy-pack-review-probe | 4/0 |
| SW update from 9b31e0e to 0ac562f (no-easy-sw-probe) | 6/0 |

Notes:
- **no-easy-test, first run:** it timed out once after 23 passes (a 30 s wait for the mpsc-pre workspace, line 98), with no failed check. A standalone check opens mpsc-pre after upsc-pre in about 0.1 s, and the full rerun passed 37/0. I'm treating it as a one-off flake.
- **no-easy-ui-probe:** last time it was 75/1 because of the known 11-question guest sample. That failure didn't happen this run.
- **SW update:** the new worker waits, then leaves one new shell cache (`satprep-shell-1253489058`). After the update the page loads script v37, variety v2 with the floor and runner v19. The SAT dialog offers no Easy and there are no errors. The built index.html refers to mock.js?v=11 and account.js?v=37.

## New probes (in the worktree, uncommitted)
1. **`tests/no-easy-copy-shots.js`, 8/0.** It finishes a real SAT Math set and opens "How this estimate works".
   - The new line is there word for word, the 5th of 6 items.
   - It sits inside the viewport, with no horizontal scroll, at both 1280x800 and 360x640.
   - No page errors.
2. **`tests/no-easy-copy-mock-shots.js`, 14/0.** Real banks only give mini mocks, which show no estimate, so this uses the test fixture's full mocks.
   - JEE Main paper: "For the full paper: about N of 300 marks." followed by ROUGH.
   - UPSC CSAT (qualifying): ROUGH only.
   - Both end with the new sentence. No overflow at 1280 or 360, and no page errors.
3. **`tests/no-easy-deleted-on-load-probe.js`, 6/0.** The account is deleted from the mock server between loads, and the next load runs without autologin.
   - The page says "This account was deleted".
   - Both keys are removed and no `sat-prep-*` keys are left.
   - **The probe catches the bug it checks for:** against c4a33aa it fails on both keys (they stay), so the account.js change is what fixes this.

## Screenshots
I looked at all of these; the text is readable, nothing overlaps or is clipped, and nothing scrolls sideways. All are under `SATPrep-test-noeasy/tests/screenshots/no-easy/`:
- `copy-explainer-1280.png`, `copy-explainer-360.png`
- `copy-mock-jee-main-1280.png`, `copy-mock-jee-main-360.png`
- `copy-mock-upsc-pre-1280.png`, `copy-mock-upsc-pre-360.png`

At 360 the "Badge earned" toast covers the top of the explainer for a moment, but the new line isn't under it. That has been there since before this change.

## Not tested
- **The full-test report's "How scoring works" at 360:** only the practice-results copy was screenshotted at 360. The same new `<li>` in the full-test report was checked at 1280, where the ui-probe's score report passed.
- **The mock note in real (non-fixture) data:** no pack has a full mock yet, so real users don't see the mock note today.
