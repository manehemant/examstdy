-- No daily reports for held accounts (L1 compliance review 2026-11-17, F5).
-- Runs after 20261118000001_adults_first.sql.
--
-- While minor accounts are off (app_settings.minor_accounts false), an
-- under-18's account, a child profile and a parent account are held: they
-- sync nothing and the page offers only their export and deletion (account.js
-- held(), showHold). The "daily-report" Edge Function asks account_held()
-- for each student before building a report and skips a held one: the
-- student's own report contacts, and a child's report to their parent.
-- Nothing is deleted or changed; with the setting on again every report
-- goes out as before (account_held() is false for everyone then).
--
-- Reverting: first the daily-report function (it skips every student whose
-- check fails, so without this function it would send no reports), then
--   drop function if exists public.account_held(uuid);

-- As account.js held(): minor accounts off, and a parent, a child, or a birth
-- year that may be under 18 (is_minor_year, the rule of consent.js).
-- While the setting is off an unknown user counts as held too.
create or replace function public.account_held(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select not public.minor_accounts_enabled()
     and not exists (select 1 from public.profiles
                      where id = p_user and role not in ('parent', 'child') and not public.is_minor_year(birth_year))
$$;

revoke execute on function public.account_held(uuid) from public, anon, authenticated;
grant execute on function public.account_held(uuid) to service_role;
