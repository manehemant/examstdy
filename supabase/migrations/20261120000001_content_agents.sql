-- The content agents on Render (workers/: owner-approved design 2026-11-18,
-- memory "render-content-agents"). Runs after 20261119000001_site_stats.sql
-- (it uses ist_today(), admin_require(), cost_entries and site_rows()), and
-- after 20261118000004_exam_builder.sql when that is there.
--
-- Four Render cron jobs (workers/render.yaml) write here with the service
-- role; the owner reads and decides in the admin dashboard's Approvals tab
-- (admin.html#approvals) through the admin_* functions below. Agents never
-- approve: a batch can become 'approved' only inside admin_decide_batch(),
-- run by an account with the admin role (and a two-step session when two-step
-- sign-in is set up: admin_require()). A trigger refuses every other way to
-- 'approved', the service role's direct updates included.
--
--   content_priorities  the nightly ranked work list (job "prioritise"): one row
--                       per candidate (a chapter of a bank, or a new exam from
--                       the request queue), its score and the parts of it, and a
--                       one-line rationale. Aggregates only: no row about a person.
--   content_batches     one row per batch the "build" job made: the batch as a
--                       git patch (format-patch text, at most 5 MB) with its
--                       SHA-256 and the phase-4c commit it was made on, the
--                       summary, up to 5 sample items, the checkers' verdicts,
--                       the blind solver's agreement, cost, and the owner's
--                       decision (approve, or reject with a note the next build
--                       passes to the author). The build job never pushes:
--                       only "publish" (no AI, the only job with a GitHub write
--                       token) applies the approved patch, after checking its
--                       hash, onto production and onto phase-4c separately.
--                       What the owner reviewed is frozen: the patch, its hash,
--                       the base, the item IDs, the samples and the batch's
--                       identity can't change once the row exists.
--   agent_runs          one row per job run: job, start, end, status, cost in
--                       USD (the Agent SDK's estimate), tokens, a short summary.
--                       The daily cap (DAILY_BUDGET_USD) is checked against the
--                       sum of today's (India day) runs.
--   agent_locks         leases: one "publish" at a time; "build" waits for
--                       "prioritise" (the nightly lease).
--   agent_reservations  the daily cap, enforced in the database: before each
--                       agent step a job reserves the step's maximum; the
--                       reservation is refused when today's spend plus every
--                       open reservation plus this one would pass the cap, and
--                       settled to the actual cost afterwards. A job that dies
--                       leaves its reservation counted at the maximum.
--
-- Service-role functions (workers/src/db.ts):
--   agent_priority_signals(days)   traffic per exam (site_rows), open reports per
--                                  item (counts and reasons only, never a comment),
--                                  the exam request queue, and practice accuracy per
--                                  pack and chapter from synced progress
--                                  (xp.<pack>.practice chapters: n answered, c right),
--                                  only for chapters with at least 5 learners, staff
--                                  left out
--   agent_spend(day)               the day's AI spend: settled reservations at their
--                                  cost, open ones at their maximum (dry runs with
--                                  real Claude count too: they cost money)
--   agent_reserve(run, max, cap) / agent_settle(id, cost)   the cap, atomically
--   agent_sync_cost(day, usd_inr)  the day's AI spend as one cost_entries row
--                                  (category ai, source "Anthropic (content agents)"),
--                                  inserted, updated or removed: the Money tab shows it
--   agent_try_lock / agent_unlock  the publish lease
--   agent_batch_transition(...)    a batch's status change by the jobs, only along
--                                  the jobs' own edges (never to approved or rejected)
--   purge_content_agents()         retention (daily, pg_cron)
-- Admin functions (admin.html, Approvals tab): admin_list_batches(),
-- admin_get_batch(id), admin_decide_batch(id, decision, note, display_name).
--
-- Retention: priorities 60 days; agent runs 400 days (the Money tab's months);
-- published, rejected and failed batches 400 days after they were decided (the
-- batch's branch stays in git); a batch nobody decided expires after 30 days
-- (status 'expired'; the next build may redo the chapter); locks when they lapse.
--
-- Reverting (back to 20261119000001):
--   select cron.unschedule('examstdy-content-agents-retention');
--   drop function if exists public.agent_priority_signals(int), public.agent_spend(date), public.agent_sync_cost(date, numeric),
--     public.agent_try_lock(text, text, int), public.agent_unlock(text, text), public.agent_batch_transition(uuid, text, text, jsonb),
--     public.purge_content_agents(), public.admin_list_batches(int), public.admin_get_batch(uuid),
--     public.agent_reserve(bigint, numeric, numeric), public.agent_settle(bigint, numeric),
--     public.admin_decide_batch(uuid, text, text, text), public.content_batches_guard(), public.agent_batch_json(public.content_batches, boolean);
--   drop table if exists public.agent_reservations, public.agent_locks, public.agent_runs, public.content_batches, public.content_priorities;
--   delete from public.cost_entries where category = 'ai' and source = 'Anthropic (content agents)';   -- optional

-- ── Tables ───────────────────────────────────────────────────

create table if not exists public.agent_runs (
  id bigint generated always as identity primary key,
  job text not null check (job in ('prioritise', 'build', 'digest', 'publish')),
  day date not null default public.ist_today(),
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  status text not null default 'running' check (status in ('running', 'ok', 'failed', 'skipped', 'budget')),
  dry_run boolean not null default false,
  cost_usd numeric(10, 4) not null default 0 check (cost_usd >= 0 and cost_usd < 100000),
  budget_usd numeric(10, 2) check (budget_usd is null or budget_usd >= 0),
  input_tokens bigint not null default 0 check (input_tokens >= 0),
  output_tokens bigint not null default 0 check (output_tokens >= 0),
  cache_read_tokens bigint not null default 0 check (cache_read_tokens >= 0),
  cache_write_tokens bigint not null default 0 check (cache_write_tokens >= 0),
  model text check (model is null or char_length(model) <= 80),
  summary text not null default '' check (char_length(summary) <= 4000),
  log_url text check (log_url is null or char_length(log_url) <= 500)
);
create index if not exists agent_runs_day on public.agent_runs (day);
create index if not exists agent_runs_job on public.agent_runs (job, started_at desc);

create table if not exists public.content_priorities (
  id bigint generated always as identity primary key,
  run_id bigint references public.agent_runs (id) on delete set null,
  day date not null default public.ist_today(),
  rank int not null check (rank between 1 and 1000),
  kind text not null check (kind in ('chapter', 'new-exam')),
  bank text check (bank is null or bank ~ '^[a-z][a-z0-9-]{0,19}$'),
  chapter text check (chapter is null or chapter ~ '^[a-z][a-z0-9-]{0,19}\.[a-z0-9][a-z0-9.-]{0,80}$'),
  packs text[] not null default '{}',
  exam_request_id uuid,
  score numeric(10, 4) not null check (score >= 0),
  parts jsonb not null default '{}'::jsonb,
  rationale text not null default '' check (char_length(rationale) <= 300),
  status text not null default 'open' check (status in ('open', 'taken', 'done', 'skipped')),
  created_at timestamptz not null default now(),
  constraint content_priorities_kind check ((kind = 'chapter' and bank is not null and chapter is not null) or (kind = 'new-exam' and exam_request_id is not null))
);
create index if not exists content_priorities_day on public.content_priorities (day, rank);

create table if not exists public.content_batches (
  id uuid primary key default gen_random_uuid(),
  run_id bigint references public.agent_runs (id) on delete set null,
  priority_id bigint references public.content_priorities (id) on delete set null,
  created_at timestamptz not null default now(),
  kind text not null check (kind in ('chapter', 'new-exam')),
  bank text check (bank is null or bank ~ '^[a-z][a-z0-9-]{0,19}$'),
  chapter text check (chapter is null or char_length(chapter) <= 100),
  pack_id text check (pack_id is null or pack_id ~ '^[a-z0-9][a-z0-9-]{0,31}$'),
  exam_request_id uuid,
  -- A label for the batch (no git branch is pushed: the patch below is the batch).
  branch text not null unique check (branch ~ '^content/[0-9]{4}-[0-9]{2}-[0-9]{2}-[a-z0-9][a-z0-9.-]{0,90}$'),
  base_sha text not null check (base_sha ~ '^[0-9a-f]{40}$'),
  patch text not null check (char_length(patch) between 1 and 5000000),
  patch_sha256 text not null check (patch_sha256 ~ '^[0-9a-f]{64}$'),
  status text not null default 'pending_approval'
    check (status in ('pending_approval', 'approved', 'rejected', 'publishing', 'published', 'failed', 'expired')),
  -- { items_added, item_ids, chapters, banks, packs, excluded: [{ id, reason }], report_items, fix_rounds, new_pack }
  summary jsonb not null default '{}'::jsonb check (pg_column_size(summary) <= 200000),
  -- up to 5: [{ id, qtype, stem, options, key, explanation }]
  samples jsonb not null default '[]'::jsonb check (jsonb_typeof(samples) = 'array' and jsonb_array_length(samples) <= 5 and pg_column_size(samples) <= 100000),
  -- { solver, quality, copyright, factcheck, validator, build }
  verdicts jsonb not null default '{}'::jsonb check (pg_column_size(verdicts) <= 50000),
  solver_agreement numeric(5, 4) check (solver_agreement is null or solver_agreement between 0 and 1),
  cost_usd numeric(10, 4) not null default 0 check (cost_usd >= 0),
  tokens jsonb not null default '{}'::jsonb,
  log_url text check (log_url is null or char_length(log_url) <= 500),
  -- The owner's decision (admin_decide_batch only).
  decided_by uuid references auth.users (id) on delete set null,
  decided_at timestamptz,
  decision_note text check (decision_note is null or char_length(decision_note) between 1 and 1000),
  display_name text check (display_name is null or char_length(display_name) between 2 and 80),
  note_used_at timestamptz,        -- a rejection note handed to the next build's author
  -- Publishing (the "publish" job).
  publish_started_at timestamptz,
  published_at timestamptz,
  published_commit text check (published_commit is null or published_commit ~ '^[0-9a-f]{40}$'),
  phase4c_commit text check (phase4c_commit is null or phase4c_commit ~ '^[0-9a-f]{40}$'),
  fail_reason text check (fail_reason is null or char_length(fail_reason) <= 2000),
  updated_at timestamptz not null default now(),
  constraint content_batches_decided check (status in ('pending_approval', 'expired') or decided_at is not null or status = 'failed'),
  constraint content_batches_rejected_note check (status <> 'rejected' or decision_note is not null)
);
create index if not exists content_batches_status on public.content_batches (status, created_at);
create index if not exists content_batches_chapter on public.content_batches (bank, chapter);

create table if not exists public.agent_locks (
  name text primary key check (name ~ '^[a-z][a-z0-9-]{0,40}$'),
  holder text not null check (char_length(holder) between 1 and 100),
  expires_at timestamptz not null
);

create table if not exists public.agent_reservations (
  id bigint generated always as identity primary key,
  run_id bigint references public.agent_runs (id) on delete set null,
  day date not null default public.ist_today(),
  max_usd numeric(10, 4) not null check (max_usd > 0 and max_usd <= 1000),
  cost_usd numeric(10, 4) check (cost_usd is null or cost_usd >= 0),
  created_at timestamptz not null default now(),
  settled_at timestamptz
);
create index if not exists agent_reservations_day on public.agent_reservations (day);

alter table public.agent_runs enable row level security;
alter table public.content_priorities enable row level security;
alter table public.content_batches enable row level security;
alter table public.agent_locks enable row level security;
alter table public.agent_reservations enable row level security;
-- No policy and no grant: only the service role (the jobs) and the functions
-- below touch them.
revoke all on public.agent_runs, public.content_priorities, public.content_batches, public.agent_locks, public.agent_reservations from anon, authenticated;

-- ── The decision guard ───────────────────────────────────────

-- A batch is created waiting for the owner, and only admin_decide_batch()
-- (which sets examstdy.batch_decider for its own transaction) may move it to
-- approved or rejected. The jobs' service role can't: PostgREST exposes no
-- way to set that setting. Everyone else moves a batch only along the jobs'
-- edges (approved -> publishing -> published | failed, pending -> expired),
-- and decision fields stay as the owner left them.
-- Security definer only so the hash check can use pgcrypto (extensions schema).
create or replace function public.content_batches_guard()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  by_admin boolean := coalesce(current_setting('examstdy.batch_decider', true), '') = 'admin';
begin
  if tg_op = 'INSERT' then
    if new.status <> 'pending_approval' or new.decided_by is not null or new.decided_at is not null or new.decision_note is not null or new.display_name is not null then
      raise exception 'a batch starts as pending_approval, undecided' using errcode = '42501';
    end if;
    if encode(extensions.digest(convert_to(new.patch, 'UTF8'), 'sha256'), 'hex') <> new.patch_sha256 then
      raise exception 'patch_sha256 does not match the patch' using errcode = '22023';
    end if;
    return new;
  end if;
  -- What the owner reviews is frozen from the start, for everyone (the admin too).
  if new.patch is distinct from old.patch or new.patch_sha256 is distinct from old.patch_sha256 or new.base_sha is distinct from old.base_sha
     or new.branch is distinct from old.branch or new.samples is distinct from old.samples or new.kind is distinct from old.kind
     or new.bank is distinct from old.bank or new.chapter is distinct from old.chapter or new.pack_id is distinct from old.pack_id
     or new.exam_request_id is distinct from old.exam_request_id or new.created_at is distinct from old.created_at
     or (new.summary -> 'item_ids') is distinct from (old.summary -> 'item_ids') or (new.summary -> 'report_items') is distinct from (old.summary -> 'report_items')
     or (new.summary -> 'files') is distinct from (old.summary -> 'files') or (new.summary -> 'pack_json') is distinct from (old.summary -> 'pack_json') then
    raise exception 'a batch''s patch, hash, base, items and samples are frozen' using errcode = '42501';
  end if;
  if new.status in ('approved', 'rejected') and new.status is distinct from old.status and not by_admin then
    raise exception 'only the admin decides a batch (admin_decide_batch)' using errcode = '42501';
  end if;
  -- The jobs move a batch only along their own edges, so nothing reaches
  -- publishing or published without the owner's approval first.
  if not by_admin and new.status is distinct from old.status
     and not ((old.status = 'approved' and new.status = 'publishing') or (old.status = 'publishing' and new.status in ('published', 'failed'))
              or (old.status = 'pending_approval' and new.status = 'expired')) then
    raise exception 'invalid batch transition % -> %', old.status, new.status using errcode = '42501';
  end if;
  if not by_admin and (new.decided_by is distinct from old.decided_by or new.decided_at is distinct from old.decided_at
                       or new.decision_note is distinct from old.decision_note or new.display_name is distinct from old.display_name) then
    raise exception 'decision fields are set by admin_decide_batch only' using errcode = '42501';
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists content_batches_guard on public.content_batches;
create trigger content_batches_guard before insert or update on public.content_batches
  for each row execute function public.content_batches_guard();

-- ── Service-role functions (the jobs) ────────────────────────

-- The inputs of the nightly scoring, aggregates only (workers/src/scoring.ts):
--   exam_traffic  per exam: page views and exam picks (all visitors, counts)
--                 and adult tabs over the last p_days India days, our own left out
--   open_reports  per item: open reports, how many say the answer is wrong, its
--                 packs (never a comment, never who sent it)
--   requests      the exam request queue: id, name, status, count
--   struggle      per pack and chapter: learners, questions answered, answered
--                 right (the chapters record of xp.<pack>.practice, synced by
--                 signed-in students); only chapters with 5 or more learners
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
       and not exists (select 1 from public.staff s where s.user_id = p.user_id)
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

-- The AI spend of an India day, in USD: settled reservations at their cost,
-- open ones (a step running, or a job that died) at their maximum.
create or replace function public.agent_spend(p_day date default null)
returns numeric language sql stable security definer set search_path = '' as $$
  select coalesce(sum(coalesce(cost_usd, max_usd)), 0) from public.agent_reservations where day = coalesce(p_day, public.ist_today())
$$;

-- Reserve one agent step's maximum before it starts. Returns the reservation
-- id, or null when today's spend (agent_spend, open reservations at their
-- maximum) plus p_max would pass p_cap. One reservation at a time per day
-- (an advisory lock), so two jobs can't both squeeze under the cap.
create or replace function public.agent_reserve(p_run bigint, p_max numeric, p_cap numeric)
returns bigint language plpgsql security definer set search_path = '' as $$
declare
  v_id bigint;
begin
  if p_max is null or p_max <= 0 or p_max > 1000 or p_cap is null or p_cap < 0 then raise exception 'invalid reservation' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtext('agent_reserve:' || public.ist_today()::text));
  if public.agent_spend(public.ist_today()) + p_max > p_cap then return null; end if;
  insert into public.agent_reservations (run_id, max_usd) values (p_run, p_max) returning id into v_id;
  return v_id;
end $$;

-- Settle a reservation to the step's actual cost (once; at most its maximum
-- is not enforced: an overshoot past maxBudgetUsd is recorded as spent).
create or replace function public.agent_settle(p_id bigint, p_cost numeric)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  n int;
begin
  if p_cost is null or p_cost < 0 or p_cost > 100000 then raise exception 'invalid cost' using errcode = '22023'; end if;
  update public.agent_reservations set cost_usd = p_cost, settled_at = now() where id = p_id and settled_at is null;
  get diagnostics n = row_count;
  return n = 1;
end $$;

-- The day's AI spend as one cost-ledger row in rupees (category ai, source
-- "Anthropic (content agents)"): inserted, updated, or removed when it is 0.
-- Returns the row's amount in rupees (0 when there is none).
create or replace function public.agent_sync_cost(p_day date, p_usd_inr numeric)
returns numeric language plpgsql security definer set search_path = '' as $$
declare
  usd numeric := public.agent_spend(p_day);
  inr numeric;
  v_id bigint;
  src constant text := 'Anthropic (content agents)';
