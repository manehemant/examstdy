-- The admin page's "Deploys" tab: the review queue the deployer agent
-- (.claude/agents/examstdy-deployer.md) files into when a release is blocked
-- or needs the owner, and the owner resolves or dismisses with a note.
-- Runs after 20261130000001.
--
--   ops_issues  one row per issue: kind (deploy-blocked, owner-action, info),
--               the release and commit it is about, a title, a body (markdown
--               source, shown as plain text: the page never renders it as
--               HTML), the options the agent sees (a JSON array of short
--               strings), its recommendation, and the owner's decision
--               (status open, resolved or dismissed; who, when, a note).
--               Nothing about a learner: release notes only.
--
-- Who does what:
--   * Filing: only the Edge Function "ops-issue" (service role), which checks
--     the deployer's shared secret (OPS_ISSUE_TOKEN, a function secret);
--     ops_issue_file(p) validates every field again and keeps the rate limit
--     (20 an hour, 100 a day, across all callers). The same open issue (kind,
--     release, commit, title) filed again returns the existing row's id.
--   * Reading: staff (admin role, two-step session if set up: admin_session_ok)
--     through the policy below or admin_list_ops_issues(); nobody else.
--   * Deciding: admin_resolve_ops_issue(id, status, note) only (admin_require).
--     No client writes the table directly.
--
-- Retention: resolved and dismissed issues 400 days after the decision; open
-- ones stay until decided.
--
-- Reverting (back to 20261130000001):
--   select cron.unschedule('examstdy-ops-issues-retention');
--   drop function if exists public.ops_issue_file(jsonb), public.admin_list_ops_issues(int),
--     public.admin_resolve_ops_issue(bigint, text, text), public.purge_ops_issues(), public.ops_issue_json(public.ops_issues);
--   drop table if exists public.ops_issues;

-- ── Table ────────────────────────────────────────────────────

create table if not exists public.ops_issues (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('deploy-blocked', 'owner-action', 'info')),
  release text check (release ~ '^[A-Za-z0-9][A-Za-z0-9._/-]{0,79}$'),
  commit text check (commit ~ '^[0-9a-f]{7,40}$'),
  title text not null check (char_length(title) between 3 and 200 and title !~ '[\r\n]'),
  body_md text not null default '' check (char_length(body_md) <= 20000),
  options jsonb not null default '[]'::jsonb check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) <= 10),
  recommendation text check (char_length(recommendation) <= 2000),
  status text not null default 'open' check (status in ('open', 'resolved', 'dismissed')),
  resolved_by uuid references auth.users (id) on delete set null,
  resolved_at timestamptz,
  owner_note text check (char_length(owner_note) <= 2000),
  check ((status = 'open') = (resolved_at is null))
);
create index if not exists ops_issues_status_created on public.ops_issues (status, created_at desc);

alter table public.ops_issues enable row level security;
revoke all on public.ops_issues from anon, authenticated;
-- Staff read (the Deploys tab may also read through the function below).
grant select on public.ops_issues to authenticated;
drop policy if exists ops_issues_staff_read on public.ops_issues;
create policy ops_issues_staff_read on public.ops_issues for select to authenticated using (public.admin_session_ok());

-- ── Functions ────────────────────────────────────────────────

create or replace function public.ops_issue_json(v public.ops_issues)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object('id', v.id, 'created_at', v.created_at, 'kind', v.kind, 'release', v.release, 'commit', v.commit,
    'title', v.title, 'body_md', v.body_md, 'options', v.options, 'recommendation', v.recommendation, 'status', v.status,
    'resolved_at', v.resolved_at, 'owner_note', v.owner_note, 'resolved_by_me', v.resolved_by is not null and v.resolved_by = auth.uid())
$$;

