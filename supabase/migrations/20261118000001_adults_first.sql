-- Adults-first launch (owner decision 2026-11-16, ops/launch-adults-first.md
-- L1). Runs after 20261117000002_family_requests.sql.
--
-- Real accounts are for students aged 18 and over only. Under-18s use the
-- site without an account (guest mode: their progress stays on their device
-- and nothing reaches this database). Parent and child accounts are switched
-- off, but kept: one setting turns them back on, with every rule below them
-- exactly as it was. The page has the same switch (config.js
-- FEATURES.minorAccounts); this side enforces it on its own, whatever a page
-- sends.
--
-- The setting: app_settings.minor_accounts (one row, false by default), read
-- through minor_accounts_enabled(). While it is false:
--   * consent_status_for() says 'not_allowed' for anyone who may be under 18
--     (the birth-year rule of consent.js: currentYear - birthYear <= 18, so a
--     student counts as under 18 in the year they turn 18), in every country.
--   * A profile can't get such a birth year: the trigger profiles_adults_only
--     refuses it at sign-up (handle_new_user's insert, so Auth's sign-up fails
--     and no account is made) and at every later change of the birth year
--     (complete_profile() after a Google or email-link sign-up). The page
--     never sends one; this is the server's own check.
--   * A sign-up asking for a parent account gets an ordinary student account.
--   * can_sync() is false for every child profile and every under-18, so
--     save_progress(), set_enrolment() and problem reports refuse them: an
--     under-18 account made before the switch is held read-only (the page
--     offers its export and deletion; the "account" function still does both).
--   * add_child_profile(), child_signin_check(), update_child() and
--     reset_child_pin() refuse ('feature-off'). The "family" Edge Function
--     answers feature-off to every action before it gets here, and the
--     "account" function refuses consent requests and contact changes for
--     under-18s.
-- Nothing is deleted or changed in existing rows: accounts made before the
-- switch keep everything, and come back as they were if it is turned on.
--
-- Turning parent and child accounts back on (once parent verification is
-- settled; the page needs FEATURES.minorAccounts: true too):
--   update public.app_settings set minor_accounts = true, updated_at = now();
--
-- Reverting this migration (back to 20261117000002): set the setting to true,
-- which restores every function's behaviour, or run the earlier definitions
-- of consent_status_for (20261012000001), can_sync, handle_new_user,
-- add_child_profile, update_child, reset_child_pin (20261116000001) and
-- child_signin_check (20261116000003) again, then
--   drop trigger if exists profiles_adults_only on public.profiles;
--   drop function if exists public.profiles_adults_only(), public.minor_accounts_enabled(), public.is_minor_year(int);
--   drop table if exists public.app_settings;

-- ── The setting ──────────────────────────────────────────────

create table if not exists public.app_settings (
  id boolean primary key default true check (id),   -- one row only
  minor_accounts boolean not null default false,
  updated_at timestamptz not null default now()
);
insert into public.app_settings (id) values (true) on conflict (id) do nothing;
alter table public.app_settings enable row level security;
revoke all on public.app_settings from anon, authenticated;
-- No policy and no grant: read through minor_accounts_enabled(); changed only
-- by the owner (SQL editor) or the service role.

-- false when the row is missing too: the safe default.
create or replace function public.minor_accounts_enabled()
returns boolean language sql stable security definer set search_path = '' as $$
  select coalesce((select minor_accounts from public.app_settings where id), false)
$$;

-- May someone born in p_birth_year be under 18 this year? The rule of
-- consent.js (isUnder18, needsConsent): only the year is known, so they count
-- as under 18 in the year they turn 18.
create or replace function public.is_minor_year(p_birth_year int)
returns boolean language sql stable set search_path = '' as $$
  select p_birth_year is not null and extract(year from now())::int - p_birth_year <= 18
$$;

-- ── Consent status, sync ─────────────────────────────────────

-- As in 20261012000001, plus 'not_allowed' for under-18s while minor accounts
-- are off. Nothing stores 'not_allowed' (profiles_adults_only refuses the
-- birth year first); callers see it and refuse. Security definer now, so a
-- signed-in caller (it stays granted to authenticated) needn't be granted the
-- two functions it reads; it writes nothing.
create or replace function public.consent_status_for(p_birth_year int, p_country text)
returns text language sql stable security definer set search_path = '' as $$
  select case
    when p_birth_year is null or p_country is null then 'incomplete'
    when not public.minor_accounts_enabled() and public.is_minor_year(p_birth_year) then 'not_allowed'
    when extract(year from now())::int - p_birth_year <= public.consent_age_for(p_country) then 'pending'
    else 'not_required'
  end
$$;