begin
  if p_day is null or p_usd_inr is null or p_usd_inr <= 0 or p_usd_inr > 1000 then raise exception 'invalid day or rate' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtext('agent_sync_cost:' || p_day::text));
  inr := round(usd * p_usd_inr, 2);
  select id into v_id from public.cost_entries where day = p_day and category = 'ai' and source = src order by id limit 1;
  if inr <= 0 then
    delete from public.cost_entries where day = p_day and category = 'ai' and source = src;
    return 0;
  end if;
  if v_id is null then
    insert into public.cost_entries (day, category, amount_inr, source, note)
    values (p_day, 'ai', inr, src, 'USD ' || round(usd, 2)::text || ' at ' || p_usd_inr::text || ' INR/USD (Agent SDK estimate, updated by the jobs)');
  else
    update public.cost_entries set amount_inr = inr,
           note = 'USD ' || round(usd, 2)::text || ' at ' || p_usd_inr::text || ' INR/USD (Agent SDK estimate, updated by the jobs)'
     where id = v_id;
    delete from public.cost_entries where day = p_day and category = 'ai' and source = src and id <> v_id;
  end if;
  return inr;
end $$;

-- A lease: true when p_holder now holds p_name until p_ttl seconds from now
-- (free, lapsed, or already its own).
create or replace function public.agent_try_lock(p_name text, p_holder text, p_ttl int)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  n int;
begin
  if p_ttl is null or p_ttl < 10 or p_ttl > 86400 then raise exception 'invalid ttl' using errcode = '22023'; end if;
  insert into public.agent_locks (name, holder, expires_at) values (p_name, p_holder, now() + make_interval(secs => p_ttl))
  on conflict (name) do update set holder = excluded.holder, expires_at = excluded.expires_at
   where public.agent_locks.expires_at < now() or public.agent_locks.holder = excluded.holder;
  get diagnostics n = row_count;
  return n = 1;
