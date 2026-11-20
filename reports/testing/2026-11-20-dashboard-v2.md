# Testing: dashboard v2 (branch dashboard-v2, de48637)

**Verdict: FAIL** for de48637. The only blocker is a release-gate test:
`tests/p4c-sql-attack-test.js` goes from 89/0 at the base (92a1366) to 88/1 here. The new
`admin_traffic_days` is granted to `authenticated` but was not added to that test's list of
allowed functions. The function itself is safe: it checks `admin_require` first, returns
aggregates only, and validates its inputs (see Migration below). The fix is a test-only edit;
no app code needs to change. Once the allowlist is updated and the suite passes, this build
is a PASS from my side. Everything else I checked passed.

Diff `92a1366..de48637`: admin.html, admin.js (v11), backend.js (v45, `days` stats +
dim/key validation), the backend.js ?v= bump in index / confirm / checkout / auth/confirm,
sw.js SHELL_VERSION 85, migration `20261203000001_dashboard_days.sql`, tests and fixtures.

## Suites (run in a separate worktree at de48637, real Chrome, PGlite)

| Suite | Result |
|---|---|
| admin-dashboard-test | 95 passed, 0 failed |
| site-stats-test | 148 / 0 |
| phase4c-sql-test | 195 / 0 (28 migrations, dashboard_days last) |
| birth-year-sql-test | 20 / 0 |
| phase4c-unit-test | 276 / 0 |
| acquisition-test | 96 / 0 |
| csp-test | 49 / 0 |
| ops-test | 46 / 0 |
| content-agents-sql, content-reports-sql, family-sql, ops-issues-sql, family-picker-sql, minors-picker-escalation-sql | 54, 48, 115, 22, 99, 12 (all 0 failed) |
| **p4c-sql-attack-test** | **88 / 1: regression (base 92a1366: 89 / 0)**, see Bug 1 |
| mock-test | crashes with a 30 s timeout in `openPack` after 123 PASS. It does the same at base 92a1366 (123 PASS, same stack), so it is a pre-existing problem and not caused by this change. It was also not in the 11-20b release run. |
| migration-test (legacy SAT) | crashes with a localStorage SecurityError. It does the same at base, so it is pre-existing. |

`node --check`: admin.js, backend.js, sw.js, and the changed tests and fixture all OK.

## Tester probes (new, uncommitted, under tests/)

- `tests/dashboard-v2-sql-probe.js` (PGlite, all migrations): **20 / 0**
  - Data: random traffic over 12 days, 343 events. It mixes adult tabs and bare counts, our own
    traffic and visitors', 4 sources, 4 campaigns, 4 devices (including null) and referrer hosts.
  - Daily totals: for **every day** and for both include_own settings, the six daily counts match
    `admin_traffic_stats()` for that single day. They also match an independent count of the raw
    events. This holds while the data is still live and again after `site_stats_maintain()` rolls
    up 11 days.
  - Filtered totals: for **every** source, campaign and device key (not just the top 2), the
    filtered visits and sign-ups add up to `top[dim]` events and value. An unknown key returns 0,
    not null.
  - Output shape: only range, filter, include_own and per-day counts. No 32-hex session id appears
    anywhere.
  - Input validation:
    - A 200-character key is accepted; 201 characters is refused (`invalid filter`).
    - A null key, a `lang` dim or a mis-cased `Source` dim is refused.
    - A key with no dim is ignored.
    - A reversed range, an 801-day range or a null `from` is refused (`invalid range`); 800 days is accepted.
    - A quote-injection string is treated as a literal.
  - Access:
    - anon has no EXECUTE.
    - A non-admin gets `not_admin`, even when sending a bad filter (the guard runs before validation).
    - An admin with a verified MFA factor is refused on aal1 (`aal2_required`) and served on aal2.
    - The function is SECURITY DEFINER with an empty search_path and is STABLE.
  - Timestamp: `20261203000001` sorts after every file in supabase/migrations, including the
    switch-on files. I could not check it against the production `schema_migrations` table
    (no prod access).
- `tests/dashboard-v2-browser-probe.js` (Chrome, Render-like build, mock backend + fixture): **33 / 0**
  - App pages: index, confirm.html, checkout.html and auth/confirm/ return 200, load
    `backend.js?v=45` with SATPREP_BACKEND defined, and show no console errors.
  - Saved tab state:
    - `overview` opens Traffic and `learning` opens Practice.
    - A corrupt value (`{not json`) opens Traffic without errors.
    - An unknown view, range `999` and filter dim `lang` fall back to Traffic, 7 days and no filter.
  - Date pills (Today, 7, 30, 90):
    - Each gives 1, 7, 30 or 90 table rows and asks the RPC for the right from/to plus the
      previous period.
    - The Visits tile, the sum of the daily table and the funnel's first step are equal.
    - The Sign-ups column sum equals the Sign-ups tile.
  - Custom dates:
    - Reversed dates and ranges over 400 days are refused with a message.
    - 1–10 Nov gives 10 rows, compared with 22–31 Oct, and stays after a reload.
  - Source, Campaign and Device filters:
    - Only one select is set at a time, and the RPC is asked with that dim/key.
    - Tiles show visits, sign-ups and rate, taken from the top list.
    - The filter stays after a reload.
    - A saved key that is not in the top list shows 0 / "–" (no NaN).
    - "All" restores all five tiles.
  - "Show test traffic": every stats call is sent with includeOwn=true.
  - Refresh: re-runs all stats calls and re-enables the button. A double click causes no errors.
  - Keyboard: ArrowRight walks all 9 tabs and wraps; ArrowLeft wraps back; focus and selection
    stay together.
  - Money: the P&L and tiles were recomputed independently (below).
  - Other tabs: `#approvals` and `#deploys` open their tabs with the dates hidden; Content renders.
  - Layout: every tab at 1280x800 and 360x740, light and dark (36 screenshots in
    `tests/screenshots/dashboard-v2-probe/`):
    - the theme is applied;
    - no page-level horizontal scroll;
    - no clipped tab, button, KPI, heading or bar label;
    - no NaN, undefined, null or `[object` text;
    - every "Show as a table" has rows or an empty-state message.
  - No console errors, failed requests or CSP violations across the run.
