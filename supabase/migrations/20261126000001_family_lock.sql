-- Parent accounts, fix round (tester reports/testing/2026-11-19-minors-picker.md
-- B1-B4; compliance reports/compliance/2026-11-19-minors-picker.md B1-B3, C1).
-- Runs after 20261125000001_family_picker.sql. Nothing changes while
-- app_settings.minor_accounts stays off (the default; not touched here).
--
--   * The parent unlock is a server record, tied to the session (the JWT's
--     session_id): family_sessions. check_parent_pin() (and set_parent_pin())
--     unlock the session for 30 minutes, renewed by each parent action;
--     check_child_pin() puts the session in child mode for that child (and
--     ends any unlock). Child mode ends only with the parent PIN.
--       - Need the unlock: update_child, reset_child_pin, add_family_child
--         and the family function's remove-child (p_session from the JWT),
--         the account function's delete-account, the payments function's
--         create-order (parent payers), reading a child's progress
--         (progress_read_children: unlocked, or the session's own child).
--       - child_save_progress and child_submit_report write only the
--         session's active child (the one whose PIN was checked).
--       - check_child_pin refuses another child while the session is in child
--         mode (switching child needs the parent PIN).
--       - Not in the database: a password or email change (Supabase Auth):
--         hosted Auth's "Secure password change" must be on (README), and the
--         page refuses it in child mode.
--   * A child's PIN is never the parent's PIN: add_family_child,
--     reset_child_pin and set_parent_pin compare against the other hashes.
--   * A child's "Report a problem" (child_submit_report) is stored on the
--     child's profile (deleted with the child; never in the content agents'
--     open_reports, which leave children out), with no free text. A parent
--     account can't send reports (it never practises).
--   * 13 to 17: the parent confirms it for each child; stored as age_band
--     '13-17', age_source 'parent-attested', on the child and its consent record.
--   * Re-verification cut-off (compliance C1): app_settings.parent_verify_by
--     (default 2027-03-31) and parent_delete_after (2027-04-30). After the first
--     date a child whose parent has no identity check recorded
--     (profiles.identity_checked_at) is held (can_sync false, no reports);
--     after the second, purge_unverified_families() deletes it, but only once
--     the parent was emailed at least 14 days earlier (family_verify_notices,
--     sent by the daily-report function).
--
-- Reverting: run update_child() / reset_child_pin() from
-- 20261118000001_adults_first.sql, can_sync / account_held / check_parent_pin /
-- set_parent_pin / check_child_pin / child_save_progress from
-- 20261125000001_family_picker.sql, content_report_limit() from
-- 20261116000002_content_reports.sql and the progress_read_children policy from
-- 20261116000001_family.sql again; recreate add_family_child(uuid, uuid, text,
-- text, text[], text, text) from 20261125000001; then drop the functions and
-- tables added below.

-- ── The session's family state ───────────────────────────────

-- The signed-in session: the JWT's session_id (Supabase sets it), else the user.
create or replace function public.family_session_key()
returns text language sql stable set search_path = '' as $$
  select coalesce(nullif(current_setting('request.jwt.claims', true), '')::jsonb ->> 'session_id', 'uid:' || auth.uid()::text)
$$;

create table if not exists public.family_sessions (
  parent_id uuid not null references auth.users (id) on delete cascade,
  session_key text not null check (char_length(session_key) between 1 and 100),
  unlocked_until timestamptz,
  active_child uuid references public.child_profiles (id) on delete set null,
  updated_at timestamptz not null default now(),
  primary key (parent_id, session_key)
);
alter table public.family_sessions enable row level security;
revoke all on public.family_sessions from anon, authenticated;

-- Whether p_parent's session p_session is unlocked (the parent PIN, not child mode).
create or replace function public.parent_unlocked_for(p_parent uuid, p_session text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.family_sessions
                  where parent_id = p_parent and session_key = p_session and active_child is null and unlocked_until > now())
