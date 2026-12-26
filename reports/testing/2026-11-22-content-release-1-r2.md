# Testing: content-release-1 re-test (939138c): PASS

Tester, 2026-11-22. This is a re-test of branch `content-release-1` at exact commit **939138c**. The previous run (9350b10, `reports/testing/2026-11-21-content-release-1.md`) failed on stale weak-spot levels. Question data is unchanged since that run: there is no diff in bank.js, questions.js, data/ or build-bank.js, DATA_VERSION is fb6a01019947, and `tests/validate-bank.js` reports ALL CHECKS PASSED.

Setup:
- Worktree `/Users/anuppatil/Projects/SATPrep-test-cr1`, detached at 939138c. `tests/lib.js` was replaced with the main repo's uncommitted copy (Chrome for Testing and the orphan sweep, on top of the branch's fraction typing).
- Commits 939138c, production 4b2634d and 0ac562f were each built the way Render does: git archive, then render.yaml's buildCommand.
  - Ports: head on 5601, 4b2634d on 5602, 0ac562f on 5603.
  - The worktree root on 5604 for the suites that use BASE_URL.
  - Route-server suites ran on 5611 to 5617.
- SHELL_VERSION for each build: head 1876499384, 4b2634d 3526222477, 0ac562f 1253489058.

## Verdict: PASS

## Focus checks
| Check | Result |
|---|---|
| cr1-returning-probe, "before" = production **4b2634d** | 34/0. P1 and P2: due = 2 (E, B); A, C, F, G, H are noted easy and D retired; saved weak spots unchanged byte for byte; Arithmetic not listed; the planned Arithmetic set is gone; due and topic reviews serve no easy question; no "newer version" message; no page errors, also at 360 wide |
| cr1-returning-probe, "before" = **0ac562f** | 34/0 (the same P2 fixture as 4b2634d) |
| cr1-stale-due-probe (P2, the 2 real ones reviewed) | 3/0. Landing shows 0 due; no unreviewable "due today"; no "newer version" message (screenshot `tests/screenshots/cr1/stale-due-landing-1280.png`) |
| early-click-probe (throttled, Math card tapped before the app scripts run) | 3/0. The tap came about 4.5 s before the scripts ran and was acted on |
| New cr1-early-tap-probe (throttled) | 15/0 across two runs. An Options tap opens the dialog. Tapping Math then Reading and Writing starts R&W (the last tap wins, one set). A double tap on Mixed starts one Mixed set; it took over 90 s at 200 kB/s while three sections downloaded, so the first run's 90 s wait timed out and the re-run passed. No card is left aria-busy; no errors |
| New cr1-hidden-moved-probe (weak spots under a hidden topic) | 1/0. 635 production questions are medium or hard in the now-hidden arithmetic and numbers topics. None of them is now servable in a shown topic, so skipping hidden topic keys strands nothing |
| Returning user, hidden-topic weak spot (F, Arithmetic) | Not listed, not due, and its topic review gives the set-aside message (returning probe) |
| cr1-corrupt-probe with 4 new satprep:weak-levels cases (array, null, `_v` as an object, current `_v` with junk values) | 10/0 |
| no-easy-weak-levels-probe | 17/0 |
| New cr1-r2-layout-probe (P2 landing at 360x640, 390x844, 430x900, 1280x800) | 9/0. No horizontal scroll; weak spots are Linear Equations and Quadratics, 2 due (screenshots `tests/screenshots/cr1/r2-landing-p2-*.png`) |
| SW update 4b2634d to 939138c (cr1-sw-probe) | 9/0. The update banner shows; after reload the page runs script.js v41, pack.js v9 and variety.js v4, reads the new math.json (18,629 rows, 3,705 math-new items), hides Arithmetic and Number Sense, serves no easy question, and leaves one shell cache; no errors |
| preview-test | 42/0 |
| intent-test | 56/0 |
| Cache busters vs production 4b2634d | Every changed app file referenced with ?v= is bumped. The only unbumped hits are in tests/ |
| `node --check` on every changed .js file | OK |
| Copy rules on added user-facing strings | No violation. The one new message: "Couldn't open these weak spots. Check your connection and try again; they're kept until then." |

## Review of the weak-spot fix (ce91e54, faf1981)
The fix looks correct:
- `knownBelowFloor` uses the loaded question first, or its rename target once renames.json has been fetched. After that it uses a level noted against the current `_v`, then `lv` saved with the miss.
- `levelKnown` ignores `lv` and records from other versions. A production record (no `_v`) is therefore noted again, and its stale string levels are dropped. Pack entries (objects) are kept.
- `CONTENT.version` comes from the manifest that is loaded synchronously, so it is never undefined when `weakLevels()` first runs.
- The "newer version" message now needs `rel > DATA_RELEASE`.

Two notes, neither blocking:
- If a production tab is still open next to an updated tab, the old tab's `noteWeakSpotLevels` keeps the new `_v` while adding old-data levels. The new tab re-notes every loaded question whenever the levels differ, and the loaded question always wins in `knownBelowFloor`, so at most an unloaded section is miscounted for a moment.
- The set-aside text "The questions you missed here are easy ones..." is unchanged from production (it is in 4b2634d), so it isn't a change in this release. Compliance may want to look at whether it counts as "labelling easy".

## Regression
| Suite | Result |
|---|---|
| no-easy-test | 37/0 |
| hidden-topics-probe | 18/0 |
| browser-test | 113/0 |
| mock-test | 259/0 |
| golden check | 33/0 |
| exam-routing-test | 159/0 |
| phase4c-unit-test | 276/0 |
| csp-test | 49/0 |
| admin-dashboard-test | 99/0 |

## Bugs
None found.

## Test files changed (uncommitted, in the worktree `tests/`)
- Changed:
  - `cr1-returning-probe.js`: waits until the app scripts have run on production 4b2634d, which shows the landing before then; `PROD_TAG` labels the result.
  - `cr1-sw-probe.js`: `SW_PORT`, and the expected script versions are read from the head build's index.html.
  - `cr1-corrupt-probe.js`: the 4 new cases above.
  - `fixtures/cr1-returning-p2.json`: re-recorded on 4b2634d; only dates changed.
- New: `cr1-early-tap-probe.js`, `cr1-hidden-moved-probe.js`, `cr1-r2-layout-probe.js`.

## Not tested
- The live Render deploy, real Supabase, and real brotli on Render; all runs used the mock backend and local Render-like builds.
- The IST-midnight reset; this change doesn't touch it.
