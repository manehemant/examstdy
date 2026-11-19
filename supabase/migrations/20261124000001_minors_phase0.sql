-- Parent accounts, Phase 0: housekeeping with no change for anyone while
-- minor accounts stay off (app_settings.minor_accounts, false; this migration
-- doesn't touch it). Runs after 20261123000001_acquisition.sql.
--
--   * handle_new_user(): a sign-up asking for a parent account gets role
--     'parent' only when its birth year is an adult's (not is_minor_year():
--     18 and over, by the birth-year rule), not merely over its country's
--     consent age (a 15-year-old in the US, consent age 13, was allowed). As
--     before, only while minor accounts are on.
--   * count_signup() and count_account_deleted(): a child profile's auth
--     user (the "family" function's made-up address @children.invalid, or a
--     profile with role 'child') isn't counted as a sign-up or a deletion.
--   * account_daily_net(): children aren't taken off the sign-up counters
--     either (they were never on them), now that a team parent's children
--     are team accounts (is_team_account below).
--   * admin_learning_stats(): children and under-18s (is_minor_year()) are
--     left out of every learning number, whatever the "include own" toggle.
--   * admin_account_stats(): now.parents and now.children (counts only).
--   * agent_priority_signals(): the content agents never read a child's or
--     an under-18's data (owner, 2026-11-19): their practice is left out of
--     'struggle' and their reports out of 'open_reports'.
--   * is_team_account(): also the children of a team parent.
-- Each function is the latest definition (20261118000001, 20261119000001,
-- 20261122000001) with only that changed.
--
-- Reverting: run handle_new_user() from 20261118000001_adults_first.sql,
-- count_signup() and count_account_deleted() from 20261119000001_site_stats.sql,
-- and is_team_account(), account_daily_net(), admin_learning_stats(),
-- admin_account_stats() and agent_priority_signals() from
-- 20261122000001_team_accounts.sql again.

-- ── Sign-up ──────────────────────────────────────────────────

-- A child profile's auth user: the "family" function's made-up address
-- (child-<uuid>@children.invalid), or a profile already marked 'child'.
create or replace function public.is_child_user(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select p_user is not null and (
    exists (select 1 from auth.users where id = p_user and lower(coalesce(email, '')) like '%@children.invalid')
    or exists (select 1 from public.profiles where id = p_user and role = 'child'))
$$;

-- As in 20261118000001, except that 'parent' needs an adult's birth year
-- (not is_minor_year()), not only a consent status of 'not_required'.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  y int := extract(year from now())::int;
  v_year int;
  v_country text;
  v_grade int;
  v_status text;
begin
  begin v_year := nullif(m ->> 'birth_year', '')::int; exception when others then v_year := null; end;
  begin v_grade := nullif(m ->> 'grade', '')::int; exception when others then v_grade := null; end;
  v_country := upper(nullif(m ->> 'country', ''));
  if v_year is not null and (v_year > y - 5 or v_year < y - 100) then v_year := null; end if;
  if v_country is not null and v_country !~ '^[A-Z]{2}$' then v_country := null; end if;
  if v_grade is not null and (v_grade < 1 or v_grade > 12) then v_grade := null; end if;
  if v_year is null or v_country is null then v_year := null; v_country := null; end if;
  v_status := public.consent_status_for(v_year, v_country);
  insert into public.profiles (id, birth_year, country, grade, timezone, consent_status, role)
  values (new.id, v_year, v_country, v_grade, left(nullif(m ->> 'timezone', ''), 64), v_status,
          case when m ->> 'account_role' = 'parent' and v_year is not null and not public.is_minor_year(v_year)
                    and v_status = 'not_required' and public.minor_accounts_enabled() then 'parent' else 'student' end)
  on conflict (id) do nothing;
  return new;
end $$;

-- ── Account counters ─────────────────────────────────────────

-- As in 20261119000001, except that a child's auth user isn't a sign-up.
create or replace function public.count_signup()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  begin
    if lower(coalesce(new.email, '')) like '%@children.invalid' or public.is_child_user(new.id) then return new; end if;
    insert into public.account_daily (day, metric, n)
    values (public.ist_today(),
            case coalesce(to_jsonb(new) -> 'raw_app_meta_data' ->> 'provider', '') when 'email' then 'signup_email' when 'google' then 'signup_google' else 'signup_other' end, 1)
    on conflict (day, metric) do update set n = public.account_daily.n + 1;
  exception when others then null;
  end;
  return new;
end $$;

-- As in 20261119000001, except that removing a child isn't a deletion (its
-- sign-up was never counted).
create or replace function public.count_account_deleted()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  pr public.profiles;
begin
  begin
    if lower(coalesce(old.email, '')) like '%@children.invalid' then return old; end if;
    select * into pr from public.profiles where id = old.id;
    if pr.id is not null and pr.role = 'child' then return old; end if;
    insert into public.account_daily (day, metric, n)
    values (public.ist_today(),
            case when pr.id is not null and pr.consent_status = 'incomplete' and pr.birth_year is null and pr.role = 'student'
                      and pr.created_at > now() - interval '1 day' then 'dropped_unfinished' else 'deleted' end, 1)
    on conflict (day, metric) do update set n = public.account_daily.n + 1;
  exception when others then null;
  end;
  return old;
