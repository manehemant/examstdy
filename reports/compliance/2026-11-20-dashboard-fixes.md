# Compliance review: dashboard-fixes (32f52bc)

- **Verdict:** CLEAR WITH NOTES (GO for 32f52bc)
- **Scope:** `git diff 5f1d17b..32f52bc` on branch `dashboard-fixes`: `admin.html`, `admin.js`, `backend.js`, `supabase/migrations/20261204000001_cost_gst_base.sql`, the cache-bust lines in `index.html`, `checkout.html`, `confirm.html`, `auth/confirm/index.html` and `sw.js` (SHELL_VERSION 87), and the tests. The Practice wording was checked against `20261119000001_site_stats.sql`, `20261124000001_minors_phase0.sql`, `20261203000001_dashboard_days.sql`, `track.js:90` and `privacy.html:84-94`.

## Findings

### 1. Practice tab: the closing sentence also covers "Students", but DNT, GPC and opt-out don't apply to that column (note, fix in the next change)
- Rule: FTC truth in advertising (https://www.ftc.gov/business-guidance/advertising-marketing/truth-advertising). Internal labels shouldn't become public claims that are wrong.
- Where: `admin.html:391`, "None of these count a browser known to be an under-18's, one with Do Not Track or Global Privacy Control on, or one that turned counting off."
- What's accurate: "Picked" comes from bare-allowed events (any counted visit, signed in or not). "Sets and mocks finished" come only from visits with a session (`site_events_bare`, site_stats.sql:112), meaning visits where an adult was known. Visit counting stops for under-18 browsers, DNT, GPC and "Don't count my visits" (`track.js:90`, privacy.html:93).
- What's not accurate: "Students" and "Scored sets (accounts)" come from `admin_learning_stats()`, which is account practice data. That data leaves out children and under-18 accounts (minors_phase0.sql:16, 295, 306). It does not leave out an adult who has DNT or GPC on or who opted out of visit counting. Those adults' practice still counts. So for those columns, the sentence overstates what is left out.
- Suggested wording: "...Students: adult accounts that practised it (child and under-18 accounts are left out). The visit counts (Picked, Sets and mocks finished) don't count a browser known to be an under-18's, one with Do Not Track or Global Privacy Control on, or one that turned counting off."
- This doesn't conflict with `privacy.html`. The notice already treats visit counts and account practice separately, and line 116 says content planning uses adults' practice only. No change to the notice is needed.

### 2. "Visits" really means page loads or openings (note, pre-existing)
- Where: `admin.html:391` ("Picked: counted visits that opened the exam") and `admin.js:991` ("Counted visits that answered a first question").
- "Picked" counts `page_view` plus `exam_picked` events per exam (site_stats.sql:308), and `first_question` is counted once per page load (dashboard_days.sql:14). One visit can therefore count more than once. This is fine for the owner. Before any figure is used in public, describe it as "times opened" or "practice starts", not visits or people.

### 3. New `admin_cost_gst_base()`: fine (no finding)
- It is read-only, `security definer`, with `search_path = ''`. It calls `admin_require()` and `admin_check_range()`, and execute is revoked from public and anon. It reads the owner's own `cost_entries` (category `ads`) and returns monthly sums only. The free-text note and source are matched but never returned. No personal data and no new collection, purpose, recipient or retention, so no notice change is needed.

### 4. Filtered Traffic tiles and the add-cost "up to today" limit: fine (no finding)
- The tiles sum `f_visits` and `f_signups` from `admin_traffic_days()`, which already holds aggregates, plus one more aggregate call for the previous period. No new data is exposed. The today-or-earlier check (`admin.js:845`, `:905`) only affects the owner's ledger.

## External requests found
None new. The diff adds no URL, fetch, beacon, pixel, font or CDN request, only same-origin script version bumps. The new RPC goes through the existing `backend.js` Supabase client (Mumbai). It sends the owner's session and a date range, and gets back monthly cost sums.

## Open questions for the owner or a lawyer
- None new. Before any Practice or Traffic figure is used in ads or posts, it needs a label saying what it counts (adults only, visits not people). See finding 2 and dashboard-v2 finding 3.
