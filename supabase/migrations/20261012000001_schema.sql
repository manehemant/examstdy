-- Phase 4c: accounts, synced progress, parental consent and daily
-- parent/tutor reports. Run in order with the 0002 and 0003 migrations (see ../README.md).
--
-- Who can do what (Row Level Security, plus column grants):
--   * A signed-in student reads only their own rows in every table.
--   * They can change only: profiles.report_enabled / timezone / grade, and
--     their progress through save_progress() (which refuses while parental
--     consent is pending) or by deleting their own progress rows.
--   * Birth year and country are set once (sign-up metadata or
--     complete_profile()) and the consent status is computed by the database;
--     clients can't set either directly.
--   * Parent/tutor contacts, consent requests and report logs are written only
--     by the Edge Functions (service role), which also send the emails.
--   * Deleting the auth user deletes everything else (on delete cascade),
--     except consent_records: a pseudonymised proof of each consent that
--     outlives the account (see that table).
--   * Google sign-in: names, pictures and other profile fields are stripped
--     from auth.users and auth.identities as they are written (strip_auth_profile).
--   * Sharing progress with tutors or teachers needs a card-check consent
--     (email plus can't cover a disclosure): enforced by check constraints,
--     confirm_consent() and the account function (contacts-core.js).
--   * The consenting parent manages their consent with their own links
--     (parent_manage(): reports on/off, sharing off, approve or remove an
--     adult) and can always ask for fresh links by email
--     (parent_access_request()). Emailed links work once, used up only by a
--     button press, and expire (link_tokens, link_state(), open_link()); the
--     consent request works until the account is confirmed.

create extension if not exists pgcrypto with schema extensions;

-- The progress keys that may be stored: the app's synced localStorage keys
-- (sync.js STRATEGY; tests/phase4c-unit-test.js checks they are the same) and
-- "_digest". A new key stays on the device until it is added here, to sync.js,
-- to the privacy notice and (if it is new kind of data) to the consent notice
-- version (CONSENT_NOTICE_VERSION).
create or replace function public.progress_key_ok(p_key text)
returns boolean language sql immutable set search_path = '' as $$
  select p_key = any (array['_digest',
    'sat-prep-scores', 'sat-prep-seen', 'sat-prep-mistakes', 'sat-prep-tests', 'sat-prep-badges',
    'sat-prep-stats', 'sat-prep-daily', 'sat-prep-study-time', 'sat-prep-activity',
    'sat-prep-profile', 'sat-prep-goal', 'sat-prep-practice', 'sat-prep-settings',
    'sat-prep-level', 'sat-prep-plan', 'sat-prep-fulltest'])
$$;

-- ── Tables ──────────────────────────────────────────────────

-- The consent age per country ('*' = everyone else). Rows: 20261012000002_consent_ages.sql,
-- generated from consent.js (node supabase/build-consent-sql.js).
create table if not exists public.consent_ages (
  country text primary key check (country = '*' or country ~ '^[A-Z]{2}$'),
  age smallint not null check (age between 10 and 21),
  basis text not null default ''
);

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  birth_year smallint check (birth_year between 1900 and 2200),
  country text check (country ~ '^[A-Z]{2}$'),
  grade smallint check (grade between 1 and 12),
  -- incomplete: no birth year/country yet (Google or email-link sign-up)
  -- not_required: old enough for their country; pending: waiting for a parent;
  -- confirmed: a parent confirmed (consent_method says how)
  consent_status text not null default 'incomplete'
    check (consent_status in ('incomplete', 'not_required', 'pending', 'confirmed')),
  -- card: card check in a USD 0.50 Stripe payment, refunded (US under 13, COPPA);
  -- email_plus: the parent's confirmation plus a delayed confirmatory email;
  -- email: plain email confirmation (kept for the record; not used for new consents)
  consent_method text check (consent_method in ('card', 'email_plus', 'email')),
  -- The parent's separate choice on the consent page (unticked by default):
  -- may the student share progress with tutors or teachers the parent approves?
  -- Only with a card-check consent; the parent can turn it off later (parent_manage()).
  share_allowed boolean not null default false,
  report_enabled boolean not null default true,
  timezone text check (char_length(timezone) <= 64),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_active_at timestamptz not null default now(),
  constraint share_needs_card check (not share_allowed or consent_method = 'card')
);

-- One row per synced localStorage key (progress_key_ok()), plus "_digest": the
-- small summary the daily report reads (written by sync.js). rev counts writes,
-- for optimistic concurrency in save_progress(). Per student: at most 64 keys
-- (progress_limit(), a backstop: the allowlist has 17), value up to 2 MB, meta
-- up to 64 KB.
create table if not exists public.progress (
  user_id uuid not null references auth.users (id) on delete cascade,
  key text not null check (public.progress_key_ok(key)),
  value jsonb,
  meta jsonb not null default '{}'::jsonb,
  rev bigint not null default 1,
  updated_at timestamptz not null default clock_timestamp(),
  primary key (user_id, key),
  constraint progress_value_size check (pg_column_size(value) <= 2000000),
  constraint progress_meta_size check (octet_length(meta::text) <= 65536)
);
create index if not exists progress_user_updated on public.progress (user_id, updated_at);

