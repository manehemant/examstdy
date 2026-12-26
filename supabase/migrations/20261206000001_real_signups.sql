-- Real sign-ups (owner, 2026-11-21: the Traffic tab showed "Sign-ups 9"
-- while every row of "Where visits come from" showed 0; all 9 were the
-- team's own tests). Runs after 20261204000001_cost_gst_base.sql (and after
-- 20261205000001_india_signups.sql where that is there; nothing here touches
-- it).
--
-- One definition of a sign-up for the whole dashboard (the Traffic tile, the
-- funnel's "Made an account", the per-source table's total, the Accounts tab
-- and the Money tab's cost per sign-up): a new account that is FINISHED,
--   * its email confirmed (Auth's email_confirmed_at), or made with Google;
--   * a birth year given (the profile isn't 'incomplete'), not a child
--     profile (is_child_user());
-- counted once, on the India day it became finished, by its method (Auth's
-- provider, as before). Until then it is "started, not finished"; deleted
-- before it finished (the purge of unfinished sign-ups after a day, the page
-- dropping an under-18's, retention) it is a dropped_unfinished, never a
-- sign-up.
--
-- What changes:
--   * account_daily gets a team column (primary key day, metric, team): each
--     count is labelled when it is made: team when the account is a team
--     account (is_team_account(): staff, the Team panel's list, an
--     @examstdy.com address, a team parent's child) or has a test address
--     (is_test_email(): example.com, .net, .org, resend.dev, mail.tm and
--     their subdomains). mail.tm's other, rotating domains can't be told
--     apart from real ones: add such an account in the Team panel.
--   * signup_counted: which accounts have been counted (user id, the day,
--     method and label of their count). RLS on, no grants; it goes with the
--     account (on delete cascade). It makes the count happen once, lets a
--     deletion say "deleted" (counted) or "dropped_unfinished" (never
--     finished), and lets a later team change move the count.
--   * count_finished_signup(uid): counts an account the moment it is
--     finished: after a profile is inserted (an email sign-up confirmed at
--     once), after a profile gets its birth year (complete_profile() after
--     Google or an email link), after Auth confirms the email. The
--     count_signup trigger (every auth.users insert, finished or not, team or
--     not) is dropped.
--   * count_account_deleted(): deleted or dropped_unfinished as above (not
--     "within a day of sign-up" any more: the purge runs after a day, so its
--     deletions were counted as "deleted"), with the account's label.
--   * Marking or unmarking a team account (team_accounts, staff: the Team
--     panel, or a row added as data) moves its counted sign-up between the
--     labels (signup_team_relabel()), so a sign-up never stays "real" after
--     the owner marks it as the team's.
--   * account_daily_net(from, to, include_own): the counts without the team
--     rows unless include_own (no more "team now" netting: the labels are
--     kept right instead). Same signature, so admin_money_stats() reads it
--     unchanged.
--   * admin_acquisition_stats() (the Campaigns tab): as in 20261123000001,
--     except that its sign-ups are the same ones: counted accounts
--     (signup_counted) on the day they were counted, team and test addresses
--     left out unless include_own, grouped by the tags on their profile; the
--     sign-ups of accounts deleted since (their tags went with them) in one
--     row with unknown = true ("Unknown source"), so totals.signups is the
--     Sign-ups tile's number for the same dates and toggle. Every row has
--     unknown (false but that one). confirmed is now the same as signups
--     (a sign-up has its email confirmed or is Google's), kept for the page.
--   * admin_account_stats(): as in 20261124000001, plus totals.still_unfinished
--     (accounts made in the dates and not finished yet) and
--     totals.started_not_finished (those plus the unfinished ones deleted in
--     the dates), with the same toggle.
--
-- Backfill (once, below): the counts so far were made by the old trigger, at
-- each auth.users insert. Relabelled from the data where the data can tell:
--   1. accounts that still exist: their units are taken out of the old
--      counts (their creation day and method); the finished ones go back
--      with their label (team, test address or not) and are marked counted;
--      unfinished ones aren't sign-ups yet (counted when they finish);
--   2. what is left are accounts deleted since. A negative count (a hand
--      correction) cancels the latest earlier unit of the same method; then
--      each day's dropped_unfinished takes units off that day and the day
--      before (Google first, then email, then other): those sign-ups never
--      finished;
--   3. where the data can't tell (deleted or purged accounts), the
--      pre-launch rows, India days up to 2026-11-20, are treated as
--      team/testing: real ads started on 20 Nov, and no real account existed
--      (owner, 2026-11-21; all 9 were Google sign-in tests, live E2E tests
--      and sign-ups that were never finished). Later rows of deleted accounts
--      stay unlabelled (not team).
-- On a copy of production (account_daily: signup_email +1 on 17 Nov, -1 on
-- 18 Nov, +3 on 19 Nov; signup_google +6 on 19 Nov; dropped_unfinished 7 on
-- 19 Nov; deleted 1 on 20 Nov; three accounts: two @examstdy.com made before
-- the counters and the owner's own Google account of 19 Nov) this gives, for
-- 15 to 21 Nov: 0 sign-ups; with the team included 2 (the owner's Google
-- account and one email sign-up deleted on 20 Nov), 7 started, not finished,
-- 1 deleted (tests/site-stats-test.js).
--
-- Reverting (the old counts can't be put back; these restore the old trigger):
--   drop trigger if exists count_signup_profile on public.profiles;
--   drop trigger if exists count_signup_confirmed on auth.users;
--   drop trigger if exists signup_team_changed on public.team_accounts;
--   drop trigger if exists signup_team_changed on public.staff;
--   then run count_signup() and its trigger, count_account_deleted(),
--   account_daily_net() and admin_account_stats() from
--   20261119000001_site_stats.sql and 20261124000001_minors_phase0.sql, and
--   admin_acquisition_stats() from 20261123000001_acquisition.sql again,
--   after: delete from public.account_daily where team; alter table
--   public.account_daily drop constraint account_daily_pkey, drop column team,
--   add primary key (day, metric);
--   drop function if exists public.count_finished_signup(uuid), public.signup_finished(uuid),
--     public.is_test_email(text), public.signup_metric(text), public.signup_team_relabel(uuid), public.count_signup_profile(),
--     public.count_signup_confirmed(), public.signup_team_changed();
--   drop table if exists public.signup_counted;

-- ── The tables ───────────────────────────────────────────────

alter table public.account_daily add column if not exists team boolean not null default false;
alter table public.account_daily drop constraint if exists account_daily_pkey;
alter table public.account_daily add constraint account_daily_pkey primary key (day, metric, team);

create table if not exists public.signup_counted (
  user_id uuid primary key references auth.users (id) on delete cascade,
  day date not null,
  metric text not null check (metric in ('signup_email', 'signup_google', 'signup_other')),
  team boolean not null
);
alter table public.signup_counted enable row level security;
revoke all on public.signup_counted from anon, authenticated;

-- ── Who counts ───────────────────────────────────────────────

-- A test address: the example domains (RFC 2606), Resend's test inbox and
-- mail.tm (and their subdomains).
create or replace function public.is_test_email(p_email text)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(substring(lower(btrim(p_email)) from '@([^@]+)$') ~ '^([a-z0-9-]+\.)*(example\.(com|net|org)|resend\.dev|mail\.tm)$', false)
$$;

-- A finished sign-up: email confirmed (or Google), a birth year given, not a child.
create or replace function public.signup_finished(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((
    select ((to_jsonb(u) ->> 'email_confirmed_at') is not null or coalesce(to_jsonb(u) -> 'raw_app_meta_data' ->> 'provider', '') = 'google')
           and p.birth_year is not null and p.consent_status <> 'incomplete' and p.role <> 'child'
           and lower(coalesce(u.email, '')) not like '%@children.invalid'
      from auth.users u join public.profiles p on p.id = u.id
     where u.id = p_user), false)
$$;

-- Auth's provider as the counters' method.
create or replace function public.signup_metric(p_provider text)
returns text language sql immutable set search_path = '' as $$
  select case coalesce(p_provider, '') when 'email' then 'signup_email' when 'google' then 'signup_google' else 'signup_other' end
$$;

-- Counts the account once, if it is finished. Never stops a sign-up.
create or replace function public.count_finished_signup(p_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  u auth.users;
  v_team boolean;
  v_metric text;
  v_rows int;
begin
  begin
    if p_user is null or not public.signup_finished(p_user) then return; end if;
    select * into u from auth.users where id = p_user;
    v_team := public.is_team_account(p_user) or public.is_test_email(u.email);
    v_metric := public.signup_metric(to_jsonb(u) -> 'raw_app_meta_data' ->> 'provider');
    insert into public.signup_counted (user_id, day, metric, team) values (p_user, public.ist_today(), v_metric, v_team)
    on conflict (user_id) do nothing;
    get diagnostics v_rows = row_count;
    if v_rows = 0 then return; end if;
    insert into public.account_daily (day, metric, team, n) values (public.ist_today(), v_metric, v_team, 1)
    on conflict (day, metric, team) do update set n = public.account_daily.n + 1;
  exception when others then null;
  end;
end $$;

-- After a profile is made, or gets its birth year (complete_profile()).
create or replace function public.count_signup_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform public.count_finished_signup(new.id);
  return new;
end $$;
drop trigger if exists count_signup_profile on public.profiles;
create trigger count_signup_profile after insert or update of birth_year, consent_status on public.profiles
  for each row when (new.birth_year is not null and new.consent_status <> 'incomplete')
  execute function public.count_signup_profile();

-- After Auth confirms the email. to_jsonb: read without naming the column, as
-- the counters always have.
create or replace function public.count_signup_confirmed()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  perform public.count_finished_signup(new.id);
  return new;
end $$;
drop trigger if exists count_signup_confirmed on auth.users;
create trigger count_signup_confirmed after update on auth.users
  for each row when ((to_jsonb(old) ->> 'email_confirmed_at') is null and (to_jsonb(new) ->> 'email_confirmed_at') is not null)
  execute function public.count_signup_confirmed();

-- The old count at every auth.users insert goes.
drop trigger if exists count_signup on auth.users;
drop function if exists public.count_signup();

-- Before an auth user is deleted: deleted (it was counted) or
-- dropped_unfinished (it never finished), with its label. A child isn't
-- counted. Never stops a deletion.
create or replace function public.count_account_deleted()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  pr public.profiles;
  c public.signup_counted;
begin
  begin
    if lower(coalesce(old.email, '')) like '%@children.invalid' then return old; end if;
    select * into pr from public.profiles where id = old.id;
    if pr.id is not null and pr.role = 'child' then return old; end if;
    select * into c from public.signup_counted where user_id = old.id;
    insert into public.account_daily (day, metric, team, n)
    values (public.ist_today(), case when c.user_id is not null then 'deleted' else 'dropped_unfinished' end,
            coalesce(c.team, public.is_team_account(old.id) or public.is_test_email(old.email)), 1)
    on conflict (day, metric, team) do update set n = public.account_daily.n + 1;
  exception when others then null;
  end;
  return old;
end $$;

-- A counted account marked or unmarked as the team's: its count moves to the
-- other label. Nothing for an account being deleted (it stays as counted).
create or replace function public.signup_team_relabel(p_user uuid)
returns void language plpgsql security definer set search_path = '' as $$
declare
  c public.signup_counted;
  v_team boolean;
  v_rows int;
begin
  select * into c from public.signup_counted where user_id = p_user;
  if c.user_id is null or not exists (select 1 from auth.users where id = p_user) then return; end if;
  v_team := public.is_team_account(p_user) or public.is_test_email((select email from auth.users where id = p_user));
  if v_team = c.team then return; end if;
  update public.account_daily set n = n - 1 where day = c.day and metric = c.metric and team = c.team and n > 0;
  get diagnostics v_rows = row_count;
  if v_rows > 0 then
    insert into public.account_daily (day, metric, team, n) values (c.day, c.metric, v_team, 1)
    on conflict (day, metric, team) do update set n = public.account_daily.n + 1;
  end if;
  update public.signup_counted set team = v_team where user_id = p_user;
end $$;

create or replace function public.signup_team_changed()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  begin
    perform public.signup_team_relabel(case when tg_op = 'DELETE' then old.user_id else new.user_id end);
  exception when others then null;
  end;
  return null;
end $$;
drop trigger if exists signup_team_changed on public.team_accounts;
create trigger signup_team_changed after insert or delete on public.team_accounts
  for each row execute function public.signup_team_changed();
drop trigger if exists signup_team_changed on public.staff;
create trigger signup_team_changed after insert or delete on public.staff
  for each row execute function public.signup_team_changed();

-- ── Backfill (see the top) ───────────────────────────────────

do $$
declare
  v_cutoff constant date := date '2026-11-20';  -- the last pre-launch India day
  r record;
  s record;
  k int;
  take int;
begin
  -- The counts so far; every row is unlabelled (team false) here.
  create temp table bf_old on commit drop as select day, metric, n from public.account_daily;
  -- The accounts that still exist, as the old trigger counted them.
  create temp table bf_acc on commit drop as
    select u.id, (u.created_at at time zone 'Asia/Kolkata')::date as day,
           public.signup_metric(to_jsonb(u) -> 'raw_app_meta_data' ->> 'provider') as metric,
           public.signup_finished(u.id) as finished,
           (public.is_team_account(u.id) or public.is_test_email(u.email)) as team
      from auth.users u
     where u.created_at is not null and lower(coalesce(u.email, '')) not like '%@children.invalid' and not public.is_child_user(u.id);
  -- 1. What is left: the sign-up units of accounts deleted since.
  create temp table bf_res on commit drop as
    select o.day, o.metric, o.n - coalesce((select count(*) from bf_acc a where a.day = o.day and a.metric = o.metric), 0)::int as n
      from bf_old o where o.metric like 'signup_%';
  -- 2a. A negative count cancels the latest earlier units of the same method.
  for r in select * from bf_res where n < 0 order by day loop
    k := -r.n;
    for s in select * from bf_res where metric = r.metric and day < r.day and n > 0 order by day desc loop
      take := least(k, s.n);
      update bf_res set n = n - take where day = s.day and metric = s.metric;
      k := k - take;
      exit when k = 0;
    end loop;
    update bf_res set n = 0 where day = r.day and metric = r.metric;
  end loop;
  -- 2b. Unfinished sign-ups deleted: off that day's and the day before's units.
  for r in select day, n from bf_old where metric = 'dropped_unfinished' and n > 0 order by day loop
    k := r.n;
    for s in select * from bf_res where n > 0 and day in (r.day, r.day - 1)
              order by day desc, case metric when 'signup_google' then 0 when 'signup_email' then 1 else 2 end loop
      take := least(k, s.n);
      update bf_res set n = n - take where day = s.day and metric = s.metric;
      k := k - take;
      exit when k = 0;
    end loop;
  end loop;
  -- 3. The new counts: what is left, the finished accounts with their label,
  -- deletions as they were; up to the cutoff all team.
  delete from public.account_daily where true;
  insert into public.account_daily (day, metric, team, n)
  select x.day, x.metric, x.team, sum(x.n)::int
    from (select day, metric, day <= v_cutoff as team, n from bf_res where n > 0
          union all select day, metric, team or day <= v_cutoff, 1 from bf_acc where finished
          union all select day, metric, day <= v_cutoff, n from bf_old where metric not like 'signup_%') x
   group by 1, 2, 3
  having sum(x.n) <> 0;
  insert into public.signup_counted (user_id, day, metric, team)
  select id, day, metric, team or day <= v_cutoff from bf_acc where finished
  on conflict (user_id) do nothing;
  drop table bf_old;
  drop table bf_acc;
  drop table bf_res;
end $$;

-- ── The dashboard ────────────────────────────────────────────

-- The daily account counters of [p_from, p_to], without the team's rows
-- unless p_include_own.
create or replace function public.account_daily_net(p_from date, p_to date, p_include_own boolean)
returns table (day date, metric text, n int)
language sql stable security definer set search_path = '' as $$
  select d.day, d.metric, sum(d.n)::int
    from public.account_daily d
   where d.day between p_from and p_to and (coalesce(p_include_own, false) or not d.team)
   group by d.day, d.metric
$$;

-- As in 20261124000001, plus totals.still_unfinished and totals.started_not_finished.
create or replace function public.admin_account_stats(p_from date, p_to date, p_include_own boolean default false)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  out jsonb;
  v_pending bigint;
begin
  perform public.admin_require();
  perform public.admin_check_range(p_from, p_to);
  -- Started in the dates and not finished yet (not counted, still there).
  select count(*) into v_pending
    from auth.users u
   where (u.created_at at time zone 'Asia/Kolkata')::date between p_from and p_to
     and lower(coalesce(u.email, '')) not like '%@children.invalid' and not public.is_child_user(u.id)
     and not exists (select 1 from public.signup_counted c where c.user_id = u.id)
     and (coalesce(p_include_own, false) or not (public.is_team_account(u.id) or public.is_test_email(u.email)));
  with a as (select * from public.account_daily_net(p_from, p_to, p_include_own)),
  pr as (
    select p.* from public.profiles p
     where coalesce(p_include_own, false) or not public.is_team_account(p.id)
  )
  select jsonb_build_object(
    'range', jsonb_build_object('from', p_from, 'to', p_to, 'days', p_to - p_from + 1),
    'include_own', coalesce(p_include_own, false),
    'totals', jsonb_build_object(
      'signups', (select coalesce(sum(n), 0) from a where metric like 'signup_%'),
      'email', (select coalesce(sum(n), 0) from a where metric = 'signup_email'),
      'google', (select coalesce(sum(n), 0) from a where metric = 'signup_google'),
      'other', (select coalesce(sum(n), 0) from a where metric = 'signup_other'),
      'deleted', (select coalesce(sum(n), 0) from a where metric = 'deleted'),
      'unfinished_signups_deleted', (select coalesce(sum(n), 0) from a where metric = 'dropped_unfinished'),
      'still_unfinished', v_pending,
      'started_not_finished', v_pending + (select coalesce(sum(n), 0) from a where metric = 'dropped_unfinished')),
    'days', (select jsonb_agg(jsonb_build_object(
                'day', g.d::date,
                'email', coalesce((select n from a where a.day = g.d::date and metric = 'signup_email'), 0),
                'google', coalesce((select n from a where a.day = g.d::date and metric = 'signup_google'), 0),
                'other', coalesce((select n from a where a.day = g.d::date and metric = 'signup_other'), 0),
                'deleted', coalesce((select n from a where a.day = g.d::date and metric = 'deleted'), 0),
                'unfinished_signups_deleted', coalesce((select n from a where a.day = g.d::date and metric = 'dropped_unfinished'), 0)
              ) order by g.d) from generate_series(p_from::timestamp, p_to::timestamp, interval '1 day') g(d)),
    'now', jsonb_build_object(
      'accounts', (select count(*) from pr),
      'students', (select count(*) from pr where role = 'student'),
      'parents', (select count(*) from pr where role = 'parent'),
      'children', (select count(*) from pr where role = 'child'),
      'held', (select count(*) from pr where public.account_held(id)),
      'unfinished', (select count(*) from pr where consent_status = 'incomplete'),
      'active_30d', (select count(*) from pr where last_active_at > now() - interval '30 days'),
      'staff', (select count(*) from public.staff),
      'team', (select count(*) from auth.users u where public.is_team_account(u.id)))
  ) into out;
  return out;
end $$;

-- As in 20261123000001, except: the sign-ups are the counted ones (above),
-- plus the "Unknown source" row for those deleted since; activated as before
-- (a practice set by the end of the day 24 hours after the account was made),
-- for tagged rows only.
create or replace function public.admin_acquisition_stats(p_from date, p_to date, p_include_own boolean default false)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  out jsonb;
  v_all bigint;
begin
  perform public.admin_require();
  perform public.admin_check_range(p_from, p_to);
  -- The Sign-ups tile's number (admin_account_stats()).
  select coalesce(sum(n), 0) into v_all from public.account_daily_net(p_from, p_to, p_include_own) where metric like 'signup_%';
  with acc as (
    select p.id, p.acq_source, p.acq_campaign, p.acq_content, p.created_at,
           case when exists (select 1 from pg_catalog.pg_timezone_names z where z.name = p.timezone) then p.timezone else 'Asia/Kolkata' end as tz
      from public.signup_counted c join public.profiles p on p.id = c.user_id
     where c.day between p_from and p_to and (coalesce(p_include_own, false) or not c.team)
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
    select w.acq_source as source, w.acq_campaign as campaign, w.acq_content as content, false as unknown,
           count(*) as signups,
           case when bool_or(w.tagged) then count(*) filter (where a.activated) end as activated
      from win w left join act a on a.id = w.id
     group by 1, 2, 3
    union all
    -- Deleted since: counted, but their tags are gone.
    select null, null, null, true, x.n, null
      from (select v_all - (select count(*) from acc) as n) x where x.n > 0
  )
  select jsonb_build_object(
    'range', jsonb_build_object('from', p_from, 'to', p_to, 'days', p_to - p_from + 1),
    'include_own', coalesce(p_include_own, false),
    'totals', jsonb_build_object(
      'signups', (select coalesce(sum(signups), 0) from grp),
      'confirmed', (select coalesce(sum(signups), 0) from grp),
      'unknown_signups', (select coalesce(sum(signups), 0) from grp where unknown),
      'tagged_signups', (select coalesce(sum(signups), 0) from grp where source is not null or campaign is not null or content is not null),
      'tagged_confirmed', (select coalesce(sum(signups), 0) from grp where source is not null or campaign is not null or content is not null),
      'tagged_activated', (select coalesce(sum(activated), 0) from grp where source is not null or campaign is not null or content is not null)),
    'rows', coalesce((select jsonb_agg(jsonb_build_object('source', source, 'campaign', campaign, 'content', content, 'unknown', unknown,
                                                          'signups', signups, 'confirmed', signups, 'activated', activated)
                                       order by unknown, (source is null and campaign is null and content is null), signups desc, source, campaign, content) from grp), '[]'::jsonb)
  ) into out;
  return out;
end $$;

-- ── Grants ───────────────────────────────────────────────────

revoke execute on function public.is_test_email(text) from public, anon, authenticated;
revoke execute on function public.signup_finished(uuid) from public, anon, authenticated;
revoke execute on function public.signup_metric(text) from public, anon, authenticated;
revoke execute on function public.count_finished_signup(uuid) from public, anon, authenticated;
revoke execute on function public.count_signup_profile() from public, anon, authenticated;
revoke execute on function public.count_signup_confirmed() from public, anon, authenticated;
revoke execute on function public.count_account_deleted() from public, anon, authenticated;
revoke execute on function public.signup_team_relabel(uuid) from public, anon, authenticated;
revoke execute on function public.signup_team_changed() from public, anon, authenticated;
revoke execute on function public.account_daily_net(date, date, boolean) from public, anon, authenticated;
revoke execute on function public.admin_account_stats(date, date, boolean) from public, anon;
grant execute on function public.admin_account_stats(date, date, boolean) to authenticated;
revoke execute on function public.admin_acquisition_stats(date, date, boolean) from public, anon;
grant execute on function public.admin_acquisition_stats(date, date, boolean) to authenticated;
