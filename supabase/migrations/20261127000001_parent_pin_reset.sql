-- Parent accounts: "Forgot PIN?" for the parent PIN (owner approved 2026-11-19;
-- compliance reports/compliance/2026-11-19-minors-picker-r2.md S2, R1, R3).
-- Runs after 20261126000001_family_lock.sql. Nothing changes while
-- app_settings.minor_accounts stays off (the default; not touched here).
--
--   * Two ways back from a forgotten parent PIN, both through the "family"
--     Edge Function (service role), each ending in parent_pin_reset_apply():
--       (a) the account password, entered again (the function signs in with
--           it to check it; Google-only accounts use (b));
--       (b) a one-time link emailed to the parent's confirmed address:
--           parent_pin_reset_tokens keeps only a SHA-256 of it, valid
--           30 minutes, used once (parent_pin_reset_redeem()).
--     Either sets a new parent PIN (never one of the children's), clears the
--     parent PIN's lockout, and unlocks the caller's session (ending child
--     mode there). A child in child mode can't finish either without the
--     parent's password or mailbox. Every attempt is logged
--     (parent_pin_reset_log, 90 days) and rate-limited: 5 password tries and
--     3 emailed links per parent per hour (parent_pin_reset_allowed()).
--   * The account function's change-password (R1) and set-contacts (R3) check
--     the family lock with parent_unlocked_for() (20261126000001); no change here.
--
-- Reverting: drop function if exists public.parent_pin_reset_apply(uuid, text, text, text),
--   public.parent_pin_reset_allowed(uuid, text), public.parent_pin_reset_log_add(uuid, text, text),
--   public.parent_pin_reset_token_add(uuid, text), public.parent_pin_reset_redeem(text, text, uuid, text),
--   public.purge_parent_pin_resets();
--   drop table if exists public.parent_pin_reset_tokens, public.parent_pin_reset_log;
--   select cron.unschedule('examstdy-parent-pin-resets');

create table if not exists public.parent_pin_reset_tokens (
  token_hash text primary key check (token_hash ~ '^[0-9a-f]{64}$'),
  parent_id uuid not null references auth.users (id) on delete cascade,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '30 minutes',
  used_at timestamptz
);
create index if not exists parent_pin_reset_tokens_parent on public.parent_pin_reset_tokens (parent_id);
alter table public.parent_pin_reset_tokens enable row level security;
revoke all on public.parent_pin_reset_tokens from anon, authenticated;

create table if not exists public.parent_pin_reset_log (
  id bigint generated always as identity primary key,
  parent_id uuid not null references auth.users (id) on delete cascade,
  route text not null check (route in ('password', 'email', 'link')),
  outcome text not null check (outcome in ('ok', 'wrong-password', 'sent', 'invalid', 'pin', 'pin-child', 'rate-limited', 'not-a-parent')),
  at timestamptz not null default now()
);
create index if not exists parent_pin_reset_log_parent on public.parent_pin_reset_log (parent_id, at);
alter table public.parent_pin_reset_log enable row level security;
revoke all on public.parent_pin_reset_log from anon, authenticated;

create or replace function public.parent_pin_reset_log_add(p_parent uuid, p_route text, p_outcome text)
returns void language sql security definer set search_path = '' as $$
  insert into public.parent_pin_reset_log (parent_id, route, outcome) values (p_parent, p_route, p_outcome)
$$;

-- May this parent try route p_route now? Password: 5 tries an hour; email: 3 links an hour.
create or replace function public.parent_pin_reset_allowed(p_parent uuid, p_route text)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.minor_accounts_enabled()
     and exists (select 1 from public.profiles where id = p_parent and role = 'parent')
     and (select count(*) from public.parent_pin_reset_log
           where parent_id = p_parent and route = p_route and at > now() - interval '1 hour'
             and outcome in ('ok', 'wrong-password', 'sent', 'pin', 'pin-child'))
         < case p_route when 'password' then 5 when 'email' then 3 else 0 end
$$;

-- The function proved it's the parent (password, or a link from their
-- mailbox): sets the new parent PIN (exactly 4 digits, not trivial, never a
-- child's), clears its lockout, and unlocks p_session (null: no session to
-- unlock, the link was opened elsewhere). -> { state: ok | pin | pin-child | not-a-parent | feature-off }.
create or replace function public.parent_pin_reset_apply(p_parent uuid, p_session text, p_pin text, p_route text)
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
  perform public.parent_pin_reset_log_add(p_parent, p_route, v_state);
  return jsonb_build_object('state', v_state);
end $$;

-- A new emailed link: its SHA-256 (the function makes the token and emails it).
-- Older unused links of the parent stop working.
create or replace function public.parent_pin_reset_token_add(p_parent uuid, p_hash text)
returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from public.parent_pin_reset_tokens where parent_id = p_parent and used_at is null;
  insert into public.parent_pin_reset_tokens (token_hash, parent_id) values (p_hash, p_parent);
  perform public.parent_pin_reset_log_add(p_parent, 'email', 'sent');
end $$;

-- The emailed link, used: once, within 30 minutes. p_caller: the signed-in
-- account opening it (its session is unlocked only if it is that parent).
-- -> { state: ok | invalid | pin | pin-child | feature-off, parent }.
create or replace function public.parent_pin_reset_redeem(p_hash text, p_session text, p_caller uuid, p_pin text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  t public.parent_pin_reset_tokens;
  r jsonb;
begin
  if not public.minor_accounts_enabled() then return jsonb_build_object('state', 'feature-off'); end if;
  select * into t from public.parent_pin_reset_tokens where token_hash = p_hash for update;
  if not found or t.used_at is not null or t.expires_at < now() then return jsonb_build_object('state', 'invalid'); end if;
  r := public.parent_pin_reset_apply(t.parent_id, case when p_caller = t.parent_id then p_session end, p_pin, 'link');
  -- A PIN the rules refuse leaves the link usable (the parent tries another PIN).
  if r ->> 'state' = 'ok' then update public.parent_pin_reset_tokens set used_at = now() where token_hash = p_hash; end if;
  return r || jsonb_build_object('parent', t.parent_id);
end $$;

-- Retention: links a day after they stop working; the log after 90 days.
create or replace function public.purge_parent_pin_resets()
returns void language sql security definer set search_path = '' as $$
  delete from public.parent_pin_reset_tokens where expires_at < now() - interval '1 day';
  delete from public.parent_pin_reset_log where at < now() - interval '90 days';
$$;

revoke execute on function public.parent_pin_reset_log_add(uuid, text, text) from public, anon, authenticated;
revoke execute on function public.parent_pin_reset_allowed(uuid, text) from public, anon, authenticated;
revoke execute on function public.parent_pin_reset_apply(uuid, text, text, text) from public, anon, authenticated;
revoke execute on function public.parent_pin_reset_token_add(uuid, text) from public, anon, authenticated;
revoke execute on function public.parent_pin_reset_redeem(text, text, uuid, text) from public, anon, authenticated;
revoke execute on function public.purge_parent_pin_resets() from public, anon, authenticated;
grant execute on function public.parent_pin_reset_log_add(uuid, text, text), public.parent_pin_reset_allowed(uuid, text),
  public.parent_pin_reset_apply(uuid, text, text, text), public.parent_pin_reset_token_add(uuid, text),
  public.parent_pin_reset_redeem(text, text, uuid, text), public.purge_parent_pin_resets() to service_role;

-- Daily at 04:10 UTC.
select cron.schedule('examstdy-parent-pin-resets', '10 4 * * *', $cron$ select public.purge_parent_pin_resets(); $cron$);
