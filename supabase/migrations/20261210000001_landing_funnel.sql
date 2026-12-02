-- The landing funnel (owner, 2026-12-02: "track every click and show where users
-- drop off"). Runs after 20261208000001_funnel_steps.sql, which last defined
-- track_event() and site_rollup_rows(); nothing after it changed them.
-- NOT APPLIED ANYWHERE: the owner runs `supabase db push` (prod's newest
-- migration first: this must sort after it).
--
-- Nine new event types, all BARE COUNTS (track.js TYPES, BARE), with the same
-- privacy shape as qlink_answered (the day, type, path, exam, device and a
-- country guessed from the time zone; no session id, language, "returning"
-- or own flag; nothing written to the browser's storage), each once per page
-- load for each type and value (TRACK.once):
--   lp_shown         the signed-out landing drew its first question (core/landing.js;
--                    page_view counts every load, this the ones that got the landing)
--   lp_q_shown n     question n (1-5) showed
--   lp_answered n    question n answered
--   lp_next n        Next pressed on question n
--   lp_score_shown   the score card showed
--   lp_try_again     Try again pressed
--   lp_signup_click  a sign-up (or, remembered account, sign-in) button pressed on the
--                    landing; value: the question n for the lock's button, 10 the slim
--                    bar's, 20 the score card's
--   signup_created   the sign-up went through (account.js; value 1 email, 2 Google)
--   signup_error     the sign-up panel showed an error (1 the form's own check, 2 the
--                    server refused or failed, 3 the email already has an account)
-- Once an adult is known in the tab they come as full events, like every other type.
--
-- New for bare counts: these six keep their value, a number from 0 to 99
-- (lp_q_shown, lp_answered, lp_next, lp_signup_click, signup_created,
-- signup_error); every other bare count still keeps none. It says which step,
-- never who: nothing in it ties two counts together.
--
-- What changes:
--   * site_events: the type check and the bare-count check take the nine;
--   * track_event(): its allow-lists take them; a bare one keeps the day only
--     (no minute), and the six above their value;
--   * site_rollup_rows(): a 'landing' metric, key '<type>:<value>|<device>|<path>'
--     (counts), for the landing's steps, the sign-up steps and the page loads
--     that landed (page_view with the landing mark: 'page_view:1|...');
--   * admin_landing_funnel(from, to, include_own, device): the admin Traffic
--     tab's landing funnel (admin.js): the landing pages' page loads, then each
--     step's count, all counted on the landing pages' paths only (p_paths).
-- Days already rolled up (site_daily) have no 'landing' rows: those days show
-- 0 for every step. No grant changes for the redefined functions.
--
-- Reverting: run track_event() and site_rollup_rows() from
-- 20261208000001_funnel_steps.sql again, drop admin_landing_funnel, then
--   delete from public.site_events where type in ('lp_shown', 'lp_q_shown', 'lp_answered', 'lp_next', 'lp_score_shown',
--     'lp_try_again', 'lp_signup_click', 'signup_created', 'signup_error');
--   delete from public.site_daily where metric = 'landing' or (metric = 'type' and key like 'lp\_%') or (metric = 'type' and key in ('signup_created', 'signup_error'));
-- and put back the two checks from 20261208000001_funnel_steps.sql.

alter table public.site_events drop constraint if exists site_events_type_check;
alter table public.site_events add constraint site_events_type_check
  check (type in ('page_view', 'exam_picked', 'first_question', 'free_limit_reached', 'signup_started',
                  'signup_completed', 'sign_in', 'set_completed', 'mock_completed', 'heartbeat',
                  'qlink_answered', 'signup_opened', 'signup_submitted',
                  'lp_shown', 'lp_q_shown', 'lp_answered', 'lp_next', 'lp_score_shown', 'lp_try_again', 'lp_signup_click',
                  'signup_created', 'signup_error'));
alter table public.site_events drop constraint if exists site_events_bare;
alter table public.site_events add constraint site_events_bare
  check (session is not null or (type in ('page_view', 'exam_picked', 'first_question', 'free_limit_reached',
                                          'qlink_answered', 'signup_opened', 'signup_submitted',
                                          'lp_shown', 'lp_q_shown', 'lp_answered', 'lp_next', 'lp_score_shown', 'lp_try_again',
                                          'lp_signup_click', 'signup_created', 'signup_error')
                                 and lang is null and is_returning is null and not own));

-- As in 20261208000001_funnel_steps.sql, with the nine new types (both lists) and the bare value.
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
                                      'qlink_answered', 'signup_opened', 'signup_submitted',
                                      'lp_shown', 'lp_q_shown', 'lp_answered', 'lp_next', 'lp_score_shown', 'lp_try_again', 'lp_signup_click', 'signup_created', 'signup_error') then
    return 'invalid';
  end if;
  if v_session is not null and v_session !~ '^[0-9a-f]{32}$' then return 'invalid'; end if;
  if v_session is null and v_type not in ('page_view', 'exam_picked', 'first_question', 'free_limit_reached',
                                          'qlink_answered', 'signup_opened', 'signup_submitted',
                                          'lp_shown', 'lp_q_shown', 'lp_answered', 'lp_next', 'lp_score_shown', 'lp_try_again', 'lp_signup_click', 'signup_created', 'signup_error') then return 'invalid'; end if;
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
            -- A page view's landing mark; the landing's steps and the sign-up's outcome keep
            -- their small number (0-99: the question, the button, the method or the error).
            case when v_type in ('lp_q_shown', 'lp_answered', 'lp_next', 'lp_signup_click', 'signup_created', 'signup_error')
                 then public.site_jnum(p -> 'value', 99) else v_landing end);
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

