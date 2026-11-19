-- Parent accounts, round 3 fix (tester reports/testing/2026-11-19-minors-picker-r3.md
-- B1): limits that read a count and only then log the attempt let requests
-- sent at the same time all pass. Runs after 20261127000001_parent_pin_reset.sql.
--
--   * "Forgot PIN?": parent_pin_reset_claim() takes a transaction lock per
--     parent and route, counts the hour's attempts including those still
--     'pending', and records a 'pending' attempt before the family function
--     checks the password or sends the email (null when over the limit: 5
--     password tries, 3 links an hour). parent_pin_reset_finish() sets its
--     outcome; parent_pin_reset_apply() and parent_pin_reset_token_add() take
--     the claim and fill it in instead of adding a row.
--   * request_exam_build(): the same lock per caller before its daily count.
--   * Checked and already safe: check_parent_pin(), check_child_pin() and
--     set_parent_pin() lock the PIN row (select ... for update) before counting
--     wrong tries; content_report_limit() takes an advisory lock; the visit
--     counts' limits lock their row; add-child request ids are claimed with
--     an insert (child_add_requests' primary key).
--
-- Reverting: run parent_pin_reset_apply(uuid, text, text, text),
-- parent_pin_reset_token_add(uuid, text) and parent_pin_reset_allowed() from
-- 20261127000001_parent_pin_reset.sql and request_exam_build() from
-- 20261118000004_exam_builder.sql again; then
--   drop function if exists public.parent_pin_reset_claim(uuid, text), public.parent_pin_reset_finish(bigint, text),
--     public.parent_pin_reset_apply(uuid, text, text, text, bigint), public.parent_pin_reset_token_add(uuid, text, bigint);

alter table public.parent_pin_reset_log drop constraint if exists parent_pin_reset_log_outcome_check;
alter table public.parent_pin_reset_log add constraint parent_pin_reset_log_outcome_check
  check (outcome in ('pending', 'ok', 'wrong-password', 'sent', 'invalid', 'pin', 'pin-child', 'rate-limited', 'not-a-parent', 'failed'));

-- The attempts that count against the hour's limit (a pending one too).
create or replace function public.parent_pin_reset_used(p_parent uuid, p_route text)
returns int language sql stable security definer set search_path = '' as $$
  select count(*)::int from public.parent_pin_reset_log
   where parent_id = p_parent and route = p_route and at > now() - interval '1 hour'
     and outcome in ('pending', 'ok', 'wrong-password', 'sent', 'pin', 'pin-child', 'failed')
$$;
create or replace function public.parent_pin_reset_cap(p_route text)
returns int language sql immutable set search_path = '' as $$
  select case p_route when 'password' then 5 when 'email' then 3 else 0 end
$$;

-- As in 20261127000001, counting pending attempts too (a read-only check).
create or replace function public.parent_pin_reset_allowed(p_parent uuid, p_route text)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.minor_accounts_enabled()
     and exists (select 1 from public.profiles where id = p_parent and role = 'parent')
     and public.parent_pin_reset_used(p_parent, p_route) < public.parent_pin_reset_cap(p_route)
$$;

-- Claims one attempt, atomically: the id of a 'pending' log row, or null when
-- over the limit (then a 'rate-limited' row is logged) or not a family parent.
create or replace function public.parent_pin_reset_claim(p_parent uuid, p_route text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare
  v_id bigint;
begin
  if p_route not in ('password', 'email') then return null; end if;
  if not public.minor_accounts_enabled() or not exists (select 1 from public.profiles where id = p_parent and role = 'parent') then return null; end if;
  perform pg_advisory_xact_lock(hashtext('pin_reset:' || p_parent::text || ':' || p_route));
  if public.parent_pin_reset_used(p_parent, p_route) >= public.parent_pin_reset_cap(p_route) then
    insert into public.parent_pin_reset_log (parent_id, route, outcome) values (p_parent, p_route, 'rate-limited');
    return null;
  end if;
  insert into public.parent_pin_reset_log (parent_id, route, outcome) values (p_parent, p_route, 'pending') returning id into v_id;
  return v_id;
end $$;

-- The claimed attempt's outcome (only a pending one changes).
create or replace function public.parent_pin_reset_finish(p_claim bigint, p_outcome text)
returns void language sql security definer set search_path = '' as $$
  update public.parent_pin_reset_log set outcome = p_outcome where id = p_claim and outcome = 'pending'
$$;

drop function if exists public.parent_pin_reset_apply(uuid, text, text, text);
-- As in 20261127000001; with p_claim, the claimed attempt gets the outcome
-- (else a row is added, as for the emailed link's redeem).
create or replace function public.parent_pin_reset_apply(p_parent uuid, p_session text, p_pin text, p_route text, p_claim bigint default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_state text;
begin
  if not public.minor_accounts_enabled() then return jsonb_build_object('state', 'feature-off'); end if;
  if not exists (select 1 from public.profiles where id = p_parent and role = 'parent') then v_state := 'not-a-parent';
  elsif not public.child_pin_ok(p_pin) then v_state := 'pin';
  elsif exists (select 1 from public.child_profiles where parent_id = p_parent and public.pin_matches(p_pin, pin_hash)) then v_state := 'pin-child';
  else
    insert into public.family_pins (parent_id, pin_hash) values (p_parent, extensions.crypt(p_pin, extensions.gen_salt('bf', 10)))
    on conflict (parent_id) do update set pin_hash = excluded.pin_hash, failed_attempts = 0, locked_until = null, updated_at = now();
    if p_session is not null then perform public.family_session_set(p_parent, p_session, true, null); end if;
    v_state := 'ok';
  end if;
  if p_claim is not null then perform public.parent_pin_reset_finish(p_claim, v_state);
  else perform public.parent_pin_reset_log_add(p_parent, p_route, v_state); end if;
  return jsonb_build_object('state', v_state);
end $$;

-- The redeem path calls the apply above without a claim (as before).
create or replace function public.parent_pin_reset_redeem(p_hash text, p_session text, p_caller uuid, p_pin text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  t public.parent_pin_reset_tokens;
  r jsonb;
begin
  if not public.minor_accounts_enabled() then return jsonb_build_object('state', 'feature-off'); end if;
  select * into t from public.parent_pin_reset_tokens where token_hash = p_hash for update;
  if not found or t.used_at is not null or t.expires_at < now() then return jsonb_build_object('state', 'invalid'); end if;
  r := public.parent_pin_reset_apply(t.parent_id, case when p_caller = t.parent_id then p_session end, p_pin, 'link', null);
  if r ->> 'state' = 'ok' then update public.parent_pin_reset_tokens set used_at = now() where token_hash = p_hash; end if;
  return r || jsonb_build_object('parent', t.parent_id);
end $$;

drop function if exists public.parent_pin_reset_token_add(uuid, text);
-- As in 20261127000001; with p_claim, the claimed attempt becomes 'sent'.
create or replace function public.parent_pin_reset_token_add(p_parent uuid, p_hash text, p_claim bigint default null)
returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.parent_pin_reset_tokens where parent_id = p_parent and used_at is null;
  insert into public.parent_pin_reset_tokens (token_hash, parent_id) values (p_hash, p_parent);
  if p_claim is not null then perform public.parent_pin_reset_finish(p_claim, 'sent');
  else perform public.parent_pin_reset_log_add(p_parent, 'email', 'sent'); end if;
end $$;

-- As in 20261118000004, plus a lock per caller before the daily count.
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
  -- One request per caller at a time (in a fixed order, so two can't deadlock),
  -- so requests sent together can't all pass the count below (tester r3 B1's shape).
  perform pg_advisory_xact_lock(hashtext('exam_build_rate:' || c)) from unnest(v_callers) c order by c;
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

revoke execute on function public.parent_pin_reset_used(uuid, text) from public, anon, authenticated;
revoke execute on function public.parent_pin_reset_cap(text) from public, anon, authenticated;
revoke execute on function public.parent_pin_reset_allowed(uuid, text) from public, anon, authenticated;
revoke execute on function public.parent_pin_reset_claim(uuid, text) from public, anon, authenticated;
revoke execute on function public.parent_pin_reset_finish(bigint, text) from public, anon, authenticated;
revoke execute on function public.parent_pin_reset_apply(uuid, text, text, text, bigint) from public, anon, authenticated;
revoke execute on function public.parent_pin_reset_redeem(text, text, uuid, text) from public, anon, authenticated;
revoke execute on function public.parent_pin_reset_token_add(uuid, text, bigint) from public, anon, authenticated;
grant execute on function public.parent_pin_reset_allowed(uuid, text), public.parent_pin_reset_claim(uuid, text), public.parent_pin_reset_finish(bigint, text),
  public.parent_pin_reset_apply(uuid, text, text, text, bigint), public.parent_pin_reset_redeem(text, text, uuid, text),
  public.parent_pin_reset_token_add(uuid, text, bigint) to service_role;