end $$;

create or replace function public.agent_unlock(p_name text, p_holder text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  n int;
begin
  delete from public.agent_locks where name = p_name and holder = p_holder;
  get diagnostics n = row_count;
  return n = 1;
end $$;

-- The jobs' status changes (compare and set: only when the batch is still
-- p_from). Allowed: approved -> publishing; publishing -> published | failed;
-- pending_approval -> expired. p_patch may set published_commit,
-- phase4c_commit, fail_reason, note_used_at, summary (merged; item_ids,
-- report_items, files and pack_json stay frozen), log_url. Returns the row, or
-- null when the batch had moved on.
create or replace function public.agent_batch_transition(p_id uuid, p_from text, p_to text, p_patch jsonb default '{}'::jsonb)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v public.content_batches;
  x jsonb := coalesce(p_patch, '{}'::jsonb);
begin
  if not ((p_from = 'approved' and p_to = 'publishing') or (p_from = 'publishing' and p_to in ('published', 'failed'))
          or (p_from = 'pending_approval' and p_to = 'expired') or (p_from = p_to and p_from in ('rejected', 'published'))) then
    raise exception 'invalid batch transition % -> %', p_from, p_to using errcode = '22023';
  end if;
  update public.content_batches b
     set status = p_to,
         publish_started_at = case when p_to = 'publishing' then now() else b.publish_started_at end,
         published_at = case when p_to = 'published' and b.published_at is null then now() else b.published_at end,
         published_commit = coalesce(x ->> 'published_commit', b.published_commit),
         phase4c_commit = coalesce(x ->> 'phase4c_commit', b.phase4c_commit),
         fail_reason = case when p_to = 'failed' then left(coalesce(x ->> 'fail_reason', 'failed'), 2000) when p_to = 'publishing' then null else b.fail_reason end,
         note_used_at = case when x ? 'note_used_at' then (x ->> 'note_used_at')::timestamptz else b.note_used_at end,
         summary = case when jsonb_typeof(x -> 'summary') = 'object' then b.summary || ((x -> 'summary') - 'item_ids' - 'report_items' - 'files' - 'pack_json') else b.summary end,
         log_url = coalesce(x ->> 'log_url', b.log_url)
   where b.id = p_id and b.status = p_from
  returning * into v;
  if not found then return null; end if;
  return to_jsonb(v);
