# Production deploy: admin-no-mfa-banner @ 7ee4d00, 2026-11-20

Deployer: examstdy-deployer. Staging skipped (owner, 2026-11-19); short local preflight instead.

## Gate
- Code commit 9784931 (admin.js hides the "Set up two-step sign-in" card; admin.js?v=12; sw.js SHELL_VERSION 86). 9784931..7ee4d00 is reports and tests only.
- Tester PASS for 9784931: `reports/testing/2026-11-20-admin-no-mfa-banner.md`.
- Compliance GO (clear with notes, no required changes) for 9784931: `reports/compliance/2026-11-20-admin-no-mfa-banner.md`.
- `origin/production` cb222c2 is an ancestor of 7ee4d00. No migrations or functions in the diff.

## Preflight (Render-like build of 7ee4d00, mock backend)
- Build SHELL_VERSION checksum 4208381293; admin.html loads admin.js?v=12.
- admin-no-mfa-probe 46/0 on the build (a first run exited 1, log lost; rerun green), phase4c-unit 276/0, exam-routing 158/0, csp 49/0, admin-dashboard 95/0.

## Push
`origin/production` cb222c2 to **7ee4d00** (fast-forward, no force) at 13:20:34 UTC; Render served the new admin.js at 13:21:08 UTC.

## Live checks on https://examstdy.com: 46 passed, 0 failed
- All 200: /, /index.html, the 5 exam paths, /jee/ /upsc/ /mpsc/, privacy, confirm, checkout, admin.html, admin.js, /auth/confirm/, /trademarks/, sw.js, backend.js, account.js, config.js, manifest, packs/registry.js, core/loader.js. /jee-main and /neet: 301.
- Byte-identical to the local build: admin.html, admin.js, sw.js (SHELL_VERSION 4208381293, was 1019946466), index.html, backend.js, privacy.html, neet/index.html.
- admin.html loads admin.js?v=12; live admin.js sets `#admMfa` hidden.
- Chrome at 1280x800 and 360x740: admin.html (signed out; card hidden), /, /neet/, /jee-main/, /privacy.html. No console errors, no failed requests, no horizontal scroll.

No rollback needed. Privacy notice unchanged.

## Notes for the owner (from compliance)
Admin access is password-only until a two-step factor is enrolled; to re-enable the reminder, restore the one-line condition in `renderMfa()`. Owner actions from the dashboard-v2 deploy (OPS_ISSUE_TOKEN, Auth emails, prod run_retention check) are still open.
