-- Team accounts (owner, 2026-11-21): the team's own test accounts are left
-- out of the admin dashboard's numbers like the staff (admins) are, under the
-- same "Include our own visits, staff and team accounts" toggle. Runs after
-- 20261120000001_content_agents.sql and the 20261121000001 migration.
--
--   * team_accounts: accounts the admin marks as the team's (user id, who
--     added it, when, a note). RLS on, no grants: only the functions below.
--   * is_team_account(uid): staff (public.staff), or in team_accounts, or an
--     auth email ending in @examstdy.com (always team). Team membership gives
--     no admin rights: is_content_admin() and admin_require() still read
--     public.staff only.
--   * account_daily_net(): the sign-up counters minus sign-ups of accounts that
--     are team now (by their day and method), unless own accounts are included.
--   * admin_learning_stats, admin_account_stats, admin_money_stats (per sign-up,
--     per learner) and agent_priority_signals: as in 20261119000001 and
--     20261120000001, except that team accounts are left out where staff were
--     (the definitions below are copied from there with only that changed).
--   * admin_list_team_accounts(), admin_add_team_account(email, note),
--     admin_remove_team_account(user_id): admin only (admin_require(): the
--     admin role, and a two-step session when two-step sign-in is set up).
--   * my_is_team(): whether the signed-in account is a team account, so the
--     page tags its full visit events as our own (track.js); says nothing else.
--
-- Reverting: run the four functions' definitions from 20261119000001 and
-- 20261120000001 again, then
--   drop function if exists public.admin_list_team_accounts(), public.admin_add_team_account(text, text),
--     public.admin_remove_team_account(uuid), public.my_is_team(), public.account_daily_net(date, date, boolean),
--     public.is_team_account(uuid);
--   drop table if exists public.team_accounts;

create table if not exists public.team_accounts (
  user_id uuid primary key references auth.users (id) on delete cascade,
  added_by uuid references auth.users (id) on delete set null,
  added_at timestamptz not null default now(),
  note text not null default '' check (char_length(note) <= 200)
);
alter table public.team_accounts enable row level security;
revoke all on public.team_accounts from anon, authenticated;

-- A team account: staff, marked by an admin, or an @examstdy.com address.
create or replace function public.is_team_account(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select p_user is not null and (
    exists (select 1 from public.staff where user_id = p_user)
    or exists (select 1 from public.team_accounts where user_id = p_user)
    or exists (select 1 from auth.users where id = p_user and lower(coalesce(email, '')) like '%@examstdy.com'))
$$;

-- The daily account counters of [p_from, p_to]; unless p_include_own, the
-- sign-ups of accounts that are team accounts now are taken off their day and
-- method (Auth's provider, as count_signup() counts them).
create or replace function public.account_daily_net(p_from date, p_to date, p_include_own boolean)
returns table (day date, metric text, n int)
language sql stable security definer set search_path = '' as $$
  with team as (
    select (u.created_at at time zone 'Asia/Kolkata')::date as day,
           case coalesce(to_jsonb(u) -> 'raw_app_meta_data' ->> 'provider', '') when 'email' then 'signup_email' when 'google' then 'signup_google' else 'signup_other' end as metric,
           count(*)::int as n
      from auth.users u
     where not coalesce(p_include_own, false) and public.is_team_account(u.id)
       and (u.created_at at time zone 'Asia/Kolkata')::date between p_from and p_to
     group by 1, 2
  )
  select d.day, d.metric, greatest(d.n - coalesce(t.n, 0), 0)
    from public.account_daily d left join team t on t.day = d.day and t.metric = d.metric
   where d.day between p_from and p_to
$$;

-- Whether the signed-in account is a team account (track.js tags its full
-- events own). Only yes or no, about the caller.
create or replace function public.my_is_team()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.is_team_account(auth.uid())
$$;

-- ── The stats, team accounts left out ────────────────────────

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
      'held', (select count(*) from pr where public.account_held(id)),
      'unfinished', (select count(*) from pr where consent_status = 'incomplete'),
      'active_30d', (select count(*) from pr where last_active_at > now() - interval '30 days'),
      'staff', (select count(*) from public.staff),
      'team', (select count(*) from auth.users u where public.is_team_account(u.id)))
  ) into out;
  return out;
end $$;

