-- Platform P3 (ops/backlog.md "Platform completion", E1.9): family accounts.
-- Runs after 20261113000001_platform.sql (see ../README.md, "Family accounts").
--
-- Under-18s (consent.js: the country's consent age, India 18) don't sign up
-- themselves any more on the first-visit flow (FEATURES.firstVisit): a parent
-- signs up with their own email (profiles.role 'parent'), consents, and adds
-- child profiles. Each child has their own linked auth user (a synthetic,
-- undeliverable address, never shown and never mailed: no child email is
-- collected) so every per-student table, Row Level Security rule and the sync
-- (save_progress) work for them unchanged; they sign in with a child code and
-- a PIN the parent sets, checked here (child_signin_check(), bcrypt through
-- pgcrypto) and turned into a session by the "family" Edge Function.
--
-- Who can do what:
--   * A parent reads their own children's rows (child_profiles, without the
--     PIN hash), their progress and enrolments (read only), and changes them
--     only through the functions below (rename, exams, reports, PIN, remove).
--   * A child reads only their own child_profiles row (no PIN hash), and their
--     own rows everywhere else, as any student.
--   * Nobody reads another family's rows. Adding a child (it creates an auth
--     user) and the code + PIN check are service role only (the Edge Function).
--   * A parent account holds no progress of its own: can_sync() is false for
--     it, so save_progress() and set_enrolment() refuse.
--   * Removing a child, or deleting the parent's account, deletes the child's
--     auth user and with it everything they have (on delete cascade); their
--     consent record stays, marked deleted (consent_records_on_delete()).
--   * exam_requests: "Can't find your exam? Request it" counts per exam name,
--     with nothing about who asked.
--
-- Verifiable parental consent (DPDP s.9(1), Rule 10): PENDING LEGAL. The owner
-- is getting a lawyer's view. Until then a child profile is added with the
-- "email_plus" method: the parent's own email is confirmed at sign-up, they
-- tick the consent notice (version saved), and we email them a confirmation
-- with how to remove the child and withdraw. A "verified_adult" method
-- (DigiLocker or identity details already held) is allowed by the check below
-- but nothing sets it yet. Real accounts for under-18s in India wait for that
-- view (supabase/README.md, "Family accounts").
--
-- Child data is never used for marketing, profiling or advertising, and no
-- tracking runs on any page (DPDP s.9(3); privacy.html).

-- ── Profiles: the account's role ─────────────────────────────

-- student: signs up themselves (18+ on the first-visit flow; every account
-- from before it). parent: signs up for their children; holds no progress.
-- child: added by a parent; signs in with a code and a PIN.
alter table public.profiles add column if not exists role text not null default 'student'
  check (role in ('student', 'parent', 'child'));
grant select (role) on public.profiles to authenticated;

-- A parent account syncs nothing of its own (save_progress, set_enrolment).
create or replace function public.can_sync(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = p_user and consent_status in ('not_required', 'confirmed') and role <> 'parent')
$$;

-- The sign-up form's "account_role" (parent sign-up) is kept in the user's
-- metadata like birth_year and country; everything else is still stripped.
create or replace function public.strip_auth_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  keep_user text[] := array['sub', 'iss', 'provider_id', 'email', 'email_verified', 'phone_verified',
                            'birth_year', 'country', 'grade', 'timezone', 'parent_email', 'account_role'];
  keep_identity text[] := array['sub', 'iss', 'provider_id', 'email', 'email_verified', 'phone_verified'];
begin
  if tg_table_name = 'users' then
    new.raw_user_meta_data := (select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb)
      from jsonb_each(coalesce(new.raw_user_meta_data, '{}'::jsonb)) e where e.key = any (keep_user));
  else
    new.identity_data := (select coalesce(jsonb_object_agg(e.key, e.value), '{}'::jsonb)
      from jsonb_each(coalesce(new.identity_data, '{}'::jsonb)) e where e.key = any (keep_identity));
  end if;
  return new;
end $$;

-- As in 0001, plus the role: 'parent' when the sign-up asked for it and the
-- birth year and country make them an adult (not under the consent age);
-- anything else is a student. 'child' is never taken from metadata (anyone can
-- send metadata): only add_child_profile() sets it.
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  y int := extract(year from now())::int;
  v_year int;
  v_country text;
  v_grade int;
  v_status text;
