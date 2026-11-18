-- The owner's admin dashboard (admin.html: Overview, Traffic, Learning,
-- Accounts, Money, Content). Runs after 20261118000003_purge_unfinished_signups.sql
-- (and after the exam-builder migration 20261118000004 when it is there: the
-- Content tab reads its queue only if public.exam_build_requests exists).
--
-- What it adds:
--   * site_events: first-party visit counts sent by the pages (track.js)
--     through the "track" Edge Function, which calls track_event() as the
--     service role. Two kinds (compliance, 2026-11-18):
--       - bare counts, while the visitor's age isn't known: the India day,
--         the type (a page view, or the steps exam picked, first question,
--         free limit reached), the page's path, the exam, the referring
--         site's host name, the utm_ tags, the device class and a country
--         guessed from the time zone. No session id, language, "returning"
--         flag or time on site: nothing ties two counts together, so no
--         personal data is processed;
--       - full events, once an adult is known in that tab (an adult account
--         signed in, or an adult birth year entered at sign-up): also a
--         random id for the browser TAB (pseudonymous: sessionStorage, gone
--         when the tab closes), the browser's language, whether this
--         browser visited in the last 13 months (a yes/no), whether it is
--         our own admin browser, the sign-up and practice steps, and
--         engaged-time heartbeats.
--     Times to the minute. No IP address, user agent, cookie, account or
--     persistent id (no column for one). Nothing at all from a browser known
--     to be an under-18's, with Do Not Track, Global Privacy Control or the
--     page's "Don't count my visits" on, on a local test host or with the
--     mock backend (track.js). Kept 90 days. site_event_limits keeps each
--     tab id with its counts for 2 days (the limits in track_event()).
--   * site_daily: the same counts per India day, rolled up by
--     site_stats_maintain() (daily, pg_cron) and kept 25 months.
--   * account_daily: sign-ups per day by method, accounts deleted per day,
--     and unfinished sign-ups deleted the same day (counts only, triggers
--     on auth.users). Kept 25 months.
--   * cost_entries: the owner's cost ledger (ai, ads, hosting, email,
--     domain, other), written only through admin_add_cost().
--   * admin_*_stats(): the dashboard's numbers, admin role only
--     (is_content_admin(), public.staff; with two-step sign-in set up for
--     the account, only from a two-step session: admin_aal_ok()),
--     aggregates only: no row about a person, no account id, no email.
-- Nothing is seeded.
--
-- Reverting:
--   select cron.unschedule('examstdy-site-stats');
--   drop trigger if exists count_signup on auth.users;
--   drop trigger if exists count_account_deleted on auth.users;
--   drop function if exists public.track_event(jsonb), public.site_rollup_rows(date, date, boolean),
--     public.site_rows(date, date), public.site_stats_maintain(), public.site_clean(text, text, int),
--     public.site_jnum(jsonb, numeric), public.site_day(text), public.admin_check_range(date, date),
--     public.admin_traffic_stats(date, date, boolean), public.admin_learning_stats(date, date, boolean),
--     public.admin_account_stats(date, date, boolean), public.admin_content_stats(date, date),
--     public.admin_money_stats(date, date, boolean), public.admin_add_cost(date, text, numeric, text, text),
--     public.admin_delete_cost(bigint), public.admin_aal_ok(), public.admin_require(), public.count_signup(), public.count_account_deleted(), public.ist_today();
--   drop table if exists public.site_events, public.site_event_limits, public.site_daily,
--     public.site_rollup_days, public.account_daily, public.cost_entries;

-- ── Helpers ──────────────────────────────────────────────────

