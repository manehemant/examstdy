# Production deploy: dashboard-fixes @ 9b31e0e, 2026-11-20

Deployer: examstdy-deployer. Staging was skipped (owner, 2026-11-19), so a short local preflight ran instead.

## Gate
- Code commit 32f52bc: Insights fixes (GST base from `admin_cost_gst_base`, filtered tiles from `admin_traffic_days`, add-cost limited to today, Practice wording); admin.js?v=13, backend.js?v=46, SHELL_VERSION 87. 32f52bc..9b31e0e touches reports and `tests/dashboard-fixes-*probe.js` only.
- Tester PASS for 32f52bc: `reports/testing/2026-11-20-dashboard-fixes.md`.
- Compliance GO (clear with notes) for 32f52bc: `reports/compliance/2026-11-20-dashboard-fixes.md`. Its notes are for the next change; it imposes no conditions.
- `origin/production` 5f1d17b is an ancestor of 9b31e0e.
- Migrations: `supabase migration list --remote=oegcdncigoicbfofmocl` (read-only) shows all 30 local migrations applied, up to 20261204000001 cost_gst_base, which the owner applied. No functions.

## Preflight (Render-like build of 9b31e0e from render.yaml's buildCommand, mock backend)
- Build SHELL checksum 1408241518. The same method on 5f1d17b gives 4208381293, which matches what was live, so the method matches Render.
- Results: dashboard-fixes-probe 16/0, dashboard-fixes-sw-probe (5f1d17b to 9b31e0e builds) 8/0, phase4c-unit 276/0, exam-routing 158/0, csp 49/0, admin-dashboard 98/0.

## Push
`origin/production` went from 5f1d17b to **9b31e0e** (fast-forward, no force) at 17:10:30 UTC. Render was serving admin.js?v=13 by 17:11:06 UTC.

## Live checks on https://examstdy.com: all passed
- 200: /, /index.html, the 5 exam paths, /jee/ /upsc/ /mpsc/, privacy, confirm, checkout, admin.html, admin.js, /auth/confirm/, /trademarks/, sw.js, backend.js, account.js, config.js, manifest, packs/registry.js, core/loader.js, /insights/.
- Byte-identical to the 9b31e0e build: admin.html, admin.js, backend.js, sw.js (SHELL 1408241518), index.html, checkout.html, confirm.html, privacy.html, /auth/confirm/, /neet/. admin.html loads admin.js?v=13 and the app pages load backend.js?v=46.
- `admin_cost_gst_base` exists on prod, and anon gets 42501 "permission denied".
- Chrome, signed out, at 1280x800 and 360x740: /admin.html, /, /neet/, /jee-main/, /upsc-pre/, /privacy.html, /insights/ all checked (14/0). No console errors, no failed requests, no horizontal scroll.

No rollback was needed. The privacy notice is unchanged.
