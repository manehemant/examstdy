# practice-tile test report: 90e9b718 (2026-12-06)

**Verdict: PASS** (against 90e9b718; base origin/phase-4c 00c9192d)

The change does what it says. On the Traffic tab, "Practice started" and "Landing → practice" now count first_question + qlink_answered, in this period and the one before. The daily chart, its table, the funnel bar and the Practice tab tile stay first_question only, and each now says "(signed in)". The filtered view gives exactly the same output as on base. The 15 related suites show the same failure set on branch and base. There are no new failures and no layout breakage at 1366×768 or 360×640. I found one low-severity reading issue: comparisons across the date qlink_answered started being counted show growth that isn't real (below). It is not a blocker.

Setup: detached worktrees `.claude/worktrees/pt-test` (90e9b718) and `.claude/worktrees/pt-base` (00c9192d), both removed after the run. Mock backend and Render-like builds (`tests/route-server.js`) only. Production was not touched. Chrome downloads went to a temp folder (`tests/lib.js` guardDownloads).

## What changed
`git diff 00c9192d..90e9b718`: admin.js (+18/−10), admin.html (chart title and note, admin.js v=19→20), tests/admin-dashboard-test.js, tests/fixtures/admin-stats-fixture.js (adds a qlink_answered funnel step at the end). No SQL, no app code outside admin.

## Checks

### Static
`node --check` passes on admin.js, tests/admin-dashboard-test.js and tests/fixtures/admin-stats-fixture.js.

### Tile arithmetic and edge cases (real Chrome, new probe)
The probe `practice-tile-probe.js` feeds seven scenarios through `SATPREP_TEST_HOOK.adminStats`. It recomputes each tile and its change chip from the numbers it returned, using its own copy of admin.js `delta()`. Result: **36 passed, 0 failed** on 90e9b718.

| Scenario | Practice started | Landing → practice | Notes |
|---|---|---|---|
| base (fixture) | 9,309 (▼ 2.8%) = 7,176 first_question + 2,133 qlink | 48.0% (no change) | Practice tab tile: "Practice started (signed in)" 7,176 = first_question only |
| no qlink step either period | 7,176 (▼ 2.8%) | 37.0% | Same numbers as base 00c9192d |
| qlink now, none in the period before | 9,309 (▲ 26.1%) | 48.0% (▲ 11.0 pts) | See the low-severity finding |
| period before fails (soft null) | 9,309, no chip | 48.0%, no chip | No error |
| zero visits, answers > 0 | 9,309 | "–", no chip | No NaN or Infinity |
| sign-up steps present | the funnel shows "Answered a first question on the landing page 2,133 · 11.0%" and "Started practice (signed in) 7,176 · 37.0%" | | |
| source filter = facebook | Visits 7,372, Sign-ups 91, Visit → sign-up 1.2% | | No practice tiles |

**Filtered view unchanged:** I ran the same probe with the same fixture on base 00c9192d and compared the tile dumps (label, value, chip, note). The `filter` scenario is **identical**. In every other scenario only the `practice` and `rate` tiles differ, and only as intended. Visits, page views and sign-ups match exactly.

### Wording consistency
- Traffic tiles: "Practice started" / "Landing → practice". The notes say "…on the landing page or in practice".
- Chart: title "Daily visits and signed-in practice starts" (in the HTML and set by JS). Legend: "Practice started (signed in)". Table column: "Practice started (signed in)". svg aria-label: "Daily visits and signed-in practice starts, 30 days". The note says landing answers count in the tile, not in the line.
- Funnel: "Answered a first question on the landing page" (only when the sign-up steps exist) and "Started practice (signed in)".
- Practice tab: "Practice started (signed in)", and its note points to the Traffic tile.
- No downplaying, disclaimer, 18+ or "easy" wording is added by this change.

### Layout (real Chrome)
Traffic and Practice tabs, unfiltered, at 1366×768 and 360×640:
- `scrollWidth <= clientWidth`.
- No tile, funnel, legend or heading element past the right edge.
- No clipped tile text in any scenario.
- The longer tile notes wrap to 3–4 lines at 360 px without overlap.

