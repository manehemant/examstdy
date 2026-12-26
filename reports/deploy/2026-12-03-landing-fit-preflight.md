# Preflight: landing-fit (237637e1), 2026-12-03

Deployer: examstdy-deployer. Staging site not set up yet (owner, 2026-11-19), so this is the local stand-in for steps 1 and 3.

**Result: preflight PASS. Production NOT deployed: stopped at the gate (step 4), tester pass for 237637e1 missing.**

## Release
- Branch `landing-fit`, head 237637e1, cut from phase-4c 30832708, which contains origin/production 873d3b58 (landing-v2). No hotfix lost.
- Merged into phase-4c with the two report branches: 7ebc178a (landing-fit), 4f621cb0 (landing-fit-compliance 0ccccccd), b60874dc (landing-fit-test-report a8ae0544). No conflicts. Pushed: origin/phase-4c 30832708..b60874dc.
- `git diff --stat 237637e1 b60874dc`: only `reports/compliance/2026-12-02-landing-fit.md` and `reports/testing/2026-12-02-landing-fit.md` (report-only), so b60874dc ships the same code as 237637e1.
- Versions in the tree: `sw.js` SHELL_VERSION "116"; `index.html` loads `landing.js?v=3` and `styles.css?v=66`.

## Gate
- Compliance: GO at 716c3311 and delta GO at 237637e1, `reports/compliance/2026-12-02-landing-fit.md`. Covers 237637e1.
- Tester: round 1 FAIL at 716c3311 / 60cbb4fb, `reports/testing/2026-12-02-landing-fit.md` (three stale suites, bugs 2-4). The developer's fixes are at 237637e1. No tester PASS report exists for 237637e1 (checked after a fresh fetch at the end of the preflight: no new commit on landing-fit-test-report, no new file in reports/testing/ of the round-2 worktree).
- The coordinator relayed that the owner said "Deploy it now" (3 Dec), overriding the wait for the tester's round-2 pass. The deployer's standing rule (owner, 2026-11-19) is to deploy only with a tester PASS and a compliance pass for the exact commit, and an instruction relayed by another agent can't stand in for the owner's own confirmation. So the production push was held. It can go ahead as soon as either the tester's round-2 PASS for 237637e1 lands, or the owner confirms directly (Deploys tab issue, or in the owner's own session).

## Migrations
- New: `supabase/migrations/20261210000001_landing_funnel.sql` (nine landing event types, admin_landing_funnel). NOT applied, as instructed.
- Read-only check, `supabase db push --dry-run --remote=oegcdncigoicbfofmocl < /dev/null` (CLI 3.1.0):
  ```
  Target: project oegcdncigoicbfofmocl
  DRY RUN: migrations will *not* be pushed to the database.
  Would push these migrations:
   • 20261210000001_landing_funnel.sql
  ```
  Only that one migration is pending. It sorts after prod's latest (20261209000001_one_step_signup).
- The page is safe without it (compliance note 3): until it is applied, `track_event` answers 'invalid' for the new types, nothing is stored, and the admin panel says it doesn't count the landing's steps yet.
- Owner command (from the main checkout; agents never add `--yes`):
  `cd /Users/anuppatil/Projects/SATPrep && supabase db push --remote=oegcdncigoicbfofmocl`

## Local Render-like build (tests/route-server.js, mock backend), on b60874dc
- Suites: phase4c-unit-test 276/0, landing-funnel-test 34/0, landing-v2-test 125/0, landing-fit-test 983/0 (all five viewports, every ad link, double-tap guard, returning browser).
- Smoke, ?backend=mock, Facebook iOS UA at 390x664 and desktop at 1366x768, all 4/4 PASS:
  - /upsc-pre/?q=1lxle8ppvl: 200, landing drawn, the ad's question first, 4 options, scrollHeight 664/664 and 768/768, no sideways scroll, no sticky bar, no marketing section, 0 console errors.
  - /mpsc-pre/?q=yw4j5aqht4: same, all pass.
- The full 188-suite sweep was not repeated here. The developer ran it at 237637e1 (no new failures against 30832708); the tester's round-2 run is in progress.
