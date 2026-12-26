-- One-step sign-up (landing release, owner 2026-11-29: "Make it one step. You
-- don't ask these questions before someone signs up."; age is parked until
-- May 2027). Runs after 20261208000001_funnel_steps.sql; nothing here touches
-- the event tables.
--
-- The sign-up screen asks for an email and password (or Google) and nothing
-- else: no birth year, no country, no grade, then or later. An account made
-- that way is a normal account: it practises, syncs, sends question reports,
-- saves its ad tags and is counted as a sign-up like any other.
--
-- What changes:
--   * consent_status_for(): a profile without a birth year or country is
--     'not_required' (it was 'incomplete', which can't sync, and which the
--     hourly purge deleted after a day). An under-18 year is refused as
--     before (profiles_adults_only; 'not_allowed').
--   * can_sync(): a student without a birth year syncs; an under-18 year
--     still never does (is_minor_year() is false for no year). Children and
--     parents exactly as in 20261126000001_family_lock.sql.
--   * save_acquisition() and exam_build_adult(): the same rule (no birth year
--     is fine, an under-18 year isn't), so an ad's tags reach the Campaigns
--     tab and an exam request's "ready" email can go.
--   * Sign-up counting (20261206000001_real_signups.sql): a sign-up counts
--     once its email is confirmed or it was made with Google, with or without
--     a birth year (signup_finished()). Team and test addresses are labelled
--     team exactly as before (count_finished_signup() is unchanged), and a
--     child profile is never counted. The profile trigger no longer waits for
--     a birth year: it fires when the profile is made (Google, an email
--     confirmed at once) or its status changes (the backfill below); Auth's
--     confirmation trigger (count_signup_confirmed) is unchanged.
--   * Backfill: student profiles still 'incomplete' (Google or email-link
--     sign-ups that never gave a birth year) become 'not_required', so they
--     stop being purged, can sync, and are counted (today, once) if their
--     email is confirmed or they are Google's.
--
-- Countries (20261207000001_india_signups.sql): signup_countries() stays
-- India only, but its trigger only checks a profile that is given both a
-- birth year and a country, which a one-step sign-up never sends: student
-- sign-ups are open everywhere. A parent's family account (its own form,
-- with both) stays India only.
--
-- Unchanged on purpose: purge_unfinished_signups() (it only ever deletes
-- 'incomplete' profiles, and none are left); complete_profile() and
-- update_my_birth_year() (nothing calls the first now; the second still
-- corrects an adult year an account already has); account_held(),
-- is_minor_year(), profiles_adults_only() and the family functions.
--
-- Reverting: run consent_status_for() from 20261125000001_family_picker.sql,
-- can_sync() from 20261126000001_family_lock.sql, save_acquisition() from
-- 20261123000001_acquisition.sql, exam_build_adult() from
-- 20261118000004_exam_builder.sql, and signup_finished() and the
-- count_signup_profile trigger from 20261206000001_real_signups.sql. The
-- backfilled profiles keep 'not_required' (set them back with
--   update public.profiles set consent_status = 'incomplete'
--    where role = 'student' and birth_year is null and consent_status = 'not_required';
-- which makes them unfinished again, and the purge deletes them after a day).

-- ── A profile without a birth year ───────────────────────────

create or replace function public.consent_status_for(p_birth_year int, p_country text)
returns text language sql stable security definer set search_path = '' as $$
  select case
    when p_birth_year is not null and public.is_minor_year(p_birth_year) then 'not_allowed'
    else 'not_required'
  end
$$;

create or replace function public.can_sync(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = p_user and consent_status in ('not_required', 'confirmed') and role <> 'parent'
                   and case when role = 'child' then public.minor_accounts_enabled() and not public.child_past_cutoff(p_user)
                            else not public.is_minor_year(birth_year) end)
$$;

create or replace function public.save_acquisition(p_user uuid, p_source text, p_campaign text, p_content text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  s text := public.acq_source_clean(p_source);
  c text := public.acq_tag_clean(p_campaign);
  a text := public.acq_tag_clean(p_content);
  n int;
begin
  if p_user is null or (s is null and c is null and a is null) then return false; end if;
  update public.profiles p
     set acq_source = s, acq_campaign = c, acq_content = a
   where p.id = p_user
     and p.role = 'student'
     and not public.is_minor_year(p.birth_year)
     and p.consent_status = 'not_required'
     and p.created_at > now() - interval '1 hour'
     and p.acq_source is null and p.acq_campaign is null and p.acq_content is null;
  get diagnostics n = row_count;
  return n > 0;
end $$;

create or replace function public.exam_build_adult(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select p_user is not null
     and exists (select 1 from public.profiles
                  where id = p_user and role = 'student' and not public.is_minor_year(birth_year)
                    and consent_status in ('not_required', 'confirmed'))
     and not public.account_held(p_user)
$$;

-- ── Sign-up counting ─────────────────────────────────────────

-- A finished sign-up: email confirmed (or Google), not a child. No birth year needed.
create or replace function public.signup_finished(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((
    select ((to_jsonb(u) ->> 'email_confirmed_at') is not null or coalesce(to_jsonb(u) -> 'raw_app_meta_data' ->> 'provider', '') = 'google')
           and p.role <> 'child' and p.consent_status in ('not_required', 'confirmed')
           and lower(coalesce(u.email, '')) not like '%@children.invalid'
      from auth.users u join public.profiles p on p.id = u.id
     where u.id = p_user), false)
$$;

-- When a profile is made, or its birth year or status changes (count_finished_signup() checks the rest).
drop trigger if exists count_signup_profile on public.profiles;
create trigger count_signup_profile after insert or update of birth_year, consent_status on public.profiles
  for each row execute function public.count_signup_profile();

-- ── Backfill (see the top) ───────────────────────────────────

update public.profiles set consent_status = 'not_required'
 where role = 'student' and consent_status = 'incomplete' and birth_year is null;

-- ── Grants: as before (create or replace keeps them; consent_status_for() stays
-- callable by signed-in users, save_acquisition() by the service role) ──

revoke execute on function public.can_sync(uuid) from public, anon, authenticated;
revoke execute on function public.save_acquisition(uuid, text, text, text) from public, anon, authenticated;
revoke execute on function public.exam_build_adult(uuid) from public, anon, authenticated;
revoke execute on function public.signup_finished(uuid) from public, anon, authenticated;
