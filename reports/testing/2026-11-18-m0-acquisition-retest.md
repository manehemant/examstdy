# M0 acquisition re-test, 81e993e: PASS (2026-11-18)

Tester: satprep-tester (relayed). Local only; no Supabase CLI; non-127.0.0.1 requests aborted.

- Bug 1 fixed: guest → Sign up → Google mock → birth year saves instagram / in-launch-upsc-2612 / a-v1 at 1440, 360 and 430 px; fbclid dropped; no storage; no overflow.
- Opt-outs (DNT, GPC, "Don't count my visits", track.js blocked): no tags in sign-up data, redirectTo, emailRedirectTo or function body (mock and real supabase-js code path with a fake client).
- Only utm_* survive the restart; `deleted=1` clears the query; under-18 path drops the query.
- H: 0/59 min saved, 61/1439 min refused; email path saved in-transaction.
- D: purge clears 90d+ and keeps 89d; rest of profile unchanged; idempotent; service_role only; cron `55 3 * * *`.
- C: activation only for tagged accounts; untagged practice leaves stats unchanged.
- F: all eight admin functions refuse every malformed/missing aal case with a verified factor; aal2 works.
- Suites: acquisition 78/0, m0-signup-flow 73/0, admin-dashboard 49/0, phase4c-sql 182/0, p4c-sql-attack 89/0, site-stats 108/0, phase4c-unit 273/0, adults-first 157/0, onboarding 187/0, payments 83/0. Tester probes: 64/0, 13/0, 49/0, 39/0, 10/0, dblclick pass.
- privacy.html read end-to-end: matches the code.

Low notes: (1) notice says non-our-names values are dropped, but the whitelist is format-only; (2) Google redirect fallback and email-link pass tags via Supabase/Google OAuth state and Resend (listed processors); (3) no "Don't count my visits" control on the ad landing page; (4) DEPLOY: Supabase Redirect URLs need `https://examstdy.com/**` or tags fall back to the Site URL; (5) outside this change: admin_content_reports() has no aal2 check.

Not tested: real Supabase/GoTrue/Google/Resend round trips, pg_cron execution, the 23 baseline-failing suites.
