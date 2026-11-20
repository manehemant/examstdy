# Compliance review: dashboard v2 (branch dashboard-v2)

Date: 2026-11-20
Reviewer: satprep-compliance-reviewer (not legal advice; nothing here declares anything legally safe)

## Verdict: GO (CLEAR WITH NOTES) for exact commit de48637

No blocking or fix-soon findings. Notes 1 to 8 below are for the owner; none needs a code change before deploy.

## Scope

- Diff `92a1366..de48637` (release-2026-11-20b passed earlier; this covers only the change since then).
- Files: `admin.html`, `admin.js`, `backend.js` (ADMIN_STATS `days`, `adminArgs` filter checks, mock hook), new migration `supabase/migrations/20261203000001_dashboard_days.sql`, cache-version bumps (`index.html`, `checkout.html`, `confirm.html`, `auth/confirm/index.html`, `sw.js` SHELL_VERSION 85), `tests/admin-dashboard-test.js`, `tests/site-stats-test.js`, `tests/fixtures/admin-stats-fixture.js`, `tests/birth-year-sql-test.js`, `tests/phase4c-sql-test.js`, and the 24 screenshots in `reports/testing/2026-11-20-dashboard-v2/` (all 6 desktop light views inspected directly; the dark and 360px views come from the same mock data).
- Read for context: `supabase/migrations/20261119000001_site_stats.sql` (site_events rules, site_rollup_rows metrics, admin_check_range, admin_content_stats), `20261123000001_acquisition.sql` (admin_require, admin_content_reports), `20261124000001_minors_phase0.sql` (children out of learning stats and agent signals), `privacy.html` ("Visit counts" and the data table).

## What the new function does (checked)

`admin_traffic_days(from, to, include_own, dim, key)` reads `site_rows()` only (the same rows as `admin_traffic_stats()`), returns per-day sums, and adds `f_visits` / `f_signups` for one source, campaign or device. It is `security definer` with `search_path = ''`, calls `admin_require()` (admin role plus a two-step session when one is set up) and `admin_check_range()` (at most 801 days), checks `dim` against an allow-list with key length 200 or less (in SQL and in `backend.js adminArgs`), takes its inputs as parameters, and has execute revoked from `public, anon`. It collects and stores nothing new and returns no row about a person, no tab id and no account id. The `site_events_bare` constraint still means anything beyond page views, exam picks, first questions and free-limit hits comes only from adult-known tabs, and nothing is collected from a browser known to be an under-18's.

## Findings