-- File an issue (the ops-issue Edge Function, service role). p: { kind, release?,
-- commit?, title, body_md?, options?, recommendation? }. Returns { id, duplicate }.
create or replace function public.ops_issue_file(p jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_kind text := p ->> 'kind';
  v_release text := nullif(btrim(coalesce(p ->> 'release', '')), '');
  v_commit text := nullif(lower(btrim(coalesce(p ->> 'commit', ''))), '');
  v_title text := btrim(regexp_replace(coalesce(p ->> 'title', ''), '\s+', ' ', 'g'));
  v_body text := coalesce(p ->> 'body_md', '');
  v_rec text := nullif(btrim(coalesce(p ->> 'recommendation', '')), '');
  v_opts jsonb := coalesce(p -> 'options', '[]'::jsonb);
  v_opt jsonb;
  v_id bigint;
begin
  if p is null or jsonb_typeof(p) <> 'object' then raise exception 'invalid issue' using errcode = '22023'; end if;
  if v_kind is null or v_kind not in ('deploy-blocked', 'owner-action', 'info') then raise exception 'invalid kind' using errcode = '22023'; end if;
  if char_length(v_title) not between 3 and 200 then raise exception 'invalid title: 3 to 200 characters' using errcode = '22023'; end if;
  if v_release is not null and v_release !~ '^[A-Za-z0-9][A-Za-z0-9._/-]{0,79}$' then raise exception 'invalid release' using errcode = '22023'; end if;
  if v_commit is not null and v_commit !~ '^[0-9a-f]{7,40}$' then raise exception 'invalid commit' using errcode = '22023'; end if;
  if char_length(v_body) > 20000 then raise exception 'invalid body: 20000 characters at most' using errcode = '22023'; end if;
  if v_rec is not null and char_length(v_rec) > 2000 then raise exception 'invalid recommendation: 2000 characters at most' using errcode = '22023'; end if;
  if jsonb_typeof(v_opts) <> 'array' or jsonb_array_length(v_opts) > 10 then raise exception 'invalid options: an array of at most 10' using errcode = '22023'; end if;
  for v_opt in select * from jsonb_array_elements(v_opts) loop
    if jsonb_typeof(v_opt) <> 'string' or char_length(v_opt #>> '{}') not between 1 and 300 then
      raise exception 'invalid options: each a string of 1 to 300 characters' using errcode = '22023';
    end if;
  end loop;
  -- One filer at a time, so the limits and the duplicate check hold under parallel calls.
  perform pg_advisory_xact_lock(hashtext('examstdy.ops_issue_file'));
  select id into v_id from public.ops_issues
   where status = 'open' and kind = v_kind and title = v_title
     and release is not distinct from v_release and commit is not distinct from v_commit
   order by id limit 1;
  if v_id is not null then return jsonb_build_object('id', v_id, 'duplicate', true); end if;
  if (select count(*) from public.ops_issues where created_at > now() - interval '1 hour') >= 20
     or (select count(*) from public.ops_issues where created_at > now() - interval '1 day') >= 100 then
    raise exception 'rate_limited' using errcode = '54000';
  end if;
  insert into public.ops_issues (kind, release, commit, title, body_md, options, recommendation)
  values (v_kind, v_release, v_commit, v_title, v_body, v_opts, v_rec)
  returning id into v_id;
  return jsonb_build_object('id', v_id, 'duplicate', false);
end $$;

-- The Deploys tab: { open: [...] (oldest first), closed: [...] (the latest
-- p_limit decided, newest first), counts }. Admin role, two-step if set up.
create or replace function public.admin_list_ops_issues(p_limit int default 50)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  n int := least(greatest(coalesce(p_limit, 50), 1), 200);
begin
  perform public.admin_require();
  return jsonb_build_object(
    'open', coalesce((select jsonb_agg(public.ops_issue_json(i) order by i.created_at, i.id) from public.ops_issues i where i.status = 'open'), '[]'::jsonb),
    'closed', coalesce((select jsonb_agg(public.ops_issue_json(c) order by c.resolved_at desc, c.id desc)
                          from (select * from public.ops_issues where status <> 'open' order by resolved_at desc, id desc limit n) c), '[]'::jsonb),
    'counts', jsonb_build_object(
      'open', (select count(*) from public.ops_issues where status = 'open'),
      'blocked', (select count(*) from public.ops_issues where status = 'open' and kind = 'deploy-blocked'),
      'decided_7d', (select count(*) from public.ops_issues where status <> 'open' and resolved_at > now() - interval '7 days')));
end $$;

-- Resolve or dismiss an open issue, with an optional note (2000 characters).
create or replace function public.admin_resolve_ops_issue(p_id bigint, p_status text, p_note text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v public.ops_issues;
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
begin
  perform public.admin_require();
  if p_status is null or p_status not in ('resolved', 'dismissed') then raise exception 'invalid status' using errcode = '22023'; end if;
  if v_note is not null and char_length(v_note) > 2000 then raise exception 'invalid note: 2000 characters at most' using errcode = '22023'; end if;
  select * into v from public.ops_issues where id = p_id for update;
  if not found then raise exception 'no such issue' using errcode = '22023'; end if;
  if v.status <> 'open' then raise exception 'issue is %: nothing to decide', v.status using errcode = '22023'; end if;
  update public.ops_issues set status = p_status, resolved_by = auth.uid(), resolved_at = now(), owner_note = v_note
   where id = p_id returning * into v;
  return public.ops_issue_json(v);
end $$;

create or replace function public.purge_ops_issues()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  delete from public.ops_issues where status <> 'open' and resolved_at < now() - interval '400 days';
  get diagnostics n = row_count;
  return jsonb_build_object('ops_issues', n);
end $$;

-- ── Grants ───────────────────────────────────────────────────

revoke execute on function public.ops_issue_json(public.ops_issues) from public, anon, authenticated;
revoke execute on function public.ops_issue_file(jsonb) from public, anon, authenticated;
revoke execute on function public.purge_ops_issues() from public, anon, authenticated;
grant execute on function public.ops_issue_file(jsonb), public.purge_ops_issues() to service_role;
revoke execute on function public.admin_list_ops_issues(int) from public, anon;
revoke execute on function public.admin_resolve_ops_issue(bigint, text, text) from public, anon;
grant execute on function public.admin_list_ops_issues(int), public.admin_resolve_ops_issue(bigint, text, text) to authenticated;

-- Daily at 04:15 UTC, after the other retention jobs.
select cron.schedule('examstdy-ops-issues-retention', '15 4 * * *', $cron$ select public.purge_ops_issues(); $cron$);