begin
  begin v_year := nullif(m ->> 'birth_year', '')::int; exception when others then v_year := null; end;
  begin v_grade := nullif(m ->> 'grade', '')::int; exception when others then v_grade := null; end;
  v_country := upper(nullif(m ->> 'country', ''));
  if v_year is not null and (v_year > y - 5 or v_year < y - 100) then v_year := null; end if;
  if v_country is not null and v_country !~ '^[A-Z]{2}$' then v_country := null; end if;
  if v_grade is not null and (v_grade < 1 or v_grade > 12) then v_grade := null; end if;
  if v_year is null or v_country is null then v_year := null; v_country := null; end if;
  v_status := public.consent_status_for(v_year, v_country);
  insert into public.profiles (id, birth_year, country, grade, timezone, consent_status, role)
  values (new.id, v_year, v_country, v_grade, left(nullif(m ->> 'timezone', ''), 64), v_status,
          case when m ->> 'account_role' = 'parent' and v_status = 'not_required' then 'parent' else 'student' end)
  on conflict (id) do nothing;
  return new;
end $$;

-- ── Child profiles ───────────────────────────────────────────

-- The child code: 8 characters with no look-alikes (no I, L, O, 0 or 1);
-- shown as ABCD-EFGH. Same alphabet as supabase/functions/_shared/family-core.js.
create or replace function public.child_code_ok(p_code text)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(p_code ~ '^[ABCDEFGHJKMNPQRSTUVWXYZ23456789]{8}$', false)
$$;

-- The PIN: 4 to 6 digits, not one digit repeated, not a run like 1234 or 9876
-- (family-core.js pinProblem()).
create or replace function public.child_pin_ok(p_pin text)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(p_pin ~ '^[0-9]{4,6}$'
    and p_pin !~ '^(.)\1+$'
    and position(p_pin in '0123456789') = 0
    and position(p_pin in '9876543210') = 0, false)
$$;

-- A display name or nickname: 1 to 30 characters, nothing that looks like an
-- email, a web address or a phone number (family-core.js nameProblem()).
create or replace function public.child_name_ok(p_name text)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(char_length(btrim(p_name)) between 1 and 30
    and p_name !~ '@' and p_name !~* '(https?:|www\.)'
    and char_length(regexp_replace(p_name, '[^0-9]', '', 'g')) < 6
    and p_name !~ '[<>{}\\]', false)
$$;

