# Testing: insights-title (dfd564f) — PASS

Branch `insights-title`, head dfd564f = 7ee4d00 + one commit: admin.html `<title>` Admin -> Insights, heading "ExamStdy admin" -> "ExamStdy Insights", new static alias `redirects/insights/index.html` (meta refresh to /admin.html, noindex, no script).

## Tested
- Render-like build (route-server, render.yaml buildCommand): `public/insights/index.html` exists, byte-identical to the source.
- Server: `/insights` -> 301 `/insights/`; `/insights/` and `/insights/index.html` -> 200 html.
- Chrome (`node tests/insights-title-probe.js`, 12/12 PASS): `/insights` and `/insights/` both land on `/admin.html` with the dashboard ready; title "ExamStdy · Insights", h1 "ExamStdy Insights"; no CSP violation, console error or failed request on the alias or admin page. The service worker was installed (root visited first): /insights/ is not in EXAM_PATH, so it goes to the network as intended.
- 1280x800 and 360x740, light and dark: title/heading correct, theme applied, heading not clipped, no sideways scroll. Screenshots: `tests/screenshots/insights-title/admin-{1280x800,360x740}-{light,dark}.png`.
- Brand swap: brand.js served with another name -> title "Zebrand · Insights", h1 "Zebrand Insights".
- Suites: phase4c-unit-test 276/0, admin-dashboard-test 95/0, csp-test 49/0, exam-routing-test 158/0.
- `git grep` finds no other reference to the old title/heading.

## Not needing changes
- sw.js: admin.html is not precached and /insights/ is not an exam path; nothing to add.
- robots/sitemap: neither robots.txt nor a sitemap exists in the repo. The alias carries meta noindex and admin.html sends X-Robots-Tag noindex, nofollow, so no exclusion is needed; adding a robots.txt Disallow would only advertise the path.

## Notes (no action required)
- /insights/ gets no response headers from render.yaml (no CSP, no X-Robots-Tag, no no-cache) — same as /jee/, /upsc/, /mpsc/. It has no script and only links to admin.html, so this is harmless.

## Bugs
None.