$$;
create or replace function public.parent_unlocked()
returns boolean language sql stable security definer set search_path = '' as $$
  select public.parent_unlocked_for(auth.uid(), public.family_session_key())
$$;
-- The session's active child (child mode), or null.
create or replace function public.session_child()
returns uuid language sql stable security definer set search_path = '' as $$
  select active_child from public.family_sessions where parent_id = auth.uid() and session_key = public.family_session_key()
$$;
-- A parent action renews the unlock (30 minutes from now). Raises unless unlocked.
create or replace function public.require_parent_unlocked()
returns void language plpgsql security definer set search_path = '' as $$
begin
  if not public.parent_unlocked() then raise exception 'parent_locked: enter your parent PIN first' using errcode = '42501'; end if;
  update public.family_sessions set unlocked_until = now() + interval '30 minutes', updated_at = now()
   where parent_id = auth.uid() and session_key = public.family_session_key();
end $$;
create or replace function public.family_session_set(p_parent uuid, p_session text, p_unlocked boolean, p_child uuid)
returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.family_sessions where updated_at < now() - interval '30 days';
  insert into public.family_sessions (parent_id, session_key, unlocked_until, active_child, updated_at)
  values (p_parent, p_session, case when p_unlocked then now() + interval '30 minutes' end, p_child, now())
  on conflict (parent_id, session_key) do update
    set unlocked_until = excluded.unlocked_until, active_child = excluded.active_child, updated_at = now();
end $$;

-- What the page needs to open the right screen: { unlocked, child: { id, user_id, name, exams } | null }.
create or replace function public.family_session_state()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  fs public.family_sessions;
  cp public.child_profiles;
begin
  if auth.uid() is null then raise exception 'not signed in' using errcode = '28000'; end if;
  select * into fs from public.family_sessions where parent_id = auth.uid() and session_key = public.family_session_key();
  if fs.active_child is not null then select * into cp from public.child_profiles where id = fs.active_child and parent_id = auth.uid(); end if;
  return jsonb_build_object('unlocked', coalesce(fs.active_child is null and fs.unlocked_until > now(), false),
    'child', case when cp.id is null then null else jsonb_build_object('id', cp.id, 'user_id', cp.user_id, 'name', cp.display_name, 'exams', to_jsonb(cp.exams)) end);
end $$;

