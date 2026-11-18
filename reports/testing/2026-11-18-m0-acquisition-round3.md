# M0 acquisition round 3 (3b86d75): PASS, with one low bug fixed in 63b8bf5 (2026-11-18)

Tester: satprep-tester (relayed). Own server on 5590 (verified backend.js v30 vs another tree on 5500). Local only.

- Return addresses: confirmation, resend, email sign-in and Google fallback go to the exam path + tags; aliases normalise; root for /sat/, /gre/, unknown, router missing/throwing; every adversarial path (../, encoded slashes, //evil.com, \evil.com, __proto__) stays on-host at root; opt-outs → bare exam path; password reset and parent sign-up → root. Mock emailed links land on /upsc-pre/ (not index.html) and the account is tagged; 360/430/1280 px clean.
- Confirmed counts correct (8/5/6/4 fixture); consent filter excludes pending and parent profiles; deletion removes from both counts.
- admin_session_ok gate: admin with a verified factor refused under 8 malformed/aal1 claim shapes for list, triage, stats, direct select and update; aal2 works; students and anon denied.
- privacy.html matches the code.
- Suites: acquisition 89/0, m0-signup-flow 77/0, admin-dashboard 49/0, phase4c-sql 182/0, p4c-sql-attack 89/0, site-stats 108/0, phase4c-unit 273/0, adults-first 157/0, content-reports-sql 48/0, onboarding 187/0, mock 251/0, browser 113/0, exam-routing 158/0, csp 49/0 (four first crashed under parallel load and passed alone).

Bug 1 (low): raw, non-whitelisted tag values were copied into return links (to Supabase, Google OAuth state, Resend emails). Fixed by the coordinator in 63b8bf5: return links and sign-up data carry only values that pass the same whitelist as the server (source kept as written when recognised). Re-run: m0-r3-return 95/0, acquisition 89/0, m0-signup-flow 77/0, phase4c-unit 273/0, csp 49/0, pwa 38/0, adults-first 157/0.

Info: /hi/ paths return to a 404 language path (no such pages yet); the /upsc/ alias page drops the query (ads use canonical paths); new admin.js before the migration shows Confirmed 0 instead of "–".
Not tested: real Supabase/GoTrue/Google/Resend round trips, real aal claims, pg_cron.