create table if not exists public.child_profiles (
  id uuid primary key default gen_random_uuid(),
  -- The parent's account.
  parent_id uuid not null references auth.users (id) on delete cascade,
  -- The child's own (linked) auth user: progress, profile and enrolments hang off it.
  user_id uuid not null unique references auth.users (id) on delete cascade,
  display_name text not null check (public.child_name_ok(display_name)),
  birth_year smallint not null check (birth_year between 1900 and 2200),
  code text not null unique check (public.child_code_ok(code)),
  -- bcrypt (pgcrypto crypt() with gen_salt('bf', 10)); never readable by any client.
  pin_hash text not null,
  failed_attempts int not null default 0 check (failed_attempts >= 0),
  locked_until timestamptz,
  report_frequency text not null default 'weekly' check (report_frequency in ('off', 'daily', 'weekly')),
  -- The exams the child practises (pack ids), as the parent set them.
  exams text[] not null default '{}' check (cardinality(exams) <= 20
    and array_to_string(exams, ',') ~ '^([a-z0-9][a-z0-9-]{1,19}(,[a-z0-9][a-z0-9-]{1,19})*)?$'),
  consent_method text not null default 'email_plus' check (consent_method in ('email_plus', 'verified_adult')),
  consent_notice_version text not null check (consent_notice_version ~ '^\d{4}-\d{2}-[a-z]$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists child_profiles_parent on public.child_profiles (parent_id);

-- Removing a child profile (the parent, or the parent's account deleted)
-- deletes the child's auth user, and with it their progress and profile.
create or replace function public.child_profile_removed()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  delete from auth.users where id = old.user_id;
  return old;
end $$;
drop trigger if exists child_profile_removed on public.child_profiles;
create trigger child_profile_removed after delete on public.child_profiles
  for each row execute function public.child_profile_removed();

-- Unknown codes tried, per minute, for every family together: a brake on
-- guessing codes (no address or code is kept). child_signin_check() refuses
-- for everyone while more than 300 misses fall in 10 minutes, and drops rows
-- older than a day.
create table if not exists public.child_signin_misses (
  minute timestamptz primary key,
  n int not null default 0
);

-- A fresh, unused child code.
create or replace function public.new_child_code()
returns text language plpgsql volatile security definer set search_path = '' as $$
declare
  alphabet text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  b bytea;
  c text;
  i int;
begin
  loop
    c := '';
    b := extensions.gen_random_bytes(16);
    i := 0;
    while char_length(c) < 8 and i < 16 loop
      -- 248 = 31 * 8: bytes above it are skipped so every character is equally likely.
      if get_byte(b, i) < 248 then c := c || substr(alphabet, get_byte(b, i) % 31 + 1, 1); end if;
      i := i + 1;
    end loop;
    if char_length(c) = 8 and not exists (select 1 from public.child_profiles where code = c) then return c; end if;
  end loop;
end $$;

-- Adds a child profile (the "family" Edge Function, service role, after it
-- created the child's auth user p_user). Checks: the parent is a parent
-- account; at most 6 children; the child may be under the consent age of the
-- parent's country (older students sign up themselves); the name and PIN
-- rules. Sets the child's profile (role child, the parent's country, consent
-- confirmed by email_plus) and writes the consent record. Returns
-- { state: ok, id, code } or { state: invalid, reason }.
create or replace function public.add_child_profile(p_parent uuid, p_user uuid, p_name text, p_birth_year int, p_exams text[],
                                                    p_pin text, p_notice_version text, p_report text default 'weekly')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  par public.profiles;
  v_code text;
  v_id uuid;
  v_name text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
  y int := extract(year from now())::int;
  a int;
begin
  select * into par from public.profiles where id = p_parent for update;
  if not found or par.role <> 'parent' then return jsonb_build_object('state', 'invalid', 'reason', 'not-a-parent'); end if;
  if (select count(*) from public.child_profiles where parent_id = p_parent) >= 6 then
    return jsonb_build_object('state', 'invalid', 'reason', 'too-many');
  end if;
  if not public.child_name_ok(v_name) then return jsonb_build_object('state', 'invalid', 'reason', 'name'); end if;
  if p_birth_year is null or p_birth_year > y - 5 or p_birth_year < y - 100
     or public.consent_status_for(p_birth_year, par.country) <> 'pending' then
    return jsonb_build_object('state', 'invalid', 'reason', 'birth-year');
  end if;
  if not public.child_pin_ok(p_pin) then return jsonb_build_object('state', 'invalid', 'reason', 'pin'); end if;
  if coalesce(p_notice_version, '') !~ '^\d{4}-\d{2}-[a-z]$' then return jsonb_build_object('state', 'invalid', 'reason', 'notice'); end if;
  if p_report is not null and p_report not in ('off', 'daily', 'weekly') then return jsonb_build_object('state', 'invalid', 'reason', 'report'); end if;
  if p_user = p_parent or not exists (select 1 from auth.users where id = p_user)
     or exists (select 1 from public.child_profiles where user_id = p_user) then
    return jsonb_build_object('state', 'invalid', 'reason', 'user');
  end if;
  v_code := public.new_child_code();
  insert into public.child_profiles (parent_id, user_id, display_name, birth_year, code, pin_hash, exams, consent_method, consent_notice_version, report_frequency)
  values (p_parent, p_user, v_name, p_birth_year, v_code, extensions.crypt(p_pin, extensions.gen_salt('bf', 10)),
          coalesce(p_exams, '{}'), 'email_plus', p_notice_version, coalesce(p_report, 'weekly'))
  returning id into v_id;
  insert into public.profiles (id) values (p_user) on conflict (id) do nothing;
  update public.profiles
     set role = 'child', birth_year = p_birth_year, country = par.country, grade = null,
         consent_status = 'confirmed', consent_method = 'email_plus', share_allowed = false, updated_at = now()
   where id = p_user;
  a := y - p_birth_year;
  insert into public.consent_records (subject_hash, country, age_band, method, notice_version, share_allowed)
  values (public.consent_subject(p_user), par.country,
          case when a <= 12 then 'under-13' when a <= 15 then '13-15' when a <= 17 then '16-17' else '18+' end,
          'email_plus', p_notice_version, false);
  return jsonb_build_object('state', 'ok', 'id', v_id, 'code', v_code);
end $$;

-- The child sign-in check (the "family" Edge Function, service role): code
-- (any case, with or without the hyphen) and PIN. Every 5 wrong PINs in a row
-- lock the profile, for 15 minutes the first time and twice as long each time
-- after, up to a day (family-core.js lockMinutes()); a right PIN resets the
-- count. An unknown code and a wrong PIN get the same answer. Returns
-- { state: ok, user_id } | { state: invalid } | { state: locked, minutes } |
-- { state: busy } (too many unknown codes tried by everyone lately).
create or replace function public.child_signin_check(p_code text, p_pin text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_code text := upper(regexp_replace(coalesce(p_code, ''), '[\s_.-]', '', 'g'));
  cp public.child_profiles;
  v_fails int;
  v_lock int;
begin
  delete from public.child_signin_misses where minute < now() - interval '1 day';
  if coalesce((select sum(n) from public.child_signin_misses where minute > now() - interval '10 minutes'), 0) > 300 then
    return jsonb_build_object('state', 'busy');
  end if;
  if not public.child_code_ok(v_code) then return jsonb_build_object('state', 'invalid'); end if;
  select * into cp from public.child_profiles where code = v_code for update;
  if not found then
    insert into public.child_signin_misses (minute, n) values (date_trunc('minute', now()), 1)
    on conflict (minute) do update set n = public.child_signin_misses.n + 1;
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

-- The parent changes a child's name, exams or report setting (null: keep).
create or replace function public.update_child(p_child uuid, p_name text default null, p_exams text[] default null, p_report text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  v_name text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not exists (select 1 from public.child_profiles where id = p_child and parent_id = uid) then
    raise exception 'invalid child' using errcode = '22023';
  end if;
  if p_name is not null and not public.child_name_ok(v_name) then raise exception 'invalid name' using errcode = '22023'; end if;
  if p_report is not null and p_report not in ('off', 'daily', 'weekly') then raise exception 'invalid report setting' using errcode = '22023'; end if;
  if p_exams is not null and (cardinality(p_exams) > 20 or exists (select 1 from unnest(p_exams) e where e !~ '^[a-z0-9][a-z0-9-]{1,19}$')) then
    raise exception 'invalid exams' using errcode = '22023';
  end if;
  update public.child_profiles
     set display_name = case when p_name is null then display_name else v_name end,
         exams = coalesce(p_exams, exams), report_frequency = coalesce(p_report, report_frequency), updated_at = now()
   where id = p_child and parent_id = uid;
  return jsonb_build_object('ok', true);
end $$;

-- The parent sets a new PIN; it also lifts a lock.
create or replace function public.reset_child_pin(p_child uuid, p_pin text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not exists (select 1 from public.child_profiles where id = p_child and parent_id = uid) then
    raise exception 'invalid child' using errcode = '22023';
  end if;
  if not public.child_pin_ok(p_pin) then raise exception 'invalid PIN: use 4 to 6 digits, not 1111 or 1234' using errcode = '22023'; end if;
  update public.child_profiles
     set pin_hash = extensions.crypt(p_pin, extensions.gen_salt('bf', 10)), failed_attempts = 0, locked_until = null, updated_at = now()
   where id = p_child and parent_id = uid;
  return jsonb_build_object('ok', true);
end $$;

-- The parent removes a child: their auth user goes (child_profile_removed),
-- and with it every row of theirs. The consent record stays, marked deleted.
create or replace function public.remove_child(p_child uuid)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  v_user uuid;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  select user_id into v_user from public.child_profiles where id = p_child and parent_id = uid;
  if v_user is null then raise exception 'invalid child' using errcode = '22023'; end if;
  delete from auth.users where id = v_user;
  return jsonb_build_object('ok', true);
end $$;

-- One row per child report sent to a parent (the daily-report function; the
-- primary key makes a second run skip it), deleted with the child.
create table if not exists public.child_report_log (
  child_id uuid not null references public.child_profiles (id) on delete cascade,
  report_day date not null,
  frequency text not null check (frequency in ('daily', 'weekly')),
  status text not null default 'sending' check (status in ('sending', 'sent', 'failed')),
  created_at timestamptz not null default now(),
  primary key (child_id, report_day, frequency)
);

-- ── Exam requests ────────────────────────────────────────────

-- "Can't find your exam? Request it": a count per exam name as typed (lower
-- case, spaces squeezed). No user, address, time zone or device: nothing
-- about who asked. Read by the owner (service role) to plan new packs.
create table if not exists public.exam_requests (
  name text primary key check (char_length(name) between 1 and 80),
  requests int not null default 1 check (requests between 1 and 1000000),
  first_at timestamptz not null default now(),
  last_at timestamptz not null default now()
);

create or replace function public.request_exam(p_name text)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  v text := lower(regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g'));
begin
  if char_length(v) < 1 or char_length(v) > 80 then raise exception 'invalid exam name' using errcode = '22023'; end if;
  insert into public.exam_requests (name) values (v)
  on conflict (name) do update set requests = least(public.exam_requests.requests + 1, 1000000), last_at = now();
  return true;
end $$;

-- ── Row Level Security and grants ────────────────────────────

alter table public.child_profiles enable row level security;
alter table public.child_signin_misses enable row level security;
alter table public.exam_requests enable row level security;
alter table public.child_report_log enable row level security;
revoke all on public.child_profiles, public.child_signin_misses, public.exam_requests, public.child_report_log from anon, authenticated;
-- child_signin_misses, exam_requests, child_report_log: no policy and no grant (service role and
-- the functions above only).

-- Every column but the PIN hash.
grant select (id, parent_id, user_id, display_name, birth_year, code, failed_attempts, locked_until, report_frequency, exams,
              consent_method, consent_notice_version, created_at, updated_at) on public.child_profiles to authenticated;
drop policy if exists child_profiles_parent_read on public.child_profiles;
create policy child_profiles_parent_read on public.child_profiles for select to authenticated using (parent_id = (select auth.uid()));
drop policy if exists child_profiles_self_read on public.child_profiles;
create policy child_profiles_self_read on public.child_profiles for select to authenticated using (user_id = (select auth.uid()));

-- A parent reads their children's progress, profile and enrolments (the
-- dashboard and the read-only child view). Writes stay the child's own
-- (save_progress), and the parent's changes go through the functions above.
drop policy if exists progress_read_children on public.progress;
create policy progress_read_children on public.progress for select to authenticated
  using (user_id in (select c.user_id from public.child_profiles c where c.parent_id = (select auth.uid())));
drop policy if exists profiles_read_children on public.profiles;
create policy profiles_read_children on public.profiles for select to authenticated
  using (id in (select c.user_id from public.child_profiles c where c.parent_id = (select auth.uid())));
drop policy if exists enrolments_read_children on public.enrolments;
create policy enrolments_read_children on public.enrolments for select to authenticated
  using (user_id in (select c.user_id from public.child_profiles c where c.parent_id = (select auth.uid())));

revoke execute on function public.child_code_ok(text) from public, anon, authenticated;
revoke execute on function public.child_pin_ok(text) from public, anon, authenticated;
revoke execute on function public.child_name_ok(text) from public, anon, authenticated;
revoke execute on function public.child_profile_removed() from public, anon, authenticated;
revoke execute on function public.new_child_code() from public, anon, authenticated;
revoke execute on function public.add_child_profile(uuid, uuid, text, int, text[], text, text, text) from public, anon, authenticated;
revoke execute on function public.child_signin_check(text, text) from public, anon, authenticated;
revoke execute on function public.update_child(uuid, text, text[], text) from public, anon;
revoke execute on function public.reset_child_pin(uuid, text) from public, anon;
revoke execute on function public.remove_child(uuid) from public, anon;
revoke execute on function public.request_exam(text) from public;
revoke execute on function public.can_sync(uuid) from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.strip_auth_profile() from public, anon, authenticated;
grant execute on function public.add_child_profile(uuid, uuid, text, int, text[], text, text, text) to service_role;
grant execute on function public.child_signin_check(text, text) to service_role;
grant execute on function public.child_code_ok(text) to service_role;
grant execute on function public.child_pin_ok(text) to service_role;
grant execute on function public.child_name_ok(text) to service_role;
grant execute on function public.update_child(uuid, text, text[], text) to authenticated;
grant execute on function public.reset_child_pin(uuid, text) to authenticated;
grant execute on function public.remove_child(uuid) to authenticated;
grant execute on function public.request_exam(text) to anon, authenticated;