end $$;

-- Retention (daily, pg_cron below).
create or replace function public.purge_content_agents()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  n_pri int; n_runs int; n_batches int; n_expired int;
begin
  update public.content_batches set status = 'expired' where status = 'pending_approval' and created_at < now() - interval '30 days';
  get diagnostics n_expired = row_count;
  delete from public.content_priorities where created_at < now() - interval '60 days';
  get diagnostics n_pri = row_count;
  delete from public.content_batches
   where status in ('published', 'rejected', 'failed', 'expired') and coalesce(decided_at, created_at) < now() - interval '400 days';
  get diagnostics n_batches = row_count;
  delete from public.agent_runs where started_at < now() - interval '400 days';
  get diagnostics n_runs = row_count;
  delete from public.agent_locks where expires_at < now() - interval '1 day';
  delete from public.agent_reservations where created_at < now() - interval '400 days';
  return jsonb_build_object('priorities', n_pri, 'runs', n_runs, 'batches', n_batches, 'expired', n_expired);
end $$;

-- ── Admin functions (admin.html, Approvals tab) ──────────────
-- Each refuses anyone without the admin role, and a session without two-step
-- sign-in when the account has it set up (admin_require(), 20261119000001).

-- A batch as the dashboard shows it (p_full: with samples and verdicts).
create or replace function public.agent_batch_json(b public.content_batches, p_full boolean)
returns jsonb language sql stable set search_path = '' as $$
  select jsonb_build_object(
    'id', b.id, 'created_at', b.created_at, 'kind', b.kind, 'bank', b.bank, 'chapter', b.chapter, 'pack_id', b.pack_id,
    'branch', b.branch, 'base_sha', b.base_sha, 'patch_sha256', b.patch_sha256, 'patch_bytes', octet_length(b.patch), 'status', b.status, 'summary', b.summary, 'solver_agreement', b.solver_agreement,
    'cost_usd', b.cost_usd, 'tokens', b.tokens, 'log_url', b.log_url,
    'decided_at', b.decided_at, 'decision_note', b.decision_note, 'display_name', b.display_name,
    'published_at', b.published_at, 'published_commit', b.published_commit, 'phase4c_commit', b.phase4c_commit, 'fail_reason', b.fail_reason,
    'verdicts', case when p_full then b.verdicts else jsonb_build_object(
        'solver', b.verdicts -> 'solver' -> 'verdict', 'quality', b.verdicts -> 'quality' -> 'verdict',
        'copyright', b.verdicts -> 'copyright' -> 'verdict', 'factcheck', b.verdicts -> 'factcheck' -> 'verdict') end,
    'samples', case when p_full then b.samples else '[]'::jsonb end)
