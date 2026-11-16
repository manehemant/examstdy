# Supabase moves to Mumbai (2026-11-16)

For Hemant. The owner wants Indian students' data in India, so the dev backend has moved to a new project in Mumbai.

| | Old | New |
|---|---|---|
| Project | `examstdy` | `examstdy-dev` |
| Ref | `kurvwistctzlftosjlpo` | `gdxzhhdagixpdydhqqtz` |
| Region | ap-southeast-1 (Singapore) | ap-south-1 (Mumbai) |
| Org | exmastdy | exmastdy (same) |

## What's on the new project

- **Migrations:** all 7 in `supabase/migrations/`, up to `20261116000003_family_compliance.sql`. The payments migration (`20261117000001_payments.sql`, branch `p7-payments`) is **not** applied yet.
- **Edge Functions:** `account`, `links`, `daily-report`, `stripe-webhook`, `family`. All except `account` run with `--no-verify-jwt`, as `config.toml` says.
- **Vault:** `project_url` and `daily_report_cron_secret`.
- **Function secrets:** `CRON_SECRET`, `TOKEN_SECRET`, `SITE_URL`, `SITE_ORIGINS`, `REPORT_LOCAL_HOUR`, `EMAIL_FROM` and `EMAIL_REPLY_TO`. `RESEND_API_KEY` is not set yet, so consent emails and daily reports don't send.
- **Auth:**
  - Confirm email on; minimum password 8.
  - Site URL `http://localhost:5500`.
  - Redirects: `https://examstdy.com/**`, `http://localhost:5500/**`, `:8080`, `:3000`, `:5173`.
  - Google sign-in not configured.
- **`config.js`:** the DEVELOPMENT profile (host `localhost`) now points at the new URL and anon key.

## What you need to do

1. Pull `merge-supabase-connect` and re-link with `supabase link --project-ref gdxzhhdagixpdydhqqtz`.
2. If you need the DB password or the cron secret, ask the owner. They're in the owner's macOS Keychain. Never commit them or paste them in chat.
3. Anything you had on Singapore was test data (1 user, 7 progress rows) and isn't copied over.
4. **The Singapore project has been deleted** (owner's decision, 2026-11-16). Its old URL and anon key no longer work.
5. Read `docs/architecture/RECONCILIATION-2026-11-16.md` before writing new migrations. There are 7 now, and family.sql redefines `can_sync` (parents are refused) and adds parent read policies.

## Later

The production project will be separate, also in Mumbai, on the paid plan with backups. The live site stays `DEMO_MODE: true` until then.