### 1. Small counts in the per-day filtered breakdown: no suppression needed in this owner-only view; suppress if numbers ever leave it (note)
- Rule: data minimisation and purpose limitation (COPPA as amended, https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule; UK GDPR / Children's Code, https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/; India DPDP Act 2023).
- Where: `supabase/migrations/20261203000001_dashboard_days.sql:47-56` (`f_visits`, `f_signups`); `admin.js` Traffic daily chart and table when a filter is set.
- Risk: very small. (a) This adds no new ability to re-identify anyone. `admin_traffic_stats(d, d)` with a one-day range already returned the same per-source, per-campaign and per-device counts for any single day, so the new function only saves clicks. (b) The all-visitor counts (`f_visits`) are bare counts with no identifier, so the controller cannot link them to a person. (c) `f_signups` counts adult tabs only. A "1 sign-up from campaign X on desktop on 14 Nov" cell could, in theory, be matched with an account's `acq_campaign` and `created_at`, but the owner already holds that in the database (admin_acquisition_stats and profiles). The remaining risk is disclosure: a screenshot, the 7am digest, an export or a public claim showing a cell of 1 or 2 to someone outside, for example a contractor or an ad agency, who knows who clicked a narrowly shared link.
- Suggested fix: no code change for the admin page. Add an owner rule: before any of these numbers leave the admin page (shared screenshots, the digest email, agent prompts, investor or marketing material), show counts under 5 as "<5", or share only multi-day or unfiltered totals. If a future change emails or exports per-day filtered rows, build that suppression into the server function at that point.

### 2. Footnote accuracy vs privacy.html: accurate; no privacy notice change needed (note)
- Rule: published privacy notice that matches practice (COPPA notice requirements; UK GDPR Arts 12-13; DPDP s.5).
- Where: `admin.html:546` (footnote, owner-only, noindex) vs `privacy.html` lines 52 and 84-94 ("Visit counts").
- Assessment: each claim matches the notice and the SQL: counted on our own server with no cookies; visits, not people; nothing counted from a known under-18's browser, with DNT or GPC, or after "Don't count my visits"; practice and account numbers are totals and child accounts appear only as a count (admin_learning_stats excludes children and under-18s, minors_phase0; admin_account_stats gives parents and children as counts). "Nothing links one visit to the next" is right in substance: the adult tab id lasts one tab, and the "visited before" yes/no (examstdy.visited) is a flag, not a link. privacy.html needs no change: there is no new data, purpose, recipient or retention. The notice already says per-campaign effectiveness is a purpose ("whether our links and ads bring people who practise") and that "only our admin account can see them, as totals".
- Optional wording (internal only): "nothing links one visit to the next (for adults, only a yes/no 'visited before' note)".

### 3. Practice tab says "everyone" for numbers that exclude groups (note, internal wording)
- Rule: FTC truth in advertising (https://www.ftc.gov/business-guidance/advertising-marketing/truth-advertising), so that internal labels don't become public claims.
- Where: `admin.html` Practice tab "Which exams people practise" ("Sets and mocks finished: by everyone, with or without an account") and `admin.js` KPI note "Visits that answered a first question (everyone)".
- Risk: `set_completed` and `mock_completed` come only from adult-known tabs (`site_events_bare` constraint). No count includes under-18 browsers, DNT or GPC browsers, or opted-out browsers. "Everyone" overstates the number. The wording existed before this diff (the old text read "everyone, with or without an account"). The concern is that these figures could be reused in ads or posts as "X students practised".
- Suggested fix (whenever convenient): "by adults known in that visit (signed in or gave an adult birth year)" and "all counted visits". Any public use of these numbers needs to say what they count.

### 4. Feedback tab: counts per exam without comments, fine (note)
- Where: `admin.js` renderFeedback (by-exam table from `admin_content_reports()` packs, counts and open only); `tests/admin-dashboard-test.js` asserts the comment text ("secret") never appears on the tab.
- Assessment: fine. No comments and no reporter are shown, and the Content tab (unchanged) is still the only place comments appear. The counts include children's reason-only reports, which is within the notice's stated purpose ("to find and fix wrong answers"). The notice also says a child's report is "never used to plan our content".
- Suggested owner rule: use the Feedback per-exam counts to fix questions, not to decide which exams or chapters to build or expand. If that is wanted, the counts would need to exclude child reports, as `agent_priority_signals()` already does.

### 5. Parent and child shown as counts only: fine (note)
- Where: `admin.js` More reports KPI "Held (under-18 or family)": "N parent and N child accounts".
- Assessment: fine. These are counts only, with no names, ids or ages. While the numbers are small (early India rollout), finding 1 applies: don't share a "1 child account" figure outside the admin page.

### 6. Personal data, secrets or learner data in code, fixtures, tests and screenshots: none found (note)
- I scanned the diff's added lines for emails, phone-like digit runs, JWT, `sk_`, `rzp_` and secret, password or token strings. I found only the config name `RAZORPAY_KEY_ID` (read from runtime config, no value), the literal test string "<b>secret</b> comment", and XSS probe strings in the fixtures.
- The fixture uses synthetic campaign tags (in-starter-upsc-2612 and similar) and no people.
- Screenshots: every view carries the "Local view (mock backend)" banner and synthetic numbers. The only address shown is a masked company team account (`qa•••@examstdy.com`). They show no owner name and no learner data. The Money view shows vendor names (Render, Meta Ads, Anthropic) and made-up amounts, which is internal business information only. Keep the folder private to the repo, as now.

### 7. Money tab GST and Razorpay wording: internal, fine (note)
- Where: `admin.html:325, 342`; `admin.js` statement ("Razorpay fees (2% + GST)", "Meta ads GST (18%)", "est.").
- Assessment: owner-only, labelled as estimates, not consumer-facing. No consumer price display rules apply. If any figure is ever reused in public pricing or in claims about tax, check it against the actual Razorpay and Meta invoices first.

### 8. Trademark label on the Practice tab (note, pre-existing, out of scope)
- Rule: https://privacy.collegeboard.org/copyright-trademark/guidelines
- Where: Practice tab shows the pack name "PSAT and SAT practice" (from `packs/registry.js:12`, unchanged here).
- Assessment: the admin page is owner-only and noindex, so there is no public use in this diff. The same name appears on public pages (`core/workspace.js:502`). Those passed earlier reviews and are not re-reviewed here.

## External requests found

No new external requests. `admin.html` loads only same-origin scripts and styles (config.js, brand.js, consent.js, core/storage-keys.js, backend.js, core/exam-packs.js, core/loader.js, packs/registry.js, core/report.js, core/math-render.js, admin.js, styles.css, icons/icon-192.png). The new RPC goes through the existing `backend.js` client to the project's Supabase API (Mumbai): the owner's session token and the date range, include-own flag and filter key. The response is aggregate counts only. There is no font, CDN, pixel, beacon or analytics script, and `sw.js` changed only its version number.

## Open questions for the owner or a lawyer

1. Do you want a standing written rule (finding 1) that counts under 5 are shown as "<5" in anything that leaves the admin page: the digest email, shared screenshots, marketing? If the 7am digest will ever include per-campaign or per-day sign-ups, this should go into the server.
2. Confirm that Feedback-tab counts (which include children's reason-only reports) will be used only to fix questions, not to plan new content (finding 4), so the privacy notice's "never used to plan our content" stays true.
3. A lawyer may want to confirm that bare all-visitor counts can still be treated as non-personal data under DPDP and UK GDPR now that they can be broken down per day by campaign. My view is that this adds nothing new, since one-day ranges were already possible, but it is worth confirming alongside the DigiLocker and parent-identity work.
