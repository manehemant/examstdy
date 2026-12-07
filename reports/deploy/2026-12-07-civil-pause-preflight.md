# Preflight: civil-pause (7bddf52c), 2026-12-07

Deployer: examstdy-deployer. The staging site isn't set up yet (owner, 2026-11-19), so this local run stands in for steps 1 and 3.

**Result: preflight PASS. Gate PASS. Going to production.**

## Release
- Branch `civil-pause`, head 7bddf52c (cc62d53d, d460adb3, 7bddf52c on origin/phase-4c 00c9192d). It hides UPSC Prelims and MPSC Prelims behind `"paused": true` in their pack.json; their packs and content are kept.
- civil-pause did **not** contain origin/production d702646f (practice-tile: admin.js, admin.html, admin tests, reports). Merged in the deploy worktree `.claude/worktrees/deploy-civil-pause`:
  - 95b3024e: merge origin/production d702646f, clean, no file overlap with civil-pause.
  - b3c37306: merge civil-pause-test-report 6baa6dfc.
  - 4eed1ed8: merge civil-pause-compliance e23ab348.
- `git diff 7bddf52c 4eed1ed8` outside `reports/`: only admin.html, admin.js, tests/admin-dashboard-test.js, tests/fixtures/admin-stats-fixture.js, i.e. the practice-tile code already live on production (tester PASS and compliance GO for 90e9b718).
- `git diff origin/production 4eed1ed8` outside `reports/` is byte-identical to `git diff 00c9192d 7bddf52c` outside `reports/`: production receives exactly the civil-pause change and nothing else.
- The code tree also equals the tester's merged tree (origin/phase-4c 9f4ee00e + 7bddf52c, which contains d702646f), so the combination shipped is the combination the tester ran.
- No file deleted.

## Migrations
- None. `git diff --name-only origin/production 4eed1ed8 -- supabase/` is empty. No owner action.

## Gate (step 4)
- Tester: PASS for 7bddf52c, `reports/testing/2026-12-06-civil-pause.md` (6baa6dfc). Low notes only (fuzzy pause match also hides uppsc/mppsc/maharashtra searches; privacy.html civil-services wording).
- Compliance: CLEAR WITH NOTES / GO for 7bddf52c, `reports/compliance/2026-12-06-civil-pause.md` (e23ab348). No changes required; notes deferred to the msse-platform privacy rewrite.
- Between 7bddf52c and the shipped commit: report files plus production's already-live practice-tile change (see above).

## Local Render-like build (tests/route-server.js, mock backend), on 4eed1ed8
| Suite | Result |
|---|---|
| civil-pause | 188 / 0 |
| phase4c-unit | 276 / 0 |
| exam-routing | 157 / 0 |
| admin-dashboard | 100 / 0 |
| picker-polish | 38 / 0 |
| signup-fast | 101 / 0 |
| csp | 49 / 0 |
| pwa | 38 / 0 |
| landing-fit | 983 / 0 |
| onboarding | 200 / 0 |
| build-packs --check | up to date |

The browser suites cover 1366x768 and 390x664 (phone emulation), no sideways scroll, no console errors, the paused screen on /upsc-pre/, /mpsc-pre/, /upsc, /mpsc and ?q= links, and the picker/search not offering UPSC or MPSC. The tester's full-suite run (same failures as base only) is in the tester report.

## Note on SHELL_VERSION
The repo's sw.js says `SHELL_VERSION = "118"`, but Render's buildCommand (render.yaml) replaces it with a checksum of the shell files, so live sw.js never shows "118". Live verification uses the changed file contents (index.html loads `core/workspace.js?v=32`, the paused flag in `packs/registry.js`) and a changed SHELL_VERSION value instead.