- `tests/dashboard-v2-sw-probe.js`: **4 / 0**. A page controlled by the base build's service
  worker picks up the head build:
  - the new worker installs and waits; after skipWaiting, only the new shell cache is left;
  - the page is controlled;
  - the `backend.js?v=45` it serves is the new one (it contains admin_traffic_days).

  On Render the build stamps a checksum as the shell version, so the cache name is not literally
  `shell-85`.

## Money maths review

The probe adds these costs through the form:

- today: ads ₹1,000 marked "before GST"
- today: AI ₹500
- today: hosting ₹800
- today: ads ₹200 marked "incl GST"
- 15 Oct: hosting ₹1,000

It then checks all four P&L columns and the four tiles against my own calculation. All match:

- **GST:** 18% is added only to the "before GST" ad cost (₹180), not to the "incl GST" ₹200.
- **At this pace:** AI, ads and GST are multiplied by 30/20 = 1.5. Hosting uses last month's
  ₹1,000 because this month's ₹800 is lower, and it is marked "est.".
- **Profit today:** −(500+1,200+180) − 1,000/30 = −₹1,913.
- **Totals and range:** the "Total since" column includes October. The 7-day "Costs" tile is
  ₹2,500.
- **Fees:** 2% plus 18% GST on the fee (2.36%) is the correct estimate for Razorpay's standard rate.

## Bugs

1. **p4c-sql-attack-test fails: its allowlist was not updated for admin_traffic_days**
   (severity: medium, because it turns a release-gate suite red; not a security hole).
   - Repro: `node tests/p4c-sql-attack-test.js` gives 88 passed, 1 failed: "signed-in users can
     execute only the 44 app functions". The actual list now includes `admin_traffic_days`
     (45 functions). Base 92a1366 gives 89 / 0.
   - Fix: add `"admin_traffic_days"` to the expected array in `tests/p4c-sql-attack-test.js`
     line 200, after `admin_set_report_status` in sort order, and change "44" to "45" and the
     wording. The developer's run list didn't include this suite.
2. **The Money "before GST" rule reads a list capped at 500 entries** (low; latent).
   - Cause: `gstOf()` (admin.js, `moneyMonths`) sums "before GST" ad costs from
     `moneyAll.costs.entries`. `admin_money_stats` caps that list at the newest 500
     (`limit 500`), but the category totals are not capped.
   - Effect: once the period since 2026-10-01 has more than 500 cost rows (daily AI and ad
     entries could reach this in about 6 months), GST on the older "before GST" ad costs
     silently disappears from the earlier months and the "Total since" column. Ads and the
     other lines stay correct.
   - Suggestion: have the server return a `gst_base` per month.
3. **Filtered tiles and the filtered chart use different sources** (low).
   - The filtered Visits and Sign-ups tiles come from `admin_traffic_stats().top[dim]`, which
     keeps only the top 50 keys. The filtered chart comes from `admin_traffic_days`, which has
     no cap.
   - Repro (seen in the probe): a filter saved in this tab for a key that is not in the current
     range's top 50 (for example, chosen on 7 days, then switching to 90 days) shows 0 in the
     tiles while the chart can still show visits.
   - Suggestion: build the filtered tiles from the sums of `days.f_visits` and `f_signups`.
4. **Costs dated in the future are left out until their day** (low; design).
   - The form accepts a day up to a month ahead. However, the statement and the range only
     read up to today, so a bill entered in advance for later this month is in no column and
     no "at this pace" figure until its date.
5. **Note, not a defect:** at 360 px the 4-column tables (Where visits come from, the daily
   table) need a sideways swipe inside their own scroll box to show the last column. The page
   itself does not scroll sideways.

## Not tested

- The real Supabase project: the migration was not applied, there was no live aal2 sign-in,
  and I could not compare against the production migration timestamps (no prod access).
  Everything above uses PGlite and the mock backend.
- Real verified payments and Razorpay fees (payments are off; the mock has no paid rows), so
  the revenue, margin and "Paid" tile were checked only at ₹0.
- The 5-minute auto-refresh timer, and auto-refresh when the page becomes visible again (not waited out).

## Re-test at acf3bc8

**Verdict: PASS** for acf3bc8.

`git diff de48637..acf3bc8` touches only `tests/` and `reports/`. In `tests/p4c-sql-attack-test.js`,
`admin_traffic_days` is added to the allowlist in sorted order and the count is now "45 app
functions". No app code, migration, backend.js or sw.js changed, so the browser, service-worker
and Money results above still apply.

| Suite at acf3bc8 | Result |
|---|---|
| p4c-sql-attack-test | **89 / 0** (was 88 / 1 at de48637; Bug 1 fixed) |
| site-stats, phase4c-sql, birth-year-sql, phase4c-unit | 148, 195, 20, 276 (all 0 failed) |
| acquisition, csp, ops | 96, 49, 46 (all 0 failed) |
| admin-dashboard-test | 95 / 0 |
| dashboard-v2-sql-probe, dashboard-v2-browser-probe | 20 / 0, 33 / 0 |

Bugs 2–4 are low severity and do not block; they go to the developer as follow-ups.
mock-test and migration-test fail the same way at base 92a1366 (see above), so that failure
was there before this change.