-- Parents and tutors who get the daily report (at most 3 per student). Reports
-- go only to confirmed, not unsubscribed contacts. The links in their emails
-- carry per-email tokens kept in link_tokens (below), never here.
--   kind 'parent': the parent who gave consent. Never removed except with the
--     account (keep_parent_contact); only they can withdraw. Their reports
--     don't depend on the student's report_enabled (only they can stop them),
--     and every email to them carries fresh "manage my consent" and withdraw
--     links (parent_manage()).
--   approval: 'none' (no parent involved: the student is old enough, or this
--     is the parent), 'requested' (a student who needed consent asked to add
--     this adult; nothing has been sent to them; the consenting parent got an
--     approve/decline email), 'approved' (the parent approved; the adult got
--     their confirm-your-email invite).
--   Invites and requests not confirmed within 14 days are deleted (run_retention).
create table if not exists public.parent_contacts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  email text not null check (char_length(email) <= 254 and email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  kind text not null default 'contact' check (kind in ('parent', 'contact')),
  approval text not null default 'none' check (approval in ('none', 'requested', 'approved')),
  approved_at timestamptz,
  created_at timestamptz not null default now(),
  confirmed_at timestamptz,
  unsubscribed_at timestamptz,
  unique (user_id, email),
  -- An adult waiting for the parent's approval can't have confirmed anything.
  constraint contact_approved_first check (approval <> 'requested' or confirmed_at is null)
);
-- Until fix round 5 the links were derived from these (HMAC with a version):
-- every email had the same, never-expiring links. Gone with link_tokens.
alter table public.parent_contacts drop column if exists token_version, drop column if exists link_token_hash,
  drop column if exists revoke_token_hash, drop column if exists approval_token_hash;

-- Parental consent requests. Only a hash of the emailed token is stored; it
-- works for 7 days, until the account is confirmed (it only ever leads to the
-- consent step): each press of the consent page's button (open_link()) gives
-- the page a short session; token_used_at is the first. method is fixed when the request is made
-- (consent_method_for(country)). card: the latest Stripe Checkout session the
-- parent started (card_session_id; no card data is ever stored; the parent's
-- sharing choice travels in the session's metadata, so it can't change between
-- checkout and payment). plus_due_at is when the confirmation email with the
-- withdraw link is due (card: at once; email_plus: the confirmatory email, 24
-- hours after the parent confirmed), plus_sent_at when it went.
create table if not exists public.consents (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  parent_email text not null,
  token_hash text not null unique,
  token_used_at timestamptz,
  method text not null default 'email_plus' check (method in ('card', 'email_plus', 'email')),
  notice_version text,
  share_allowed boolean,
  card_session_id text unique,
  sent_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '7 days',
  confirmed_at timestamptz,
  plus_due_at timestamptz,
  plus_sent_at timestamptz,
  constraint consent_share_needs_card check (share_allowed is not true or method = 'card')
);
alter table public.consents add column if not exists token_used_at timestamptz;
create index if not exists consents_user on public.consents (user_id, sent_at desc);
create index if not exists consents_plus_due on public.consents (plus_due_at) where plus_sent_at is null;

-- Proof of each parental consent, kept after the account is deleted (GDPR Art.
-- 7(1), DPDP s.6(10)). Pseudonymised: no email, no name, no progress; the
-- account is identified only by consent_subject(user id), a SHA-256 hash.
-- Not linked to auth.users, so deleting the account doesn't delete it; it
-- gets deleted_at instead (trigger on profiles). Retention: [legal to set]
-- (nothing deletes these rows yet; see supabase/README.md).
create table if not exists public.consent_records (
  id bigint generated always as identity primary key,
  subject_hash text not null,
  country text,
  age_band text check (age_band in ('under-13', '13-15', '16-17', '18+')),
  method text not null check (method in ('card', 'email_plus', 'email')),
  notice_version text not null,
  share_allowed boolean not null default false,
  given_at timestamptz not null default now(),
  -- The parent turned sharing off later (parent_manage(), "sharing-off").
  share_withdrawn_at timestamptz,
  withdrawn_at timestamptz,
  deleted_at timestamptz
);
create index if not exists consent_records_subject on public.consent_records (subject_hash);

-- One row per report email (kept 90 days, see run_retention()). The unique
-- index makes the hourly job safe to re-run: a report is claimed before sending.
create table if not exists public.report_log (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  contact_id uuid references public.parent_contacts (id) on delete set null,
  report_day date not null,
  status text not null default 'sending' check (status in ('sending', 'sent', 'failed')),
  provider_id text,
  error text,
  created_at timestamptz not null default now()
);
create unique index if not exists report_log_once on public.report_log (contact_id, report_day);
create index if not exists report_log_created on public.report_log (created_at);

-- Card-check refunds (_shared/stripe.ts). A row is written before each refund
-- and deleted once Stripe confirms it, so a refund that failed stays here and
-- is retried every hour (daily-report) until it works; attempts and last_error
-- show the owner which ones need a look. From 3 failed tries the owner is
-- emailed (OPS_ALERT_EMAIL; alerted_at: at most once a day per row). Not
-- linked to the account: a refund we owe outlives a withdrawal. Holds only
-- Stripe's payment reference.
create table if not exists public.card_refunds (
  payment_intent text primary key check (payment_intent ~ '^pi_[A-Za-z0-9_]+$'),
  created_at timestamptz not null default now(),
  attempts int not null default 0,
  last_attempt_at timestamptz,
  last_error text,
  alerted_at timestamptz
);
alter table public.card_refunds add column if not exists alerted_at timestamptz;

-- Requests for a fresh "manage my consent" link (parent_access_request()),
-- for rate limiting only: a keyed hash of the address (HMAC with the Edge
-- Functions' TOKEN_SECRET, so it can't be reversed by hashing guesses), kept
-- one day.
create table if not exists public.link_requests (
  id bigint generated always as identity primary key,
  email_hash text not null,
  created_at timestamptz not null default now()
);
create index if not exists link_requests_hash on public.link_requests (email_hash, created_at);

