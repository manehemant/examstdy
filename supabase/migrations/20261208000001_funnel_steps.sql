-- The sign-up funnel's missing steps (release 2026-11-27, owner: "Yes go
-- ahead"). Runs after 20261119000001_site_stats.sql (site_events,
-- track_event(), site_rollup_rows(), admin_traffic_stats()) and
-- 20261203000001_dashboard_days.sql; nothing in between changed them.
--
-- Three new event types, all BARE COUNTS (track.js TYPES and BARE): they
-- may arrive without a session id, with the same privacy shape as the other
-- bare counts (the day, type, path, exam, device and a country guessed from
-- the time zone; no session id, language, "returning" or own flag, and
-- nothing written to the browser's storage):
--   qlink_answered     a signed-out visitor answered the question of a
--                      question link (/<exam>/?q=<id>, core/qlink.js)
--   signup_opened      the sign-up panel showed (account.js)
--   signup_submitted   its "Create free account" button was pressed (once per
--                      page load; never for an under-18 birth year, which
--                      turns counting off on that browser)
-- Once an adult is known in the tab they come as full events, like every
-- other type. Each is counted once per page load (TRACK.once).
--
-- What changes:
--   * site_events: the type check and the bare-count check take the three;
--   * track_event(): its allow-lists take them (a bare one is stored as the
--     other bare counts are: the day only, no minute);
--   * site_rollup_rows(): the funnel metric counts them (events, all visitors);
--   * admin_traffic_stats(): the funnel lists them, as counts, in order:
--     landing, exam picked, question-link answer, first question, free limit,
--     sign-up opened, sign-up submitted, sign-up started, sign-up completed,
--     set completed.
-- Days already rolled up (site_daily) never had these types: their counts
-- are 0 there. Nothing else is collected; no grant changes (create or
-- replace keeps the functions' privileges).
--
-- Reverting: run the three functions' definitions from
-- 20261119000001_site_stats.sql again, then
--   delete from public.site_events where type in ('qlink_answered', 'signup_opened', 'signup_submitted');
--   delete from public.site_daily where metric in ('type', 'funnel') and key in ('qlink_answered', 'signup_opened', 'signup_submitted');
-- and put back the two checks as they were there.

alter table public.site_events drop constraint if exists site_events_type_check;
alter table public.site_events add constraint site_events_type_check
  check (type in ('page_view', 'exam_picked', 'first_question', 'free_limit_reached', 'signup_started',
                  'signup_completed', 'sign_in', 'set_completed', 'mock_completed', 'heartbeat',
                  'qlink_answered', 'signup_opened', 'signup_submitted'));
alter table public.site_events drop constraint if exists site_events_bare;
alter table public.site_events add constraint site_events_bare
  check (session is not null or (type in ('page_view', 'exam_picked', 'first_question', 'free_limit_reached',
                                          'qlink_answered', 'signup_opened', 'signup_submitted')
                                 and lang is null and is_returning is null and not own));

-- As in 20261119000001_site_stats.sql, with the three new types (both lists).
create or replace function public.track_event(p jsonb)
returns text language plpgsql security definer set search_path = '' as $$
declare
  v_type text;
  v_session text;
  v_day date := public.ist_today();
  v_min timestamptz := date_trunc('minute', now());
  v_value int := 0;
  v_landing int;
  lim public.site_event_limits;
  v_ref text;
begin
  if p is null or jsonb_typeof(p) <> 'object' then return 'invalid'; end if;
  v_type := p ->> 'type';
  v_session := nullif(p ->> 'session', '');
  if v_type is null or v_type not in ('page_view', 'exam_picked', 'first_question', 'free_limit_reached', 'signup_started',
                                      'signup_completed', 'sign_in', 'set_completed', 'mock_completed', 'heartbeat',
                                      'qlink_answered', 'signup_opened', 'signup_submitted') then
    return 'invalid';
  end if;
  if v_session is not null and v_session !~ '^[0-9a-f]{32}$' then return 'invalid'; end if;
  if v_session is null and v_type not in ('page_view', 'exam_picked', 'first_question', 'free_limit_reached',
                                          'qlink_answered', 'signup_opened', 'signup_submitted') then return 'invalid'; end if;
  v_landing := case when v_type = 'page_view' and p -> 'landing' = 'true'::jsonb then 1 else 0 end;
  v_ref := regexp_replace(lower(coalesce(p ->> 'ref', '')), '^www\.', '');

  if v_session is null then
    -- A bare count keeps only the day (ts = the start of the India day), not
    -- the minute, so quiet-day counts can't be linked by time (compliance).
    insert into public.site_events (ts, type, path, exam, ref_host, utm_source, utm_medium, utm_campaign, utm_content, device, country, value)
    values ((public.ist_today()::timestamp at time zone 'Asia/Kolkata'), v_type,
            public.site_clean(lower(p ->> 'path'), '^/[a-z0-9/_.-]{0,80}$', 81),
            public.site_clean(lower(p ->> 'exam'), '^[a-z0-9][a-z0-9-]{1,19}$', 20),
            public.site_clean(v_ref, '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$', 100),
            public.site_clean(lower(btrim(p ->> 'utm_source')), '^[a-z0-9 _.+-]{1,64}$', 64),
            public.site_clean(lower(btrim(p ->> 'utm_medium')), '^[a-z0-9 _.+-]{1,64}$', 64),
            public.site_clean(btrim(p ->> 'utm_campaign'), '^[A-Za-z0-9 _.+-]{1,64}$', 64),
            public.site_clean(btrim(p ->> 'utm_content'), '^[A-Za-z0-9 _.+-]{1,64}$', 64),
            case when p ->> 'device' in ('mobile', 'tablet', 'desktop') then p ->> 'device' end,
            public.site_clean(upper(p ->> 'country'), '^[A-Z]{2}$', 2),
            v_landing);
    return 'ok';
  end if;

  if v_type = 'heartbeat' then
    -- Engaged seconds since the last heartbeat: 1 to 60 (track.js sends 30).
    if jsonb_typeof(p -> 'value') <> 'number' or public.site_jnum(p -> 'value', 1000) not between 1 and 60 then return 'invalid'; end if;
    v_value := public.site_jnum(p -> 'value', 60);
  elsif v_type = 'page_view' then
    v_value := v_landing;
  else
    v_value := public.site_jnum(p -> 'value', 10000);
  end if;

  -- The limits (one row per session and day, locked while counting).
  insert into public.site_event_limits (session, day) values (v_session, v_day) on conflict (session, day) do nothing;
  select * into lim from public.site_event_limits where session = v_session and day = v_day for update;
  if lim.minute = v_min and lim.minute_n >= 30 then return 'limited'; end if;
  if v_type = 'heartbeat' and lim.hb >= 240 then return 'limited'; end if;
  if v_type <> 'heartbeat' and lim.n >= 300 then return 'limited'; end if;
  update public.site_event_limits
     set n = n + (v_type <> 'heartbeat')::int, hb = hb + (v_type = 'heartbeat')::int,
         minute_n = case when minute = v_min then minute_n + 1 else 1 end, minute = v_min
   where session = v_session and day = v_day;

  insert into public.site_events (type, path, exam, ref_host, utm_source, utm_medium, utm_campaign, utm_content,
                                  session, device, lang, country, is_returning, own, value)
  values (v_type,
          public.site_clean(lower(p ->> 'path'), '^/[a-z0-9/_.-]{0,80}$', 81),
          public.site_clean(lower(p ->> 'exam'), '^[a-z0-9][a-z0-9-]{1,19}$', 20),
          public.site_clean(v_ref, '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$', 100),
          public.site_clean(lower(btrim(p ->> 'utm_source')), '^[a-z0-9 _.+-]{1,64}$', 64),
          public.site_clean(lower(btrim(p ->> 'utm_medium')), '^[a-z0-9 _.+-]{1,64}$', 64),
          public.site_clean(btrim(p ->> 'utm_campaign'), '^[A-Za-z0-9 _.+-]{1,64}$', 64),
          public.site_clean(btrim(p ->> 'utm_content'), '^[A-Za-z0-9 _.+-]{1,64}$', 64),
          v_session,
          case when p ->> 'device' in ('mobile', 'tablet', 'desktop') then p ->> 'device' end,
          public.site_clean(lower(p ->> 'lang'), '^[a-z]{2,3}$', 3),
          public.site_clean(upper(p ->> 'country'), '^[A-Z]{2}$', 2),
          coalesce(p -> 'returning' = 'true'::jsonb, false),
          coalesce(p -> 'own' = 'true'::jsonb, false),
          v_value);
  return 'ok';
end $$;

-- As in 20261119000001_site_stats.sql; the funnel also counts the three new types.
create or replace function public.site_rollup_rows(p_from date, p_to date, p_unrolled_only boolean)
returns table (day date, own boolean, metric text, key text, events bigint, sessions bigint, value bigint)
language sql stable security definer set search_path = '' as $$
  with ev as (
    select e.* from public.site_events e
     where e.day between p_from and p_to
       and (not p_unrolled_only or not exists (select 1 from public.site_rollup_days r where r.day = e.day))
  ),
  land as (select * from ev where ev.type = 'page_view' and ev.value = 1),
  sess as (
    select ev.day, ev.own, ev.session,
           bool_or(ev.type = 'page_view' and ev.value = 1) as landed,
           (array_agg(coalesce(ev.utm_source, ev.ref_host, '(direct)') order by ev.ts, ev.id) filter (where ev.type = 'page_view' and ev.value = 1))[1] as source,
           (array_agg(ev.utm_medium order by ev.ts, ev.id) filter (where ev.type = 'page_view' and ev.value = 1))[1] as medium,
           (array_agg(ev.utm_campaign order by ev.ts, ev.id) filter (where ev.type = 'page_view' and ev.value = 1))[1] as campaign,
           (array_agg(ev.utm_content order by ev.ts, ev.id) filter (where ev.type = 'page_view' and ev.value = 1))[1] as content,
           (array_agg(ev.ref_host order by ev.ts, ev.id) filter (where ev.type = 'page_view' and ev.value = 1))[1] as ref,
           (array_agg(ev.device order by ev.ts, ev.id))[1] as device,
           (array_agg(ev.lang order by ev.ts, ev.id))[1] as lang,
           (array_agg(ev.country order by ev.ts, ev.id))[1] as country,
           bool_or(ev.is_returning) as is_returning,
           count(*) filter (where ev.type = 'page_view') as pv,
           coalesce(sum(ev.value) filter (where ev.type = 'heartbeat'), 0) as engaged,
           bool_or(ev.type = 'exam_picked') as f_exam, bool_or(ev.type = 'first_question') as f_first,
           bool_or(ev.type = 'free_limit_reached') as f_limit, bool_or(ev.type = 'signup_started') as f_start,
           bool_or(ev.type = 'signup_completed') as f_done, bool_or(ev.type = 'set_completed') as f_set
      from ev where ev.session is not null group by ev.day, ev.own, ev.session
  ),
  attr as (
    select s.*, case when s.landed then coalesce(s.source, '(direct)') else '(continued)' end as src from sess s
  ),
  days as (select distinct ev.day, ev.own from ev)
  select d.day, d.own, 'views', '', (select count(*) from ev where ev.day = d.day and ev.own = d.own and ev.type = 'page_view')::bigint,
         (select count(*) from land where land.day = d.day and land.own = d.own)::bigint, 0::bigint
    from days d
  union all
  select a.day, a.own, 'total', '', sum(a.pv)::bigint, count(*)::bigint, sum(a.engaged)::bigint from attr a group by a.day, a.own
  union all
  select ev.day, ev.own, 'type', ev.type, count(*)::bigint, count(distinct ev.session)::bigint, coalesce(sum(ev.value), 0)::bigint
    from ev group by ev.day, ev.own, ev.type
  union all
  select ev.day, ev.own, 'page', coalesce(ev.path, '(unknown)'), count(*)::bigint, count(distinct ev.session)::bigint, 0::bigint
    from ev where ev.type = 'page_view' group by ev.day, ev.own, coalesce(ev.path, '(unknown)')
  union all
  select ev.day, ev.own, 'exam', ev.exam, (count(*) filter (where ev.type in ('page_view', 'exam_picked')))::bigint,
         count(distinct ev.session)::bigint, (count(*) filter (where ev.type = 'set_completed'))::bigint
    from ev where ev.exam is not null group by ev.day, ev.own, ev.exam
  union all
  select ev.day, ev.own, 'mock', ev.exam, count(*)::bigint, count(distinct ev.session)::bigint, 0::bigint
    from ev where ev.type = 'mock_completed' and ev.exam is not null group by ev.day, ev.own, ev.exam
  union all
  select x.day, x.own, x.metric, x.key, sum(x.e)::bigint, sum(x.s)::bigint, sum(x.v)::bigint
    from (
      select l.day, l.own, d.metric, d.key, 1 as e, 0 as s, 0 as v
        from land l
        cross join lateral (values ('source', coalesce(l.utm_source, l.ref_host, '(direct)')), ('medium', l.utm_medium), ('campaign', l.utm_campaign),
                                   ('content', l.utm_content), ('ref', l.ref_host), ('device', coalesce(l.device, '(unknown)')),
                                   ('country', coalesce(l.country, '(unknown)'))) d(metric, key)
       where d.key is not null
      union all
      select a.day, a.own, d.metric, d.key, 0, 1, a.f_done::int
        from attr a
        cross join lateral (values ('source', a.src), ('medium', a.medium), ('campaign', a.campaign), ('content', a.content), ('ref', a.ref),
                                   ('device', coalesce(a.device, '(unknown)')), ('country', coalesce(a.country, '(unknown)')),
                                   ('lang', coalesce(a.lang, '(unknown)')), ('returning', case when a.is_returning then 'returning' else 'new' end)) d(metric, key)
       where d.key is not null
    ) x
   group by x.day, x.own, x.metric, x.key
  union all
  select f.day, f.own, 'funnel', f.step, sum(f.e)::bigint, sum(f.s)::bigint, 0::bigint
    from (
      select l.day, l.own, 'landing' as step, 1 as e, 0 as s from land l
      union all
      select ev.day, ev.own, ev.type, 1, 0 from ev where ev.type in ('exam_picked', 'first_question', 'free_limit_reached', 'signup_started', 'signup_completed', 'set_completed',
                                                                  'qlink_answered', 'signup_opened', 'signup_submitted')
      union all
      select a.day, a.own, st.step, 0, 1
        from attr a
        cross join lateral (values ('landing', a.landed), ('exam_picked', a.f_exam), ('first_question', a.f_first), ('free_limit_reached', a.f_limit),
                                   ('signup_started', a.f_start), ('signup_completed', a.f_done), ('set_completed', a.f_set)) st(step, hit)
       where st.hit
    ) f
   group by f.day, f.own, f.step
  union all
  select a.day, a.own, 'engaged',
         case when a.engaged < 30 then '0s' when a.engaged < 60 then '30s' when a.engaged < 180 then '1m'
              when a.engaged < 600 then '3m' when a.engaged < 1800 then '10m' else '30m' end,
         0::bigint, count(*)::bigint, sum(a.engaged)::bigint
    from attr a group by 1, 2, 4
$$;

-- As in 20261119000001_site_stats.sql; the funnel lists the three new steps (counts).
create or replace function public.admin_traffic_stats(p_from date, p_to date, p_include_own boolean default false)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  out jsonb;
begin
  perform public.admin_require();
  perform public.admin_check_range(p_from, p_to);
  with allrows as (select * from public.site_rows(p_from, p_to)),
  r as (select * from allrows a where coalesce(p_include_own, false) or not a.own),
  tot as (
    select coalesce(sum(events) filter (where metric = 'views'), 0) as pv,
           coalesce(sum(sessions) filter (where metric = 'views'), 0) as loads,
           coalesce(sum(events) filter (where metric = 'total'), 0) as pv_adult,
           coalesce(sum(sessions) filter (where metric = 'total'), 0) as s,
           coalesce(sum(value) filter (where metric = 'total'), 0) as eng,
           coalesce(sum(sessions) filter (where metric = 'returning' and key = 'new'), 0) as s_new,
           coalesce(sum(sessions) filter (where metric = 'returning' and key = 'returning'), 0) as s_ret,
           coalesce(sum(sessions) filter (where metric = 'engaged' and key <> '0s'), 0) as s_eng
      from r
  ),
  med as (
    select percentile_cont(0.5) within group (order by x.eng) as m, count(distinct x.day) as days
      from (select e.day, e.session, sum(case when e.type = 'heartbeat' then e.value else 0 end) as eng
              from public.site_events e
             where e.day between p_from and p_to and e.session is not null and (coalesce(p_include_own, false) or not e.own)
             group by e.day, e.session) x
  ),
  top as (
    select t.metric, jsonb_agg(jsonb_build_object('key', t.key, 'events', t.ev, 'sessions', t.se, 'value', t.va) order by t.ev desc, t.se desc, t.key) as list
      from (select metric, key, sum(events) as ev, sum(sessions) as se, sum(value) as va,
                   row_number() over (partition by metric order by sum(events) desc, sum(sessions) desc, key) as rn
              from r where metric in ('page', 'exam', 'mock', 'source', 'medium', 'campaign', 'content', 'ref', 'device', 'lang', 'country', 'engaged')
             group by metric, key) t
     where t.rn <= 50
     group by t.metric
  )
  select jsonb_build_object(
    'range', jsonb_build_object('from', p_from, 'to', p_to, 'days', p_to - p_from + 1),
    'include_own', coalesce(p_include_own, false),
    'hidden_own', case when coalesce(p_include_own, false) then 0 else
                    (select coalesce(sum(sessions), 0) from allrows where own and metric = 'total') end,
    'totals', (select jsonb_build_object('page_views', pv, 'page_loads', loads,
                                         'sessions', s, 'adult_page_views', pv_adult, 'new_sessions', s_new, 'returning_sessions', s_ret,
                                         'engaged_seconds', eng, 'engaged_sessions', s_eng,
                                         'engaged_avg_seconds', case when s > 0 then round(eng::numeric / s, 1) else 0 end,
                                         'engaged_median_seconds', coalesce((select m from med), 0),
                                         'median_days', (select days from med)) from tot),
    'days', (select jsonb_agg(jsonb_build_object(
                'day', g.d::date,
                'page_views', coalesce((select sum(events) from r where r.day = g.d and metric = 'views'), 0),
                'page_loads', coalesce((select sum(sessions) from r where r.day = g.d and metric = 'views'), 0),
                'sessions', coalesce((select sum(sessions) from r where r.day = g.d and metric = 'total'), 0),
                'new', coalesce((select sum(sessions) from r where r.day = g.d and metric = 'returning' and key = 'new'), 0),
                'returning', coalesce((select sum(sessions) from r where r.day = g.d and metric = 'returning' and key = 'returning'), 0),
                'engaged_seconds', coalesce((select sum(value) from r where r.day = g.d and metric = 'total'), 0),
                'signups', coalesce((select sum(sessions) from r where r.day = g.d and metric = 'funnel' and key = 'signup_completed'), 0)
              ) order by g.d) from generate_series(p_from::timestamp, p_to::timestamp, interval '1 day') g(d)),
    'top', coalesce((select jsonb_object_agg(metric, list) from top), '{}'::jsonb),
    'events', coalesce((select jsonb_object_agg(x.key, jsonb_build_object('events', x.ev, 'sessions', x.se))
                          from (select key, sum(events) as ev, sum(sessions) as se from r where metric = 'type' group by key) x), '{}'::jsonb),
    -- basis 'count': how often it happened, all visitors (bare counts too);
    -- 'adults': adult tabs that reached it. n is the one to show.
    'funnel', (select jsonb_agg(jsonb_build_object('step', f.step, 'basis', f.basis,
                  'events', coalesce((select sum(events) from r where metric = 'funnel' and key = f.step), 0),
                  'sessions', coalesce((select sum(sessions) from r where metric = 'funnel' and key = f.step), 0),
                  'n', coalesce((select sum(case when f.basis = 'count' then events else sessions end) from r where metric = 'funnel' and key = f.step), 0)) order by f.n)
                 from (values (1, 'landing', 'count'), (2, 'exam_picked', 'count'), (3, 'qlink_answered', 'count'), (4, 'first_question', 'count'),
                              (5, 'free_limit_reached', 'count'), (6, 'signup_opened', 'count'), (7, 'signup_submitted', 'count'),
                              (8, 'signup_started', 'adults'), (9, 'signup_completed', 'adults'), (10, 'set_completed', 'adults')) f(n, step, basis))
  ) into out;
  return out;
end $$;