end $$;

-- ── Team accounts ────────────────────────────────────────────

-- As in 20261122000001, plus the children of a team parent (staff, on the
-- team list, or an @examstdy.com address): the team's test children.
create or replace function public.is_team_account(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select p_user is not null and exists (
    select 1 from (select p_user as id union select c.parent_id from public.child_profiles c where c.user_id = p_user) a
     where exists (select 1 from public.staff where user_id = a.id)
        or exists (select 1 from public.team_accounts where user_id = a.id)
        or exists (select 1 from auth.users where id = a.id and lower(coalesce(email, '')) like '%@examstdy.com'))
$$;

-- As in 20261122000001, except that a child's auth user (never counted by
-- count_signup()) isn't taken off the counters.
create or replace function public.account_daily_net(p_from date, p_to date, p_include_own boolean)
returns table (day date, metric text, n int)
language sql stable security definer set search_path = '' as $$
  with team as (
    select (u.created_at at time zone 'Asia/Kolkata')::date as day,
           case coalesce(to_jsonb(u) -> 'raw_app_meta_data' ->> 'provider', '') when 'email' then 'signup_email' when 'google' then 'signup_google' else 'signup_other' end as metric,
           count(*)::int as n
      from auth.users u
     where not coalesce(p_include_own, false) and public.is_team_account(u.id) and not public.is_child_user(u.id)
       and (u.created_at at time zone 'Asia/Kolkata')::date between p_from and p_to
     group by 1, 2
  )
  select d.day, d.metric, greatest(d.n - coalesce(t.n, 0), 0)
    from public.account_daily d left join team t on t.day = d.day and t.metric = d.metric
   where d.day between p_from and p_to
$$;

-- ── The admin dashboard ──────────────────────────────────────

