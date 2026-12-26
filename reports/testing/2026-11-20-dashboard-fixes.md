# Testing: dashboard-fixes (32f52bc): PASS

Branch `dashboard-fixes`, head 32f52bc, compared with production 5f1d17b. What changed: the new migration `20261204000001_cost_gst_base.sql` (`admin_cost_gst_base`); the P&L takes its GST from that function and falls back to the newest-500 entries if it fails; Traffic tiles with a filter now add up `admin_traffic_days` and compare with the previous period; the add-cost form accepts dates up to today only; Practice wording; admin.js?v=13, backend.js?v=46, SHELL_VERSION 87.

## Tested
- `node --check` passes on admin.js, backend.js, sw.js and the changed tests.
- Suites, all passing with 0 failures: admin-dashboard 98, site-stats 151, p4c-sql-attack 89, phase4c-sql 196, csp 49, phase4c-unit 276, birth-year-sql 20, exam-routing 158.
- Migration:
  - It calls `admin_require()` (admin role, plus the two-step check) and then `admin_check_range`.
  - Execute is revoked from public and anon. In site-stats, anon gets "permission denied" and a student gets `not_admin`.
  - Its timestamp sorts after every migration in the repo, including 20261203000001.
  - It returns only range, months and total; no rows come back.
  - The regex `before\s*gst` matches the JS rule: mixed case, extra spaces and no space all count; invoices and the AI category do not.
- Chrome on the mock (`node tests/dashboard-fixes-probe.js`, 16/16 PASS):
  - **More than 500 cost rows:** 528 rows. The newest 500 returned are all today's ₹1 rows. "Before GST" ad costs: ₹2,500 in October, plus ₹1,000 on 5 Nov, which is older than the newest 500.
    - Hand-checked P&L, each line listed as Oct / Nov to date / Nov at this pace / Total:
      - GST: ₹450 / ₹180 / ₹270 / ₹630
      - Ads: ₹4,000 / ₹1,400 / ₹2,100 / ₹5,400
      - AI: ₹300 / 0 / 0 / ₹300
      - Hosting: ₹700 / ₹800 / ₹800 / ₹1,500
      - Other: 0 / ₹520 / ₹520 / ₹520
    - In every column, contribution = net − (AI + ads + GST) and profit = contribution − fixed. The cards match the statement.
  - **Filter key outside the top lists:** I chose a campaign while it was in the 7-day top list, then switched to 30 days, where it isn't in the list. The selector keeps it. The visits, sign-ups and rate tiles equal the chart's sums. The change chips match my own calculation from the previous 30 days' `days` data. A campaign that is in the top list also passes.
  - **Cost dated tomorrow:** refused with "Choose today or an earlier day…", nothing saved, and `max` is set to today. A cost dated today is still accepted.
  - **Practice wording:** the exams card text and the "Practice started" tile note match the new text.
  - **Layout:** all 9 tabs at 1280x800 and 360x740, light and dark (each run reloaded so the theme applies). No page-level horizontal scroll and no clipped tile text or headings. Screenshots are in `tests/screenshots/dashboard-fixes/`.
  - No console errors or failed requests.
- Every app page (index, checkout, confirm, auth/confirm, admin) refers to backend.js?v=46. No stale `?v=` references are left.
- **Service worker update from 5f1d17b** (`node tests/dashboard-fixes-sw-probe.js <base> <head>`, 8/8 PASS):
  - The base build loads backend.js?v=45 and admin.js?v=12.
  - The new worker installs and skipWaiting leaves one shell cache.
  - After the update, the app loads backend.js?v=46 and the worker serves the new file. admin.html loads admin.js?v=13.
  - No page errors during the update.

## Bugs
None that block release.

## Notes (no action needed)
- **Short window during a deploy:** until the new worker takes over, admin.html already gets admin.js?v=13 from the network, but backend.js?v=46 is still served from the old cache (search ignored), and that old file has no `gst` stats. The `gst` call then fails quietly and the P&L falls back to the newest 500 entries. This only matters if the ledger has more than 500 rows, and it is gone after one reload.
- **Future dates are blocked only on the page.** `admin_add_cost` still accepts dates up to today + 31. This is admin-only, so it is acceptable.
- **The "Profit today" card is still capped at 500.** It takes today's GST from the day's entries, which are capped at 500. This existed before and only matters if more than 500 costs are entered in a single day.
- The migration's comment cites "tester, 2026-11-21", which is a day after today. Cosmetic.

## mock-test timeout (mock-test.js:290 from :393, after the jee-main checks)
- **Confirmed: it is not caused by this change.** On a clean 5f1d17b worktree run on its own, it fails at the same place (123 PASS, then a timeout). 32f52bc fails the same way. One run of 5f1d17b that happened to overlap with another run passed 251/0, so the failure depends on timing.
- **Cause:** a race in the test, not the app.
  - `toPicker` returns to the exam picker while the page is still scrolled to y=272 from the jee-main home. The picker then scrolls to the top smoothly (`window.scrollTo({behavior:"smooth"})`).
  - `openPack` clicks the jee-adv card straight away. Puppeteer works out the click point mid-scroll (card at y=137), but by the time the click lands the card has moved to y=409. The click hits the area above the card, so the pack never opens.
  - On timeout, `elementFromPoint` at the card's centre is the jee-adv card. A second click opens it at once.
  - `home()` already waits 300 ms for this scroll; `openPack` has no such wait before its click.
