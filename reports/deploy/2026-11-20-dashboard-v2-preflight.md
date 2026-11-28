# Preflight: dashboard-v2 @ cb222c2 (includes release-2026-11-20b 92a1366), 2026-11-20

Deployer: examstdy-deployer. Staging is skipped on the owner's instruction (2026-11-19), so this is the local preflight instead.

## Commit and ancestry
- Release: branch `dashboard-v2`, head **cb222c2**.
- `origin/production` 0989c34 is an ancestor of cb222c2, so no hotfix is lost. 28 commits ahead.
- `de48637..cb222c2` touches only `tests/` and `reports/` (checked with `git diff --stat`).

## Gate (both passes for this commit)
| Part | Tester | Compliance |
|---|---|---|
| release-2026-11-20b @ 92a1366 | PASS, `reports/testing/2026-11-20-release-b.md` (on phase-4c, 2b80b83) | GO WITH CHANGES, `reports/compliance/2026-11-20-release-b.md` (phase-4c, 98dc125). One condition, C1: Resend click and open tracking off. The coordinator reports the owner confirmed it today (Resend domain Configuration page shows tracking never configured). |
| dashboard v2 @ de48637 (diff 92a1366..de48637) | FAIL at de48637 (test allowlist only), **PASS at acf3bc8**, `reports/testing/2026-11-20-dashboard-v2.md` | GO (clear with notes), `reports/compliance/2026-11-20-dashboard-v2.md` |
| acf3bc8..cb222c2 | report only | n/a |

## Migrations (prod oegcdncigoicbfofmocl, read-only `supabase migration list --remote=oegcdncigoicbfofmocl`)
All 29 local migrations match remote, the latest being 20261201000001 ops_issues, 20261202000001 birth_year_edit and 20261203000001 dashboard_days (applied by the owner today). The owner reports the `ops-issue` function is deployed.
Compliance deploy note (r2): 20261202000001 was edited in place by 105eeb3 (24-month retention). This is safe only if prod applied the edited version. The owner applied it today, after 105eeb3, but I did not read the prod function body, so this is unverified.

## Render-like build
`git archive cb222c2`, then render.yaml's buildCommand. The build has 127 files and its SHELL_VERSION checksum is **1019946466** (repo `sw.js` says 85; the build replaces it). The same method on 0989c34 gives 377974834, which is what examstdy.com serves now, so the method matches Render.

## Local smoke (tests/route-server.js serving the build, mock backend on 127.0.0.1)
72 passed, 0 failed:
- Every key path and exam path returns 200: /, /jee-main/, /jee-adv/, /neet/, /upsc-pre/, /mpsc-pre/, the aliases /jee/ /upsc/ /mpsc/, privacy, confirm, checkout, admin.html, admin.js, /auth/confirm/, /trademarks/, sw.js and others.
- /jee-main and /neet return 301.
- 12 pages at 1280x800 and 360x740: no console errors, no failed requests, no horizontal scroll.
- PRIVACY_UPDATED is 2026-11-20 and the privacy notice carries the minor-seen, variety and 24-month text.
- backend.js?v=45 and admin.js?v=11.

## Suites at cb222c2
All passed:
- phase4c-unit 276, csp 49, exam-routing 158, auth-confirm 42, age-unlock 24, onboarding 212, adults-first 168, admin-dashboard 95, site-stats 148, acquisition 96, ops 46.
- phase4c-sql 195, p4c-sql-attack 89, birth-year-sql 20, ops-issues-sql 22, ops-issue-edge 16, family-picker-sql 99, family-sql 115, content-agents-sql 54, content-reports-sql 48.
- release-1120-probe 13, release-1120-birthyear-sql 22, repetition-browser 10, variety 16.
- dashboard-v2-sql-probe 20, dashboard-v2-browser-probe 33, dashboard-v2-sw-probe 4/0 (base build 0989c34 updating to cb222c2: new SW installs, old shell cache deleted, backend.js?v=45 served).
- browser-test 113, golden check 33, validate-bank ALL CHECKS PASSED.

Problems in my own run, both fixed:
- The first run of sw-probe was given no build directories.
- browser-test and golden failed because the port-5500 server wasn't running.
Both reran green.

Not run: mock-test and migration-test. Both fail the same way at base 92a1366 according to the tester's report.

**Preflight: PASS.**