-- Today in India (the dashboard's days are India days).
create or replace function public.ist_today()
returns date language sql stable set search_path = '' as $$
  select (now() at time zone 'Asia/Kolkata')::date
$$;

-- v if it matches the pattern and is at most p_max characters, else null.
-- Values that look personal (an @, or 7 or more digits in a row: an email
-- or a phone number pasted into a tag) are dropped too.
create or replace function public.site_clean(v text, p_pattern text, p_max int)
returns text language sql immutable set search_path = '' as $$
  select case when v is not null and char_length(v) <= p_max and v ~ p_pattern and v !~ '@' and v !~ '[0-9]{7,}' then v end
$$;

-- A JSON number as a whole number from 0 to p_max (anything else: 0).
create or replace function public.site_jnum(v jsonb, p_max numeric)
returns bigint language sql immutable set search_path = '' as $$
  select case when jsonb_typeof(v) = 'number' then least(greatest(floor((v #>> '{}')::numeric), 0), p_max)::bigint else 0 end
$$;

-- A YYYY-MM-DD key of a progress value as a date (anything else: null).
create or replace function public.site_day(v text)
returns date language plpgsql immutable set search_path = '' as $$
begin
  if v is null or v !~ '^\d{4}-\d{2}-\d{2}$' then return null; end if;
  return v::date;
exception when others then return null;
end $$;

-- ── Visit counts ─────────────────────────────────────────────

create table if not exists public.site_events (
  id bigint generated always as identity primary key,
  ts timestamptz not null default date_trunc('minute', now()),
  day date not null default public.ist_today(),
  type text not null check (type in ('page_view', 'exam_picked', 'first_question', 'free_limit_reached', 'signup_started',
                                     'signup_completed', 'sign_in', 'set_completed', 'mock_completed', 'heartbeat')),
  path text check (path ~ '^/[a-z0-9/_.-]{0,80}$'),
  exam text check (exam ~ '^[a-z0-9][a-z0-9-]{1,19}$'),
  ref_host text check (char_length(ref_host) <= 100 and ref_host ~ '^[a-z0-9.-]+$'),
  utm_source text check (char_length(utm_source) <= 64),
  utm_medium text check (char_length(utm_medium) <= 64),
  utm_campaign text check (char_length(utm_campaign) <= 64),
  utm_content text check (char_length(utm_content) <= 64),
  -- null: a bare count (age not known); then also no language, returning or own.
  session text check (session ~ '^[0-9a-f]{32}$'),
  device text check (device in ('mobile', 'tablet', 'desktop')),
  lang text check (lang ~ '^[a-z]{2,3}$'),
  country text check (country ~ '^[A-Z]{2}$'),
  is_returning boolean,
  own boolean not null default false,
  -- engaged seconds for a heartbeat; 1 for a page view that is a page load's landing
  value int not null default 0 check (value between 0 and 10000),
  constraint site_events_bare check (session is not null or (type in ('page_view', 'exam_picked', 'first_question', 'free_limit_reached')
                                     and lang is null and is_returning is null and not own))
);
create index if not exists site_events_day on public.site_events (day);
create index if not exists site_events_session on public.site_events (session, day);

-- Per tab session and India day: how many events it sent (the limits in
-- track_event()). Kept two days.
create table if not exists public.site_event_limits (
  session text not null,
  day date not null,
  n int not null default 0,          -- events other than heartbeats
  hb int not null default 0,         -- heartbeats
  minute timestamptz,
  minute_n int not null default 0,   -- events in that minute
  primary key (session, day)
);

-- Rolled-up counts per India day (site_rollup_rows(); see there for the metrics).
create table if not exists public.site_daily (
  day date not null,
  own boolean not null,
  metric text not null,
  key text not null,
  events bigint not null default 0,
  sessions bigint not null default 0,
  value bigint not null default 0,
  primary key (day, own, metric, key)
);
-- The days site_daily holds (rolled once the day is over; never again).
create table if not exists public.site_rollup_days (
  day date primary key,
  rolled_at timestamptz not null default now()
);

-- One event. With no session id it is a bare count (the visitor's age isn't
-- known): only a page view or the steps exam picked, first question and
-- free limit reached, and only the day, type, path, exam, referring host,
-- utm tags, device and country are kept (language, returning, own and any
-- value are ignored). With a session id (an adult known in that tab), the
-- full event, within limits per tab session and India day: 300 events and
-- 240 heartbeats (two hours of engaged time), and at most 30 events in any
-- one minute. Returns 'ok', 'invalid' (not a known type, a bad session id,
-- a malformed heartbeat, a full-only type without a session) or 'limited'.
-- Optional fields that don't fit their pattern are dropped (stored as null),
-- never the event. Service role only (the "track" Edge Function, which also
-- drops bots, other sites' pages and bursts).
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
                                      'signup_completed', 'sign_in', 'set_completed', 'mock_completed', 'heartbeat') then
    return 'invalid';
  end if;
  if v_session is not null and v_session !~ '^[0-9a-f]{32}$' then return 'invalid'; end if;
  if v_session is null and v_type not in ('page_view', 'exam_picked', 'first_question', 'free_limit_reached') then return 'invalid'; end if;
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

-- The counts of [p_from, p_to] from site_events, in site_daily's shape
-- (p_unrolled_only: only days site_daily doesn't hold yet). Per day and own
-- (our admin browsers or not), the metric, its key, and three numbers. Two
-- bases: "all visitors" are counts of events (bare counts and full events
-- alike); "adults" are tab sessions, which only full events have (an adult
-- known in that tab).
--   views     ''              events: page views (all), sessions: page loads (landings, all)
--   total     ''              events: adults' page views, sessions: adult tabs, value: engaged seconds
--   type      the event type  events (all), adult tabs with it, value: sum of values
--   page      the path        page views (all), adult tabs
--   exam      the exam        page views and exam picks (all), adult tabs, value: sets finished
--   mock      the exam        mocks finished, adult tabs
--   source    utm_source, else the referring host, else (direct)
--   medium / campaign / content / ref   the same, only where set
--   device / country          events: page loads with it (all); sessions: adult
--             tabs whose first landing had it; value: those that signed up
--   lang / returning          adult tabs only ('new' or 'returning')
--   funnel    the step        events: how often it happened (all; the landing:
--             page loads), sessions: adult tabs that reached it
--   engaged   '0s', '30s', '1m', '3m', '10m', '30m'   adult tabs by engaged time
-- An adult tab that started the day before has no landing on this day: its
-- source is '(continued)'.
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
      select ev.day, ev.own, ev.type, 1, 0 from ev where ev.type in ('exam_picked', 'first_question', 'free_limit_reached', 'signup_started', 'signup_completed', 'set_completed')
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

-- Every count of [p_from, p_to]: the rolled-up days from site_daily, the
-- others (today, or a day the job hasn't reached) live from site_events.
create or replace function public.site_rows(p_from date, p_to date)
returns table (day date, own boolean, metric text, key text, events bigint, sessions bigint, value bigint)
language sql stable security definer set search_path = '' as $$
  select d.day, d.own, d.metric, d.key, d.events, d.sessions, d.value from public.site_daily d
   where d.day between p_from and p_to and exists (select 1 from public.site_rollup_days r where r.day = d.day)
  union all
  select * from public.site_rollup_rows(p_from, p_to, true)
$$;

-- Daily (pg_cron, below): rolls up every finished India day not rolled yet,
-- then the retention: events after 90 days (today and the 89 days before
-- stay), the daily counts after 25 months, the limits after two days.
create or replace function public.site_stats_maintain()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  today date := public.ist_today();
  d date;
  n_days int := 0; n_events int; n_daily int; n_limits int; n_accounts int;
begin
  for d in select distinct e.day from public.site_events e
            where e.day < today and not exists (select 1 from public.site_rollup_days r where r.day = e.day) order by 1 loop
    delete from public.site_daily where day = d;
    insert into public.site_daily (day, own, metric, key, events, sessions, value)
      select x.day, x.own, x.metric, x.key, x.events, x.sessions, x.value from public.site_rollup_rows(d, d, false) x;
    insert into public.site_rollup_days (day) values (d) on conflict (day) do nothing;
    n_days := n_days + 1;
  end loop;
  delete from public.site_events where day <= today - 90;
  get diagnostics n_events = row_count;
  delete from public.site_daily where day < (today - interval '25 months')::date;
  get diagnostics n_daily = row_count;
  delete from public.site_rollup_days where day < (today - interval '25 months')::date;
  delete from public.site_event_limits where day < today - 1;
  get diagnostics n_limits = row_count;
  delete from public.account_daily where day < (today - interval '25 months')::date;
  get diagnostics n_accounts = row_count;
  return jsonb_build_object('rolled_days', n_days, 'events_deleted', n_events, 'daily_deleted', n_daily,
                            'limits_deleted', n_limits, 'account_days_deleted', n_accounts);
end $$;

-- ── Accounts: counts per day ─────────────────────────────────

-- signup_email / signup_google / signup_other: accounts created (Auth's
-- provider for the new user); deleted: accounts deleted (by the student, or
-- by retention); dropped_unfinished: a sign-up started with Google or an
-- email link and deleted within a day with no birth year given (the page
-- deletes it when the birth year given is under 18: account.js
-- dropUnfinished). An under-18 birth year typed in the sign-up form never
-- reaches the server (no account is made), so it is not counted anywhere.
create table if not exists public.account_daily (
  day date not null,
  metric text not null check (metric in ('signup_email', 'signup_google', 'signup_other', 'deleted', 'dropped_unfinished')),
  n int not null default 0,
  primary key (day, metric)
);

-- After a new auth user: one more sign-up today. Never stops a sign-up (any
-- error is ignored). to_jsonb(new): the provider is read without naming the
-- column, which Auth fills (raw_app_meta_data.provider: email, google).
create or replace function public.count_signup()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  begin
    insert into public.account_daily (day, metric, n)
    values (public.ist_today(),
            case coalesce(to_jsonb(new) -> 'raw_app_meta_data' ->> 'provider', '') when 'email' then 'signup_email' when 'google' then 'signup_google' else 'signup_other' end, 1)
    on conflict (day, metric) do update set n = public.account_daily.n + 1;
  exception when others then null;
  end;
  return new;
end $$;
drop trigger if exists count_signup on auth.users;
create trigger count_signup after insert on auth.users for each row execute function public.count_signup();

-- Before an auth user is deleted (the profile is still there): deleted, or
-- dropped_unfinished (above). Never stops a deletion.
create or replace function public.count_account_deleted()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  pr public.profiles;
begin
  begin
    select * into pr from public.profiles where id = old.id;
    insert into public.account_daily (day, metric, n)
    values (public.ist_today(),
            case when pr.id is not null and pr.consent_status = 'incomplete' and pr.birth_year is null and pr.role = 'student'
                      and pr.created_at > now() - interval '1 day' then 'dropped_unfinished' else 'deleted' end, 1)
    on conflict (day, metric) do update set n = public.account_daily.n + 1;
  exception when others then null;
  end;
  return old;
end $$;
drop trigger if exists count_account_deleted on auth.users;
create trigger count_account_deleted before delete on auth.users for each row execute function public.count_account_deleted();

-- The accounts made before this migration, once (deletions before it weren't counted).
insert into public.account_daily (day, metric, n)
select (u.created_at at time zone 'Asia/Kolkata')::date,
       case coalesce(to_jsonb(u) -> 'raw_app_meta_data' ->> 'provider',
                     (select i.provider from auth.identities i where i.user_id = u.id order by (i.provider = 'google') desc limit 1), '')
         when 'email' then 'signup_email' when 'google' then 'signup_google' else 'signup_other' end,
       count(*)::int
  from auth.users u
 where u.created_at is not null and not exists (select 1 from public.account_daily)
 group by 1, 2
on conflict (day, metric) do nothing;

-- ── Costs ────────────────────────────────────────────────────

create table if not exists public.cost_entries (
  id bigint generated always as identity primary key,
  day date not null,
  category text not null check (category in ('ai', 'ads', 'hosting', 'email', 'domain', 'other')),
  amount_inr numeric(12, 2) not null check (amount_inr > 0 and amount_inr <= 100000000),
  source text not null default '' check (char_length(source) <= 80),
  note text not null default '' check (char_length(note) <= 300),
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);
create index if not exists cost_entries_day on public.cost_entries (day);

-- ── Admin functions (admin.html) ─────────────────────────────
-- Each refuses anyone without the admin role (not_admin, 42501) before
-- reading anything, and returns aggregates only.

-- Two-step sign-in (admin hardening, compliance 2026-11-18): an admin
-- account with a verified MFA factor (Supabase Auth TOTP, auth.mfa_factors)
-- reaches the stats only from a two-step session (the JWT's aal is aal2).
-- An admin without one isn't blocked yet (the dashboard asks them to set it
-- up). Where auth.mfa_factors doesn't exist (the tests' stand-ins), true.
create or replace function public.admin_aal_ok()
returns boolean language plpgsql stable security definer set search_path = '' as $$
declare
  has_factor boolean := false;
  aal text;
begin
  if to_regclass('auth.mfa_factors') is not null then
    execute 'select exists (select 1 from auth.mfa_factors where user_id = $1 and status::text = ''verified'')' into has_factor using auth.uid();
  end if;
  if not has_factor then return true; end if;
  begin aal := nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'aal'; exception when others then aal := null; end;
  return aal = 'aal2';
end $$;

-- The admin functions' gate: the admin role (not_admin), then a two-step
-- session if the account has two-step sign-in set up (aal2_required).
create or replace function public.admin_require()
returns void language plpgsql stable security definer set search_path = '' as $$
begin
  if not public.is_content_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  if not public.admin_aal_ok() then raise exception 'aal2_required: sign in with your two-step code' using errcode = '42501'; end if;
end $$;

-- A date range the dashboard may ask for: both days, from <= to, at most 25
-- months long.
create or replace function public.admin_check_range(p_from date, p_to date)
returns void language plpgsql immutable set search_path = '' as $$
begin
  if p_from is null or p_to is null or p_from > p_to or p_to - p_from > 800 then
    raise exception 'invalid range' using errcode = '22023';
  end if;
end $$;

-- Traffic and the funnel for [p_from, p_to] (India days), in two bases:
-- all visitors (counts only: page views, page loads, pages, exams, sources,
-- device, country, and the funnel's steps as counts) and adults (tab
-- sessions, which exist only once an adult is known in the tab: visits,
-- new and returning, engaged time, language, sign-ups per source, and the
-- funnel's steps as tabs). Our own admin browsers' events (own) are left out
-- unless p_include_own; hidden_own says how many adult tabs were left out.
-- Median engaged time comes from the events themselves, so it covers only
-- the last 90 days of the range. Admin role, two-step session if set up.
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
                 from (values (1, 'landing', 'count'), (2, 'exam_picked', 'count'), (3, 'first_question', 'count'), (4, 'free_limit_reached', 'count'),
                              (5, 'signup_started', 'adults'), (6, 'signup_completed', 'adults'), (7, 'set_completed', 'adults')) f(n, step, basis))
  ) into out;
  return out;
end $$;

-- Practice, from the progress synced by signed-in students (their own day
-- keys, so their own calendar days): sat-prep-daily (questions answered per
-- day, all exams), sat-prep-study-time (seconds per day, all exams), the
-- scores keys (sat-prep-scores, xp.<exam>.scores: one entry per scored set
-- section per day, as the daily report's digest counts sets) and SAT's full
-- tests (sat-prep-tests). Mocks of the other exams stay on the device: their
-- counts come from the visit counts (mock_completed). Staff accounts are
-- left out unless p_include_own. Aggregates only.
create or replace function public.admin_learning_stats(p_from date, p_to date, p_include_own boolean default false)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  out jsonb;
begin
  perform public.admin_require();
  perform public.admin_check_range(p_from, p_to);
  with prog as (
    select p.user_id, p.key, p.value from public.progress p
     where (coalesce(p_include_own, false) or not exists (select 1 from public.staff s where s.user_id = p.user_id))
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

-- Accounts: sign-ups per day by method, deletions, unfinished sign-ups
-- deleted the same day (account_daily), and the accounts now (staff
-- left out unless p_include_own): students, held (account_held()), not
-- finished (no birth year yet), active in the last 30 days.
create or replace function public.admin_account_stats(p_from date, p_to date, p_include_own boolean default false)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  out jsonb;
begin
  perform public.admin_require();
  perform public.admin_check_range(p_from, p_to);
  with a as (select * from public.account_daily d where d.day between p_from and p_to),
  pr as (
    select p.* from public.profiles p
     where coalesce(p_include_own, false) or not exists (select 1 from public.staff s where s.user_id = p.id)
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
      'staff', (select count(*) from public.staff))
  ) into out;
  return out;
end $$;

-- Content: reported problems by status (reports and items), by reason,
-- reports per day in the range, the open items with the most reports, and
-- the exam build queue when its table exists (the exam-builder migration):
-- requests by status and the most requested exams still in the queue.
create or replace function public.admin_content_stats(p_from date, p_to date)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  out jsonb;
  queue jsonb := null;
begin
  perform public.admin_require();
  perform public.admin_check_range(p_from, p_to);
  if to_regclass('public.exam_build_requests') is not null then
    execute $q$
      select jsonb_build_object(
        'by_status', coalesce((select jsonb_object_agg(status, n) from (select status, count(*)::int as n from public.exam_build_requests group by status) x), '{}'::jsonb),
        'requests', (select coalesce(sum(request_count), 0) from public.exam_build_requests where status not in ('rejected', 'live')),
        'top', coalesce((select jsonb_agg(jsonb_build_object('name', display_name, 'status', status, 'requests', request_count, 'since', created_at::date) order by request_count desc, created_at)
                           from (select display_name, status, request_count, created_at from public.exam_build_requests
                                  where status not in ('rejected', 'live') order by request_count desc, created_at limit 20) t), '[]'::jsonb))
    $q$ into queue;
  end if;
  with g as (
    select item_id,
           case when bool_or(status = 'open') then 'open' when bool_or(status = 'triaged') then 'triaged' else 'fixed' end as st,
           count(*) as n, count(*) filter (where status = 'open') as n_open
      from public.content_reports group by item_id
  )
  select jsonb_build_object(
    'reports', jsonb_build_object(
      'open', (select count(*) from public.content_reports where status = 'open'),
      'triaged', (select count(*) from public.content_reports where status = 'triaged'),
      'fixed', (select count(*) from public.content_reports where status = 'fixed')),
    'items', jsonb_build_object(
      'open', (select count(*) from g where st = 'open'),
      'triaged', (select count(*) from g where st = 'triaged'),
      'fixed', (select count(*) from g where st = 'fixed')),
    'reasons', coalesce((select jsonb_object_agg(reason, n) from (select reason, count(*) as n from public.content_reports where status <> 'fixed' group by reason) x), '{}'::jsonb),
    'days', (select jsonb_agg(jsonb_build_object('day', d.d::date,
                'reports', (select count(*) from public.content_reports c where (c.created_at at time zone 'Asia/Kolkata')::date = d.d::date)) order by d.d)
               from generate_series(p_from::timestamp, p_to::timestamp, interval '1 day') d(d)),
    'top_open', coalesce((select jsonb_agg(jsonb_build_object('item', item_id, 'open', n_open, 'reports', n) order by n_open desc, item_id)
                            from (select * from g where st = 'open' order by n_open desc, item_id limit 10) t), '[]'::jsonb),
    'build_queue', queue
  ) into out;
  return out;
end $$;

-- Money for [p_from, p_to]: the cost ledger (entries, totals by month and
-- category), revenue from payments the server verified (payments.status
-- 'paid', recorded by record_payment() after checking the amount with
-- Razorpay; INR only), and cost per sign-up and per active learner.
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
  select coalesce(sum(n), 0) into v_signups from public.account_daily where day between p_from and p_to and metric like 'signup_%';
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

-- The owner adds a cost (the dashboard's "Add a cost" form). Returns its id.
create or replace function public.admin_add_cost(p_day date, p_category text, p_amount_inr numeric, p_source text default '', p_note text default '')
returns bigint language plpgsql security definer set search_path = '' as $$
declare
  new_id bigint;
  v_source text := btrim(coalesce(p_source, ''));
  v_note text := btrim(coalesce(p_note, ''));
begin
  perform public.admin_require();
  if p_day is null or p_day < public.ist_today() - 800 or p_day > public.ist_today() + 31 then raise exception 'invalid day' using errcode = '22023'; end if;
  if p_category is null or p_category not in ('ai', 'ads', 'hosting', 'email', 'domain', 'other') then raise exception 'invalid category' using errcode = '22023'; end if;
  if p_amount_inr is null or p_amount_inr <= 0 or p_amount_inr > 100000000 or round(p_amount_inr, 2) <> p_amount_inr then
    raise exception 'invalid amount' using errcode = '22023';
  end if;
  if char_length(v_source) > 80 or char_length(v_note) > 300 then raise exception 'invalid text: source 80, note 300 characters at most' using errcode = '22023'; end if;
  insert into public.cost_entries (day, category, amount_inr, source, note, created_by)
  values (p_day, p_category, p_amount_inr, v_source, v_note, auth.uid())
  returning id into new_id;
  return new_id;
end $$;

-- The owner removes a cost entered by mistake. Returns how many went (0 or 1).
create or replace function public.admin_delete_cost(p_id bigint)
returns integer language plpgsql security definer set search_path = '' as $$
declare
  n int;
begin
  perform public.admin_require();
  delete from public.cost_entries where id = p_id;
  get diagnostics n = row_count;
  return n;
end $$;

-- ── Row Level Security and grants ────────────────────────────

alter table public.site_events enable row level security;
alter table public.site_event_limits enable row level security;
alter table public.site_daily enable row level security;
alter table public.site_rollup_days enable row level security;
alter table public.account_daily enable row level security;
alter table public.cost_entries enable row level security;
-- No policy and no grant: only the service role and the functions above touch them.
revoke all on public.site_events, public.site_event_limits, public.site_daily, public.site_rollup_days,
              public.account_daily, public.cost_entries from anon, authenticated;

revoke execute on function public.ist_today() from public, anon, authenticated;
revoke execute on function public.site_clean(text, text, int) from public, anon, authenticated;
revoke execute on function public.site_jnum(jsonb, numeric) from public, anon, authenticated;
revoke execute on function public.site_day(text) from public, anon, authenticated;
revoke execute on function public.track_event(jsonb) from public, anon, authenticated;
revoke execute on function public.site_rollup_rows(date, date, boolean) from public, anon, authenticated;
revoke execute on function public.site_rows(date, date) from public, anon, authenticated;
revoke execute on function public.site_stats_maintain() from public, anon, authenticated;
revoke execute on function public.count_signup() from public, anon, authenticated;
revoke execute on function public.count_account_deleted() from public, anon, authenticated;
revoke execute on function public.admin_check_range(date, date) from public, anon, authenticated;
revoke execute on function public.admin_aal_ok() from public, anon, authenticated;
revoke execute on function public.admin_require() from public, anon, authenticated;
grant execute on function public.track_event(jsonb) to service_role;
grant execute on function public.site_stats_maintain() to service_role;

revoke execute on function public.admin_traffic_stats(date, date, boolean) from public, anon;
revoke execute on function public.admin_learning_stats(date, date, boolean) from public, anon;
revoke execute on function public.admin_account_stats(date, date, boolean) from public, anon;
revoke execute on function public.admin_content_stats(date, date) from public, anon;
revoke execute on function public.admin_money_stats(date, date, boolean) from public, anon;
revoke execute on function public.admin_add_cost(date, text, numeric, text, text) from public, anon;
revoke execute on function public.admin_delete_cost(bigint) from public, anon;
grant execute on function public.admin_traffic_stats(date, date, boolean) to authenticated;
grant execute on function public.admin_learning_stats(date, date, boolean) to authenticated;
grant execute on function public.admin_account_stats(date, date, boolean) to authenticated;
grant execute on function public.admin_content_stats(date, date) to authenticated;
grant execute on function public.admin_money_stats(date, date, boolean) to authenticated;
grant execute on function public.admin_add_cost(date, text, numeric, text, text) to authenticated;
grant execute on function public.admin_delete_cost(bigint) to authenticated;

-- Daily at 03:50 UTC (09:20 in India, the India day before is over), after
-- the other retention jobs (20261012000003_schedule.sql, 20261116000002).
select cron.schedule('examstdy-site-stats', '50 3 * * *', $cron$ select public.site_stats_maintain(); $cron$);
