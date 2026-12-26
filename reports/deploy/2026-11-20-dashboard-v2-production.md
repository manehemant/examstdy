# Production deploy: dashboard-v2 @ cb222c2 (with release-2026-11-20b), 2026-11-20

Deployer: examstdy-deployer. Preflight: `2026-11-20-dashboard-v2-preflight.md` (PASS). Gate: tester and compliance passes cover cb222c2 (see the preflight).

## Push
- `origin/production`: 0989c34 to **cb222c2** (fast-forward, no force), 11:55:56 UTC.
- Render served the new build at 11:56:31 UTC: live sw.js SHELL_VERSION **1019946466**, which equals the local Render-like build of cb222c2 (repo value 85; the build stamps a checksum).

## Live checks on https://examstdy.com: 72 passed, 0 failed
- **Paths, all 200:** /, /index.html, /jee-main/, /jee-adv/, /neet/, /upsc-pre/, /mpsc-pre/, /jee/, /upsc/, /mpsc/, /privacy.html, /confirm.html, /checkout.html, /admin.html, /admin.js, /auth/confirm/, /auth-confirm.js, /trademarks/, /sw.js, /backend.js, /account.js, /config.js, /manifest.webmanifest, brand.js, /packs/registry.js and /core/loader.js. /jee-main and /neet return 301.
- **Byte-identical to the local build of cb222c2:** admin.html, admin.js, backend.js, index.html, neet/index.html, checkout.html, confirm.html, auth/confirm/index.html, auth-confirm.js, privacy.html, account.js, track.js, brand.js, sw.js, core/loader.js and core/variety.js.
- index.html and admin.html load backend.js?v=45, and admin.html loads admin.js?v=11.
- **Privacy notice changed:** brand.js PRIVACY_UPDATED is "2026-11-20", and privacy.html carries satprep:minor-seen, satprep:variety and the 24-month birth-year record.
- **Chrome at 1280x800 and 360x740:** home, the 5 exam paths, privacy, admin.html (signed-out), /auth/confirm/, checkout, confirm and trademarks. All 200, no console errors, no failed requests, no horizontal scroll.
- **Backend, read-only and anonymous:**
  - The RPCs `admin_traffic_days` and `update_my_birth_year` exist on prod and refuse anon (42501).
  - `admin_list_ops_issues` gives 401.
  - The `ops-issue` function answers **503: deployed, but the OPS_ISSUE_TOKEN secret is not set yet.**

No rollback needed.

## Owner actions still open
1. OPS_ISSUE_TOKEN (supabase/README.md, "The Deploys tab's filing secret"). Until it's set, deploy issues go to the coordinator instead of admin.html#deploys.
2. Auth emails (supabase/README.md, "Auth emails"): Site URL, redirect URLs, the branded templates, then a test sign-up, sign-in link and password reset to Gmail. The page /auth/confirm/ is now live, so the templates can go in.
3. Unverified: prod's `run_retention()` should include the 24-month birth_year_changes purge (20261202000001 was edited in place before it was applied).