-- As in 20261122000001, except that children and under-18s are always left out.
create or replace function public.admin_learning_stats(p_from date, p_to date, p_include_own boolean default false)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  out jsonb;
begin
  perform public.admin_require();
  perform public.admin_check_range(p_from, p_to);
  with prog as (
    select p.user_id, p.key, p.value from public.progress p
     where (coalesce(p_include_own, false) or not public.is_team_account(p.user_id))
       and not exists (select 1 from public.profiles pf where pf.id = p.user_id and (pf.role = 'child' or public.is_minor_year(pf.birth_year)))
       and (p.key in ('sat-prep-daily', 'sat-prep-study-time', 'sat-prep-scores', 'sat-prep-tests') or p.key ~ '^xp\.[a-z0-9][a-z0-9-]{1,19}\.scores$')
  ),
  q as (
    select g.user_id, public.site_day(e.key) as day, public.site_jnum(e.value -> 'q', 100000) as n
      from prog g, jsonb_each(case when jsonb_typeof(g.value) = 'object' then g.value else '{}'::jsonb end) e
     where g.key = 'sat-prep-daily' and jsonb_typeof(e.value) = 'object'
  ),
  st as (
    select g.user_id, public.site_day(e.key) as day, public.site_jnum(e.value, 86400) as secs
      from prog g, jsonb_each(case when jsonb_typeof(g.value) = 'object' then g.value else '{}'::jsonb end) e
     where g.key = 'sat-prep-study-time'
  ),
  sets as (
    select g.user_id, public.site_day(e.key) as day,
           case when g.key = 'sat-prep-scores' then 'sat' else split_part(g.key, '.', 2) end as exam,
           (select coalesce(sum(case when jsonb_typeof(s.value) = 'array' then jsonb_array_length(s.value) else 0 end), 0)
              from jsonb_each(case when jsonb_typeof(e.value -> 'irt') = 'object' then e.value -> 'irt' else '{}'::jsonb end) s) as n
      from prog g, jsonb_each(case when jsonb_typeof(g.value) = 'object' then g.value else '{}'::jsonb end) e
     where (g.key = 'sat-prep-scores' or g.key like 'xp.%') and jsonb_typeof(e.value) = 'object'
  ),
  mocks as (
    select g.user_id, public.site_day(t ->> 'date') as day, 'sat'::text as exam
      from prog g, jsonb_array_elements(case when jsonb_typeof(g.value) = 'array' then g.value else '[]'::jsonb end) t
     where g.key = 'sat-prep-tests' and jsonb_typeof(t) = 'object'
  ),
  act as (
    select user_id, day from q where n > 0 and day between p_from and p_to
    union select user_id, day from st where secs > 0 and day between p_from and p_to
    union select user_id, day from sets where n > 0 and day between p_from and p_to
    union select user_id, day from mocks where day between p_from and p_to
  ),
  -- Active in the 7 and 30 days up to p_to (the ranges may reach before p_from).
  act30 as (
    select user_id, day from q where n > 0 and day between p_to - 29 and p_to
    union select user_id, day from st where secs > 0 and day between p_to - 29 and p_to
    union select user_id, day from sets where n > 0 and day between p_to - 29 and p_to
    union select user_id, day from mocks where day between p_to - 29 and p_to
  )
  select jsonb_build_object(
    'range', jsonb_build_object('from', p_from, 'to', p_to, 'days', p_to - p_from + 1),
    'include_own', coalesce(p_include_own, false),
    'totals', jsonb_build_object(
      'learners', (select count(distinct user_id) from act),
      'questions', (select coalesce(sum(n), 0) from q where day between p_from and p_to),
      'sets', (select coalesce(sum(n), 0) from sets where day between p_from and p_to),
      'sat_full_tests', (select count(*) from mocks where day between p_from and p_to),
      'minutes', (select coalesce(round(sum(secs) / 60.0), 0) from st where day between p_from and p_to)),
    'active', jsonb_build_object(
      'daily_avg', (select round(count(*)::numeric / (p_to - p_from + 1), 1) from act),
      'last_day', (select count(distinct user_id) from act30 where day = p_to),
      'weekly', (select count(distinct user_id) from act30 where day > p_to - 7),
      'monthly', (select count(distinct user_id) from act30)),
    'days', (select jsonb_agg(jsonb_build_object(
                'day', g.d::date,
                'learners', (select count(distinct user_id) from act where act.day = g.d::date),
                'questions', (select coalesce(sum(n), 0) from q where q.day = g.d::date),
                'sets', (select coalesce(sum(n), 0) from sets where sets.day = g.d::date),
                'minutes', (select coalesce(round(sum(secs) / 60.0), 0) from st where st.day = g.d::date)
              ) order by g.d) from generate_series(p_from::timestamp, p_to::timestamp, interval '1 day') g(d)),
    'by_exam', coalesce((select jsonb_agg(jsonb_build_object('exam', x.exam, 'learners', x.learners, 'sets', x.sets, 'sat_full_tests', x.tests)
                                          order by x.sets desc, x.exam)
                           from (select exam, count(distinct user_id) as learners, sum(n) as sets,
                                        (select count(*) from mocks m where m.exam = s.exam and m.day between p_from and p_to) as tests
                                   from sets s where s.day between p_from and p_to and s.n > 0 group by exam) x), '[]'::jsonb)
  ) into out;
  return out;
end $$;

-- As in 20261122000001, plus now.parents and now.children (counts only).
create or replace function public.admin_account_stats(p_from date, p_to date, p_include_own boolean default false)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  out jsonb;
begin
  perform public.admin_require();
  perform public.admin_check_range(p_from, p_to);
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
      'unfinished_signups_deleted', (select coalesce(sum(n), 0) from a where metric = 'dropped_unfinished')),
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

-- ── The content agents ───────────────────────────────────────

