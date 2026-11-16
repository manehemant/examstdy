-- Platform P8 (ops/backlog.md "Platform completion"): "Report a problem" on
-- every question, and the admin content-status page (admin.html). Runs after
-- the earlier migrations (see ../README.md). What it stores:
--   * content_reports: one row per report a signed-in student sends from a
--     question (core/report.js): the item's ID and revision, the exam pack,
--     the reason (one of five), an optional comment of at most 500 characters,
--     the app's version and when. user_id is the account that sent it (the
--     column's default, auth.uid(); RLS checks it): it is there so the limits
--     below work and so the report goes when the account is deleted. Students
--     can insert their own reports and read none back; only the admin role
--     reads reports, and never user_id (no column grant includes it).
--   * staff: who has the admin role. No grant and no policy: the owner adds
--     their own account in the SQL editor (service role; see ../README.md).
--   * Limits (content_report_limit()): 20 reports a day per account, 3 a day
--     for one item; refused while the account waits for a parent (can_sync()),
--     like save_progress(). core/report.js and the mock backend apply the same.
--   * Retention (purge_content_reports(), daily): a fixed item's reports 90
--     days after it was marked fixed; every report after 12 months.
-- A demo deployment never reaches this table: its reports stay in the browser.

-- ── Who has the admin role ───────────────────────────────────

create table if not exists public.staff (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'admin' check (role in ('admin')),
  created_at timestamptz not null default now()
);

-- The signed-in account has the admin role. Security definer: it reads staff,
-- which no client can; it says only yes or no about the caller.
create or replace function public.is_content_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.staff where user_id = auth.uid() and role = 'admin')
$$;

-- ── Reports ──────────────────────────────────────────────────

create table if not exists public.content_reports (
  id bigint generated always as identity primary key,
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  item_id text not null check (item_id ~ '^[a-z0-9][a-z0-9:_-]{1,63}$'),
  item_rev integer not null check (item_rev between 1 and 100000),
  pack text not null check (pack ~ '^[a-z0-9][a-z0-9-]{1,19}$'),
  reason text not null check (reason in ('wrong-answer', 'unclear', 'typo', 'explanation', 'other')),
  comment text not null default '' check (char_length(comment) <= 500),
  app_version text not null check (app_version ~ '^[A-Za-z0-9._-]{1,32}$'),
  created_at timestamptz not null default now(),
  status text not null default 'open' check (status in ('open', 'triaged', 'fixed')),
  status_at timestamptz
);
create index if not exists content_reports_user_day on public.content_reports (user_id, created_at);
create index if not exists content_reports_item on public.content_reports (item_id);

-- Before each insert: the limits, and a new report always starts open, now,
-- as the signed-in account (whatever the insert said).
create or replace function public.content_report_limit()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if new.user_id is distinct from uid then raise exception 'invalid: reports are sent as yourself' using errcode = '42501'; end if;
  if not public.can_sync(uid) then raise exception 'consent_required' using errcode = '42501'; end if;
  -- One insert per account at a time, so two at once can't both pass the count.
  perform pg_advisory_xact_lock(hashtext('content_reports:' || uid::text));
  if (select count(*) from public.content_reports where user_id = uid and created_at > now() - interval '1 day') >= 20 then
    raise exception 'rate_limited: too many reports today' using errcode = '54000';
  end if;
  if (select count(*) from public.content_reports where user_id = uid and item_id = new.item_id and created_at > now() - interval '1 day') >= 3 then
    raise exception 'rate_limited: this item was reported enough today' using errcode = '54000';
  end if;
  new.comment := btrim(coalesce(new.comment, ''));
  new.created_at := now();
  new.status := 'open';
  new.status_at := null;
  return new;
end $$;
drop trigger if exists content_report_limit on public.content_reports;
create trigger content_report_limit before insert on public.content_reports
  for each row execute function public.content_report_limit();

-- ── Admin functions (admin.html) ─────────────────────────────

