-- The owner's dashboard (admin.html Money tab): Meta ads' 18% GST in every
-- month, however long the cost ledger gets. Runs after
-- 20261119000001_site_stats.sql (cost_entries, admin_require(),
-- admin_check_range()) and 20261203000001_dashboard_days.sql.
--
-- The statement adds 18% GST on ad costs marked "before GST" (the spend from
-- Ads Manager; an invoice total already has it). The page used to find them in
-- admin_money_stats()' entries, which are the newest 500 only, so past 500
-- costs the GST of older months went missing (tester, 2026-11-21). Nothing new
-- is collected or stored: one read-only function over the ledger.
--
-- admin_cost_gst_base(from, to): per month (YYYY-MM, India days as the ledger
-- keeps them) of [from, to], the sum of category 'ads' costs whose source or
-- note says "before GST" (any case, any spacing: the page's own rule,
-- /before\s*gst/i), and the total. Admin role, two-step session if set up;
-- aggregates only (costs are the business's, not anyone's personal data).
--
-- Reverting:
--   drop function if exists public.admin_cost_gst_base(date, date);

create or replace function public.admin_cost_gst_base(p_from date, p_to date)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  out jsonb;
begin
  perform public.admin_require();
  perform public.admin_check_range(p_from, p_to);
  with g as (
    select to_char(c.day, 'YYYY-MM') as month, sum(c.amount_inr) as base
      from public.cost_entries c
     where c.day between p_from and p_to and c.category = 'ads'
       and (coalesce(c.source, '') || ' ' || coalesce(c.note, '')) ~* 'before\s*gst'
     group by 1
  )
  select jsonb_build_object(
    'range', jsonb_build_object('from', p_from, 'to', p_to, 'days', p_to - p_from + 1),
    'months', coalesce((select jsonb_agg(jsonb_build_object('month', g.month, 'ads_before_gst', g.base) order by g.month) from g), '[]'::jsonb),
    'total', (select coalesce(sum(g.base), 0) from g)
  ) into out;
  return out;
end $$;

revoke execute on function public.admin_cost_gst_base(date, date) from public, anon;
grant execute on function public.admin_cost_gst_base(date, date) to authenticated;
