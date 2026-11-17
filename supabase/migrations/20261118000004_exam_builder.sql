-- The on-demand exam builder, phase 1 (owner decision 2026-11-17: no vote UI).
-- Runs after 20261118000003_purge_unfinished_signups.sql.
--
-- A search with no match offers "Request <exam>" (core/workspace.js). The
-- request is the exam's name; a signed-in adult may also tick "Email me ...
-- when it's ready", which links their account to that request until the
-- email goes (or 180 days pass). ExamStdy's content agents build the exam;
-- the owner approves it before it goes live. Checking that a name is a real
-- public exam is phase 2: here every request waits as 'queued' until the
-- owner (service role) moves it on with set_exam_build_status().
--
--   exam_build_requests  one row per exam name (normalized, unique), with its
--                        status, a count and, once live, the pack it became
--                        and its curated name (live_name, set by the owner:
--                        the "ready" email never shows a visitor's raw text).
--                        Nothing about who asked. A rejected request is
--                        deleted 30 days after it was rejected, one still
--                        queued 180 days after it was made (with its waiters).
--   exam_build_waiters   (request, account) for the adults who asked to be
--                        emailed. Deleted with the account (on delete
--                        cascade), once the email is sent, or 180 days after
--                        it was made (purge_exam_build_waiters(), called
--                        every hour by the "daily-report" Edge Function).
--   exam_build_rate      requests per caller and day (at most 5): the
--                        account's ID, and a keyed one-way code of the
--                        caller's IP address whose key changes every day
--                        (exam_build_salt). Kept 2 days.
--
-- Functions:
--   request_exam_build(name, notify)  anon and signed in: count the request;
--                                     add a waiter only for an adult account
--                                     that isn't held (exam_build_adult)
--   my_exam_requests()                signed in: the caller's waiting requests
--                                     and their statuses (Settings)
--   stop_exam_request(id)             signed in: no email for that one
--   list_exam_build_queue()           service role: the queue for the owner
--   set_exam_build_status(...)        service role: move a request on
--   exam_build_due(), exam_build_claim(request, user)
--                                     service role: the hourly "ready" emails
--                                     (supabase/functions/_shared/exam-build-mail.ts)
--   purge_exam_build_waiters()        service role: the retention above (waiters,
--                                     old requests, rate counts, IP keys)
--
-- The earlier exam-request counter (exam_requests and request_exam(),
-- 20261116000001 and 20261116000003) is migrated into exam_build_requests:
-- its counts are copied (names the new rules refuse are dropped: they could
-- never be built), request_exam() becomes a wrapper for pages cached before
-- this release (a name-only request), and exam_requests is dropped.
--
-- Reverting (back to 20261118000003): take the exam-build calls out of
-- daily-report, run request_exam() from 20261116000003 and the exam_requests
-- table from 20261116000001 again (the counts can be copied back from
-- exam_build_requests first), then
--   drop function if exists public.request_exam_build(text, boolean), public.my_exam_requests(), public.stop_exam_request(uuid),
--     public.list_exam_build_queue(), public.set_exam_build_status(uuid, text, text, text, text), public.exam_build_due(int),
--     public.exam_build_claim(uuid, uuid), public.purge_exam_build_waiters(), public.exam_build_clean(text),
--     public.exam_build_adult(uuid), public.exam_build_caller_ip();
--   drop table if exists public.exam_build_waiters, public.exam_build_rate, public.exam_build_salt, public.exam_build_requests;

-- ── Tables ───────────────────────────────────────────────────

create table if not exists public.exam_build_requests (
  id uuid primary key default gen_random_uuid(),
  name_norm text not null unique check (char_length(name_norm) between 2 and 80),
  display_name text not null check (char_length(display_name) between 2 and 80),
  status text not null default 'queued' check (status in ('queued', 'checking', 'rejected', 'building', 'review', 'live')),
  request_count int not null default 1 check (request_count between 1 and 1000000),
  pack_id text check (pack_id is null or pack_id ~ '^[a-z0-9][a-z0-9-]{0,31}$'),
  reason text check (reason is null or char_length(reason) between 1 and 500),
  live_name text check (live_name is null or char_length(live_name) between 2 and 80),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  status_at timestamptz not null default now(),   -- when the status last changed (set_exam_build_status)
  constraint exam_build_live_has_pack check (status <> 'live' or (pack_id is not null and live_name is not null)),
  constraint exam_build_rejected_has_reason check (status <> 'rejected' or reason is not null)
);

create table if not exists public.exam_build_waiters (
  request_id uuid not null references public.exam_build_requests (id) on delete cascade,
  user_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  notified_at timestamptz,
  primary key (request_id, user_id)
);
create index if not exists exam_build_waiters_user on public.exam_build_waiters (user_id);
create index if not exists exam_build_waiters_created on public.exam_build_waiters (created_at);

create table if not exists public.exam_build_rate (
  caller text not null check (caller ~ '^(u:[0-9a-f-]{36}|ip:[0-9a-f]{64}|anon)$'),
  day date not null,
  n int not null default 0,
  primary key (caller, day)
);

-- The day's key for the IP code: a new random one each day, deleted after two,
-- so an old code can't be matched to an address again.
create table if not exists public.exam_build_salt (
  day date primary key,
  salt text not null
);

alter table public.exam_build_requests enable row level security;
alter table public.exam_build_waiters enable row level security;
alter table public.exam_build_rate enable row level security;
alter table public.exam_build_salt enable row level security;
revoke all on public.exam_build_requests, public.exam_build_waiters, public.exam_build_rate, public.exam_build_salt from anon, authenticated;
-- No policy and no grant on any of them: read and written only through the
-- functions below (and by the service role).

-- ── Helpers ──────────────────────────────────────────────────

-- The name as it is kept (display_name), or null if it can't be one: spaces
-- squeezed, the joiners some Marathi spellings use dropped, 2 to 80
-- characters of letters (Latin, accented Latin, Devanagari), digits, spaces
-- and & ( ) - . with at least one letter; nothing that looks like contact
-- details (as request_exam() refused: a web address, 6 or more digits; "@"
-- and ":" aren't allowed at all), and nothing that looks like a message
-- about a person (EXAM_SEARCH.requestProblem has the same words: a title
-- such as Mr or Mrs, "my name", "call me", phone, WhatsApp, email and the
-- like). Names are free text all the same, so old requests are deleted too
-- (purge_exam_build_waiters). name_norm is its lower case.
create or replace function public.exam_build_clean(p_name text)
returns text language plpgsql immutable set search_path = '' as $$
declare
  v text := normalize(coalesce(p_name, ''), NFC);
begin
  v := btrim(regexp_replace(regexp_replace(v, '[‌‍]', '', 'g'), '\s+', ' ', 'g'));
  if char_length(v) < 2 or char_length(v) > 80 then return null; end if;
  if v !~ '^[A-Za-z0-9À-ɏऀ-ॿ &().\-]+$' then return null; end if;
  if v !~ '[A-Za-zÀ-ɏऀ-ॿ]' then return null; end if;
  if v ~* '(^|[^a-z])www\.' or v ~* '[a-z0-9]\.(com|in|org|net|co|io|edu|gov)(\.|\s|$)' then return null; end if;
  if char_length(regexp_replace(v, '[^0-9]', '', 'g')) >= 6 then return null; end if;
  if lower(v) ~ '(^|[^a-z])(mr|mrs|miss|shri|smt|my name|i am|call me|call|contact|phone|mobile|whatsapp|telegram|instagram|insta|email|e-mail|gmail|yahoo|hotmail|address)([^a-z]|$)' then return null; end if;
  return v;
end $$;

-- An account that may be emailed: a student (not a parent or a child
-- profile) with a birth year of 18 or over (is_minor_year, the rule of
-- consent.js), a finished profile that may sync, and not held
-- (account_held(), 20261118000002). With minor accounts switched on again
-- this still excludes every under-18: the email is for adults only.
create or replace function public.exam_build_adult(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select p_user is not null
     and exists (select 1 from public.profiles
                  where id = p_user and role = 'student' and birth_year is not null and not public.is_minor_year(birth_year)
                    and consent_status in ('not_required', 'confirmed'))
     and not public.account_held(p_user)
$$;

-- The caller's IP address as a keyed one-way code (HMAC-SHA256 with the
-- day's key), or null when the request carries none (PostgREST passes the
-- request's headers in request.headers).
create or replace function public.exam_build_caller_ip()
returns text language plpgsql volatile security definer set search_path = '' as $$
declare
  h jsonb;
  ip text;
  s text;
begin
  begin
    h := nullif(current_setting('request.headers', true), '')::jsonb;
  exception when others then
    h := null;
  end;
  if h is null then return null; end if;
  ip := btrim(coalesce(nullif(h->>'cf-connecting-ip', ''), nullif(split_part(coalesce(h->>'x-forwarded-for', ''), ',', 1), ''), nullif(h->>'x-real-ip', ''), ''));
  if ip = '' or char_length(ip) > 64 then return null; end if;
  insert into public.exam_build_salt (day, salt) values (current_date, encode(extensions.gen_random_bytes(32), 'hex'))
  on conflict (day) do nothing;
  select salt into s from public.exam_build_salt where day = current_date;
  return encode(extensions.hmac(ip, s, 'sha256'), 'hex');
end $$;

-- ── Requests ─────────────────────────────────────────────────

-- Answers { state: 'ok', status, notify } (notify: a waiter was added or was
-- there already), { state: 'invalid' } or { state: 'limited' } (5 requests
-- today from this account or this IP address, or the 2,000 names are taken).
-- A caller with neither an account nor an IP address shares one 'anon'
-- allowance of 200 a day. p_notify adds a waiter only for an adult account
-- (exam_build_adult) and never for a rejected request; otherwise it is
-- ignored, silently: the request still counts.
create or replace function public.request_exam_build(p_name text, p_notify boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_name text := public.exam_build_clean(p_name);
  v_uid uuid := auth.uid();
  v_ip text;
  v_callers text[];
  v_cap int := 5;
  v_req public.exam_build_requests;
  v_notify boolean := false;
begin
  if v_name is null then return jsonb_build_object('state', 'invalid'); end if;
  v_ip := public.exam_build_caller_ip();
  v_callers := array_remove(array[case when v_uid is not null then 'u:' || v_uid::text end, case when v_ip is not null then 'ip:' || v_ip end], null);
  if cardinality(v_callers) = 0 then v_callers := array['anon']; v_cap := 200; end if;
  if exists (select 1 from public.exam_build_rate where caller = any(v_callers) and day = current_date and n >= v_cap) then
    return jsonb_build_object('state', 'limited');
  end if;
  if not exists (select 1 from public.exam_build_requests where name_norm = lower(v_name))
     and (select count(*) from public.exam_build_requests) >= 2000 then
    return jsonb_build_object('state', 'limited');
  end if;
  insert into public.exam_build_rate (caller, day, n) select c, current_date, 1 from unnest(v_callers) c
  on conflict (caller, day) do update set n = public.exam_build_rate.n + 1;
  insert into public.exam_build_requests (name_norm, display_name) values (lower(v_name), v_name)
  on conflict (name_norm) do update set request_count = least(public.exam_build_requests.request_count + 1, 1000000), updated_at = now()
  returning * into v_req;
  if coalesce(p_notify, false) and v_req.status <> 'rejected' and public.exam_build_adult(v_uid) then
    insert into public.exam_build_waiters (request_id, user_id) values (v_req.id, v_uid) on conflict do nothing;
    v_notify := true;
  end if;
  return jsonb_build_object('state', 'ok', 'status', v_req.status, 'notify', v_notify);
end $$;

-- The earlier counter, for pages cached before this release: a name-only
-- request. Raises on a name it can't keep, as before.
create or replace function public.request_exam(p_name text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  r jsonb := public.request_exam_build(p_name, false);
begin
  if r->>'state' = 'invalid' then raise exception 'invalid exam name' using errcode = '22023'; end if;
  return r->>'state' = 'ok';
end $$;

-- The caller's waiting requests (Settings, "Exams you asked for"): newest
-- first, with their statuses; the name as requested until it is live, then
-- its curated name; the reason only for a rejected one, the pack only for a
-- live one.
create or replace function public.my_exam_requests()
returns table (id uuid, name text, status text, reason text, pack_id text, requested_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select r.id, case when r.status = 'live' then r.live_name else r.display_name end, r.status,
         case when r.status = 'rejected' then r.reason end,
         case when r.status = 'live' then r.pack_id end,
         w.created_at
    from public.exam_build_waiters w join public.exam_build_requests r on r.id = w.request_id
   where w.user_id = auth.uid() and w.notified_at is null
   order by w.created_at desc, r.display_name
$$;

-- "Stop emails for this": removes the caller's waiter. True if there was one.
create or replace function public.stop_exam_request(p_request uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'not signed in' using errcode = '42501'; end if;
  delete from public.exam_build_waiters where request_id = p_request and user_id = auth.uid();
  return found;
end $$;

-- ── The owner's queue (service role) ─────────────────────────

create or replace function public.list_exam_build_queue()
returns table (id uuid, name_norm text, display_name text, status text, request_count int, waiters int,
               pack_id text, live_name text, reason text, created_at timestamptz, updated_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select r.id, r.name_norm, r.display_name, r.status, r.request_count,
         (select count(*)::int from public.exam_build_waiters w where w.request_id = r.id and w.notified_at is null),
         r.pack_id, r.live_name, r.reason, r.created_at, r.updated_at
    from public.exam_build_requests r
   order by array_position(array['review', 'building', 'checking', 'queued', 'live', 'rejected'], r.status), r.request_count desc, r.created_at
$$;

-- Moves a request on. 'live' needs the pack it became (its id in
-- packs/registry.js: the email links to its path) and the name to show for
-- it (p_display_name: curated by the owner, never the visitor's text; the
-- "ready" email's subject and body use it); 'rejected' needs a reason
-- (shown to those waiting, in Settings). Raises on anything else.
create or replace function public.set_exam_build_status(p_id uuid, p_status text, p_pack_id text default null, p_reason text default null, p_display_name text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v public.exam_build_requests;
  v_reason text := nullif(btrim(coalesce(p_reason, '')), '');
  v_name text := nullif(btrim(regexp_replace(coalesce(p_display_name, ''), '\s+', ' ', 'g')), '');
begin
  if p_status is null or p_status not in ('queued', 'checking', 'rejected', 'building', 'review', 'live') then
    raise exception 'invalid status' using errcode = '22023';
  end if;
  if p_status = 'live' and (p_pack_id is null or p_pack_id !~ '^[a-z0-9][a-z0-9-]{0,31}$') then
    raise exception 'live needs a pack id' using errcode = '22023';
  end if;
  if p_status = 'live' and (v_name is null or char_length(v_name) not between 2 and 80) then
    raise exception 'live needs a display name' using errcode = '22023';
  end if;
  if p_status = 'rejected' and v_reason is null then raise exception 'rejected needs a reason' using errcode = '22023'; end if;
  update public.exam_build_requests
     set status = p_status,
         pack_id = case when p_status = 'live' then p_pack_id else coalesce(p_pack_id, pack_id) end,
         live_name = case when p_status = 'live' then v_name else coalesce(v_name, live_name) end,
         reason = case when p_status = 'rejected' then left(v_reason, 500) else null end,
         status_at = case when status is distinct from p_status then now() else status_at end,
         updated_at = now()
   where id = p_id
  returning * into v;
  if not found then raise exception 'no such request' using errcode = '22023'; end if;
  return to_jsonb(v);
end $$;

-- ── The "ready" emails (service role; _shared/exam-build-mail.ts) ──

-- Waiters of live requests still to be emailed (display_name: the curated
-- live_name, never the visitor's text): never emailed, or claimed
-- over an hour ago by a run that didn't finish. Only accounts that may be
-- emailed (exam_build_adult): a held or under-18 account never is.
create or replace function public.exam_build_due(p_limit int default 200)
returns table (request_id uuid, user_id uuid, display_name text, pack_id text)
language sql stable security definer set search_path = '' as $$
  select w.request_id, w.user_id, r.live_name, r.pack_id
    from public.exam_build_waiters w join public.exam_build_requests r on r.id = w.request_id
   where r.status = 'live' and r.pack_id is not null
     and (w.notified_at is null or w.notified_at < now() - interval '1 hour')
     and public.exam_build_adult(w.user_id)
   order by w.created_at
   limit greatest(1, least(coalesce(p_limit, 200), 1000))
$$;

-- Claims one email before it is sent (sets notified_at), so two runs at once
-- never send it twice. True if this run has it.
create or replace function public.exam_build_claim(p_request uuid, p_user uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  update public.exam_build_waiters set notified_at = now()
   where request_id = p_request and user_id = p_user
     and (notified_at is null or notified_at < now() - interval '1 hour');
  return found;
end $$;

-- Retention: a waiter goes 180 days after it was made (also one whose email
-- was claimed over a day ago and never confirmed); a rejected request 30
-- days after it was rejected, and one still queued (never acted on) 180
-- days after it was made, with their waiters (on delete cascade); rate
-- counts and the IP code's keys after 2 days. Returns how many waiters went.
create or replace function public.purge_exam_build_waiters()
returns int language plpgsql security definer set search_path = '' as $$
declare
  n int;
begin
  delete from public.exam_build_waiters
   where created_at < now() - interval '180 days' or notified_at < now() - interval '1 day';
  get diagnostics n = row_count;
  delete from public.exam_build_requests
   where (status = 'rejected' and status_at < now() - interval '30 days')
      or (status = 'queued' and created_at < now() - interval '180 days');
  delete from public.exam_build_rate where day < current_date - 1;
  delete from public.exam_build_salt where day < current_date - 1;
  return n;
end $$;

-- ── The earlier counter's names ──────────────────────────────

do $$
begin
  if to_regclass('public.exam_requests') is not null then
    insert into public.exam_build_requests (name_norm, display_name, request_count, created_at, updated_at)
    select lower(c), c, least(sum(e.requests), 1000000)::int, min(e.first_at), max(e.last_at)
      from public.exam_requests e cross join lateral (select public.exam_build_clean(e.name) c) x
     where c is not null
     group by c
    on conflict (name_norm) do update
      set request_count = least(public.exam_build_requests.request_count + excluded.request_count, 1000000);
    drop table public.exam_requests;
  end if;
end $$;

-- ── Grants ───────────────────────────────────────────────────

revoke execute on function public.exam_build_clean(text) from public, anon, authenticated;
revoke execute on function public.exam_build_adult(uuid) from public, anon, authenticated;
revoke execute on function public.exam_build_caller_ip() from public, anon, authenticated;
revoke execute on function public.request_exam_build(text, boolean) from public;
revoke execute on function public.request_exam(text) from public;
revoke execute on function public.my_exam_requests() from public, anon;
revoke execute on function public.stop_exam_request(uuid) from public, anon;
revoke execute on function public.list_exam_build_queue() from public, anon, authenticated;
revoke execute on function public.set_exam_build_status(uuid, text, text, text, text) from public, anon, authenticated;
revoke execute on function public.exam_build_due(int) from public, anon, authenticated;
revoke execute on function public.exam_build_claim(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.purge_exam_build_waiters() from public, anon, authenticated;
grant execute on function public.request_exam_build(text, boolean) to anon, authenticated;
grant execute on function public.request_exam(text) to anon, authenticated;
grant execute on function public.my_exam_requests() to authenticated;
grant execute on function public.stop_exam_request(uuid) to authenticated;
grant execute on function public.exam_build_clean(text), public.exam_build_adult(uuid), public.list_exam_build_queue(),
  public.set_exam_build_status(uuid, text, text, text, text), public.exam_build_due(int), public.exam_build_claim(uuid, uuid),
  public.purge_exam_build_waiters() to service_role;
