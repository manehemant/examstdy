-- Parent accounts, stage 2: the "Who's practising?" picker (owner decisions,
-- 2026-11-19). Runs after 20261124000001_minors_phase0.sql. Nothing changes
-- for anyone while app_settings.minor_accounts stays off (the default; this
-- migration doesn't touch it), except that the under-18 rule below no longer
-- depends on it.
--
--   * Under-18s never have an account of their own, in any country and in
--     either switch position (consent.js isUnder18 / is_minor_year(): 18 and
--     over by the birth-year rule): consent_status_for() says 'not_allowed',
--     profiles_adults_only refuses the birth year (child profiles aside),
--     can_sync() and account_held() follow. The student-consent path (an
--     under-18's own account waiting for a parent's email or card check) is
--     no longer reachable; its tables and functions stay for accounts made
--     before (none in production: the switch was never on).
--   * Parents: India only. handle_new_user() gives role 'parent' only to an
--     adult (not is_minor_year()) whose country is IN, while minor accounts
--     are on. Under-18s outside India get guest practice only.
--   * A child is a profile under the parent's account: a name and a 4-digit
--     PIN (child_pin_ok(), now exactly 4 digits). No child email, phone,
--     photo, birth year or child code (child_profiles.code and birth_year may
--     be null now). Each child still has a linked auth user (made by the
--     "family" function, never signed in to): progress, profile, plans,
--     reports and deletion keep hanging off it exactly as before.
--   * The parent sets a PARENT PIN with the first child (family_pins:
--     set_parent_pin(), check_parent_pin(), parent_pin_set()). Child mode on
--     the page (account.js) needs it to exit, to switch child or to reach
--     the parent's pages.
--   * Child sign-in only on a device where the parent is signed in:
--     check_child_pin() (the parent's session; the child's PIN; the lockout
--     of the old code sign-in: 5 wrong in a row lock for 15 minutes, doubling
--     up to a day) and child_save_progress() (the parent writes the child's
--     progress, as save_progress() does for one's own). Reading it was
--     already allowed (progress_read_children).
--   * add_family_child() (service role, the "family" function) replaces
--     add_child_profile(), and child-code sign-in is removed:
--     add_child_profile() and child_signin_check() now refuse ('removed').
--
-- Reverting: run consent_status_for(), can_sync(), profiles_adults_only()
-- from 20261118000001_adults_first.sql, account_held() from
-- 20261118000002_reports_skip_held.sql, handle_new_user() from
-- 20261124000001_minors_phase0.sql, child_pin_ok() from
-- 20261116000001_family.sql, and add_child_profile() / child_signin_check()
-- from 20261118000001_adults_first.sql again; then
--   drop function if exists public.add_family_child(uuid, uuid, text, text, text[], text, text),
--     public.set_parent_pin(text, text), public.check_parent_pin(text), public.parent_pin_set(),
--     public.check_child_pin(uuid, text), public.child_save_progress(uuid, text, jsonb, jsonb, bigint),
--     public.pin_lock_minutes(int);
--   drop table if exists public.family_pins;
-- (child_profiles.code and birth_year stay nullable; rows without them would
-- have to go first to restore not null.)

-- ── Under 18: no account of one's own, in either switch position ──

create or replace function public.consent_status_for(p_birth_year int, p_country text)
returns text language sql stable security definer set search_path = '' as $$
  select case
    when p_birth_year is null or p_country is null then 'incomplete'
    when public.is_minor_year(p_birth_year) then 'not_allowed'
    else 'not_required'
  end
$$;

-- A child profile's birth year (from before; new ones have none) is the only
-- under-18 birth year a profile may have.
create or replace function public.profiles_adults_only()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if public.is_minor_year(new.birth_year) and new.role is distinct from 'child'
     and (tg_op = 'INSERT' or new.birth_year is distinct from old.birth_year or new.role is distinct from old.role) then
    raise exception 'adults_only: accounts are for students aged 18 and over' using errcode = '22023';
  end if;
  return new;
end $$;
drop trigger if exists profiles_adults_only on public.profiles;
create trigger profiles_adults_only before insert or update of birth_year, role on public.profiles
  for each row execute function public.profiles_adults_only();

-- A parent syncs nothing of their own; a child profile syncs while minor
-- accounts are on; anyone else only as an adult.
create or replace function public.can_sync(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = p_user and consent_status in ('not_required', 'confirmed') and role <> 'parent'
                   and case when role = 'child' then public.minor_accounts_enabled()
                            else birth_year is not null and not public.is_minor_year(birth_year) end)
$$;

-- Held (read only, no reports): with minor accounts off, anything but an
-- adult student; with them on, an under-18 student's account from before.
create or replace function public.account_held(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select case when not public.minor_accounts_enabled()
    then not exists (select 1 from public.profiles where id = p_user and role not in ('parent', 'child') and not public.is_minor_year(birth_year))
    else exists (select 1 from public.profiles where id = p_user and role not in ('parent', 'child') and public.is_minor_year(birth_year))
  end
$$;

-- ── Parents: adults in India ─────────────────────────────────

-- As in 20261124000001, plus: a parent's country is IN.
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
          case when m ->> 'account_role' = 'parent' and v_year is not null and not public.is_minor_year(v_year) and v_country = 'IN'
                    and v_status = 'not_required' and public.minor_accounts_enabled() then 'parent' else 'student' end)
  on conflict (id) do nothing;
  return new;
end $$;

-- ── PINs ─────────────────────────────────────────────────────

-- A child's or a parent's PIN: exactly 4 digits, not one digit repeated, not
-- a run like 1234 or 9876 (family-core.js pinProblem()).
create or replace function public.child_pin_ok(p_pin text)
returns boolean language sql immutable set search_path = '' as $$
  select coalesce(p_pin ~ '^[0-9]{4}$'
    and p_pin !~ '^(.)\1+$'
    and position(p_pin in '0123456789') = 0
    and position(p_pin in '9876543210') = 0, false)
$$;

-- Minutes locked after n wrong PINs in a row (family-core.js lockMinutes()):
-- every 5th locks, 15 minutes the first time, doubling up to a day.
create or replace function public.pin_lock_minutes(p_fails int)
returns int language sql immutable set search_path = '' as $$
  select case when coalesce(p_fails, 0) >= 5 and p_fails % 5 = 0 then least(15 * power(2, p_fails / 5 - 1), 1440)::int else 0 end
$$;

create table if not exists public.family_pins (
  parent_id uuid primary key references auth.users (id) on delete cascade,
  -- bcrypt (pgcrypto crypt() with gen_salt('bf', 10)); never readable by any client.
  pin_hash text not null,
  failed_attempts int not null default 0 check (failed_attempts >= 0),
  locked_until timestamptz,
  updated_at timestamptz not null default now()
);
alter table public.family_pins enable row level security;
revoke all on public.family_pins from anon, authenticated;
-- No policy and no grant: only the functions below.

-- Whether the signed-in parent has set their PIN.
create or replace function public.parent_pin_set()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.family_pins where parent_id = auth.uid())
$$;

-- Checks the signed-in parent's PIN: { state: ok | invalid | locked (minutes) | unset | feature-off }.
create or replace function public.check_parent_pin(p_pin text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  fp public.family_pins;
  v_fails int;
  v_lock int;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.minor_accounts_enabled() then return jsonb_build_object('state', 'feature-off'); end if;
  select * into fp from public.family_pins where parent_id = uid for update;
  if not found then return jsonb_build_object('state', 'unset'); end if;
  if fp.locked_until is not null and fp.locked_until > now() then
    return jsonb_build_object('state', 'locked', 'minutes', ceil(extract(epoch from fp.locked_until - now()) / 60)::int);
  end if;
  if coalesce(p_pin, '') ~ '^[0-9]{4}$' and extensions.crypt(p_pin, fp.pin_hash) = fp.pin_hash then
    update public.family_pins set failed_attempts = 0, locked_until = null where parent_id = uid;
    return jsonb_build_object('state', 'ok');
  end if;
  v_fails := fp.failed_attempts + 1;
  v_lock := public.pin_lock_minutes(v_fails);
  update public.family_pins
     set failed_attempts = v_fails, locked_until = case when v_lock > 0 then now() + make_interval(mins => v_lock) else null end
   where parent_id = uid;
  if v_lock > 0 then return jsonb_build_object('state', 'locked', 'minutes', v_lock); end if;
  return jsonb_build_object('state', 'invalid');
end $$;

-- Sets the signed-in parent's PIN. Changing one already set needs the
-- current PIN (checked as check_parent_pin() does, lockout included).
-- -> { state: ok | invalid | locked | pin | not-a-parent | feature-off }.
create or replace function public.set_parent_pin(p_pin text, p_current text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  chk jsonb;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.minor_accounts_enabled() then return jsonb_build_object('state', 'feature-off'); end if;
  if not exists (select 1 from public.profiles where id = uid and role = 'parent') then return jsonb_build_object('state', 'not-a-parent'); end if;
  if not public.child_pin_ok(p_pin) then return jsonb_build_object('state', 'pin'); end if;
  if exists (select 1 from public.family_pins where parent_id = uid) then
    chk := public.check_parent_pin(p_current);
    if chk ->> 'state' <> 'ok' then return chk; end if;
  end if;
  insert into public.family_pins (parent_id, pin_hash) values (uid, extensions.crypt(p_pin, extensions.gen_salt('bf', 10)))
  on conflict (parent_id) do update set pin_hash = excluded.pin_hash, failed_attempts = 0, locked_until = null, updated_at = now();
  return jsonb_build_object('state', 'ok');
end $$;

-- ── Children ─────────────────────────────────────────────────

alter table public.child_profiles alter column code drop not null;
alter table public.child_profiles alter column birth_year drop not null;
-- child_code_ok(null) is false: the check allows no code now.
alter table public.child_profiles drop constraint if exists child_profiles_code_check;
alter table public.child_profiles add constraint child_profiles_code_check check (code is null or public.child_code_ok(code));

-- The "family" function adds a child (service role): p_user is the child's
-- linked auth user it has just made (no birth year, no email anyone reads).
-- -> { state: ok, id } or { state: invalid, reason }.
create or replace function public.add_family_child(p_parent uuid, p_user uuid, p_name text, p_pin text, p_exams text[],
                                                   p_notice_version text, p_report text default 'weekly')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  par public.profiles;
  v_id uuid;
  v_name text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
begin
  if not public.minor_accounts_enabled() then return jsonb_build_object('state', 'invalid', 'reason', 'feature-off'); end if;
  select * into par from public.profiles where id = p_parent for update;
  if not found or par.role <> 'parent' or par.country is distinct from 'IN' then return jsonb_build_object('state', 'invalid', 'reason', 'not-a-parent'); end if;
  if not exists (select 1 from public.family_pins where parent_id = p_parent) then return jsonb_build_object('state', 'invalid', 'reason', 'parent-pin'); end if;
  if (select count(*) from public.child_profiles where parent_id = p_parent) >= 6 then
    return jsonb_build_object('state', 'invalid', 'reason', 'too-many');
  end if;
  if not public.child_name_ok(v_name) then return jsonb_build_object('state', 'invalid', 'reason', 'name'); end if;
  if not public.child_pin_ok(p_pin) then return jsonb_build_object('state', 'invalid', 'reason', 'pin'); end if;
  if coalesce(p_notice_version, '') !~ '^\d{4}-\d{2}-[a-z]$' then return jsonb_build_object('state', 'invalid', 'reason', 'notice'); end if;
  if p_report is not null and p_report not in ('off', 'daily', 'weekly') then return jsonb_build_object('state', 'invalid', 'reason', 'report'); end if;
  if p_exams is not null and (cardinality(p_exams) > 20 or exists (select 1 from unnest(p_exams) e where e !~ '^[a-z0-9][a-z0-9-]{1,19}$')) then
    return jsonb_build_object('state', 'invalid', 'reason', 'exams');
  end if;
  if p_user = p_parent or not exists (select 1 from auth.users where id = p_user)
     or exists (select 1 from public.child_profiles where user_id = p_user)
     or exists (select 1 from public.profiles where id = p_user and (birth_year is not null or role <> 'student')) then
    return jsonb_build_object('state', 'invalid', 'reason', 'user');
  end if;
  insert into public.child_profiles (parent_id, user_id, display_name, birth_year, code, pin_hash, exams, consent_method, consent_notice_version, report_frequency)
  values (p_parent, p_user, v_name, null, null, extensions.crypt(p_pin, extensions.gen_salt('bf', 10)),
          coalesce(p_exams, '{}'), 'email_plus', p_notice_version, coalesce(p_report, 'weekly'))
  returning id into v_id;
  insert into public.profiles (id) values (p_user) on conflict (id) do nothing;
  update public.profiles
     set role = 'child', birth_year = null, country = par.country, grade = null, timezone = par.timezone,
         consent_status = 'confirmed', consent_method = 'email_plus', share_allowed = false, updated_at = now()
   where id = p_user;
  -- No age band: no birth year is asked for (a child profile is for an under-18).
  insert into public.consent_records (subject_hash, country, age_band, method, notice_version, share_allowed)
  values (public.consent_subject(p_user), par.country, null, 'email_plus', p_notice_version, false);
  return jsonb_build_object('state', 'ok', 'id', v_id);
end $$;

-- The earlier way to add a child (a birth year, a child code): removed.
create or replace function public.add_child_profile(p_parent uuid, p_user uuid, p_name text, p_birth_year int, p_exams text[],
                                                    p_pin text, p_notice_version text, p_report text default 'weekly')
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  return jsonb_build_object('state', 'invalid', 'reason', 'removed');
end $$;

-- Child-code sign-in: removed (a child signs in on the parent's device, check_child_pin()).
create or replace function public.child_signin_check(p_code text, p_pin text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  return jsonb_build_object('state', 'removed');
end $$;

-- A child signs in on a device where their parent is signed in: the
-- parent's session, the child's PIN. The lockout of the code sign-in.
-- -> { state: ok, child: { id, user_id, name, exams } } | invalid | locked (minutes) | feature-off.
create or replace function public.check_child_pin(p_child uuid, p_pin text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  cp public.child_profiles;
  v_fails int;
  v_lock int;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.minor_accounts_enabled() then return jsonb_build_object('state', 'feature-off'); end if;
  select * into cp from public.child_profiles where id = p_child and parent_id = uid for update;
  if not found then return jsonb_build_object('state', 'invalid'); end if;
  if cp.locked_until is not null and cp.locked_until > now() then
    return jsonb_build_object('state', 'locked', 'minutes', ceil(extract(epoch from cp.locked_until - now()) / 60)::int);
  end if;
  if coalesce(p_pin, '') ~ '^[0-9]{4,6}$' and extensions.crypt(p_pin, cp.pin_hash) = cp.pin_hash then
    update public.child_profiles set failed_attempts = 0, locked_until = null where id = cp.id;
    update public.profiles set last_active_at = now() where id = cp.user_id;
    return jsonb_build_object('state', 'ok', 'child', jsonb_build_object('id', cp.id, 'user_id', cp.user_id, 'name', cp.display_name, 'exams', to_jsonb(cp.exams)));
  end if;
  v_fails := cp.failed_attempts + 1;
  v_lock := public.pin_lock_minutes(v_fails);
  update public.child_profiles
     set failed_attempts = v_fails, locked_until = case when v_lock > 0 then now() + make_interval(mins => v_lock) else null end
   where id = cp.id;
  if v_lock > 0 then return jsonb_build_object('state', 'locked', 'minutes', v_lock); end if;
  return jsonb_build_object('state', 'invalid');
end $$;

-- The parent's session writes one of the child's keys, as save_progress()
-- does for one's own (same checks, same conflict answer).
create or replace function public.child_save_progress(p_child uuid, p_key text, p_value jsonb, p_meta jsonb, p_base_rev bigint)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  v_user uuid;
  r public.progress;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  select user_id into v_user from public.child_profiles where id = p_child and parent_id = uid;
  if v_user is null then raise exception 'invalid child' using errcode = '22023'; end if;
  if not public.can_sync(v_user) then raise exception 'consent_required' using errcode = '42501'; end if;
  if not public.progress_key_ok(p_key) then raise exception 'invalid key' using errcode = '22023'; end if;
  if octet_length(coalesce(p_meta, '{}'::jsonb)::text) > 65536 then raise exception 'progress meta too large (64 KB at most)' using errcode = '22023'; end if;
  if coalesce(p_base_rev, 0) = 0 then
    insert into public.progress (user_id, key, value, meta, rev)
    values (v_user, p_key, p_value, coalesce(p_meta, '{}'::jsonb), 1)
    on conflict (user_id, key) do nothing
    returning * into r;
  else
    update public.progress p
       set value = p_value, meta = coalesce(p_meta, '{}'::jsonb), rev = p.rev + 1, updated_at = clock_timestamp()
     where p.user_id = v_user and p.key = p_key and p.rev = p_base_rev
    returning * into r;
  end if;
  if r.user_id is null then
    select * into r from public.progress p where p.user_id = v_user and p.key = p_key;
    return jsonb_build_object('ok', false, 'row', case when r.user_id is null then null else
      jsonb_build_object('key', r.key, 'value', r.value, 'meta', r.meta, 'rev', r.rev, 'updated_at', r.updated_at) end);
  end if;
  update public.profiles set last_active_at = now()
   where id = v_user and last_active_at < now() - interval '1 hour';
  return jsonb_build_object('ok', true, 'row',
    jsonb_build_object('key', r.key, 'value', r.value, 'meta', r.meta, 'rev', r.rev, 'updated_at', r.updated_at));
end $$;

-- ── Grants ───────────────────────────────────────────────────

revoke execute on function public.pin_lock_minutes(int) from public, anon, authenticated;
revoke execute on function public.profiles_adults_only() from public, anon, authenticated;
revoke execute on function public.account_held(uuid) from public, anon, authenticated;
grant execute on function public.account_held(uuid) to service_role;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.parent_pin_set() from public, anon;
revoke execute on function public.check_parent_pin(text) from public, anon;
revoke execute on function public.set_parent_pin(text, text) from public, anon;
revoke execute on function public.check_child_pin(uuid, text) from public, anon;
revoke execute on function public.child_save_progress(uuid, text, jsonb, jsonb, bigint) from public, anon;
grant execute on function public.parent_pin_set(), public.check_parent_pin(text), public.set_parent_pin(text, text),
  public.check_child_pin(uuid, text), public.child_save_progress(uuid, text, jsonb, jsonb, bigint) to authenticated;
revoke execute on function public.add_family_child(uuid, uuid, text, text, text[], text, text) from public, anon, authenticated;
grant execute on function public.add_family_child(uuid, uuid, text, text, text[], text, text) to service_role;
revoke execute on function public.add_child_profile(uuid, uuid, text, int, text[], text, text, text) from public, anon, authenticated;
revoke execute on function public.child_signin_check(text, text) from public, anon, authenticated;
