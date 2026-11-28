# Production deploy: signup-first @ fd2d521, 2026-11-22

Deployer: examstdy-deployer, on the owner's "deploy it to production" (2026-11-22, relayed by the coordinator). Staging was skipped (owner, 2026-11-19); local preflight in `2026-11-22-signup-first-preflight.md`.

## What shipped
Sign up first: signed-out visitors see each exam's overview and a Sign up / Sign in card, and no question renders. The 10-question guest trial is gone. Sign-ups are open in India only (the region panel for other countries). Also the merge of production 39e19c9, the privacy notice dated 22 November 2026 with the sign-in intent row (row 79), and brand.js?v=17. Busters: account 41, runner 24, workspace 27, mock 15, pyq 6, script 42, consent 13, backend 47, admin.js 16. SHELL_VERSION 100 in source, 1539483069 after the build.

## Gate
- Tester PASS for 93ff197 and b3bc2a3 (`reports/testing/2026-11-22-signup-first-r2.md`).
- Compliance GO for b3bc2a3 (`reports/compliance/2026-11-22-signup-first-r3.md`). Conditions 2 and 3 are met in b3bc2a3. Condition 1 (the migration ships in the same deploy) is the owner step below. Condition 4 (pinned post and FB cover) is for the social marketer.
- fd2d521 differs from b3bc2a3 only in reports and tests.
- `origin/production` 39e19c9 is an ancestor of fd2d521 (checked after fetching and again right before the push).

## Push
`origin/production` went from 39e19c9 to **fd2d521** (fast-forward, no force) at 16:12:00 UTC. Render was serving the new sw.js (SHELL_VERSION 1539483069) by 16:12:35 UTC.

## Live checks on https://examstdy.com: all passed
- Byte-identical to the local fd2d521 build (23/23): index.html, the 5 exam-path index.html files, sw.js, account.js, admin.html, admin.js, auth/confirm/index.html, backend.js, checkout.html, confirm.html, consent.js, core/mock.js, core/pyq.js, core/runner.js, core/workspace.js, privacy.html, script.js, supabase/functions/_shared/brand.js, trademarks/index.html.
- 200 (28/28): /, /index.html, the 5 exam paths, /jee/ /upsc/ /mpsc/, privacy, confirm, checkout, admin.html, /auth/confirm/, /trademarks/, /insights/, sw.js, backend.js, config.js, manifest, packs/registry.js, core/loader.js, core/pyq.js, core/intent.js, consent.js, account.js, brand.js.
- privacy.html: "22 November 2026" six times, "21 November 2026" none, and the sign-in intent row has the compliance sentence ("examstdy.intent, in session storage ..."; "Apart from that copy's email address ..."). brand.js?v=17 on / and privacy.html, and PRIVACY_UPDATED "2026-11-22".
- Non-India copy: the served account.js builds "`${BRAND.name}` accounts are open to students in India for now." and index.html's region panel has `<span data-brand></span> accounts are ...`. In Chrome on / the rendered text reads "ExamStdy accounts are open to students in India for now."
- Chrome, signed out, real backend (127/0), at 1280x800 and 360x740: /, the 5 exam paths, /jee/ /upsc/ /mpsc/ (they land on /jee-main/, /upsc-pre/, /mpsc-pre/), /privacy.html, /admin.html, /insights/, /trademarks/. All 200, no console or page errors, no horizontal scroll. On every exam route the sign-up wall shows (Sign up and Sign in card, guest mode). After pressing every start button and calling RUNNER.start and MOCK.open directly, no question renders.

No rollback was needed.

## Owner step (compliance condition 1)
Run in this order, from the main checkout (CLI linked to prod):
1. `supabase db push` (applies only `20261207000001_india_signups.sql`; prod has everything through 20261206000001)
2. `supabase functions deploy family`
Until step 1 runs, the API still accepts a non-India sign-up sent straight to it. The page never sends one.