-- Reports grouped by item, the most recently reported first:
-- [{ item_id, packs, revs, count, open, triaged, fixed, reasons: { reason: n },
--    comments: [{ reason, rev, comment, created_at }], first_at, last_at, status }]
-- status: open while any report is open, else triaged while any is, else fixed.
-- Security invoker: content_reports' RLS applies to it as to any read (a
-- non-admin sees no rows), and it refuses anyone without the admin role.
create or replace function public.admin_content_reports()
returns jsonb language plpgsql stable security invoker set search_path = '' as $$
declare
  out jsonb;
begin
  if not public.is_content_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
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

-- Triage: every report of one item gets the status (open, triaged, fixed).
-- Returns how many changed. Security invoker, like the list: the update
-- policy below lets only the admin role change a report, and only its status.
create or replace function public.admin_set_report_status(p_item text, p_status text)
returns integer language plpgsql security invoker set search_path = '' as $$
declare
  n int;
begin
  if not public.is_content_admin() then raise exception 'not_admin' using errcode = '42501'; end if;
  if p_status is null or p_status not in ('open', 'triaged', 'fixed') then raise exception 'invalid status' using errcode = '22023'; end if;
  update public.content_reports set status = p_status, status_at = now()
   where item_id = p_item and status <> p_status;
  get diagnostics n = row_count;
  return n;
end $$;

-- Retention (daily, below): a fixed item's reports 90 days after the fix,
-- and every report after 12 months.
create or replace function public.purge_content_reports()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  n_fixed int; n_old int;
begin
  delete from public.content_reports where status = 'fixed' and status_at < now() - interval '90 days';
  get diagnostics n_fixed = row_count;
  delete from public.content_reports where created_at < now() - interval '12 months';
  get diagnostics n_old = row_count;
  return jsonb_build_object('fixed', n_fixed, 'expired', n_old);
end $$;

-- ── Row Level Security and grants ────────────────────────────

alter table public.staff enable row level security;
alter table public.content_reports enable row level security;
revoke all on public.staff, public.content_reports from anon, authenticated;
-- staff: no policy and no grant, so only the service role can touch it.

-- A signed-in student inserts their own reports (only these columns; user_id,
-- created_at and status are the defaults and the trigger's). No select for
-- them: an insert sends nothing back (PostgREST return=minimal).
grant insert (item_id, item_rev, pack, reason, comment, app_version) on public.content_reports to authenticated;
drop policy if exists content_reports_insert_own on public.content_reports;
create policy content_reports_insert_own on public.content_reports for insert to authenticated
  with check (user_id = (select auth.uid()));

-- The admin role reads every report, but not who sent it, and changes only the status.
grant select (id, item_id, item_rev, pack, reason, comment, app_version, created_at, status, status_at) on public.content_reports to authenticated;
grant update (status, status_at) on public.content_reports to authenticated;
drop policy if exists content_reports_admin_read on public.content_reports;
create policy content_reports_admin_read on public.content_reports for select to authenticated
  using ((select public.is_content_admin()));
drop policy if exists content_reports_admin_triage on public.content_reports;
create policy content_reports_admin_triage on public.content_reports for update to authenticated
  using ((select public.is_content_admin())) with check ((select public.is_content_admin()));

revoke execute on function public.content_report_limit() from public, anon, authenticated;
revoke execute on function public.purge_content_reports() from public, anon, authenticated;
revoke execute on function public.is_content_admin() from public, anon;
revoke execute on function public.admin_content_reports() from public, anon;
revoke execute on function public.admin_set_report_status(text, text) from public, anon;
grant execute on function public.is_content_admin() to authenticated;
grant execute on function public.admin_content_reports() to authenticated;
grant execute on function public.admin_set_report_status(text, text) to authenticated;
grant execute on function public.purge_content_reports() to service_role;

-- Daily at 03:40 UTC, after run_retention() (20261012000003_schedule.sql).
select cron.schedule('satprep-content-reports-retention', '40 3 * * *', $cron$ select public.purge_content_reports(); $cron$);