$$;

-- Pending batches (newest first, with samples and verdicts), recent history,
-- and today's spend against the cap the last job ran with.
create or replace function public.admin_list_batches(p_limit int default 30)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  lim int := greatest(1, least(coalesce(p_limit, 30), 200));
begin
  perform public.admin_require();
  return jsonb_build_object(
    'pending', coalesce((select jsonb_agg(public.agent_batch_json(b, true) order by b.created_at desc)
                           from public.content_batches b where b.status in ('pending_approval', 'approved', 'publishing')), '[]'::jsonb),
    'history', coalesce((select jsonb_agg(public.agent_batch_json(h, false) order by coalesce(h.published_at, h.decided_at, h.created_at) desc)
                           from (select * from public.content_batches where status in ('published', 'rejected', 'failed', 'expired')
                                  order by coalesce(published_at, decided_at, created_at) desc limit lim) h), '[]'::jsonb),
    'spend', jsonb_build_object(
      'today_usd', public.agent_spend(public.ist_today()),
      'yesterday_usd', public.agent_spend(public.ist_today() - 1),
      'cap_usd', (select budget_usd from public.agent_runs where budget_usd is not null order by started_at desc limit 1),
      'day', public.ist_today()),
    'runs', coalesce((select jsonb_agg(jsonb_build_object('job', r.job, 'started_at', r.started_at, 'finished_at', r.finished_at, 'status', r.status,
                                                         'cost_usd', r.cost_usd, 'summary', left(r.summary, 300)) order by r.started_at desc)
                        from (select * from public.agent_runs where not dry_run order by started_at desc limit 12) r), '[]'::jsonb));
