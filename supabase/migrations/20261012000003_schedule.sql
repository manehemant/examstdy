-- Phase 4c: scheduled jobs (pg_cron + pg_net).
-- Before this runs, store two secrets in Vault (SQL editor; see ../README.md):
--   select vault.create_secret('https://<project-ref>.supabase.co', 'project_url');
--   select vault.create_secret('<long random string>', 'daily_report_cron_secret');
-- The same random string must be the CRON_SECRET of the daily-report function.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Every hour at :05. The function sends each student's report when it is
-- REPORT_LOCAL_HOUR (default 7) in the student's own time zone, about the day
-- before, so one hourly job serves every time zone. Re-runs are harmless
-- (report_log allows one report per contact per day).
select cron.schedule(
  'satprep-daily-report',
  '5 * * * *',
  $cron$
  select net.http_post(
    url := (select decrypted_secret from vault.decrypted_secrets where name = 'project_url') || '/functions/v1/daily-report',
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'daily_report_cron_secret')
    ),
    body := '{}'::jsonb,
    timeout_milliseconds := 120000
  );
  $cron$
);

-- Daily at 03:30 UTC: retention (report logs 90 days, unconfirmed accounts 30
-- days, inactive accounts 24 months; see run_retention() in 20261012000001_schema.sql).
select cron.schedule('satprep-retention', '30 3 * * *', $cron$ select public.run_retention(); $cron$);
