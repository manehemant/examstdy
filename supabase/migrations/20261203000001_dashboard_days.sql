-- The owner's dashboard, version 2 (admin.html Traffic tab, owner 2026-11-20:
-- "easy to understand", like the InstantJyotish traffic insights). Runs after
-- 20261119000001_site_stats.sql (site_rows(), admin_require(),
-- admin_check_range()) and 20261123000001_acquisition.sql (admin_require()
-- failing closed). Nothing new is collected or stored: one read-only function
-- over the counts that are already there.
--
-- admin_traffic_days(from, to, include_own, dim, key): per India day of
-- [from, to], from the same rows as admin_traffic_stats() (site_rows():
-- rolled-up days from site_daily, the others live from site_events):
--   visits           page loads that landed on the site (all visitors, counts)
--   page_views       page views (all visitors, counts)
--   exams_picked     exam_picked counts (all visitors)
--   practice_starts  first_question counts (all visitors: once per page load)
--   free_limit       free_limit_reached counts (all visitors)
--   signups          adult tabs that finished a sign-up
-- and with one filter (dim 'source', 'campaign' or 'device' and its key, as
-- admin_traffic_stats() lists them under top): f_visits, the page loads that
-- landed with that source, campaign tag or device, and f_signups, the adult
-- tabs that arrived that way and finished a sign-up. Practice starts can't be
-- split that way (a bare count carries no link to how its page load arrived),
-- so the filter has no practice column. Our own admin browsers' rows are left
-- out unless include_own. Admin role, two-step session if set up; aggregates
-- only: no row about a person, no session id.
--
-- Reverting:
--   drop function if exists public.admin_traffic_days(date, date, boolean, text, text);

create or replace function public.admin_traffic_days(p_from date, p_to date, p_include_own boolean default false,
                                                     p_dim text default null, p_key text default null)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  out jsonb;
begin
  perform public.admin_require();
  perform public.admin_check_range(p_from, p_to);
  if p_dim is not null and (p_dim not in ('source', 'campaign', 'device') or p_key is null or char_length(p_key) > 200) then
    raise exception 'invalid filter' using errcode = '22023';
  end if;
  with r as (select * from public.site_rows(p_from, p_to) a where coalesce(p_include_own, false) or not a.own)
  select jsonb_build_object(
    'range', jsonb_build_object('from', p_from, 'to', p_to, 'days', p_to - p_from + 1),
    'include_own', coalesce(p_include_own, false),
    'filter', case when p_dim is null then null else jsonb_build_object('dim', p_dim, 'key', p_key) end,
    'days', (select jsonb_agg(jsonb_build_object(
                'day', g.d::date,
                'visits', coalesce((select sum(sessions) from r where r.day = g.d and metric = 'views'), 0),
                'page_views', coalesce((select sum(events) from r where r.day = g.d and metric = 'views'), 0),
                'exams_picked', coalesce((select sum(events) from r where r.day = g.d and metric = 'funnel' and key = 'exam_picked'), 0),
                'practice_starts', coalesce((select sum(events) from r where r.day = g.d and metric = 'funnel' and key = 'first_question'), 0),
                'free_limit', coalesce((select sum(events) from r where r.day = g.d and metric = 'funnel' and key = 'free_limit_reached'), 0),
                'signups', coalesce((select sum(sessions) from r where r.day = g.d and metric = 'funnel' and key = 'signup_completed'), 0),
                'f_visits', case when p_dim is null then null else
                              coalesce((select sum(events) from r where r.day = g.d and metric = p_dim and key = p_key), 0) end,
                'f_signups', case when p_dim is null then null else
                              coalesce((select sum(value) from r where r.day = g.d and metric = p_dim and key = p_key), 0) end
              ) order by g.d) from generate_series(p_from::timestamp, p_to::timestamp, interval '1 day') g(d))
  ) into out;
  return out;
end $$;

revoke execute on function public.admin_traffic_days(date, date, boolean, text, text) from public, anon;
grant execute on function public.admin_traffic_days(date, date, boolean, text, text) to authenticated;