-- As in 20261122000001, except that a child's or an under-18's practice and
-- reports are never read (owner, 2026-11-19).
create or replace function public.agent_priority_signals(p_days int default 28)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  d int := greatest(1, least(coalesce(p_days, 28), 400));
  v_to date := public.ist_today();
  v_from date := public.ist_today() - (greatest(1, least(coalesce(p_days, 28), 400)) - 1);
  queue jsonb := '[]'::jsonb;
  out jsonb;
begin
  if to_regclass('public.exam_build_requests') is not null then
    execute $q$
      select coalesce(jsonb_agg(jsonb_build_object('id', id, 'name', display_name, 'name_norm', name_norm, 'status', status,
                                                   'requests', request_count, 'pack_id', pack_id, 'created_at', created_at)
                                order by request_count desc, created_at), '[]'::jsonb)
        from public.exam_build_requests where status in ('queued', 'checking', 'building', 'review')
    $q$ into queue;
  end if;
  with prog as (
    select p.user_id, split_part(p.key, '.', 2) as pack, p.value -> 'chapters' as chapters
      from public.progress p
     where p.key ~ '^xp\.[a-z0-9][a-z0-9-]{1,19}\.practice$'
       and jsonb_typeof(p.value -> 'chapters') = 'object'
       and not public.is_team_account(p.user_id)
       and not exists (select 1 from public.profiles pf where pf.id = p.user_id and (pf.role = 'child' or public.is_minor_year(pf.birth_year)))
  ),
  per as (
    select g.pack, c.key as chapter, g.user_id,
           public.site_jnum(c.value -> 'n', 1000000) as n, public.site_jnum(c.value -> 'c', 1000000) as c
      from prog g, jsonb_each(g.chapters) c
     where jsonb_typeof(c.value) = 'object' and c.key ~ '^[a-z][a-z0-9-]{0,19}\.[a-z0-9][a-z0-9.-]{0,80}$'
  ),
  rep as (
    select r.item_id, r.reason, r.pack from public.content_reports r
     where r.status = 'open'
       and not exists (select 1 from public.profiles pf where pf.id = r.user_id and (pf.role = 'child' or public.is_minor_year(pf.birth_year)))
  )
  select jsonb_build_object(
    'range', jsonb_build_object('from', v_from, 'to', v_to, 'days', d),
    'exam_traffic', coalesce((select jsonb_agg(jsonb_build_object('exam', x.key, 'views', x.ev, 'sessions', x.se) order by x.ev desc, x.key)
                                from (select r.key, sum(r.events) as ev, sum(r.sessions) as se from public.site_rows(v_from, v_to) r
                                       where r.metric = 'exam' and not r.own group by r.key) x), '[]'::jsonb),
    'open_reports', coalesce((select jsonb_agg(jsonb_build_object('item_id', x.item_id, 'open', x.n, 'wrong_answer', x.w, 'packs', x.packs) order by x.n desc, x.item_id)
                                from (select item_id, count(*) as n, count(*) filter (where reason = 'wrong-answer') as w,
                                             array_agg(distinct pack order by pack) as packs
                                        from rep group by item_id) x), '[]'::jsonb),
    'requests', queue,
    'struggle', coalesce((select jsonb_agg(jsonb_build_object('pack', x.pack, 'chapter', x.chapter, 'learners', x.learners, 'answered', x.n, 'correct', x.c)
                                           order by x.pack, x.chapter)
                            from (select pack, chapter, count(distinct user_id) as learners, sum(least(c, n)) as c, sum(n) as n
                                    from per where n > 0 group by pack, chapter having count(distinct user_id) >= 5) x), '[]'::jsonb)
  ) into out;
  return out;
end $$;

-- ── Grants (as before; create or replace keeps them) ─────────

revoke execute on function public.is_child_user(uuid) from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.count_signup() from public, anon, authenticated;
revoke execute on function public.count_account_deleted() from public, anon, authenticated;
revoke execute on function public.is_team_account(uuid) from public, anon, authenticated;
revoke execute on function public.account_daily_net(date, date, boolean) from public, anon, authenticated;
revoke execute on function public.admin_learning_stats(date, date, boolean) from public, anon;
revoke execute on function public.admin_account_stats(date, date, boolean) from public, anon;
revoke execute on function public.agent_priority_signals(int) from public, anon, authenticated;