I looked at the screenshots: `traffic-1366x768.png`, `traffic-360x640.png`, `practice-1366x768.png`, `practice-360x640.png`. They were saved under the worktree's `tests/screenshots/practice-tile/`, which is gitignored and was removed with the worktree. Wide tables (sources, landing funnel) scroll inside `.adm-table-wrap` at 360 px; that is unchanged from base.

The probe saw no console errors or failed requests.

### Related suites, branch vs base
`SATPREP_TOOLS=/Users/anuppatil/Projects/SATPrep/tests node tests/run-suites.js --timeout 15 <15 suites>`

| Suite | 90e9b718 | 00c9192d |
|---|---|---|
| admin-dashboard-test | 99/1 | 98/1 (the same check fails; the branch adds one passing check) |
| admin-no-mfa-probe | 46/0 | 46/0 |
| admin-no-mfa-sw-probe | 1/5 | 1/5 |
| dashboard-fixes-probe | 14/2 | 14/2 |
| dashboard-fixes-sw-probe | 1/7 | 1/7 |
| dashboard-v2-browser-probe | 25/8 | 25/8 |
| dashboard-v2-sw-probe | 2/2 | 2/2 |
| dashboard-v2-sql-probe | 19/1 | 19/1 |
| insights-title-probe | 12/0 | 12/0 |
| landing-funnel-test | 34/0 | 34/0 |
| ops-test | 12/1 | 12/1 |
| phase4c-unit-test | 276/0 | 276/0 |
| site-stats-test | 168/0 | 168/0 |
| acquisition-test | 96/0 | 96/0 |
| csp-test | 49/0 | 49/0 |

The FAIL lines are identical on both trees once `admin.js?v=20`/`v=19` and the worktree paths are normalised: `diff` of the sorted FAIL lines is empty. The known failures named by the developer match base exactly:
- admin-dashboard-test (1): the campaign outside the top lists;
- dashboard-fixes-probe (2): backend.js?v=46, Practice wording;
- dashboard-v2-browser-probe (8);
- admin-no-mfa-sw-probe (5);
- dashboard-fixes-sw-probe (7);
- ops-test (1): insights/index.html.

Two more fail identically on both trees: dashboard-v2-sw-probe (2) and dashboard-v2-sql-probe (1). All of these are old version-number or wording expectations.

## Findings

1. **Low: the comparison chip shows growth that isn't real while the period before has no qlink_answered counts.**
   - Cause: prod started counting qlink_answered when 20261208000001_funnel_steps.sql was applied, around 30 Nov (reports/deploy/2026-11-30-landing-v2-production.md). A period before that date sums first_question only, while the current period also adds landing answers.
   - Reproduce: the probe's `prevnoq` scenario.
   - Expected: a chip that compares like with like.
   - Actual: Practice started ▲ 26.1% and Landing → practice ▲ 11.0 pts with the fixture, where like for like it is ▼ 2.8% and no change.
   - When it shows: 7-day comparisons until about 7 Dec, 30-day comparisons until about 29 Dec, longer ranges for longer.
   - The developer's comment covers the one-visit double count, but not this. Possible fix: add a line to the tile note, or hide the chip when the period before has no qlink_answered step.
2. **Very low, wording:**
   - Practice tab "Hit the free limit" note still says "… of practice starts". The ratio uses signed-in starts, so "of signed-in practice starts" would match the new tile.
   - qlink_answered is also sent by the question-link page (core/qlink.js), not only the landing (core/landing.js). "on the landing page" is close enough for ad traffic.
3. **Pre-existing, not from this change:**
   - The admin-only dashboard still says "Adults who made an account in that visit" (filtered Sign-ups tile).
   - The Practice exams card says "an adult birth year".
   - Mentioned because of the no-18+/adult-only wording rule; both are identical on base.

## Not tested
- Real production data: read-only access was not needed for an admin-only JS change, and no accounts were created.
- The live service-worker update path at v20: the SW probes fail the same way on base because of old version expectations, so they say nothing about this change.
- The full ~190-suite run: only the 15 related suites, since the change is confined to admin.js and admin.html.

Probe: `practice-tile-probe.js`, kept outside the repo. It needs 90e9b718's fixture (qlink step), so it belongs on `practice-tile` if the developer adopts it as `tests/practice-tile-probe.js`.