-- The tokens in the links we email to parents and tutors (H1), and the short
-- page sessions they are exchanged for. Only the SHA-256 of a token is kept,
-- so a copy of the table opens nothing.
--   kind 'link': one per link per email, minted when the email is built
--     (_shared/util.ts mintLink()). purpose: manage | revoke | approve (the
--     approve and decline links) | remove (in "You approved …", sent to the
--     parent after each approval: removes that adult; contact_id is the
--     adult's row) | contact (a tutor confirms their address) | unsubscribe. A link works once: loading confirm.html only checks it
--     (link_state(), reads only, so a mail scanner uses nothing up); the
--     parent's button press exchanges it (open_link()) for a session and the
--     link is used up, so the address in the browser's history opens nothing
--     later. Expiry: 7 days after it was
--     sent (approve: 2, compliance R5-1; contact: 14, the life of an invite;
--     contacts-core.js LINK_TTL_DAYS, set by mintLink()). Unsubscribe links are the
--     exception (List-Unsubscribe, RFC 8058: they must keep working in one
--     click): reusable for 60 days, and they can only stop or restart that
--     contact's reports, never delete anything.
--   kind 'session': what the page holds in sessionStorage (never in the
--     address) while the parent uses it; 30 minutes after its last use
--     (link_session()). Same purposes plus consent (the consent request's own
--     token is consents.token_hash). A manage session may also withdraw.
--   A contact or consent deleted later leaves the row with no target
--   ("gone"), so a withdraw link after the account was deleted says so.
--   run_retention() deletes rows a day after they expire.
create table if not exists public.link_tokens (
  id bigint generated always as identity primary key,
  token_hash text not null unique check (token_hash ~ '^[0-9a-f]{64}$'),
  kind text not null check (kind in ('link', 'session')),
  purpose text not null check (purpose in ('consent', 'manage', 'revoke', 'approve', 'remove', 'contact', 'unsubscribe')),
  contact_id uuid references public.parent_contacts (id) on delete set null,
  consent_id uuid references public.consents (id) on delete set null,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz,
  constraint link_consent_only_session check (purpose <> 'consent' or kind = 'session')
);
create index if not exists link_tokens_contact on public.link_tokens (contact_id);
create index if not exists link_tokens_consent on public.link_tokens (consent_id);
create index if not exists link_tokens_expires on public.link_tokens (expires_at);

-- ── Consent rules ───────────────────────────────────────────

create or replace function public.consent_age_for(p_country text)
returns smallint language sql stable set search_path = '' as $$
  select coalesce(
    (select age from public.consent_ages where country = p_country),
    (select age from public.consent_ages where country = '*'),
    16::smallint)
$$;

-- Only the birth year is known, so a student counts as under the age in the
-- year they reach it (they may not have had their birthday yet). Same rule as
-- consent.js needsConsent().
create or replace function public.consent_status_for(p_birth_year int, p_country text)
returns text language sql stable set search_path = '' as $$
  select case
    when p_birth_year is null or p_country is null then 'incomplete'
    when extract(year from now())::int - p_birth_year <= public.consent_age_for(p_country) then 'pending'
    else 'not_required'
  end
$$;

-- How a parent confirms (same rule as consent.js consentMethod()): a card
-- check for US students, territories included (COPPA, under 13: 16 CFR
-- 312.5(b)(2)(ii)); email plus a delayed confirmatory email everywhere else.
create or replace function public.consent_method_for(p_country text)
returns text language sql immutable set search_path = '' as $$
  select case when p_country in ('US', 'PR', 'GU', 'VI', 'AS', 'MP', 'UM') then 'card' else 'email_plus' end
$$;

create or replace function public.can_sync(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.profiles where id = p_user and consent_status in ('not_required', 'confirmed'))
$$;

-- ── New accounts ────────────────────────────────────────────

-- Google (and any other provider) sends name, picture and more with each
-- sign-in, before anyone knows whether the user is a child. Only what Auth
-- and the app need is kept: the provider's account id and email, and the
-- sign-up form's own fields. Runs before every insert and update, so a later
-- Google sign-in can't bring the name or picture back.
create or replace function public.strip_auth_profile()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  keep_user text[] := array['sub', 'iss', 'provider_id', 'email', 'email_verified', 'phone_verified',
                            'birth_year', 'country', 'grade', 'timezone', 'parent_email'];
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

drop trigger if exists strip_auth_profile on auth.users;
create trigger strip_auth_profile before insert or update of raw_user_meta_data on auth.users
  for each row execute function public.strip_auth_profile();
drop trigger if exists strip_auth_profile on auth.identities;
create trigger strip_auth_profile before insert or update of identity_data on auth.identities
  for each row execute function public.strip_auth_profile();


-- Every new auth user gets a profile, from the sign-up form's metadata when
-- there is any (email + password sign-up sends birth_year, country, grade, timezone).
create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  m jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  y int := extract(year from now())::int;
  v_year int;
  v_country text;
  v_grade int;
begin
  begin v_year := nullif(m ->> 'birth_year', '')::int; exception when others then v_year := null; end;
  begin v_grade := nullif(m ->> 'grade', '')::int; exception when others then v_grade := null; end;
  v_country := upper(nullif(m ->> 'country', ''));
  if v_year is not null and (v_year > y - 5 or v_year < y - 100) then v_year := null; end if;
  if v_country is not null and v_country !~ '^[A-Z]{2}$' then v_country := null; end if;
  if v_grade is not null and (v_grade < 1 or v_grade > 12) then v_grade := null; end if;
  if v_year is null or v_country is null then v_year := null; v_country := null; end if;
  insert into public.profiles (id, birth_year, country, grade, timezone, consent_status)
  values (new.id, v_year, v_country, v_grade, left(nullif(m ->> 'timezone', ''), 64), public.consent_status_for(v_year, v_country))
  on conflict (id) do nothing;
  return new;
end $$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- Sets birth year and country once (Google and email-link sign-ups), and the
-- grade. Returns the consent status. A parent email is kept in the user's
-- metadata so the consent request can be sent from any device.
create or replace function public.complete_profile(p_birth_year int, p_country text, p_grade int, p_timezone text, p_parent_email text)
returns text language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  y int := extract(year from now())::int;
  cur public.profiles;
  c text := upper(coalesce(p_country, ''));
  st text;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  select * into cur from public.profiles where id = uid for update;
  if not found then
    insert into public.profiles (id) values (uid) returning * into cur;
  end if;
  if cur.birth_year is not null then
    raise exception 'locked: birth year and country are already set' using errcode = '22023';
  end if;
  if p_birth_year is null or p_birth_year > y - 5 or p_birth_year < y - 100 then
    raise exception 'invalid birth year' using errcode = '22023';
  end if;
  if c !~ '^[A-Z]{2}$' then raise exception 'invalid country' using errcode = '22023'; end if;
  if p_grade is not null and (p_grade < 1 or p_grade > 12) then raise exception 'invalid grade' using errcode = '22023'; end if;
  st := public.consent_status_for(p_birth_year, c);
  update public.profiles
     set birth_year = p_birth_year, country = c, grade = p_grade,
         timezone = coalesce(left(nullif(p_timezone, ''), 64), timezone),
         consent_status = st, updated_at = now()
   where id = uid;
  if st = 'pending' and p_parent_email is not null and p_parent_email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' then
    update auth.users
       set raw_user_meta_data = coalesce(raw_user_meta_data, '{}'::jsonb) || jsonb_build_object('parent_email', lower(p_parent_email))
     where id = uid;
  end if;
  return st;
end $$;

-- ── Consent: confirming, the lasting record, withdrawing ─────

-- The pseudonym of an account in consent_records.
create or replace function public.consent_subject(p_user uuid)
returns text language sql immutable set search_path = '' as $$
  select encode(extensions.digest('satprep-consent:' || p_user::text, 'sha256'), 'hex')
$$;

-- Called by the Edge Functions (service role) once the parent has confirmed
-- by the request's method: the "links" function for email_plus, the Stripe
-- webhook or the return check for card. In one transaction: the request, the
-- profile (confirmed, method, the sharing choice), the parent as the first
-- report contact, and a consent record. Sharing is only ever allowed with a
-- card check (email plus can't cover a disclosure), whatever p_share says.
-- The confirmation email with the withdraw link falls due at once for a card
-- consent and p_plus_after later for email plus (plus_due_at; sent by the
-- caller or the hourly daily-report run). Returns { state, user_id, method,
-- parent_email, share_allowed }; state is confirmed, done (already), expired
-- or invalid.
create or replace function public.confirm_consent(p_consent uuid, p_method text, p_notice_version text, p_share boolean,
                                                  p_plus_after interval default interval '24 hours')
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  c public.consents;
  p public.profiles;
  y int := extract(year from now())::int;
  a int;
  v_share boolean;
begin
  select * into c from public.consents where id = p_consent for update;
  if not found then return jsonb_build_object('state', 'invalid'); end if;
  if p_method is distinct from c.method or coalesce(p_notice_version, '') = '' then
    raise exception 'consent method or notice version missing' using errcode = '22023';
  end if;
  select * into p from public.profiles where id = c.user_id for update;
  if not found then return jsonb_build_object('state', 'invalid'); end if;
  if c.confirmed_at is not null or p.consent_status = 'confirmed' then
    return jsonb_build_object('state', 'done', 'user_id', c.user_id, 'method', p.consent_method);
  end if;
  if c.expires_at < now() then return jsonb_build_object('state', 'expired', 'user_id', c.user_id); end if;
  if p.consent_status <> 'pending' then return jsonb_build_object('state', 'invalid'); end if;
  v_share := coalesce(p_share, false) and c.method = 'card';
  update public.consents
     set confirmed_at = now(), notice_version = p_notice_version, share_allowed = v_share,
         plus_due_at = case when c.method = 'email_plus' then now() + p_plus_after else now() end
   where id = c.id;
  update public.profiles
     set consent_status = 'confirmed', consent_method = c.method, share_allowed = v_share, updated_at = now()
   where id = c.user_id;
  -- The confirming parent is the student's first report contact.
  insert into public.parent_contacts (user_id, email, kind, approval, confirmed_at)
  values (c.user_id, c.parent_email, 'parent', 'none', now())
  on conflict (user_id, email) do update set kind = 'parent', approval = 'none', confirmed_at = now(), unsubscribed_at = null;
  a := y - p.birth_year;
  insert into public.consent_records (subject_hash, country, age_band, method, notice_version, share_allowed)
  values (public.consent_subject(c.user_id), p.country,
          case when p.birth_year is null then null when a <= 12 then 'under-13' when a <= 15 then '13-15' when a <= 17 then '16-17' else '18+' end,
          c.method, p_notice_version, v_share);
  return jsonb_build_object('state', 'confirmed', 'user_id', c.user_id, 'method', c.method, 'parent_email', c.parent_email, 'share_allowed', v_share);
end $$;

-- ── Emailed links: one use, then a short page session ───────

-- What an emailed link would open, without using it (links function "check",
-- service role): what confirm.html asks when the page loads, so a mail
-- scanner that opens the link and runs its JavaScript uses nothing up. Reads
-- only. Returns { state: ready, contact_id | consent_id } or { state } with
-- state used, expired, gone, done or invalid, as open_link() would.
create or replace function public.link_state(p_token text, p_purpose text)
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  h text;
  t public.link_tokens;
  c public.consents;
begin
  if p_token is null or p_token !~ '^[0-9a-f]{48}$' then return jsonb_build_object('state', 'invalid'); end if;
  h := encode(extensions.digest(p_token, 'sha256'), 'hex');
  if p_purpose = 'consent' then
    select * into c from public.consents where token_hash = h;
    if not found then return jsonb_build_object('state', 'invalid'); end if;
    if c.confirmed_at is not null or exists (select 1 from public.profiles where id = c.user_id and consent_status = 'confirmed') then
      return jsonb_build_object('state', 'done');
    end if;
    if c.expires_at < now() then return jsonb_build_object('state', 'expired'); end if;
    return jsonb_build_object('state', 'ready', 'consent_id', c.id);
  end if;
  select * into t from public.link_tokens where token_hash = h and kind = 'link';
  if not found or t.purpose is distinct from p_purpose then return jsonb_build_object('state', 'invalid'); end if;
  if t.used_at is not null then return jsonb_build_object('state', 'used'); end if;
  if t.expires_at < now() then return jsonb_build_object('state', 'expired'); end if;
  if t.contact_id is null then return jsonb_build_object('state', 'gone'); end if;
  return jsonb_build_object('state', 'ready', 'contact_id', t.contact_id);
end $$;

-- Opens an emailed link (links function "open", service role), only when the
-- parent presses the page's button (never on loading it). p_purpose is
-- what the page was opened for (confirm.html's a=, decline counting as
-- approve). Uses the link up and starts a page session. Two kinds are
-- reusable: unsubscribe links (RFC 8058), and the consent request, which only
-- ever leads to the consent step itself; it works until the account is
-- confirmed or the request expires (token_used_at notes the first opening).
-- Returns { state: ready, session } or { state } with state:
-- used (opened before), expired, gone (its contact or account was deleted),
-- done (consent: the account is already confirmed) or invalid. One at a time
-- per link (for update), so two tabs opening it at once get one session.
create or replace function public.open_link(p_token text, p_purpose text, p_session_minutes int default 30)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  h text;
  t public.link_tokens;
  c public.consents;
  s text := encode(extensions.gen_random_bytes(24), 'hex');
  until timestamptz := now() + make_interval(mins => greatest(1, least(coalesce(p_session_minutes, 30), 120)));
begin
  if p_token is null or p_token !~ '^[0-9a-f]{48}$' then return jsonb_build_object('state', 'invalid'); end if;
  h := encode(extensions.digest(p_token, 'sha256'), 'hex');
  if p_purpose = 'consent' then
    select * into c from public.consents where token_hash = h for update;
    if not found then return jsonb_build_object('state', 'invalid'); end if;
    if c.confirmed_at is not null or exists (select 1 from public.profiles where id = c.user_id and consent_status = 'confirmed') then
      return jsonb_build_object('state', 'done');
    end if;
    if c.expires_at < now() then return jsonb_build_object('state', 'expired'); end if;
    update public.consents set token_used_at = coalesce(token_used_at, now()) where id = c.id;
    insert into public.link_tokens (token_hash, kind, purpose, consent_id, expires_at)
    values (encode(extensions.digest(s, 'sha256'), 'hex'), 'session', 'consent', c.id, until);
    return jsonb_build_object('state', 'ready', 'session', s);
  end if;
  select * into t from public.link_tokens where token_hash = h and kind = 'link' for update;
  if not found or t.purpose is distinct from p_purpose then return jsonb_build_object('state', 'invalid'); end if;
  if t.used_at is not null then return jsonb_build_object('state', 'used'); end if;
  if t.expires_at < now() then return jsonb_build_object('state', 'expired'); end if;
  if t.contact_id is null then return jsonb_build_object('state', 'gone'); end if;
  if t.purpose <> 'unsubscribe' then update public.link_tokens set used_at = now() where id = t.id; end if;
  insert into public.link_tokens (token_hash, kind, purpose, contact_id, expires_at)
  values (encode(extensions.digest(s, 'sha256'), 'hex'), 'session', t.purpose, t.contact_id, until);
  return jsonb_build_object('state', 'ready', 'session', s);
end $$;

-- A page session (links function, service role): which contact or consent it
-- is for, if it is one of p_purposes and not timed out; each use gives it
-- another p_session_minutes. Returns { state: ready, purpose, contact_id,
-- consent_id } or { state } with state: timeout, gone or invalid.
create or replace function public.link_session(p_session text, p_purposes text[], p_session_minutes int default 30)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  t public.link_tokens;
begin
  if p_session is null or p_session !~ '^[0-9a-f]{48}$' then return jsonb_build_object('state', 'invalid'); end if;
  select * into t from public.link_tokens
   where token_hash = encode(extensions.digest(p_session, 'sha256'), 'hex') and kind = 'session' for update;
  if not found or not (t.purpose = any (p_purposes)) then return jsonb_build_object('state', 'invalid'); end if;
  if t.expires_at < now() then return jsonb_build_object('state', 'timeout'); end if;
  if t.contact_id is null and t.consent_id is null then return jsonb_build_object('state', 'gone'); end if;
  update public.link_tokens
     set expires_at = now() + make_interval(mins => greatest(1, least(coalesce(p_session_minutes, 30), 120)))
   where id = t.id;
  return jsonb_build_object('state', 'ready', 'purpose', t.purpose, 'contact_id', t.contact_id, 'consent_id', t.consent_id);
end $$;

-- ── The consenting parent's own page ─────────────────────────

-- What the parent's "manage" page shows and does (links function, service
-- role, for the parent contact a manage session belongs to). p_op: view |
-- reports-on | reports-off | sharing-off | remove | approve | decline (the
-- last three with p_contact). Sharing can only be turned off here: allowing it
-- needs a new card check. Turning it off removes every other adult and is
-- noted on the consent record. approve: only while sharing is allowed; the
-- caller then emails that adult their invite (approved: { id, email }).
-- Returns { state: ready | invalid, student_email, method, reports,
-- share_allowed, contacts: [{ id, email, status }], approved? } after the change.
drop function if exists public.parent_manage(text, text, uuid);
create or replace function public.parent_manage(p_parent uuid, p_op text, p_contact uuid default null)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  pc public.parent_contacts;
  pr public.profiles;
  ap public.parent_contacts;
begin
  select * into pc from public.parent_contacts where id = p_parent and kind = 'parent' and confirmed_at is not null;
  if not found then return jsonb_build_object('state', 'invalid'); end if;
  if p_op = 'reports-on' then
    update public.parent_contacts set unsubscribed_at = null where id = pc.id;
  elsif p_op = 'reports-off' then
    update public.parent_contacts set unsubscribed_at = coalesce(unsubscribed_at, now()) where id = pc.id;
  elsif p_op = 'sharing-off' then
    update public.profiles set share_allowed = false, updated_at = now() where id = pc.user_id;
    delete from public.parent_contacts where user_id = pc.user_id and kind = 'contact';
    update public.consent_records set share_withdrawn_at = now()
     where subject_hash = public.consent_subject(pc.user_id) and share_allowed and share_withdrawn_at is null and withdrawn_at is null;
  elsif p_op = 'remove' or p_op = 'decline' then
    delete from public.parent_contacts where id = p_contact and user_id = pc.user_id and kind = 'contact'
       and (p_op = 'remove' or approval = 'requested');
  elsif p_op = 'approve' then
    update public.parent_contacts x set approval = 'approved', approved_at = now()
      from public.profiles p
     where x.id = p_contact and x.user_id = pc.user_id and x.kind = 'contact' and x.approval = 'requested'
       and p.id = pc.user_id and p.share_allowed and p.consent_method = 'card'
    returning x.* into ap;
  elsif p_op is distinct from 'view' then
    raise exception 'unknown operation' using errcode = '22023';
  end if;
  select * into pr from public.profiles where id = pc.user_id;
  return jsonb_build_object(
    'state', 'ready',
    'student_email', (select email from auth.users where id = pc.user_id),
    'method', pr.consent_method,
    'reports', (select unsubscribed_at is null from public.parent_contacts where id = pc.id),
    'share_allowed', pr.share_allowed,
    'approved', case when ap.id is null then null else jsonb_build_object('id', ap.id, 'email', ap.email) end,
    'contacts', coalesce((select jsonb_agg(jsonb_build_object('id', x.id, 'email', x.email,
        'status', case when x.approval = 'requested' then 'awaiting-parent' when x.unsubscribed_at is not null then 'unsubscribed'
                       when x.confirmed_at is not null then 'active' else 'invited' end) order by x.created_at)
      from public.parent_contacts x where x.user_id = pc.user_id and x.kind = 'contact'), '[]'::jsonb));
end $$;

-- A parent who lost their emails asks for a fresh link (confirm.html?a=parent):
-- returns the accounts this address consented for, to email the links to
-- that address only. At most 3 requests per address a day; the answer to the
-- person asking is always the same, so it doesn't tell whether the address is
-- known. p_email_hash is the links function's HMAC of the address (H2: keyed,
-- so link_requests can't be reversed by hashing guessed addresses). Returns
-- { limited, accounts: [{ contact_id, student_email }] }; the links function
-- mints fresh manage and withdraw links for each contact_id.
drop function if exists public.parent_access_request(text);
create or replace function public.parent_access_request(p_email text, p_email_hash text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  e text := lower(trim(coalesce(p_email, '')));
  h text := lower(coalesce(p_email_hash, ''));
begin
  if e !~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' or char_length(e) > 254 then return jsonb_build_object('limited', false, 'accounts', '[]'::jsonb); end if;
  if h !~ '^[0-9a-f]{64}$' then raise exception 'p_email_hash must be a hex HMAC-SHA256' using errcode = '22023'; end if;
  perform pg_advisory_xact_lock(hashtext('access:' || h));
  if (select count(*) from public.link_requests where email_hash = h and created_at > now() - interval '1 day') >= 3 then
    return jsonb_build_object('limited', true, 'accounts', '[]'::jsonb);
  end if;
  insert into public.link_requests (email_hash) values (h);
  return jsonb_build_object('limited', false, 'accounts', coalesce((
    select jsonb_agg(jsonb_build_object('contact_id', pc.id, 'student_email', u.email))
      from public.parent_contacts pc join auth.users u on u.id = pc.user_id
     where pc.email = e and pc.kind = 'parent' and pc.confirmed_at is not null), '[]'::jsonb));
end $$;

-- Invalidates every link a contact was ever sent, and any page open with one
-- (owner's tool, e.g. after an email was forwarded or leaked; see
-- supabase/README.md). Every later email carries new links anyway.
create or replace function public.rotate_contact_tokens(p_contact uuid)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  if not exists (select 1 from public.parent_contacts where id = p_contact) then return null; end if;
  delete from public.link_tokens where contact_id = p_contact;
  return true;
end $$;

-- The parent withdrew (links function, before it deletes the account).
create or replace function public.record_consent_withdrawn(p_user uuid)
returns void language sql security definer set search_path = '' as $$
  update public.consent_records set withdrawn_at = now()
   where subject_hash = public.consent_subject(p_user) and withdrawn_at is null
$$;

-- Any account deletion (the student, the parent's withdrawal, retention)
-- removes the profile; the consent records stay, marked deleted.
create or replace function public.consent_records_on_delete()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.consent_records set deleted_at = now()
   where subject_hash = public.consent_subject(old.id) and deleted_at is null;
  return old;
end $$;
drop trigger if exists consent_records_on_delete on public.profiles;
create trigger consent_records_on_delete after delete on public.profiles
  for each row execute function public.consent_records_on_delete();

-- ── Progress ────────────────────────────────────────────────

-- Writes one key if nobody else wrote it since p_base_rev (0 = new key).
-- Returns { ok: true, row } or, on a conflict, { ok: false, row: current }.
-- Refused (consent_required) while the account waits for a parent.
create or replace function public.save_progress(p_key text, p_value jsonb, p_meta jsonb, p_base_rev bigint)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  r public.progress;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.can_sync(uid) then raise exception 'consent_required' using errcode = '42501'; end if;
  if not public.progress_key_ok(p_key) then raise exception 'invalid key' using errcode = '22023'; end if;
  if octet_length(coalesce(p_meta, '{}'::jsonb)::text) > 65536 then raise exception 'progress meta too large (64 KB at most)' using errcode = '22023'; end if;
  if coalesce(p_base_rev, 0) = 0 then
    insert into public.progress (user_id, key, value, meta, rev)
    values (uid, p_key, p_value, coalesce(p_meta, '{}'::jsonb), 1)
    on conflict (user_id, key) do nothing
    returning * into r;
  else
    update public.progress p
       set value = p_value, meta = coalesce(p_meta, '{}'::jsonb), rev = p.rev + 1, updated_at = clock_timestamp()
     where p.user_id = uid and p.key = p_key and p.rev = p_base_rev
    returning * into r;
  end if;
  if r.user_id is null then
    select * into r from public.progress p where p.user_id = uid and p.key = p_key;
    return jsonb_build_object('ok', false, 'row', case when r.user_id is null then null else
      jsonb_build_object('key', r.key, 'value', r.value, 'meta', r.meta, 'rev', r.rev, 'updated_at', r.updated_at) end);
  end if;
  update public.profiles set last_active_at = now()
   where id = uid and last_active_at < now() - interval '1 hour';
  return jsonb_build_object('ok', true, 'row',
    jsonb_build_object('key', r.key, 'value', r.value, 'meta', r.meta, 'rev', r.rev, 'updated_at', r.updated_at));
end $$;

-- ── Contacts: at most 3 per student ─────────────────────────

create or replace function public.contacts_limit()
returns trigger language plpgsql set search_path = '' as $$
begin
  if (select count(*) from public.parent_contacts where user_id = new.user_id and email <> new.email) >= 3 then
    raise exception 'at most 3 parent or tutor emails' using errcode = '22023';
  end if;
  return new;
end $$;
drop trigger if exists contacts_limit on public.parent_contacts;
create trigger contacts_limit before insert on public.parent_contacts
  for each row execute function public.contacts_limit();

-- The consenting parent can't be removed or turned into another contact:
-- not by the student, not by an Edge Function. Deleting the account (a cascade
-- from auth.users, so a nested trigger) still removes it.
create or replace function public.keep_parent_contact()
returns trigger language plpgsql set search_path = '' as $$
begin
  if old.kind = 'parent' and tg_op = 'DELETE' and pg_trigger_depth() <= 1 then
    raise exception 'the parent who gave consent can only be removed with the account' using errcode = '42501';
  end if;
  if old.kind = 'parent' and tg_op = 'UPDATE' and (new.kind <> 'parent' or new.email <> old.email or new.user_id <> old.user_id) then
    raise exception 'the parent who gave consent can''t be changed' using errcode = '42501';
  end if;
  return case when tg_op = 'DELETE' then old else new end;
end $$;
drop trigger if exists keep_parent_contact on public.parent_contacts;
create trigger keep_parent_contact before delete or update on public.parent_contacts
  for each row execute function public.keep_parent_contact();

-- ── Progress: at most 64 keys per student ───────────────────

create or replace function public.progress_limit()
returns trigger language plpgsql set search_path = '' as $$
begin
  -- One insert per student at a time, so two at once can't both pass the count.
  perform pg_advisory_xact_lock(hashtext('progress:' || new.user_id::text));
  if (select count(*) from public.progress where user_id = new.user_id and key <> new.key) >= 64 then
    raise exception 'at most 64 progress keys' using errcode = '22023';
  end if;
  return new;
end $$;
drop trigger if exists progress_limit on public.progress;
create trigger progress_limit before insert on public.progress
  for each row execute function public.progress_limit();

-- ── Retention (scheduled daily in 20261012000003_schedule.sql) ────────
--   report logs: 90 days
--   tutor/teacher requests the parent didn't approve, and invites the adult
--   didn't confirm, after 14 days (the parent row is always confirmed)
--   accounts still waiting for a parent, or never finished, after 30 days
--   accounts inactive for 24 months (no sync and no sign-in)
--   link requests (rate limiting): 1 day
--   emailed links and page sessions (link_tokens): a day after they expire
--   consent_records: kept; retention period [legal to set]
--   card_refunds: only until the refund went through (deleted then)
create or replace function public.run_retention()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  n_logs int; n_invites int; n_unconfirmed int; n_inactive int;
begin
  delete from public.report_log where created_at < now() - interval '90 days';
  get diagnostics n_logs = row_count;
  delete from public.link_requests where created_at < now() - interval '1 day';
  delete from public.link_tokens where expires_at < now() - interval '1 day';
  delete from public.parent_contacts
   where kind = 'contact' and confirmed_at is null
     and coalesce(approved_at, created_at) < now() - interval '14 days';
  get diagnostics n_invites = row_count;
  delete from auth.users u using public.profiles p
   where p.id = u.id and p.consent_status in ('pending', 'incomplete') and p.created_at < now() - interval '30 days';
  get diagnostics n_unconfirmed = row_count;
  delete from auth.users u using public.profiles p
   where p.id = u.id and p.last_active_at < now() - interval '24 months'
     and coalesce(u.last_sign_in_at, u.created_at) < now() - interval '24 months';
  get diagnostics n_inactive = row_count;
  return jsonb_build_object('report_logs', n_logs, 'expired_invites', n_invites, 'unconfirmed_accounts', n_unconfirmed, 'inactive_accounts', n_inactive);
end $$;

-- ── Row Level Security and grants ───────────────────────────

alter table public.consent_ages enable row level security;
alter table public.profiles enable row level security;
alter table public.progress enable row level security;
alter table public.parent_contacts enable row level security;
alter table public.consents enable row level security;
alter table public.report_log enable row level security;
alter table public.consent_records enable row level security;
alter table public.card_refunds enable row level security;
alter table public.link_requests enable row level security;
alter table public.link_tokens enable row level security;

revoke all on public.consent_ages, public.profiles, public.progress, public.parent_contacts, public.consents, public.report_log, public.consent_records,
  public.card_refunds, public.link_requests, public.link_tokens from anon, authenticated;
-- consent_records, card_refunds, link_requests, link_tokens: no policy and no grant, so
-- only the service role (and the security-definer functions above) can touch them.

grant select on public.consent_ages to anon, authenticated;
drop policy if exists consent_ages_read on public.consent_ages;
create policy consent_ages_read on public.consent_ages for select to anon, authenticated using (true);

grant select (id, birth_year, country, grade, consent_status, consent_method, share_allowed, report_enabled, timezone, created_at, last_active_at) on public.profiles to authenticated;
grant update (report_enabled, timezone, grade) on public.profiles to authenticated;
drop policy if exists profiles_read_own on public.profiles;
create policy profiles_read_own on public.profiles for select to authenticated using (id = (select auth.uid()));
drop policy if exists profiles_update_own on public.profiles;
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- Writes go through save_progress(); students may delete their own rows.
grant select, delete on public.progress to authenticated;
drop policy if exists progress_read_own on public.progress;
create policy progress_read_own on public.progress for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists progress_delete_own on public.progress;
create policy progress_delete_own on public.progress for delete to authenticated using (user_id = (select auth.uid()));

grant select (id, user_id, email, kind, approval, approved_at, created_at, confirmed_at, unsubscribed_at) on public.parent_contacts to authenticated;
drop policy if exists contacts_read_own on public.parent_contacts;
create policy contacts_read_own on public.parent_contacts for select to authenticated using (user_id = (select auth.uid()));

grant select (id, user_id, parent_email, method, notice_version, share_allowed, sent_at, expires_at, confirmed_at, plus_sent_at) on public.consents to authenticated;
drop policy if exists consents_read_own on public.consents;
create policy consents_read_own on public.consents for select to authenticated using (user_id = (select auth.uid()));

grant select (id, user_id, report_day, status, created_at) on public.report_log to authenticated;
drop policy if exists report_log_read_own on public.report_log;
create policy report_log_read_own on public.report_log for select to authenticated using (user_id = (select auth.uid()));

-- Functions: only what the app calls is executable by signed-in users.
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.contacts_limit() from public, anon, authenticated;
revoke execute on function public.progress_limit() from public, anon, authenticated;
revoke execute on function public.run_retention() from public, anon, authenticated;
revoke execute on function public.strip_auth_profile() from public, anon, authenticated;
revoke execute on function public.keep_parent_contact() from public, anon, authenticated;
revoke execute on function public.consent_records_on_delete() from public, anon, authenticated;
revoke execute on function public.confirm_consent(uuid, text, text, boolean, interval) from public, anon, authenticated;
revoke execute on function public.record_consent_withdrawn(uuid) from public, anon, authenticated;
revoke execute on function public.consent_subject(uuid) from public, anon, authenticated;
revoke execute on function public.parent_manage(uuid, text, uuid) from public, anon, authenticated;
revoke execute on function public.open_link(text, text, int) from public, anon, authenticated;
revoke execute on function public.link_state(text, text) from public, anon, authenticated;
revoke execute on function public.link_session(text, text[], int) from public, anon, authenticated;
revoke execute on function public.parent_access_request(text, text) from public, anon, authenticated;
revoke execute on function public.rotate_contact_tokens(uuid) from public, anon, authenticated;
revoke execute on function public.progress_key_ok(text) from public, anon, authenticated;
-- The Edge Functions call these with the service role.
grant execute on function public.confirm_consent(uuid, text, text, boolean, interval) to service_role;
grant execute on function public.record_consent_withdrawn(uuid) to service_role;
grant execute on function public.consent_subject(uuid) to service_role;
grant execute on function public.parent_manage(uuid, text, uuid) to service_role;
grant execute on function public.open_link(text, text, int) to service_role;
grant execute on function public.link_state(text, text) to service_role;
grant execute on function public.link_session(text, text[], int) to service_role;
grant execute on function public.parent_access_request(text, text) to service_role;
grant execute on function public.rotate_contact_tokens(uuid) to service_role;
grant execute on function public.progress_key_ok(text) to service_role;
revoke execute on function public.can_sync(uuid) from public, anon, authenticated;
revoke execute on function public.save_progress(text, jsonb, jsonb, bigint) from public, anon;
revoke execute on function public.complete_profile(int, text, int, text, text) from public, anon;
grant execute on function public.save_progress(text, jsonb, jsonb, bigint) to authenticated;
grant execute on function public.complete_profile(int, text, int, text, text) to authenticated;
grant execute on function public.consent_age_for(text) to anon, authenticated;
grant execute on function public.consent_method_for(text) to anon, authenticated, service_role;
grant execute on function public.consent_status_for(int, text) to authenticated;
