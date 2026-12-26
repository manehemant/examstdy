# Production deploy: landing-v2, 2026-11-30

- Production: 0807ad71 -> **873d3b58**. A fast-forward push of the exact release commit. No force-push and no merge commit.
- Gate:
  - tester PASS at d299cdc8 (`reports/testing/2026-11-30-landing-v2.md`);
  - compliance GO at a5614bb6 (`reports/compliance/2026-11-29-landing-v2.md`) and delta GO a5614bb6..d299cdc8 (`reports/compliance/2026-11-30-landing-v2-delta.md`);
  - d299cdc8..873d3b58 changes only those reports.
- Preflight: `reports/deploy/2026-11-30-landing-v2-preflight.md`. Staging is skipped until the owner creates it.
- Database first. The owner applied `20261208000001_funnel_steps.sql` and `20261209000001_one_step_signup.sql` to prod and redeployed account, daily-report, family, links, payments, razorpay-webhook and stripe-webhook. Before the push the deployer confirmed read-only (`supabase migration list`) that prod's remote list ends 20261208000001, 20261209000001.

## Live checks on examstdy.com (pushed 19:46, Render serving it by 19:47)
- Changed files are served:
  - sw.js stamps SHELL_VERSION 2809818424, the same as the local Render-like build of 873d3b58 (source 114);
  - the exam pages load account.js?v=46, core/landing.js?v=1 (new file, 200), core/qlink.js?v=4, script.js?v=47, styles.css?v=64 and track.js?v=10;
  - brand.js has PRIVACY_UPDATED 2026-11-29; privacy.html loads brand.js?v=22 and styles.css?v=60, matching the source.
- 200: /, /upsc-pre/, /mpsc-pre/, /jee-main/, /jee-adv/, /neet/, the aliases /upsc/, /jee/ and /mpsc/, /privacy.html, /confirm.html, /trademarks/, /auth/confirm/, /content-dist/q/hs8k43xuyy.json.
- Release smoke on the real site (no mock, signed out, counting opted out with examstdy.nocount, no form submitted), 100/0, at 1280 (desktop Chrome) and 360 (Android Chrome emulation):
  - /upsc-pre/ and /mpsc-pre/: the landing card with five questions, each answered, then the score card ("You got N of 5");
  - the footer: the not-affiliated line, Privacy notice (privacy.html) and Trademarks;
  - Sign up free opens the sign-up panel: email and password only, no birth-year, country or grade field;
  - no PSAT 8/9 on any rendered page, no 18+ wording, no horizontal scroll, no console errors;
  - /, /privacy.html, /trademarks/, /jee-main/, /jee-adv/, /neet/: 200, no horizontal scroll, no PSAT 8/9, no console errors.
- No account was created.

## Rollback
Not needed. If it ever is: push 0807ad71's content back with `git revert` on `production` (no force-push). The migrations stay (owner action); 20261209000001's header lists its revert steps.
