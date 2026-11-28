-- Unfinished sign-ups are deleted after a day (L1 compliance review
-- 2026-11-17, F3 c). Runs after 20261118000002_reports_skip_held.sql.
--
-- A sign-up started with Google or an email link has an account before the
-- birth year is asked (profile 'incomplete': no birth year or country). When
-- the birth year given is under 18, the page deletes that account at once
-- (account.js, three tries through the "account" function). If every try
-- fails (no connection, say), or the tab is closed before the birth year is
-- given, the account would hold an email until run_retention() removed it
-- after 30 days. purge_unfinished_signups() removes it after one day
-- instead; the "daily-report" Edge Function calls it every hour. Nothing
-- from the page is needed for it, so it works whatever failed there.
--
-- Such an account has nothing else: it can't sync (can_sync needs a birth
-- year), has no report contacts or plan (the account function and the
-- payments refuse an unfinished profile). A paid plan keeps it all the same,
-- as in run_retention(). An adult who comes back after a day signs in again
-- and gets a fresh account.
--
-- Reverting: take the call out of daily-report, then
--   drop function if exists public.purge_unfinished_signups();

create or replace function public.purge_unfinished_signups()
returns int language plpgsql security definer set search_path = '' as $$
declare
  n int;
begin
  delete from auth.users u using public.profiles p
   where p.id = u.id and p.consent_status = 'incomplete' and p.birth_year is null
     and p.role = 'student' and p.created_at < now() - interval '1 day'
     and not public.has_paid_plan(u.id);
  get diagnostics n = row_count;
  return n;
end $$;

revoke execute on function public.purge_unfinished_signups() from public, anon, authenticated;
grant execute on function public.purge_unfinished_signups() to service_role;
