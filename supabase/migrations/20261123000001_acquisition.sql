-- M0 launch measurement (marketing/examstdy/ads/2026-11-17-launch-campaign.md
-- section 2; compliance reports/compliance/2026-11-17-launch-campaign.md C8,
-- C9). Runs after 20261119000001_site_stats.sql (it uses site_clean(),
-- site_day(), admin_require() and admin_check_range()).
--
-- Where an ADULT came from: the source (facebook or instagram), campaign and
-- ad name (utm_source, utm_campaign, utm_content of our link) saved on that
-- adult's profile when the account is made. Nothing for under-18s, child or
-- parent profiles, or anyone without an account; nothing sent to anyone.
--
-- How the values arrive (the page reads them from its own address; it
-- keeps nothing in the browser):
--   * email and password sign-up: in the sign-up's user metadata
--     (acq_source, acq_campaign, acq_content). auth_users_take_acq(), before
--     the auth.users row is written, holds them for this transaction only
--     (the setting examstdy.acq); strip_auth_profile (20261012000001), the
--     next BEFORE trigger (triggers fire in name order: auth_users_take_acq
--     sorts first), removes them from the metadata with every key not on its
--     list, on every insert and update, so they are never stored there; when
--     handle_new_user() then inserts the profile, profiles_acq_from_signup
--     passes them to save_acquisition(). An under-18 birth year makes
--     profiles_adults_only refuse the insert, so the whole sign-up, these
--     values with it, is rolled back;
--   * Google (or an email link): the account has no birth year when it is
--     made, so the "account" Edge Function's action "acquisition", called by
--     the page after the birth year is given, calls save_acquisition().
--
-- save_acquisition() is the only writer, and checks everything itself: an
-- adult student (birth year given, not is_minor_year(), consent status
-- not_required, role student), an account made in the last hour (a new
-- sign-up: the email path saves in the same transaction, the Google path
-- right after the birth year), nothing saved before (write once); source fb|ig|facebook|instagram -> facebook/instagram,
-- campaign and ad name ^[a-z0-9-]{1,40}$; anything else becomes null.
-- The columns go with the profile when the account is deleted (on delete
-- cascade) and are in the data export (students may read them, not change
-- them). purge_acquisition() (pg_cron, daily) clears them 90 days after
-- sign-up (compliance 2026-11-18 finding 3).
--
-- admin_acquisition_stats(): per source x campaign x ad, adult sign-ups, and
-- for TAGGED sign-ups only, activated ones (a practice set finished by the end
-- of the day 24 hours after sign-up; see the function). Untagged accounts'
-- practice is never read here (compliance finding 2). Admin role, two-step
-- session if set up.
--
-- Also (compliance finding 5): admin_aal_ok() and admin_require() of
-- 20261119000001_site_stats.sql again, failing closed when the JWT has no
-- aal claim (that migration is applied, so it isn't edited); and the content
-- reports' admin functions and policies (20261116000002) behind the same gate
-- (tester re-test 2026-11-18): admin_session_ok().
--
-- Reverting:
--   select cron.unschedule('examstdy-acquisition-retention');
--   (admin_aal_ok() and admin_require(): re-run their definitions from 20261119000001_site_stats.sql;
--    admin_content_reports(), admin_set_report_status() and the content_reports_admin_* policies
--    from 20261116000002_content_reports.sql; then drop function public.admin_session_ok())
--   drop trigger if exists auth_users_take_acq on auth.users;
--   drop trigger if exists profiles_acq_from_signup on public.profiles;
--   drop function if exists public.admin_acquisition_stats(date, date, boolean),
--     public.save_acquisition(uuid, text, text, text), public.acq_source_clean(text),
--     public.acq_tag_clean(text), public.auth_users_take_acq(), public.profiles_acq_from_signup(),
--     public.purge_acquisition();
--   alter table public.profiles drop column if exists acq_source, drop column if exists acq_campaign,
--     drop column if exists acq_content;

-- ── Columns ──────────────────────────────────────────────────

alter table public.profiles add column if not exists acq_source text check (acq_source in ('facebook', 'instagram'));
alter table public.profiles add column if not exists acq_campaign text check (acq_campaign ~ '^[a-z0-9-]{1,40}$');
alter table public.profiles add column if not exists acq_content text check (acq_content ~ '^[a-z0-9-]{1,40}$');

-- The student reads their own (the data export; profiles_read_own). No update grant.
grant select (acq_source, acq_campaign, acq_content) on public.profiles to authenticated;

-- ── The whitelist ────────────────────────────────────────────

-- utm_source as Meta fills it ({{site_source_name}}: fb, ig) or written out;
-- anything else (msg, an, free text): null.
create or replace function public.acq_source_clean(v text)
returns text language sql immutable set search_path = '' as $$
  select case lower(coalesce(v, '')) when 'fb' then 'facebook' when 'facebook' then 'facebook'
                                     when 'ig' then 'instagram' when 'instagram' then 'instagram' end
$$;

-- A campaign or ad name of ours: lower-case letters, digits and hyphens, 1 to
-- 40 characters (site_clean also drops 7 or more digits in a row); else null.
create or replace function public.acq_tag_clean(v text)
returns text language sql immutable set search_path = '' as $$
  select public.site_clean(v, '^[a-z0-9-]{1,40}$', 40)
$$;

-- ── The only writer ──────────────────────────────────────────

-- Saves the cleaned values on p_user's profile if it is a new adult
-- student's with nothing saved yet. true if something was saved.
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
     and p.birth_year is not null
     and not public.is_minor_year(p.birth_year)
     and p.consent_status = 'not_required'
     and p.created_at > now() - interval '1 hour'
     and p.acq_source is null and p.acq_campaign is null and p.acq_content is null;
  get diagnostics n = row_count;
  return n > 0;
end $$;

-- ── Email and password sign-up: from the user metadata ───────

-- Before a new auth user is written: the acq_ keys of its metadata are held
-- for this transaction (examstdy.acq, with the user's id). It changes
-- nothing: strip_auth_profile, which fires after it (name order), drops the
-- keys from the metadata, then and on every later write.
create or replace function public.auth_users_take_acq()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
begin
  if jsonb_typeof(m) = 'object' and m ?| array['acq_source', 'acq_campaign', 'acq_content'] then
    perform set_config('examstdy.acq', jsonb_build_object('id', new.id, 'source', m ->> 'acq_source',
      'campaign', m ->> 'acq_campaign', 'content', m ->> 'acq_content')::text, true);
  end if;
  return new;
end $$;
drop trigger if exists auth_users_take_acq on auth.users;
create trigger auth_users_take_acq before insert on auth.users
  for each row execute function public.auth_users_take_acq();

-- After handle_new_user() inserts the profile: the values held for this
-- user, if any, go to save_acquisition() (which checks the age itself), then
-- are forgotten. Never stops a sign-up.
create or replace function public.profiles_acq_from_signup()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  h jsonb;
begin
  begin
    h := nullif(current_setting('examstdy.acq', true), '')::jsonb;
    if h is not null then
      perform set_config('examstdy.acq', '', true);
      if h ->> 'id' = new.id::text then
        perform public.save_acquisition(new.id, h ->> 'source', h ->> 'campaign', h ->> 'content');
      end if;
    end if;
  exception when others then null;
  end;
  return new;
end $$;
drop trigger if exists profiles_acq_from_signup on public.profiles;
create trigger profiles_acq_from_signup after insert on public.profiles
  for each row execute function public.profiles_acq_from_signup();

-- ── The dashboard ────────────────────────────────────────────

-- Adult student accounts (consent status not_required) made in [p_from,
-- p_to] (India days), with how many have a confirmed email (bots and
-- mistyped addresses don't confirm; compliance recheck R2), per source x
-- campaign x ad (all three null: no tag, a count of sign-ups only), and for
-- the tagged ones how many were activated (activated is null for the untagged
-- row: their practice isn't read): a practice set finished (a scored set in sat-prep-scores or xp.<exam>.scores,
-- as admin_learning_stats counts sets) on the sign-up day or by the day 24
-- hours after sign-up, in the student's own time zone. Progress keeps days,
-- not times, so this is "within 24 hours" rounded out to whole days (at most
-- just under 48 hours), and sets finished earlier on the sign-up day count
-- too. Accounts deleted since aren't counted (their data is gone). Staff left
-- out with team accounts (is_team_account) unless p_include_own. Aggregates only.
create or replace function public.admin_acquisition_stats(p_from date, p_to date, p_include_own boolean default false)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  out jsonb;
begin
  perform public.admin_require();
  perform public.admin_check_range(p_from, p_to);
  with acc as (
    select p.id, p.acq_source, p.acq_campaign, p.acq_content, p.created_at,
           case when exists (select 1 from pg_catalog.pg_timezone_names z where z.name = p.timezone) then p.timezone else 'Asia/Kolkata' end as tz,
           -- Email confirmed (Google sign-ups are when made). to_jsonb: read without naming the column, as count_signup().
           (to_jsonb(u) ->> 'email_confirmed_at') is not null as confirmed
      from public.profiles p join auth.users u on u.id = p.id
     where p.role = 'student' and p.consent_status = 'not_required' and p.birth_year is not null and not public.is_minor_year(p.birth_year)
       and (p.created_at at time zone 'Asia/Kolkata')::date between p_from and p_to
       and (coalesce(p_include_own, false) or not public.is_team_account(p.id))
  ),
  win as (
    select acc.*, (created_at at time zone tz)::date as d0, ((created_at + interval '24 hours') at time zone tz)::date as d1,
           (acq_source is not null or acq_campaign is not null or acq_content is not null) as tagged from acc
  ),
  act as (
    select w.id, exists (
      select 1 from public.progress g, jsonb_each(case when jsonb_typeof(g.value) = 'object' then g.value else '{}'::jsonb end) e
       where g.user_id = w.id
         and (g.key = 'sat-prep-scores' or g.key ~ '^xp\.[a-z0-9][a-z0-9-]{1,19}\.scores$')
         and jsonb_typeof(e.value) = 'object'
         and public.site_day(e.key) between w.d0 and w.d1
         and (select coalesce(sum(case when jsonb_typeof(s.value) = 'array' then jsonb_array_length(s.value) else 0 end), 0)
                from jsonb_each(case when jsonb_typeof(e.value -> 'irt') = 'object' then e.value -> 'irt' else '{}'::jsonb end) s) > 0
    ) as activated from win w where w.tagged
  ),
  grp as (
    select w.acq_source as source, w.acq_campaign as campaign, w.acq_content as content,
           count(*) as signups, count(*) filter (where w.confirmed) as confirmed,
           case when bool_or(w.tagged) then count(*) filter (where a.activated) end as activated
      from win w left join act a on a.id = w.id
     group by 1, 2, 3
  )
  select jsonb_build_object(
    'range', jsonb_build_object('from', p_from, 'to', p_to, 'days', p_to - p_from + 1),
    'include_own', coalesce(p_include_own, false),
    'totals', jsonb_build_object(
      'signups', (select coalesce(sum(signups), 0) from grp),
      'confirmed', (select coalesce(sum(confirmed), 0) from grp),
      'tagged_signups', (select coalesce(sum(signups), 0) from grp where source is not null or campaign is not null or content is not null),
      'tagged_confirmed', (select coalesce(sum(confirmed), 0) from grp where source is not null or campaign is not null or content is not null),
      'tagged_activated', (select coalesce(sum(activated), 0) from grp where source is not null or campaign is not null or content is not null)),
    'rows', coalesce((select jsonb_agg(jsonb_build_object('source', source, 'campaign', campaign, 'content', content, 'signups', signups, 'confirmed', confirmed, 'activated', activated)
                                       order by (source is null and campaign is null and content is null), signups desc, source, campaign, content) from grp), '[]'::jsonb)
  ) into out;
  return out;
end $$;

-- ── Retention: 90 days ───────────────────────────────────────

-- Daily (pg_cron, below): the three columns are cleared 90 days after the
-- account was made. The account itself stays. Returns how many were cleared.
create or replace function public.purge_acquisition()
returns int language plpgsql security definer set search_path = '' as $$
declare
  n int;
begin
  update public.profiles
     set acq_source = null, acq_campaign = null, acq_content = null
   where created_at < now() - interval '90 days'
     and (acq_source is not null or acq_campaign is not null or acq_content is not null);
  get diagnostics n = row_count;
  return n;
end $$;

-- ── The admin gate, failing closed (compliance finding 5) ────

-- As in 20261119000001_site_stats.sql, except: no aal claim (or no claims)
-- with a verified factor is false, not null.
create or replace function public.admin_aal_ok()
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare
  has_factor boolean := false;
  aal text;
begin
  if to_regclass('auth.mfa_factors') is not null then
    execute 'select exists (select 1 from auth.mfa_factors where user_id = $1 and status::text = ''verified'')' into has_factor using auth.uid();
  end if;
  if not coalesce(has_factor, false) then return true; end if;
  begin aal := nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'aal'; exception when others then aal := null; end;
  return coalesce(aal = 'aal2', false);
end $$;

create or replace function public.admin_require()
returns void language plpgsql stable security definer set search_path = '' as $$
begin
  if not coalesce(public.is_content_admin(), false) then raise exception 'not_admin' using errcode = '42501'; end if;
  if not coalesce(public.admin_aal_ok(), false) then raise exception 'aal2_required: sign in with your two-step code' using errcode = '42501'; end if;
end $$;

-- The same gate as a yes or no, for security-invoker callers and policies
-- (signed-in users may call it; it says only whether the caller is an admin
-- in a session the admin functions accept): the admin role and, if the
-- account has a verified factor, a two-step session. Never null.
create or replace function public.admin_session_ok()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce(public.is_content_admin(), false) and coalesce(public.admin_aal_ok(), false)
$$;

-- The content reports' admin view and triage (20261116000002), as there
-- (security invoker, so the table's policies apply too), now behind the
-- two-step gate as well: not_admin first, then aal2_required.
create or replace function public.admin_content_reports()
returns jsonb language plpgsql stable security invoker set search_path = '' as $$
declare
  out jsonb;
begin
  if not coalesce(public.is_content_admin(), false) then raise exception 'not_admin' using errcode = '42501'; end if;
  if not public.admin_session_ok() then raise exception 'aal2_required: sign in with your two-step code' using errcode = '42501'; end if;
  with g as (
    select r.item_id,
           array_agg(distinct r.pack order by r.pack) as packs,
           array_agg(distinct r.item_rev order by r.item_rev) as revs,
           count(*)::int as n,
           (count(*) filter (where r.status = 'open'))::int as n_open,
           (count(*) filter (where r.status = 'triaged'))::int as n_triaged,
           (count(*) filter (where r.status = 'fixed'))::int as n_fixed,
           min(r.created_at) as first_at, max(r.created_at) as last_at
      from public.content_reports r group by r.item_id
  )
  select coalesce(jsonb_agg(jsonb_build_object(
           'item_id', g.item_id, 'packs', to_jsonb(g.packs), 'revs', to_jsonb(g.revs),
           'count', g.n, 'open', g.n_open, 'triaged', g.n_triaged, 'fixed', g.n_fixed,
           'reasons', (select jsonb_object_agg(x.reason, x.n) from (select reason, count(*)::int as n from public.content_reports where item_id = g.item_id group by reason) x),
           'comments', coalesce((select jsonb_agg(jsonb_build_object('reason', c.reason, 'rev', c.item_rev, 'comment', c.comment, 'created_at', c.created_at) order by c.created_at desc)
                                   from public.content_reports c where c.item_id = g.item_id and c.comment <> ''), '[]'::jsonb),
           'first_at', g.first_at, 'last_at', g.last_at,
           'status', case when g.n_open > 0 then 'open' when g.n_triaged > 0 then 'triaged' else 'fixed' end
         ) order by g.last_at desc), '[]'::jsonb)
    into out from g;
  return out;
end $$;

create or replace function public.admin_set_report_status(p_item text, p_status text)
returns integer language plpgsql security invoker set search_path = '' as $$
declare
  n int;
begin
  if not coalesce(public.is_content_admin(), false) then raise exception 'not_admin' using errcode = '42501'; end if;
  if not public.admin_session_ok() then raise exception 'aal2_required: sign in with your two-step code' using errcode = '42501'; end if;
  if p_status is null or p_status not in ('open', 'triaged', 'fixed') then raise exception 'invalid status' using errcode = '22023'; end if;
  update public.content_reports set status = p_status, status_at = now()
   where item_id = p_item and status <> p_status;
  get diagnostics n = row_count;
  return n;
end $$;

-- The table's own admin policies, so a direct read or update needs the same session.
drop policy if exists content_reports_admin_read on public.content_reports;
create policy content_reports_admin_read on public.content_reports for select to authenticated
  using ((select public.admin_session_ok()));
drop policy if exists content_reports_admin_triage on public.content_reports;
create policy content_reports_admin_triage on public.content_reports for update to authenticated
  using ((select public.admin_session_ok())) with check ((select public.admin_session_ok()));

-- ── Grants ───────────────────────────────────────────────────

revoke execute on function public.acq_source_clean(text) from public, anon, authenticated;
revoke execute on function public.acq_tag_clean(text) from public, anon, authenticated;
revoke execute on function public.save_acquisition(uuid, text, text, text) from public, anon, authenticated;
revoke execute on function public.auth_users_take_acq() from public, anon, authenticated;
revoke execute on function public.profiles_acq_from_signup() from public, anon, authenticated;
grant execute on function public.save_acquisition(uuid, text, text, text) to service_role;
revoke execute on function public.purge_acquisition() from public, anon, authenticated;
grant execute on function public.purge_acquisition() to service_role;
revoke execute on function public.admin_aal_ok() from public, anon, authenticated;
revoke execute on function public.admin_require() from public, anon, authenticated;
revoke execute on function public.admin_session_ok() from public, anon;
grant execute on function public.admin_session_ok() to authenticated;
revoke execute on function public.admin_content_reports() from public, anon;
revoke execute on function public.admin_set_report_status(text, text) from public, anon;
grant execute on function public.admin_content_reports() to authenticated;
grant execute on function public.admin_set_report_status(text, text) to authenticated;
revoke execute on function public.admin_acquisition_stats(date, date, boolean) from public, anon;
grant execute on function public.admin_acquisition_stats(date, date, boolean) to authenticated;

-- Daily at 03:55 UTC, after the other retention jobs (03:30, 03:40, 03:50).
select cron.schedule('examstdy-acquisition-retention', '55 3 * * *', $cron$ select public.purge_acquisition(); $cron$);
