-- Platform P2-P4 compliance round (reports/compliance/2026-11-16-p2-release.md).
-- Runs after 20261116000002_content_reports.sql (see ../README.md).
--
--   F9  The other exams' practice syncs: their packs and banks join the
--       catalogue, so progress_key_ok() accepts xp.<pack>.(profile|scores|
--       tests|fulltest|level|plan|practice) and xp.<bank>.(seen|mistakes) for
--       them, as for SAT (core/storage-keys.js SCOPES and the mock's
--       catalogue list the same ids; tests/phase4c-unit-test.js checks).
--       xp.<pack>.mocks and xp.pf.reports have no merger and stay on the
--       device; the server's key pattern never accepts them. A parent reads a
--       child's rows read-only (progress_read_children, 20261116000001).
--   F5  Exam requests: names that look like contact details (an "@", a web
--       address, 6 or more digits) are refused, and at most 2,000 distinct names
--       are kept (a new name beyond that is refused; known names still count).
--   F8  Availability of child sign-in: the brake on guessed codes is no longer
--       global (300 unknown codes in 10 minutes paused every child). Unknown
--       codes are counted per code prefix (the first 2 of the 8 characters, 961
--       buckets); a prefix with 20 misses in 10 minutes, or 60 in an hour, pauses
--       sign-in only for codes starting with it, until its misses age out (a
--       backoff: the hour window holds a busy prefix for longer). Locking every
--       child out would take tens of thousands of guesses spread over all
--       prefixes, and the family Edge Function also limits each caller address
--       with backoff (in memory, never stored). Malformed codes aren't counted.
--       No code, address or person is kept: only a prefix, a minute and a count.

-- ── F9: the other exams' packs and banks ──────────────────────

-- GRE is hidden (its content is held back: packs/gre/pack.json contentHold):
-- its keys are accepted, but it can't be enrolled in.
insert into public.packs (id, status, audience_min_age, languages) values ('jee-main', 'beta', 0, array['en']), ('jee-adv', 'beta', 0, array['en']), ('neet', 'beta', 0, array['en']),
  ('upsc-pre', 'beta', 0, array['en']), ('mpsc-pre', 'beta', 0, array['en']), ('gre', 'hidden', 0, array['en'])
  on conflict (id) do nothing;
insert into public.banks (id, status, languages) values ('phy', 'beta', array['en']), ('chem', 'beta', array['en']), ('math-in', 'beta', array['en']), ('bio', 'beta', array['en']),
  ('gs', 'beta', array['en']), ('ca', 'beta', array['en']), ('csat', 'beta', array['en']), ('mh-gs', 'beta', array['en']),
  ('gre-q', 'beta', array['en']), ('gre-v', 'beta', array['en'])
  on conflict (id) do nothing;

-- ── F5: exam requests ─────────────────────────────────────────

create or replace function public.request_exam(p_name text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  v text := lower(regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g'));
begin
  if char_length(v) < 1 or char_length(v) > 80 then raise exception 'invalid exam name' using errcode = '22023'; end if;
  -- Nothing that looks like contact details (same patterns as child_name_ok()).
  if v ~ '@' or v ~* '(https?:|www\.)' or char_length(regexp_replace(v, '[^0-9]', '', 'g')) >= 6 then
    raise exception 'invalid exam name: just the exam''s name, please' using errcode = '22023';
  end if;
  if not exists (select 1 from public.exam_requests where name = v)
     and (select count(*) from public.exam_requests) >= 2000 then
    raise exception 'too many exam names' using errcode = '22023';
  end if;
  insert into public.exam_requests (name) values (v)
  on conflict (name) do update set requests = least(public.exam_requests.requests + 1, 1000000), last_at = now();
  return true;
end $$;

-- ── F8: the guessed-code brake, per code prefix ───────────────

drop table if exists public.child_signin_misses;
create table public.child_signin_misses (
  prefix text not null check (prefix ~ '^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{2}$'),
  minute timestamptz not null,
  n int not null default 0,
  primary key (prefix, minute)
);
alter table public.child_signin_misses enable row level security;
revoke all on public.child_signin_misses from anon, authenticated;

-- Is sign-in paused for codes starting with this prefix? (child_signin_check)
create or replace function public.child_signin_prefix_busy(p_prefix text)
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select sum(n) from public.child_signin_misses where prefix = p_prefix and minute > now() - interval '10 minutes'), 0) >= 20
      or coalesce((select sum(n) from public.child_signin_misses where prefix = p_prefix and minute > now() - interval '1 hour'), 0) >= 60
$$;

create or replace function public.child_signin_check(p_code text, p_pin text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_code text := upper(regexp_replace(coalesce(p_code, ''), '[\s_.-]', '', 'g'));
  v_prefix text;
  cp public.child_profiles;
  v_fails int;
  v_lock int;
begin
  delete from public.child_signin_misses where minute < now() - interval '1 day';
  if not public.child_code_ok(v_code) then return jsonb_build_object('state', 'invalid'); end if;
  v_prefix := left(v_code, 2);
  if public.child_signin_prefix_busy(v_prefix) then return jsonb_build_object('state', 'busy'); end if;
  select * into cp from public.child_profiles where code = v_code for update;
  if not found then
    insert into public.child_signin_misses (prefix, minute, n) values (v_prefix, date_trunc('minute', now()), 1)
    on conflict (prefix, minute) do update set n = public.child_signin_misses.n + 1;
    return jsonb_build_object('state', 'invalid');
  end if;
  if cp.locked_until is not null and cp.locked_until > now() then
    return jsonb_build_object('state', 'locked', 'minutes', ceil(extract(epoch from cp.locked_until - now()) / 60)::int);
  end if;
  if coalesce(p_pin, '') ~ '^[0-9]{4,6}$' and extensions.crypt(p_pin, cp.pin_hash) = cp.pin_hash then
    update public.child_profiles set failed_attempts = 0, locked_until = null where id = cp.id;
    update public.profiles set last_active_at = now() where id = cp.user_id;
    return jsonb_build_object('state', 'ok', 'user_id', cp.user_id);
  end if;
  v_fails := cp.failed_attempts + 1;
  v_lock := case when v_fails % 5 = 0 then least(15 * power(2, v_fails / 5 - 1), 1440)::int else 0 end;
  update public.child_profiles
     set failed_attempts = v_fails, locked_until = case when v_lock > 0 then now() + make_interval(mins => v_lock) else null end
   where id = cp.id;
  if v_lock > 0 then return jsonb_build_object('state', 'locked', 'minutes', v_lock); end if;
  return jsonb_build_object('state', 'invalid');
end $$;

revoke execute on function public.child_signin_prefix_busy(text) from public, anon, authenticated;
revoke execute on function public.child_signin_check(text, text) from public, anon, authenticated;
revoke execute on function public.request_exam(text) from public;
grant execute on function public.child_signin_prefix_busy(text) to service_role;
grant execute on function public.child_signin_check(text, text) to service_role;
grant execute on function public.request_exam(text) to anon, authenticated;