-- As in 20261116000001 (a parent syncs nothing), plus: while minor accounts
-- are off, nor does a child profile or an under-18 (held read-only).
create or replace function public.can_sync(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = p_user and consent_status in ('not_required', 'confirmed') and role <> 'parent'
                   and (public.minor_accounts_enabled() or (role <> 'child' and birth_year is not null and not public.is_minor_year(birth_year))))
$$;

-- ── No under-18 birth year on a profile while minor accounts are off ──

create or replace function public.profiles_adults_only()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if not public.minor_accounts_enabled() and public.is_minor_year(new.birth_year)
     and (tg_op = 'INSERT' or new.birth_year is distinct from old.birth_year) then
    raise exception 'adults_only: accounts are for students aged 18 and over' using errcode = '22023';
  end if;
  return new;
end $$;

drop trigger if exists profiles_adults_only on public.profiles;
create trigger profiles_adults_only before insert or update of birth_year on public.profiles
  for each row execute function public.profiles_adults_only();

-- As in 20261116000001, except that 'parent' is given only while minor
-- accounts are on (off: the sign-up becomes an ordinary adult student's).
-- An under-18 birth year makes profiles_adults_only refuse the insert, so no
-- account is created.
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
          case when m ->> 'account_role' = 'parent' and v_status = 'not_required' and public.minor_accounts_enabled() then 'parent' else 'student' end)
  on conflict (id) do nothing;
  return new;
end $$;

-- ── Family functions: refused while minor accounts are off ───

-- As in 20261116000001, with the switch first.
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
  if not public.minor_accounts_enabled() then return jsonb_build_object('state', 'invalid', 'reason', 'feature-off'); end if;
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

-- As in 20261116000003_family_compliance.sql, with the switch first
-- ({ state: 'feature-off' }: nothing is looked up, counted or locked).
create or replace function public.child_signin_check(p_code text, p_pin text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_code text := upper(regexp_replace(coalesce(p_code, ''), '[\s_.-]', '', 'g'));
  v_prefix text;
  cp public.child_profiles;
  v_fails int;
  v_lock int;
begin
  if not public.minor_accounts_enabled() then return jsonb_build_object('state', 'feature-off'); end if;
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

-- As in 20261116000001, with the switch first.
create or replace function public.update_child(p_child uuid, p_name text default null, p_exams text[] default null, p_report text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  v_name text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.minor_accounts_enabled() then raise exception 'feature-off: parent and child accounts are switched off' using errcode = '42501'; end if;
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

-- As in 20261116000001, with the switch first.
create or replace function public.reset_child_pin(p_child uuid, p_pin text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.minor_accounts_enabled() then raise exception 'feature-off: parent and child accounts are switched off' using errcode = '42501'; end if;
  if not exists (select 1 from public.child_profiles where id = p_child and parent_id = uid) then
    raise exception 'invalid child' using errcode = '22023';
  end if;
  if not public.child_pin_ok(p_pin) then raise exception 'invalid PIN: use 4 to 6 digits, not 1111 or 1234' using errcode = '22023'; end if;
  update public.child_profiles
     set pin_hash = extensions.crypt(p_pin, extensions.gen_salt('bf', 10)), failed_attempts = 0, locked_until = null, updated_at = now()
   where id = p_child and parent_id = uid;
  return jsonb_build_object('ok', true);
end $$;

-- ── Grants (create or replace keeps a function's grants; the new ones are explicit) ──

revoke execute on function public.minor_accounts_enabled() from public, anon;
revoke execute on function public.is_minor_year(int) from public, anon;
revoke execute on function public.profiles_adults_only() from public, anon, authenticated;
-- Only the server's own functions (security definer) and the Edge Functions read them.
revoke execute on function public.minor_accounts_enabled() from authenticated;
revoke execute on function public.is_minor_year(int) from authenticated;
grant execute on function public.minor_accounts_enabled() to service_role;
grant execute on function public.is_minor_year(int) to service_role;
revoke execute on function public.can_sync(uuid) from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.add_child_profile(uuid, uuid, text, int, text[], text, text, text) from public, anon, authenticated;
revoke execute on function public.child_signin_check(text, text) from public, anon, authenticated;
revoke execute on function public.update_child(uuid, text, text[], text) from public, anon;
revoke execute on function public.reset_child_pin(uuid, text) from public, anon;
grant execute on function public.add_child_profile(uuid, uuid, text, int, text[], text, text, text) to service_role;
grant execute on function public.child_signin_check(text, text) to service_role;
grant execute on function public.update_child(uuid, text, text[], text) to authenticated;
grant execute on function public.reset_child_pin(uuid, text) to authenticated;
