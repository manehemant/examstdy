# Preflight: signup-first @ fd2d521, 2026-11-22

Deployer: examstdy-deployer. Staging skipped (owner, 2026-11-19; there is no `staging` branch or site yet), so this local preflight ran instead.

- `git diff --stat b3bc2a3 fd2d521`: only reports (testing r2, compliance r3) and tests (signup-first-r2-probe, -sw-probe, -tester-probe). No app change after b3bc2a3.
- `origin/production` 39e19c9 is an ancestor of fd2d521.
- Render-like build of fd2d521 from render.yaml's buildCommand, in a detached worktree: OK (public/ 34 MB). SHELL_VERSION 100 in source, stamped 1539483069 by the build. brand.js?v=17 on index.html and privacy.html.
- phase4c-unit 276/0, exam-routing 157/0 (ROUTES_PORT 6711), csp 49/0 (CSP_PORT 6712), signup-first 110/0 (SIGNUP_FIRST_PORT 6713), india-signup unit+sql 21/0. Mock backend.
- Migrations: `20261207000001_india_signups.sql` is new. `supabase migration list` against prod (read-only) shows everything through 20261206000001 applied and only 20261207000001 pending, so it sorts after the latest applied one. The page doesn't depend on it to work: consent.js checks the country before sending a sign-up, and the migration is the server-side check behind it.
- Edge Functions: `family` (one error string changed).