create or replace function public.admin_money_stats(p_from date, p_to date, p_include_own boolean default false)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  out jsonb;
  v_signups bigint;
  v_learners bigint;
  v_cost numeric;
begin
  perform public.admin_require();
  perform public.admin_check_range(p_from, p_to);
  select coalesce(sum(n), 0) into v_signups from public.account_daily_net(p_from, p_to, p_include_own) where metric like 'signup_%';
  v_learners := coalesce((public.admin_learning_stats(p_from, p_to, p_include_own) -> 'totals' ->> 'learners')::bigint, 0);
  select coalesce(sum(amount_inr), 0) into v_cost from public.cost_entries where day between p_from and p_to;
  with c as (select * from public.cost_entries where day between p_from and p_to),
  paid as (
    select * from public.payments
     where status = 'paid' and currency = 'INR' and paid_at is not null
       and (paid_at at time zone 'Asia/Kolkata')::date between p_from and p_to
  )
  select jsonb_build_object(
    'range', jsonb_build_object('from', p_from, 'to', p_to, 'days', p_to - p_from + 1),
    'costs', jsonb_build_object(
      'total', v_cost,
      'by_category', coalesce((select jsonb_object_agg(category, t) from (select category, sum(amount_inr) as t from c group by category) x), '{}'::jsonb),
      'by_month', coalesce((select jsonb_agg(jsonb_build_object('month', m.month, 'total', m.total, 'by_category', m.cats) order by m.month)
                              from (select mc.month, sum(mc.t) as total, jsonb_object_agg(mc.category, mc.t) as cats
                                      from (select to_char(day, 'YYYY-MM') as month, category, sum(amount_inr) as t from c group by 1, 2) mc
                                     group by mc.month) m), '[]'::jsonb),
      'entries', coalesce((select jsonb_agg(jsonb_build_object('id', id, 'day', day, 'category', category, 'amount_inr', amount_inr,
                                                               'source', source, 'note', note, 'created_at', created_at) order by day desc, id desc)
                             from (select * from c order by day desc, id desc limit 500) e), '[]'::jsonb),
      'entries_all_time', (select count(*) from public.cost_entries)),
    'revenue', jsonb_build_object(
      'verified_inr', (select coalesce(sum(amount_paise), 0) / 100.0 from paid),
      'payments', (select count(*) from paid),
      'refunded', (select count(*) from public.payments where status = 'refunded' and (paid_at at time zone 'Asia/Kolkata')::date between p_from and p_to),
      'by_month', coalesce((select jsonb_agg(jsonb_build_object('month', x.month, 'inr', x.inr, 'payments', x.n) order by x.month)
                              from (select to_char(paid_at at time zone 'Asia/Kolkata', 'YYYY-MM') as month, sum(amount_paise) / 100.0 as inr, count(*) as n
                                      from paid group by 1) x), '[]'::jsonb),
      'recorded_all_time', (select count(*) from public.payments)),
    'signups', v_signups,
    'learners', v_learners,
    'cost_per_signup', case when v_signups > 0 then round(v_cost / v_signups, 2) end,
    'cost_per_learner', case when v_learners > 0 then round(v_cost / v_learners, 2) end
  ) into out;
  return out;
end $$;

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
  ),
  per as (
    select g.pack, c.key as chapter, g.user_id,
           public.site_jnum(c.value -> 'n', 1000000) as n, public.site_jnum(c.value -> 'c', 1000000) as c
      from prog g, jsonb_each(g.chapters) c
     where jsonb_typeof(c.value) = 'object' and c.key ~ '^[a-z][a-z0-9-]{0,19}\.[a-z0-9][a-z0-9.-]{0,80}$'
  )
  select jsonb_build_object(
    'range', jsonb_build_object('from', v_from, 'to', v_to, 'days', d),
    'exam_traffic', coalesce((select jsonb_agg(jsonb_build_object('exam', x.key, 'views', x.ev, 'sessions', x.se) order by x.ev desc, x.key)
                                from (select r.key, sum(r.events) as ev, sum(r.sessions) as se from public.site_rows(v_from, v_to) r
                                       where r.metric = 'exam' and not r.own group by r.key) x), '[]'::jsonb),
    'open_reports', coalesce((select jsonb_agg(jsonb_build_object('item_id', x.item_id, 'open', x.n, 'wrong_answer', x.w, 'packs', x.packs) order by x.n desc, x.item_id)
                                from (select item_id, count(*) as n, count(*) filter (where reason = 'wrong-answer') as w,
                                             array_agg(distinct pack order by pack) as packs
                                        from public.content_reports where status = 'open' group by item_id) x), '[]'::jsonb),
    'requests', queue,
    'struggle', coalesce((select jsonb_agg(jsonb_build_object('pack', x.pack, 'chapter', x.chapter, 'learners', x.learners, 'answered', x.n, 'correct', x.c)
                                           order by x.pack, x.chapter)
                            from (select pack, chapter, count(distinct user_id) as learners, sum(least(c, n)) as c, sum(n) as n
                                    from per where n > 0 group by pack, chapter having count(distinct user_id) >= 5) x), '[]'::jsonb)
  ) into out;
  return out;
