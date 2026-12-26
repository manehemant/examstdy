# Production deploy: signup-fast, 2026-11-28

- Production: 5172f2c1 -> **0807ad71**. A fast-forward push of the exact release commit. No force-push and no merge commit.
- Gate:
  - tester PASS against a6715f89 (`reports/testing/2026-11-27-signup-fast.md`);
  - compliance GO against a6715f89 (`reports/compliance/2026-11-27-signup-fast.md`);
  - a6715f89..0807ad71 changes only those two reports.
- Preflight: `reports/deploy/2026-11-28-signup-fast-preflight.md`. Staging is skipped until the owner creates it.
- Database: `20261208000001_funnel_steps.sql` is NOT applied, by instruction. Until the owner applies it, the three new funnel events are rejected as 'invalid' by the applied `track_event()` and are not counted. Nothing errors (see the preflight).

## Live checks on examstdy.com (Render finished about 11 minutes after the push)
- Changed files are served:
  - index.html loads account.js?v=44, track.js?v=10, core/qlink.js?v=3 and core/inapp.js?v=1;
  - sw.js stamps SHELL_VERSION 3585580379, the same stamp as the local Render-like build of 0807ad71 (source SHELL_VERSION 104);
  - track.js has the new event types;
  - brand.js has PRIVACY_UPDATED 2026-11-27;
  - privacy.html loads brand.js?v=19 and styles.css?v=60 and has the new `#parents` anchor.
- Every exam path returns 200: /, /upsc-pre/, /jee-main/, /jee-adv/, /neet/, /mpsc-pre/, the aliases /upsc/, /jee/ and /mpsc/, /privacy.html, /confirm.html, /trademarks/, and /content-dist/q/hs8k43xuyy.json.
- Browser smoke checks, 16/16: the pages above plus /mpsc-pre/?q=fnetfx8kfr at 1280 and 360, with no horizontal scroll and no console errors.
- Release checks, 20/20, on /upsc-pre/?q=hs8k43xuyy at 1280 (desktop Chrome) and 360 (Instagram Android UA):
  - the question card comes first, above the exam heading, with 4 options;
  - a tap on D answers it ("Correct: D is the answer.");
  - Sign up free opens a one-screen panel: email, password, birth year and country, with no age panel;
  - Instagram gets no Google button, no Google script, and the "Open in Chrome" helper. Desktop Chrome keeps the Google button;
  - no 18+ wording, no horizontal scroll, no console errors.
- No form was submitted and no account was created. Counting was opted out (examstdy.nocount) in every check browser.

## Follow-ups for the owner
- Apply `20261208000001_funnel_steps.sql` to prod when approved, so the new funnel events are counted.
- Optional: `supabase functions deploy family`, so its copy of brand.js carries PRIVACY_UPDATED 2026-11-27. The pages are already correct.
