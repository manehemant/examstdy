# Preflight: landing-v2 (873d3b58), 2026-11-30

Deployer: examstdy-deployer. There is no staging Render site yet (no `staging` branch on origin; render.yaml has only the `production` service), so per the owner's rule of 2026-11-19 this is the local stand-in for steps 1 and 3. Nothing was pushed.

## Release
- Branch `landing-v2` (local only), head 873d3b58. It contains origin/production 0807ad71 (`git merge-base --is-ancestor`), so no hotfix is lost. 31 commits ahead.
- `git diff --stat d299cdc8..873d3b58`: only `reports/testing/2026-11-30-landing-v2.md` and `reports/compliance/2026-11-30-landing-v2-delta.md` (report-only).

## Gate
- Tester: PASS at d299cdc8, `reports/testing/2026-11-30-landing-v2.md`.
- Compliance: GO at a5614bb6 (`reports/compliance/2026-11-29-landing-v2.md`) and GO for the delta a5614bb6..d299cdc8 (`reports/compliance/2026-11-30-landing-v2-delta.md`).
- Both cover 873d3b58 (report-only changes since d299cdc8).

## Migrations and functions (read-only checks, `supabase migration list`)
- Prod (oegcdncigoicbfofmocl): latest applied 20261207000001. Pending: `20261208000001_funnel_steps.sql`, `20261209000001_one_step_signup.sql`. Both sort after the latest applied.
- The page depends on 20261209000001 (without it a one-step account, which has no birth year, is 'incomplete': it can't sync and the hourly purge deletes it). Production must wait for the owner's confirmation that both are applied.
- Changed function code: `_shared/brand.js` (PRIVACY_UPDATED 2026-11-29), `_shared/report-core.js`, `_shared/templates.js`, `account/index.ts`. The owner is redeploying account, daily-report, family, links, payments, razorpay-webhook and stripe-webhook.
- Dev (gdxzhhdagixpdydhqqtz): latest applied 20261122000001, 17 migrations behind. Not used by this release (no staging site), so nothing filed for it.

## Local Render-like build (tests/route-server.js on render.yaml's buildCommand)
- Stamped SHELL_VERSION 2809818424 (source 114), DATA_DIR data/v4/. index.html loads account.js?v=46, core/landing.js?v=1, core/qlink.js?v=4, script.js?v=47, styles.css?v=64, track.js?v=10.
- 200: /, /upsc-pre/, /mpsc-pre/, /jee-main/, /jee-adv/, /neet/, /upsc/, /jee/, /mpsc/, /privacy.html, /confirm.html, /trademarks/, /auth/confirm/, /content-dist/q/hs8k43xuyy.json, /core/landing.js. /upsc answers 301, /neet/x 404 (as designed).
- Release smoke (mock backend, signed out, nothing submitted), 100/0, at 1280 (desktop) and 360 (Android Chrome emulation):
  - /upsc-pre/ and /mpsc-pre/: the landing card, five questions, each answered, the score card ("You got N of 5"), the footer (not-affiliated line, Privacy notice, Trademarks);
  - Sign up free opens the sign-up panel with email and password only: no birth-year, country or grade field;
  - no PSAT 8/9 in any rendered page, no 18+ wording, no horizontal scroll, no console errors;
  - /, /privacy.html, /trademarks/, /jee-main/, /jee-adv/, /neet/: 200, no horizontal scroll, no PSAT 8/9, no console errors.
- PSAT 8/9 in the published files: only code comments (sync.js, script.js, brand.js, report-core.js, packs/sat/scoring.js, packs/sat/pack.js); no user-facing string.

## Suites on 873d3b58 (mock backend / PGlite), all 0 failed
landing-v2-test 118, no-psat89-test 27, one-step-signup-sql-test 22, phase4c-unit-test 276, phase4c-sql-test 200, exam-routing-test 157, csp-test 49, question-link-test 140, signup-fast-test 101, onboarding-test 200, site-stats-test 168, india-signup-test 30, inapp-test 26, m0-signup-flow-test 61, signup-first-test 71, acquisition-test 96.

The full 183-suite sweep was not repeated: the tester ran it at d299cdc8 and the code is identical.

## Next
Production waits for the coordinator's "production go" (owner confirms both migrations and the 7 functions are live on prod). Then push 873d3b58 to `production` (fast-forward from 0807ad71) and verify live.