end $$;

-- ── Admin functions: the team list ───────────────────────────

-- The team accounts the admin added, and the @examstdy.com ones (always team):
-- [{ user_id, email (masked), note, added_at, by_domain }]. Staff aren't listed.
create or replace function public.admin_list_team_accounts()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  out jsonb;
begin
  perform public.admin_require();
  select coalesce(jsonb_agg(jsonb_build_object(
           'user_id', x.id, 'email', x.masked, 'note', x.note, 'added_at', x.added_at, 'by_domain', x.by_domain)
           order by x.added_at desc nulls last, x.masked), '[]'::jsonb)
    into out
    from (select u.id,
                 case when position('@' in coalesce(u.email, '')) > 1
                      then left(u.email, 2) || '•••' || substr(u.email, position('@' in u.email)) else '•••' end as masked,
                 coalesce(t.note, '') as note, coalesce(t.added_at, u.created_at) as added_at,
                 t.user_id is null as by_domain
            from auth.users u left join public.team_accounts t on t.user_id = u.id
           where t.user_id is not null or lower(coalesce(u.email, '')) like '%@examstdy.com') x;
  return out;
end $$;

-- Marks the account with this email as the team's. Returns { ok, user_id } or
-- { ok: false, reason: 'no-account' | 'staff' | 'already' }.
create or replace function public.admin_add_team_account(p_email text, p_note text default '')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_email text := lower(btrim(coalesce(p_email, '')));
  v_note text := btrim(coalesce(p_note, ''));
  v_user uuid;
begin
  perform public.admin_require();
  if v_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' or char_length(v_email) > 254 then raise exception 'invalid email' using errcode = '22023'; end if;
  if char_length(v_note) > 200 then raise exception 'invalid note: 200 characters at most' using errcode = '22023'; end if;
  select id into v_user from auth.users where lower(email) = v_email limit 1;
  if v_user is null then return jsonb_build_object('ok', false, 'reason', 'no-account'); end if;
  if exists (select 1 from public.staff where user_id = v_user) then return jsonb_build_object('ok', false, 'reason', 'staff'); end if;
  if exists (select 1 from public.team_accounts where user_id = v_user) then return jsonb_build_object('ok', false, 'reason', 'already'); end if;
  insert into public.team_accounts (user_id, added_by, note) values (v_user, auth.uid(), v_note);
  return jsonb_build_object('ok', true, 'user_id', v_user);
end $$;

-- Takes an account off the team list (an @examstdy.com address stays team).
-- Returns how many rows went (0 or 1).
create or replace function public.admin_remove_team_account(p_user uuid)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  n int;
begin
  perform public.admin_require();
  delete from public.team_accounts where user_id = p_user;
  get diagnostics n = row_count;
  return n;
end $$;

-- ── Grants ───────────────────────────────────────────────────

revoke execute on function public.is_team_account(uuid) from public, anon, authenticated;
revoke execute on function public.account_daily_net(date, date, boolean) from public, anon, authenticated;
revoke execute on function public.my_is_team() from public, anon;
revoke execute on function public.admin_list_team_accounts() from public, anon;
revoke execute on function public.admin_add_team_account(text, text) from public, anon;
revoke execute on function public.admin_remove_team_account(uuid) from public, anon;
grant execute on function public.my_is_team() to authenticated;
grant execute on function public.admin_list_team_accounts() to authenticated;
grant execute on function public.admin_add_team_account(text, text) to authenticated;
grant execute on function public.admin_remove_team_account(uuid) to authenticated;
