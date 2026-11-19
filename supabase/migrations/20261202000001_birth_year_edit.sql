-- Birth year editable in the account (owner, 2026-11-19). Runs after
-- 20261201000001 (ops_issues, on its own branch) and the parent-accounts
-- launch migrations.
--
-- Until now a profile's birth year could be set once (complete_profile(), or
-- the sign-up's metadata) and never changed: no client has an update grant on
-- profiles.birth_year. Now an adult account (a student or a parent) changes
-- its own birth year with update_my_birth_year(year), only to another adult
-- year (18 or over by the birth-year rule, is_minor_year()): an adult stays an
-- adult. A year that would make them under 18 is refused with
--   minor_year: If your birth year is wrong and you're under 18, email privacy@examstdy.com
-- and nothing changes (no automatic conversion to a child profile). The same
-- answer for an account whose current birth year is an under-18's (held from
-- before): it can't unlock itself. Children have no birth year (unchanged).
-- Country stays locked. Still no update grant on the column.
--
--   birth_year_changes  one row per change: the account, the old and the new
--                       year, when. Deleted with the account; the account
--                       reads its own rows (the data export). At most 5
--                       changes in 24 hours. Kept 24 months (run_retention(),
--                       below; compliance N3), so questions about the account
--                       can be answered and misuse spotted.
--   A parent changes it only from a session the family lock lets through for
--   the parent's own account actions (parent_account_unlocked_for(): unlocked
--   with the parent PIN, or no PIN and no children yet), never from a child's
--   practice.
--
-- Reverting:
--   run run_retention() from 20261129000001_consent_record_retention.sql again;
--   drop function if exists public.update_my_birth_year(int);
--   drop table if exists public.birth_year_changes;

create table if not exists public.birth_year_changes (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  old_year smallint not null check (old_year between 1900 and 2200),
  new_year smallint not null check (new_year between 1900 and 2200),
  changed_at timestamptz not null default now()
);
create index if not exists birth_year_changes_user on public.birth_year_changes (user_id, changed_at desc);
alter table public.birth_year_changes enable row level security;
revoke all on public.birth_year_changes from anon, authenticated;
grant select on public.birth_year_changes to authenticated;
drop policy if exists birth_year_changes_read_own on public.birth_year_changes;
create policy birth_year_changes_read_own on public.birth_year_changes for select to authenticated using (user_id = auth.uid());

-- -> { birth_year, changed }. Errors: not signed in (28000); invalid (22023:
-- not a year, no account to change, a child profile, an unfinished profile);
-- minor_year (22023, the message above); parent_locked (42501); rate_limited (54000).
create or replace function public.update_my_birth_year(p_year int)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  p public.profiles;
  y int := extract(year from now())::int;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if p_year is null or p_year < y - 100 or p_year > y - 5 then raise exception 'invalid birth year' using errcode = '22023'; end if;
  select * into p from public.profiles where id = uid for update;
  if not found then raise exception 'invalid: no profile' using errcode = '22023'; end if;
  if p.role = 'child' then raise exception 'invalid: a child profile has no birth year' using errcode = '22023'; end if;
  if p.birth_year is null then raise exception 'invalid: finish your profile first' using errcode = '22023'; end if;
  if public.is_minor_year(p_year) or public.is_minor_year(p.birth_year) then
    raise exception 'minor_year: If your birth year is wrong and you''re under 18, email privacy@examstdy.com' using errcode = '22023';
  end if;
  if p.role = 'parent' and public.minor_accounts_enabled()
     and not public.parent_account_unlocked_for(uid, public.family_session_key()) then
    raise exception 'parent_locked: enter your parent PIN first' using errcode = '42501';
  end if;
  if p.birth_year = p_year then return jsonb_build_object('birth_year', p_year, 'changed', false); end if;
  if (select count(*) from public.birth_year_changes where user_id = uid and changed_at > now() - interval '24 hours') >= 5 then
    raise exception 'rate_limited: try again tomorrow' using errcode = '54000';
  end if;
  insert into public.birth_year_changes (user_id, old_year, new_year) values (uid, p.birth_year, p_year);
  update public.profiles set birth_year = p_year, updated_at = now() where id = uid;
  return jsonb_build_object('birth_year', p_year, 'changed', true);
end $$;

revoke execute on function public.update_my_birth_year(int) from public, anon;
grant execute on function public.update_my_birth_year(int) to authenticated;

-- Retention (compliance N3, 2026-11-20): as in 20261129000001, plus the
-- birth-year change records after 24 months.
create or replace function public.run_retention()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  n_logs int; n_invites int; n_unconfirmed int; n_inactive int; n_kept int; n_consents int; n_birth int;
begin
  delete from public.report_log where created_at < now() - interval '90 days';
  get diagnostics n_logs = row_count;
  delete from public.link_requests where created_at < now() - interval '1 day';
  delete from public.link_tokens where expires_at < now() - interval '1 day';
  delete from public.parent_contacts
   where kind = 'contact' and confirmed_at is null
     and coalesce(approved_at, created_at) < now() - interval '14 days';
  get diagnostics n_invites = row_count;
  delete from auth.users u using public.profiles p
   where p.id = u.id and p.consent_status in ('pending', 'incomplete') and p.created_at < now() - interval '30 days';
  get diagnostics n_unconfirmed = row_count;
  select count(*) into n_kept from auth.users u join public.profiles p on p.id = u.id
   where p.last_active_at < now() - interval '24 months'
     and coalesce(u.last_sign_in_at, u.created_at) < now() - interval '24 months'
     and public.has_paid_plan(u.id);
  if n_kept > 0 then raise log 'run_retention: kept % inactive account(s) with a paid plan', n_kept; end if;
  delete from auth.users u using public.profiles p
   where p.id = u.id and p.last_active_at < now() - interval '24 months'
     and coalesce(u.last_sign_in_at, u.created_at) < now() - interval '24 months'
     and not public.has_paid_plan(u.id)
     -- A child whose parent is kept for a paid plan stays with the parent.
     and not exists (select 1 from public.child_profiles c where c.user_id = u.id and public.has_paid_plan(c.parent_id));
  get diagnostics n_inactive = row_count;
  -- Consent records (pseudonymous evidence that a parent agreed): 3 years
  -- after the profile was deleted or consent was withdrawn (privacy.html).
  delete from public.consent_records
   where coalesce(deleted_at, withdrawn_at) is not null and coalesce(deleted_at, withdrawn_at) < now() - interval '3 years';
  get diagnostics n_consents = row_count;
  -- Birth-year change records (20261202000001): 24 months (privacy.html).
  delete from public.birth_year_changes where changed_at < now() - interval '24 months';
  get diagnostics n_birth = row_count;
  return jsonb_build_object('report_logs', n_logs, 'expired_invites', n_invites, 'unconfirmed_accounts', n_unconfirmed, 'inactive_accounts', n_inactive,
    'inactive_kept_paying', n_kept, 'consent_records', n_consents, 'birth_year_changes', n_birth);
end $$;

revoke execute on function public.run_retention() from public, anon, authenticated;
