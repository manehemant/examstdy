# Preflight: practice-tile (90e9b718), 2026-12-06

Deployer: examstdy-deployer. The staging site isn't set up yet (owner, 2026-11-19), so this local run stands in for steps 1 and 3.

**Result: preflight PASS. Gate PASS. Going to production.**

## Release
- Branch `practice-tile`, head 90e9b718, one commit on top of origin/phase-4c 00c9192d. phase-4c already contains origin/production b60874dc, so no hotfix is lost.
- Merged in a deploy worktree (`.claude/worktrees/deploy-practice-tile`): fast-forward to 90e9b718, then 83ccac1e (practice-tile-test-report 77691877) and 08b699fd (practice-tile-compliance 1f3ba4de). There were no conflicts.
- `git diff --stat 90e9b718 08b699fd` shows only `reports/testing/2026-12-06-practice-tile.md` and `reports/compliance/2026-12-06-practice-tile.md`, so the code is the same as 90e9b718.
- Code change (00c9192d..90e9b718): admin.js, admin.html (`admin.js?v=19` to `v=20`), tests/admin-dashboard-test.js, tests/fixtures/admin-stats-fixture.js. The change is admin-only and has no public page.

## Migrations
- None. `git diff --name-only b60874dc 08b699fd -- supabase/` is empty, so there is no owner action.

## Gate (step 4)
- Tester: PASS for 90e9b718, `reports/testing/2026-12-06-practice-tile.md` (77691877). One low, non-blocking finding about the comparison chip across the date qlink_answered counting started. It is tracked as a follow-up.
- Compliance: CLEAR / GO for 90e9b718, `reports/compliance/2026-12-06-practice-tile.md` (1f3ba4de), with no findings and no changes required.
- Only report files were added between 90e9b718 and the shipped commit.

## Local Render-like build (tests/route-server.js, mock backend), on 08b699fd
- phase4c-unit-test: 276 passed, 0 failed.
- admin-dashboard-test: 99 passed, 1 failed. The failing check is "Traffic filter, a campaign not in the top lists". It fails the same way on base 00c9192d (the tester's report shows 98/1 on base, 99/1 on the branch), so it existed before this change and is not a regression. No console errors, failed requests or CSP violations.
- Routes served: `/`, `/admin.html`, `/admin.js`, `/privacy.html`, `/upsc-pre/`, `/mpsc-pre/`, `/jee-main/`, `/neet/` all return 200. `/admin.html` loads `admin.js?v=20`. (`/sat/` and `/gre/` return 404 locally and on live production before the deploy too. They aren't exam paths on this site.)