end $$;

create or replace function public.admin_get_batch(p_id uuid)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v public.content_batches;
begin
  perform public.admin_require();
  select * into v from public.content_batches where id = p_id;
  if not found then raise exception 'no such batch' using errcode = '22023'; end if;
  return public.agent_batch_json(v, true);
end $$;

-- The owner's decision. 'approve' (a waiting or failed batch; a new exam's
-- batch needs the name to show for the exam, p_display_name) or 'reject'
-- (a waiting or failed batch; needs a note for the next build's author).
-- Returns the batch.
create or replace function public.admin_decide_batch(p_id uuid, p_decision text, p_note text default null, p_display_name text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v public.content_batches;
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
  v_name text := nullif(btrim(regexp_replace(coalesce(p_display_name, ''), '\s+', ' ', 'g')), '');
begin
  perform public.admin_require();
  if p_decision is null or p_decision not in ('approve', 'reject') then raise exception 'invalid decision' using errcode = '22023'; end if;
  select * into v from public.content_batches where id = p_id for update;
  if not found then raise exception 'no such batch' using errcode = '22023'; end if;
  if v.status not in ('pending_approval', 'failed') then raise exception 'batch is %: nothing to decide', v.status using errcode = '22023'; end if;
  if v_note is not null and char_length(v_note) > 1000 then raise exception 'invalid note: 1000 characters at most' using errcode = '22023'; end if;
  if p_decision = 'reject' and v_note is null then raise exception 'invalid: a rejection needs a note for the author' using errcode = '22023'; end if;
  if p_decision = 'approve' and v.kind = 'new-exam' and (v_name is null or char_length(v_name) not between 2 and 80 or v_name ~ '[<>@]') then
    raise exception 'invalid: a new exam needs the name to show (2 to 80 characters)' using errcode = '22023';
  end if;
  perform set_config('examstdy.batch_decider', 'admin', true);
  update public.content_batches
     set status = case when p_decision = 'approve' then 'approved' else 'rejected' end,
         decided_by = auth.uid(), decided_at = now(),
         decision_note = v_note,
         display_name = case when p_decision = 'approve' and v.kind = 'new-exam' then v_name else display_name end,
         fail_reason = null
   where id = p_id
  returning * into v;
  perform set_config('examstdy.batch_decider', '', true);
  return public.agent_batch_json(v, true);
end $$;

-- ── Grants ───────────────────────────────────────────────────

revoke execute on function public.content_batches_guard() from public, anon, authenticated;
revoke execute on function public.agent_priority_signals(int) from public, anon, authenticated;
revoke execute on function public.agent_spend(date) from public, anon, authenticated;
revoke execute on function public.agent_sync_cost(date, numeric) from public, anon, authenticated;
revoke execute on function public.agent_try_lock(text, text, int) from public, anon, authenticated;
revoke execute on function public.agent_unlock(text, text) from public, anon, authenticated;
revoke execute on function public.agent_batch_transition(uuid, text, text, jsonb) from public, anon, authenticated;
revoke execute on function public.purge_content_agents() from public, anon, authenticated;
revoke execute on function public.agent_batch_json(public.content_batches, boolean) from public, anon, authenticated;
revoke execute on function public.agent_reserve(bigint, numeric, numeric) from public, anon, authenticated;
revoke execute on function public.agent_settle(bigint, numeric) from public, anon, authenticated;
grant execute on function public.agent_reserve(bigint, numeric, numeric), public.agent_settle(bigint, numeric) to service_role;
grant execute on function public.agent_priority_signals(int), public.agent_spend(date), public.agent_sync_cost(date, numeric),
  public.agent_try_lock(text, text, int), public.agent_unlock(text, text), public.agent_batch_transition(uuid, text, text, jsonb),
  public.purge_content_agents() to service_role;

revoke execute on function public.admin_list_batches(int) from public, anon;
revoke execute on function public.admin_get_batch(uuid) from public, anon;
revoke execute on function public.admin_decide_batch(uuid, text, text, text) from public, anon;
grant execute on function public.admin_list_batches(int) to authenticated;
grant execute on function public.admin_get_batch(uuid) to authenticated;
grant execute on function public.admin_decide_batch(uuid, text, text, text) to authenticated;

-- Daily at 04:00 UTC (09:30 in India), after the other retention jobs.
select cron.schedule('examstdy-content-agents-retention', '0 4 * * *', $cron$ select public.purge_content_agents(); $cron$);