-- As in 20261208000001_funnel_steps.sql, with the 'landing' metric.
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
  -- The landing funnel (20261210000001_landing_funnel.sql): each step and its number, per
  -- device and path ('lp_answered:3|mobile|/upsc-pre/'), counts (all visitors, bare counts too);
  -- and the page loads that landed ('page_view:1|...'), so a funnel can count its own pages only.
  select ev.day, ev.own, 'landing', ev.type || ':' || ev.value || '|' || coalesce(ev.device, '(unknown)') || '|' || coalesce(ev.path, '(unknown)'),
         count(*)::bigint, count(distinct ev.session)::bigint, 0::bigint
    from ev where ev.type in ('lp_shown', 'lp_q_shown', 'lp_answered', 'lp_next', 'lp_score_shown', 'lp_try_again', 'lp_signup_click',
                              'signup_opened', 'signup_submitted', 'signup_created', 'signup_error')
               or (ev.type = 'page_view' and ev.value = 1)
   group by ev.day, ev.own, ev.type || ':' || ev.value || '|' || coalesce(ev.device, '(unknown)') || '|' || coalesce(ev.path, '(unknown)')
  union all
  select a.day, a.own, 'engaged',
         case when a.engaged < 30 then '0s' when a.engaged < 60 then '30s' when a.engaged < 180 then '1m'
              when a.engaged < 600 then '3m' when a.engaged < 1800 then '10m' else '30m' end,
         0::bigint, count(*)::bigint, sum(a.engaged)::bigint
    from attr a group by 1, 2, 4
$$;

-- The landing funnel for the admin Traffic tab (admin.js): per [from, to] (India days), from
-- the same rows as admin_traffic_stats() (site_rows()), our own admin browsers left out unless
-- include_own; with p_device ('mobile', 'tablet', 'desktop', '(unknown)'), that device only;
-- only events on p_paths, the landing pages (default /upsc-pre/ and /mpsc-pre/, as track.js
-- writes paths: lower case, no index.html), so sign-ups elsewhere aren't counted here.
--   loads   page loads that landed on those pages
--   steps   { '<type>:<value>': count }, e.g. 'lp_answered:3': 41, 'lp_shown:0': 120
-- Source and campaign can't split it: a bare count carries no link to how its page load
-- arrived (as admin_traffic_days()). Admin role, two-step session if set up; aggregates only.
create or replace function public.admin_landing_funnel(p_from date, p_to date, p_include_own boolean default false, p_device text default null,
                                                       p_paths text[] default array['/upsc-pre/', '/mpsc-pre/'])
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  out jsonb;
begin
  perform public.admin_require();
  perform public.admin_check_range(p_from, p_to);
  if p_device is not null and p_device not in ('mobile', 'tablet', 'desktop', '(unknown)') then
    raise exception 'invalid filter' using errcode = '22023';
  end if;
  if p_paths is null or cardinality(p_paths) not between 1 and 20 or exists (select 1 from unnest(p_paths) x where x !~ '^/[a-z0-9/_.-]{0,80}$') then
    raise exception 'invalid filter' using errcode = '22023';
  end if;
  with r as (select * from public.site_rows(p_from, p_to) a where coalesce(p_include_own, false) or not a.own),
  steps as (
    select split_part(r.key, '|', 1) as step, sum(r.events) as n
      from r where r.metric = 'landing' and (p_device is null or split_part(r.key, '|', 2) = p_device)
       and split_part(r.key, '|', 3) = any (p_paths)
     group by 1
  )
  select jsonb_build_object(
    'range', jsonb_build_object('from', p_from, 'to', p_to, 'days', p_to - p_from + 1),
    'include_own', coalesce(p_include_own, false),
    'device', p_device,
    'paths', to_jsonb(p_paths),
    'loads', coalesce((select n from steps where step = 'page_view:1'), 0),
    'steps', coalesce((select jsonb_object_agg(step, n) from steps where step <> 'page_view:1'), '{}'::jsonb)
  ) into out;
  return out;
end $$;

revoke execute on function public.admin_landing_funnel(date, date, boolean, text, text[]) from public, anon;
grant execute on function public.admin_landing_funnel(date, date, boolean, text, text[]) to authenticated;
