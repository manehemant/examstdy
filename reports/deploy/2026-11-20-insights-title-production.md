# Production deploy: insights-title @ 5f1d17b, 2026-11-20

Deployer: examstdy-deployer. Staging skipped (owner, 2026-11-19); short local preflight instead.

## Gate
- Code commit dfd564f: admin.html `<title>` and heading now say "Insights"; new static alias `redirects/insights/index.html` (meta refresh to /admin.html, noindex). dfd564f..5f1d17b is reports and `tests/insights-title-probe.js` only.
- Tester PASS for dfd564f: `reports/testing/2026-11-20-insights-title.md`.
- Compliance GO (clear with notes) for dfd564f: `reports/compliance/2026-11-20-insights-title.md`.
- `origin/production` 7ee4d00 is an ancestor of 5f1d17b. No migrations or functions.

## Preflight (Render-like build of 5f1d17b, mock backend)
insights-title-probe 12/0, phase4c-unit 276/0, exam-routing 158/0, csp 49/0, admin-dashboard 95/0.

## Push
`origin/production` 7ee4d00 to **5f1d17b** (fast-forward, no force) at 13:28:35 UTC; Render served the new admin.html at 13:29:24 UTC.

## Live checks on https://examstdy.com: all passed
- 200: /, /index.html, /jee-main/ /jee-adv/ /neet/ /upsc-pre/ /mpsc-pre/, /jee/ /upsc/ /mpsc/, privacy, confirm, checkout, admin.html, admin.js, /auth/confirm/, /trademarks/, sw.js, backend.js, account.js, config.js, manifest, packs/registry.js, core/loader.js, /insights/, /insights/index.html.
- `/insights` answers 200 with the alias page directly (Render/Cloudflare serve the directory index, no 301); in Chrome both /insights and /insights/ end on /admin.html.
- Byte-identical to 5f1d17b: admin.html, /insights/, admin.js, privacy.html. SHELL_VERSION unchanged (4208381293; no shell file changed).
- Chrome at 1280x800 and 360x740 (signed out): /insights, /insights/, /admin.html have title "ExamStdy · Insights" and h1 "ExamStdy Insights"; /, /neet/, /jee-main/, /privacy.html also checked. No console errors, no failed requests, no horizontal scroll.

No rollback needed. Privacy notice unchanged.
