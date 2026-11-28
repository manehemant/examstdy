# Owner action: apply the funnel-steps migration to prod (signup-fast)

- Release: signup-fast. Production commit: 0807ad71 (deployed 2026-11-28; see reports/deploy/2026-11-28-signup-fast-production.md).
- Live and verified: one-screen sign-up, answerable question links, no Google button in in-app browsers, and the confirmation link that keeps the question.
- Waiting for the owner: supabase/migrations/20261208000001_funnel_steps.sql is not applied to prod (oegcdncigoicbfofmocl). Until it is, the new funnel events (qlink_answered, signup_opened, signup_submitted) are rejected as 'invalid' by the applied track_event() and aren't counted. Nothing breaks.

## Commands (owner only, from the repo root, CLI linked to prod)
1. supabase migration list --project-ref oegcdncigoicbfofmocl   (check that 20261208000001 sorts after the latest applied migration)
2. supabase db push --project-ref oegcdncigoicbfofmocl   (applies 20261208000001_funnel_steps.sql)
3. Optional: supabase functions deploy family --project-ref oegcdncigoicbfofmocl   (its copy of brand.js gets PRIVACY_UPDATED 2026-11-27; the pages already show it)

No page push depends on these. The frontend is already live and safe without them.
