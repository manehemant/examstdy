# Production: no-early-practice @ 699ee29, 2026-11-21

Deployer: examstdy-deployer. The owner approved this release explicitly on 2026-11-21 ("Go ahead, deploy both once tested"). The gate and local preflight are in `2026-11-21-no-early-practice-preflight.md`: tester PASS on 699ee29; compliance PASS WITH CHANGES on e056ff0 with F1 applied verbatim in 699ee29.

## Push
- `origin/production` fast-forwarded **0ac562f -> 699ee29** at 11:37 UTC. A normal push; nothing was forced.
- Staging: no branch was pushed. The staging site doesn't exist yet, and the local preflight replaces it (owner, 2026-11-19).
- Migrations and functions: none.

## Render
- Within about 40 s, core/mock.js?v=12 served the F1 sentence ("...spread across the chapters in our question bank...").
- The live sw.js SHELL_VERSION is **3923415346**, identical to the local Render-like build of 699ee29.
- The live index.html references mock.js?v=12, plans.js?v=8, runner.js?v=20, workspace.js?v=23, registry.js?v=8 and styles.css?v=54.

## Live checks (examstdy.com)
- Paths: /, /jee-main/, /jee-adv/, /neet/, /upsc-pre/, /mpsc-pre/, /jee/, /upsc/, /mpsc/, /privacy.html, /confirm.html, /checkout.html, /admin.html, /auth/confirm/, /trademarks/ and /sw.js return 200. /jee-main and /neet return 301.
- Browser: plain headless Chrome with a clean profile. Visit counting was opted out (localStorage examstdy.nocount=1, set before any page script ran), and DNT: 1 and Sec-GPC: 1 were sent. Pages /, /upsc-pre/ and /jee-main/ at 1440x900 and 390x844. **60 passed, 0 failed:**
  - On /: exactly one visible H1, "Champion your exam."; "Choose the exam you'll conquer"; and all six taglines (SAT, JEE Main, JEE Advanced, NEET, UPSC, MPSC).
  - On all six page/width combinations: no "early practice", "practice ready", "being added", "not covered yet", "aren't covered" or "limited coverage" in the visible text or the markup.
  - No horizontal scroll, no console errors and no failed requests.
  - The H1 on /upsc-pre/ is "UPSC Civil Services (Preliminary) Examination" and on /jee-main/ it is "JEE Main". Neither shows a coverage caveat.
- `curl https://examstdy.com/ | grep -ci "early practice"` returns 0.
- Screenshots were reviewed: home at 1440 and 390, UPSC at 390. The layout is clean.

## Result
Live checks pass, so no rollback is needed. `production` was merged back into `phase-4c`.

Note for the owner (outside this release): visitor pages still offer "try up to 10 ... questions without an account". The 2026-11-21 sign-up-first decision is tracked separately.