-- "Who's practising?" from the parent page: this session is locked again (the
-- parent's tile needs the parent PIN). Child mode isn't touched (only the parent PIN ends it).
create or replace function public.lock_family_session()
returns void language sql security definer set search_path = '' as $$
  update public.family_sessions set unlocked_until = null, updated_at = now()
   where parent_id = auth.uid() and session_key = public.family_session_key()
$$;

-- ── PINs ─────────────────────────────────────────────────────

-- Does p_pin match the hash (bcrypt)?
create or replace function public.pin_matches(p_pin text, p_hash text)
returns boolean language sql immutable set search_path = '' as $$
  select p_hash is not null and coalesce(p_pin, '') <> '' and extensions.crypt(p_pin, p_hash) = p_hash
$$;

-- As in 20261125000001, plus: a right PIN unlocks this session (and ends child mode).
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
  if coalesce(p_pin, '') ~ '^[0-9]{4}$' and public.pin_matches(p_pin, fp.pin_hash) then
    update public.family_pins set failed_attempts = 0, locked_until = null where parent_id = uid;
    perform public.family_session_set(uid, public.family_session_key(), true, null);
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

-- As in 20261125000001, plus: never one of the children's PINs ('pin-child');
-- setting it (the first time, or with the current one) unlocks this session.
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
  if exists (select 1 from public.child_profiles where parent_id = uid and public.pin_matches(p_pin, pin_hash)) then
    return jsonb_build_object('state', 'pin-child');
  end if;
  insert into public.family_pins (parent_id, pin_hash) values (uid, extensions.crypt(p_pin, extensions.gen_salt('bf', 10)))
  on conflict (parent_id) do update set pin_hash = excluded.pin_hash, failed_attempts = 0, locked_until = null, updated_at = now();
  perform public.family_session_set(uid, public.family_session_key(), true, null);
  return jsonb_build_object('state', 'ok');
end $$;

-- As in 20261125000001, plus: while this session is in child mode, only that
-- child (another needs the parent PIN first); a right PIN puts the session in
-- child mode for this child.
create or replace function public.check_child_pin(p_child uuid, p_pin text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  cp public.child_profiles;
  v_active uuid;
  v_fails int;
  v_lock int;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.minor_accounts_enabled() then return jsonb_build_object('state', 'feature-off'); end if;
  v_active := public.session_child();
  if v_active is not null and v_active is distinct from p_child then return jsonb_build_object('state', 'parent-locked'); end if;
  select * into cp from public.child_profiles where id = p_child and parent_id = uid for update;
  if not found then return jsonb_build_object('state', 'invalid'); end if;
  if cp.locked_until is not null and cp.locked_until > now() then
    return jsonb_build_object('state', 'locked', 'minutes', ceil(extract(epoch from cp.locked_until - now()) / 60)::int);
  end if;
  if coalesce(p_pin, '') ~ '^[0-9]{4,6}$' and public.pin_matches(p_pin, cp.pin_hash) then
    update public.child_profiles set failed_attempts = 0, locked_until = null where id = cp.id;
    update public.profiles set last_active_at = now() where id = cp.user_id;
    perform public.family_session_set(uid, public.family_session_key(), false, cp.id);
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

-- ── The parent's changes: unlocked sessions only ─────────────

-- As in 20261118000001, plus the unlock.
create or replace function public.update_child(p_child uuid, p_name text default null, p_exams text[] default null, p_report text default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  v_name text := regexp_replace(btrim(coalesce(p_name, '')), '\s+', ' ', 'g');
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.minor_accounts_enabled() then raise exception 'feature-off: parent and child accounts are switched off' using errcode = '42501'; end if;
  perform public.require_parent_unlocked();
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

-- As in 20261118000001, plus the unlock; exactly 4 digits; never the parent PIN.
create or replace function public.reset_child_pin(p_child uuid, p_pin text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.minor_accounts_enabled() then raise exception 'feature-off: parent and child accounts are switched off' using errcode = '42501'; end if;
  perform public.require_parent_unlocked();
  if not exists (select 1 from public.child_profiles where id = p_child and parent_id = uid) then
    raise exception 'invalid child' using errcode = '22023';
  end if;
  if not public.child_pin_ok(p_pin) then raise exception 'invalid PIN: use exactly 4 digits, not 1111 or 1234' using errcode = '22023'; end if;
  if exists (select 1 from public.family_pins where parent_id = uid and public.pin_matches(p_pin, pin_hash)) then
    raise exception 'invalid PIN: use a PIN that isn''t your parent PIN' using errcode = '22023';
  end if;
  update public.child_profiles
     set pin_hash = extensions.crypt(p_pin, extensions.gen_salt('bf', 10)), failed_attempts = 0, locked_until = null, updated_at = now()
   where id = p_child and parent_id = uid;
  return jsonb_build_object('ok', true);
end $$;

-- ── Adding a child: 13 to 17, the unlock, not the parent PIN ──

alter table public.child_profiles add column if not exists age_band text check (age_band in ('13-17'));
alter table public.child_profiles add column if not exists age_source text check (age_source in ('parent-attested'));
alter table public.consent_records drop constraint if exists consent_records_age_band_check;
alter table public.consent_records add constraint consent_records_age_band_check check (age_band in ('under-13', '13-15', '16-17', '18+', '13-17'));
alter table public.consent_records add column if not exists age_source text check (age_source in ('parent-attested'));

drop function if exists public.add_family_child(uuid, uuid, text, text, text[], text, text);
-- As in 20261125000001, plus: p_session (the parent's session, from their JWT,
-- read by the family function) must be unlocked; p_age_band must be '13-17'
-- (the parent's attestation); the PIN can't be the parent PIN.
create or replace function public.add_family_child(p_parent uuid, p_user uuid, p_name text, p_pin text, p_exams text[],
                                                   p_notice_version text, p_report text, p_session text, p_age_band text)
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
  if not public.parent_unlocked_for(p_parent, p_session) then return jsonb_build_object('state', 'invalid', 'reason', 'parent-locked'); end if;
  if p_age_band is distinct from '13-17' then return jsonb_build_object('state', 'invalid', 'reason', 'age'); end if;
  if (select count(*) from public.child_profiles where parent_id = p_parent) >= 6 then
    return jsonb_build_object('state', 'invalid', 'reason', 'too-many');
  end if;
  if not public.child_name_ok(v_name) then return jsonb_build_object('state', 'invalid', 'reason', 'name'); end if;
  if not public.child_pin_ok(p_pin) then return jsonb_build_object('state', 'invalid', 'reason', 'pin'); end if;
  if exists (select 1 from public.family_pins where parent_id = p_parent and public.pin_matches(p_pin, pin_hash)) then
    return jsonb_build_object('state', 'invalid', 'reason', 'pin-parent');
  end if;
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
  insert into public.child_profiles (parent_id, user_id, display_name, birth_year, code, pin_hash, exams, consent_method, consent_notice_version, report_frequency, age_band, age_source)
  values (p_parent, p_user, v_name, null, null, extensions.crypt(p_pin, extensions.gen_salt('bf', 10)),
          coalesce(p_exams, '{}'), 'email_plus', p_notice_version, coalesce(p_report, 'weekly'), '13-17', 'parent-attested')
  returning id into v_id;
  insert into public.profiles (id) values (p_user) on conflict (id) do nothing;
  update public.profiles
     set role = 'child', birth_year = null, country = par.country, grade = null, timezone = par.timezone,
         consent_status = 'confirmed', consent_method = 'email_plus', share_allowed = false, updated_at = now()
   where id = p_user;
  insert into public.consent_records (subject_hash, country, age_band, age_source, method, notice_version, share_allowed)
  values (public.consent_subject(p_user), par.country, '13-17', 'parent-attested', 'email_plus', p_notice_version, false);
  update public.family_sessions set unlocked_until = now() + interval '30 minutes', updated_at = now()
   where parent_id = p_parent and session_key = p_session;
  return jsonb_build_object('state', 'ok', 'id', v_id);
end $$;

-- ── Child mode writes: the session's own child only ──────────

-- As in 20261125000001, but only the child whose PIN this session checked.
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
  if public.session_child() is distinct from p_child then raise exception 'child_locked: that child''s PIN wasn''t entered on this session' using errcode = '42501'; end if;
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

-- A child's progress is read by their parent's session when it is unlocked
-- (the parent page) or in child mode for that child (the child's own device copy).
drop policy if exists progress_read_children on public.progress;
create policy progress_read_children on public.progress for select to authenticated
  using (user_id in (select c.user_id from public.child_profiles c
                      where c.parent_id = (select auth.uid())
                        and ((select public.parent_unlocked()) or c.id = (select public.session_child()))));

-- ── A child's "Report a problem" ─────────────────────────────

-- As in 20261116000002, plus: a report the child_submit_report() below files
-- for the session's child (examstdy.child_report holds that child's user id,
-- for this transaction only) is the child's; a parent account sends none.
create or replace function public.content_report_limit()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  v_user uuid;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  v_user := uid;
  if nullif(current_setting('examstdy.child_report', true), '') is not null and new.user_id::text = current_setting('examstdy.child_report', true) then
    v_user := new.user_id;
  elsif new.user_id is distinct from uid then
    raise exception 'invalid: reports are sent as yourself' using errcode = '42501';
  end if;
  if not public.can_sync(v_user) then raise exception 'consent_required' using errcode = '42501'; end if;
  perform pg_advisory_xact_lock(hashtext('content_reports:' || v_user::text));
  if (select count(*) from public.content_reports where user_id = v_user and created_at > now() - interval '1 day') >= 20 then
    raise exception 'rate_limited: too many reports today' using errcode = '54000';
  end if;
  if (select count(*) from public.content_reports where user_id = v_user and item_id = new.item_id and created_at > now() - interval '1 day') >= 3 then
    raise exception 'rate_limited: this item was reported enough today' using errcode = '54000';
  end if;
  new.comment := case when v_user is distinct from uid then '' else btrim(coalesce(new.comment, '')) end;
  new.created_at := now();
  new.status := 'open';
  new.status_at := null;
  return new;
end $$;

-- Child mode's report: the reason only (no free text), stored on the session's child.
create or replace function public.child_submit_report(p_child uuid, p_item_id text, p_item_rev int, p_pack text, p_reason text, p_app_version text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  v_user uuid;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  select user_id into v_user from public.child_profiles where id = p_child and parent_id = uid;
  if v_user is null then raise exception 'invalid child' using errcode = '22023'; end if;
  if public.session_child() is distinct from p_child then raise exception 'child_locked: that child''s PIN wasn''t entered on this session' using errcode = '42501'; end if;
  perform set_config('examstdy.child_report', v_user::text, true);
  insert into public.content_reports (user_id, item_id, item_rev, pack, reason, comment, app_version)
  values (v_user, p_item_id, p_item_rev, p_pack, p_reason, '', p_app_version);
  perform set_config('examstdy.child_report', '', true);
  return jsonb_build_object('ok', true);
end $$;

-- ── Re-verification cut-off (compliance C1) ──────────────────

alter table public.app_settings add column if not exists parent_verify_by date not null default date '2027-03-31';
alter table public.app_settings add column if not exists parent_delete_after date not null default date '2027-04-30';
-- When the parent completed the stronger identity and age check (the method
-- to come, before DPDP Rule 10 applies on 13 May 2027). Set by the service role only.
alter table public.profiles add column if not exists identity_checked_at timestamptz;
revoke update (identity_checked_at) on public.profiles from authenticated;

create table if not exists public.family_verify_notices (
  parent_id uuid primary key references auth.users (id) on delete cascade,
  sent_at timestamptz not null default now()
);
alter table public.family_verify_notices enable row level security;
revoke all on public.family_verify_notices from anon, authenticated;

-- A child whose parent hasn't completed the identity check by the cut-off is held.
create or replace function public.child_past_cutoff(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.child_profiles c join public.profiles p on p.id = c.parent_id
                  where c.user_id = p_user and p.identity_checked_at is null
                    and current_date > (select coalesce((select parent_verify_by from public.app_settings where id), date '2027-03-31')))
$$;

-- As in 20261125000001, plus the cut-off for child profiles.
create or replace function public.can_sync(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = p_user and consent_status in ('not_required', 'confirmed') and role <> 'parent'
                   and case when role = 'child' then public.minor_accounts_enabled() and not public.child_past_cutoff(p_user)
                            else birth_year is not null and not public.is_minor_year(birth_year) end)
$$;

-- As in 20261125000001, plus the cut-off (a held child gets no reports).
create or replace function public.account_held(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select case when not public.minor_accounts_enabled()
    then not exists (select 1 from public.profiles where id = p_user and role not in ('parent', 'child') and not public.is_minor_year(birth_year))
    else exists (select 1 from public.profiles where id = p_user and role not in ('parent', 'child') and public.is_minor_year(birth_year))
         or public.child_past_cutoff(p_user)
  end
$$;

-- Parents to email about the identity check (daily-report): children, no check
-- yet, not emailed yet, within 45 days of the cut-off or past it.
create or replace function public.families_to_notify()
returns table (parent_id uuid, email text, verify_by date, delete_after date)
language sql stable security definer set search_path = '' as $$
  select p.id, u.email, s.parent_verify_by, s.parent_delete_after
    from public.profiles p join auth.users u on u.id = p.id
    cross join (select parent_verify_by, parent_delete_after from public.app_settings where id) s
   where public.minor_accounts_enabled() and p.role = 'parent' and p.identity_checked_at is null
     and exists (select 1 from public.child_profiles c where c.parent_id = p.id)
     and not exists (select 1 from public.family_verify_notices n where n.parent_id = p.id)
     and current_date >= s.parent_verify_by - 45
$$;
create or replace function public.family_notice_sent(p_parent uuid)
returns void language sql security definer set search_path = '' as $$
  insert into public.family_verify_notices (parent_id) values (p_parent) on conflict (parent_id) do nothing
$$;

-- After parent_delete_after: deletes the children (their linked users, so
-- everything of theirs) of parents with no identity check, who were emailed
-- at least 14 days before. Returns how many children went.
create or replace function public.purge_unverified_families()
returns integer language plpgsql security definer set search_path = '' as $$
declare
  n int;
begin
  if current_date <= (select coalesce((select parent_delete_after from public.app_settings where id), date '2027-04-30')) then return 0; end if;
  with gone as (
    delete from auth.users u
     using public.child_profiles c, public.profiles p, public.family_verify_notices v
     where u.id = c.user_id and p.id = c.parent_id and v.parent_id = c.parent_id
       and p.identity_checked_at is null and v.sent_at < now() - interval '14 days'
    returning u.id
  ) select count(*) into n from gone;
  return n;
end $$;

-- ── Grants ───────────────────────────────────────────────────

revoke execute on function public.family_session_key() from public, anon, authenticated;
revoke execute on function public.parent_unlocked_for(uuid, text) from public, anon, authenticated;
grant execute on function public.parent_unlocked_for(uuid, text) to service_role;
-- The two below are in the progress_read_children policy, so the signed-in role
-- runs them; each says only something about the caller's own session.
revoke execute on function public.parent_unlocked() from public, anon;
revoke execute on function public.session_child() from public, anon;
grant execute on function public.parent_unlocked(), public.session_child() to authenticated;
revoke execute on function public.require_parent_unlocked() from public, anon, authenticated;
revoke execute on function public.family_session_set(uuid, text, boolean, uuid) from public, anon, authenticated;
revoke execute on function public.family_session_state() from public, anon;
grant execute on function public.family_session_state() to authenticated;
revoke execute on function public.lock_family_session() from public, anon;
grant execute on function public.lock_family_session() to authenticated;
revoke execute on function public.pin_matches(text, text) from public, anon, authenticated;
revoke execute on function public.add_family_child(uuid, uuid, text, text, text[], text, text, text, text) from public, anon, authenticated;
grant execute on function public.add_family_child(uuid, uuid, text, text, text[], text, text, text, text) to service_role;
revoke execute on function public.child_submit_report(uuid, text, int, text, text, text) from public, anon;
grant execute on function public.child_submit_report(uuid, text, int, text, text, text) to authenticated;
revoke execute on function public.child_past_cutoff(uuid) from public, anon, authenticated;
revoke execute on function public.families_to_notify() from public, anon, authenticated;
revoke execute on function public.family_notice_sent(uuid) from public, anon, authenticated;
revoke execute on function public.purge_unverified_families() from public, anon, authenticated;
grant execute on function public.families_to_notify(), public.family_notice_sent(uuid), public.purge_unverified_families() to service_role;

-- Daily at 04:05 UTC, after the other retention jobs.
select cron.schedule('examstdy-unverified-families', '5 4 * * *', $cron$ select public.purge_unverified_families(); $cron$);
