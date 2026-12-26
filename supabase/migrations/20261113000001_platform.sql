-- Platform E1.7 (ops/platform-plan.md, section 4): exam packs and item banks,
-- enrolments, entitlements, and the progress allowlist as a pattern. Runs after
-- 20261012000001..3 (see ../README.md). Nothing here changes what an SAT
-- student's account holds or does today:
--   * The 17 Phase 4c progress keys are still allowed, exactly as before.
--     Other exam packs' keys (core/storage-keys.js) are allowed only for a pack
--     or bank listed in public.packs / public.banks:
--       xp.<pack>.(profile|scores|tests|fulltest|level|plan|practice)
--       xp.<bank>.(seen|mistakes)
--       xp.pf.enrol, xp.pf.locale    (xp.pf.schema stays on the device)
--     sync.js and backend.js apply the same rule (tests/phase4c-unit-test.js
--     and tests/phase4c-sql-test.js check that all three agree).
--   * progress_limit(): 200 keys per student (was 64), a backstop above what
--     the allowlist can reach with the packs planned.
--   * Enrolments: an account with no enrolment rows is enrolled in 'sat'
--     implicitly (my_enrolments() says so); nothing is written for it, at
--     sign-up or later, until the student enrols in something through
--     set_enrolment() (no app screen does yet: the pack switcher is E1.8).
--     So no new personal data is stored for anyone by this migration.
--   * Entitlements (what a student has paid for, per pack): service role only.
--   * profiles.locale and profiles.active_pack: empty (null) for everyone.
--   * Deleting the account (the student, a parent's withdrawal, run_retention())
--     deletes enrolments and entitlements with it (on delete cascade from
--     auth.users, like every other per-student table).

-- ── Packs and banks (a public catalogue) ─────────────────────

-- An exam pack (packs/<id>/pack.json). status: live (offered), beta (offered,
-- marked beta), hidden (not offered; only staff test it). audience_min_age: the
-- youngest age the pack is offered to (0: no limit beyond the account's own
-- rules); judged from the birth year as the consent rules are (someone counts
-- as under an age in the year they reach it). languages: content languages.
-- "pf" is reserved (xp.pf.* are platform keys).
create table if not exists public.packs (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]{1,19}$' and id <> 'pf'),
  status text not null default 'hidden' check (status in ('live', 'beta', 'hidden')),
  audience_min_age smallint not null default 0 check (audience_min_age between 0 and 99),
  languages text[] not null default array['en'] check (array_to_string(languages, ',') ~ '^[a-z]{2}(,[a-z]{2}){0,7}$'),
  created_at timestamptz not null default now()
);

-- A shared item bank (content/<bank>/): packs reference banks, so two packs
-- that share one (JEE Main and NEET: phy) share a student's seen items and
-- weak spots (xp.<bank>.seen / .mistakes).
create table if not exists public.banks (
  id text primary key check (id ~ '^[a-z0-9][a-z0-9-]{1,19}$' and id <> 'pf'),
  status text not null default 'hidden' check (status in ('live', 'beta', 'hidden')),
  languages text[] not null default array['en'] check (array_to_string(languages, ',') ~ '^[a-z]{2}(,[a-z]{2}){0,7}$'),
  created_at timestamptz not null default now()
);

-- The SAT pack and its three banks (core/storage-keys.js SCOPES; the SAT keeps
-- its sat-prep-* keys, so these rows only make the catalogue complete).
insert into public.packs (id, status, audience_min_age, languages) values ('sat', 'live', 0, array['en']) on conflict (id) do nothing;
insert into public.banks (id, status, languages) values ('sat-r', 'live', array['en']), ('sat-w', 'live', array['en']), ('sat-m', 'live', array['en'])
  on conflict (id) do nothing;

-- ── Profiles: language and the pack on screen ────────────────

-- locale: the interface language (E1.8; null: the browser's). active_pack: the
-- pack the app opens with (null: 'sat', or the only one enrolled); set only by
-- set_enrolment(), to a pack the student is enrolled in.
alter table public.profiles add column if not exists locale text check (locale ~ '^[a-z]{2}(-[A-Z]{2})?$');
alter table public.profiles add column if not exists active_pack text references public.packs (id) on delete set null;

-- ── Enrolments ───────────────────────────────────────────────

-- One row per pack a student enrolled in. variant: the pack's variant (SAT:
-- psat89, psat, sat); stage: the onboarding stage (class11, dropper, ...);
-- exam_date and target as the pack's onboarding asks (target in the pack's own
-- unit: percentile, marks or scaled score). active: still studying it.
-- Written only by set_enrolment(); a student may read and delete their own.
create table if not exists public.enrolments (
  user_id uuid not null references auth.users (id) on delete cascade,
  pack_id text not null references public.packs (id),
  variant text check (variant ~ '^[a-z0-9][a-z0-9-]{0,31}$'),
  stage text check (stage ~ '^[a-z0-9][a-z0-9-]{0,31}$'),
  exam_date date check (exam_date between date '2000-01-01' and date '2100-12-31'),
  target numeric(8, 2) check (target between 0 and 100000),
  active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (user_id, pack_id)
);

-- ── Entitlements ─────────────────────────────────────────────

-- What a student may use beyond the free tier (payments, E2.6). pack_id null:
-- every pack. Written and read only by the Edge Functions (service role): no
-- grant, no policy. Holds no card or payment data (the payment provider keeps
-- its own records).
create table if not exists public.entitlements (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users (id) on delete cascade,
  pack_id text references public.packs (id),
  plan text not null check (plan ~ '^[a-z0-9][a-z0-9-]{0,31}$'),
  source text not null check (source in ('stripe', 'razorpay', 'grant', 'trial')),
  starts_at timestamptz not null default now(),
  ends_at timestamptz,
  created_at timestamptz not null default now(),
  constraint entitlement_period check (ends_at is null or ends_at > starts_at)
);
create index if not exists entitlements_user on public.entitlements (user_id);

-- ── Progress allowlist: a pattern ────────────────────────────

-- The shape of a key that may be stored (the table's check constraint):
-- Phase 4c's 17 keys, the two synced xp.pf keys, or an xp pack or bank key.
-- Immutable (no table lookup), so dumps and restores load in any order.
create or replace function public.progress_key_shape_ok(p_key text)
returns boolean language sql immutable set search_path = '' as $$
  select p_key = any (array['_digest',
    'sat-prep-scores', 'sat-prep-seen', 'sat-prep-mistakes', 'sat-prep-tests', 'sat-prep-badges',
    'sat-prep-stats', 'sat-prep-daily', 'sat-prep-study-time', 'sat-prep-activity',
    'sat-prep-profile', 'sat-prep-goal', 'sat-prep-practice', 'sat-prep-settings',
    'sat-prep-level', 'sat-prep-plan', 'sat-prep-fulltest'])
    or p_key = any (array['xp.pf.enrol', 'xp.pf.locale'])
    or p_key ~ '^xp\.([a-z0-9][a-z0-9-]{1,19})\.(profile|scores|tests|fulltest|level|plan|practice)$'
    or p_key ~ '^xp\.([a-z0-9][a-z0-9-]{1,19})\.(seen|mistakes)$'
$$;

-- The keys save_progress() accepts: the shape above, and for a pack or bank key
-- the pack or bank must be in the catalogue. Replaces 0001's list (same
-- name and signature; now stable, as it reads packs and banks).
create or replace function public.progress_key_ok(p_key text)
returns boolean language sql stable set search_path = '' as $$
  select public.progress_key_shape_ok(p_key) and case
    when p_key ~ '^xp\.([a-z0-9][a-z0-9-]{1,19})\.(profile|scores|tests|fulltest|level|plan|practice)$'
      then exists (select 1 from public.packs where id = split_part(p_key, '.', 2))
    when p_key ~ '^xp\.([a-z0-9][a-z0-9-]{1,19})\.(seen|mistakes)$'
      then exists (select 1 from public.banks where id = split_part(p_key, '.', 2))
    else true
  end
$$;

-- 0001's column check called progress_key_ok() (then immutable); the table
-- now checks the shape and save_progress() the catalogue.
alter table public.progress drop constraint if exists progress_key_check;
alter table public.progress drop constraint if exists progress_key_shape;
alter table public.progress add constraint progress_key_shape check (public.progress_key_shape_ok(key));

-- At most 200 keys per student (was 64): a backstop, as before.
create or replace function public.progress_limit()
returns trigger language plpgsql set search_path = '' as $$
begin
  -- One insert per student at a time, so two at once can't both pass the count.
  perform pg_advisory_xact_lock(hashtext('progress:' || new.user_id::text));
  if (select count(*) from public.progress where user_id = new.user_id and key <> new.key) >= 200 then
    raise exception 'at most 200 progress keys' using errcode = '22023';
  end if;
  return new;
end $$;

-- ── Enrolment functions ──────────────────────────────────────

-- The signed-in student's enrolments: { active_pack, implied, enrolments:
-- [{ pack_id, variant, stage, exam_date, target, active, created_at, implied }] }.
-- With no rows the account is enrolled in 'sat' implicitly (implied: true;
-- nothing stored), so every account has at least one pack. Works while consent
-- is pending (it reads only).
create or replace function public.my_enrolments()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  v_active text;
  rows jsonb;
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  select active_pack into v_active from public.profiles where id = uid;
  select jsonb_agg(jsonb_build_object('pack_id', e.pack_id, 'variant', e.variant, 'stage', e.stage, 'exam_date', e.exam_date,
           'target', e.target, 'active', e.active, 'created_at', e.created_at, 'implied', false) order by e.created_at, e.pack_id)
    into rows from public.enrolments e where e.user_id = uid;
  if rows is null then
    if exists (select 1 from public.packs where id = 'sat' and status <> 'hidden') then
      return jsonb_build_object('active_pack', coalesce(v_active, 'sat'), 'implied', true, 'enrolments', jsonb_build_array(
        jsonb_build_object('pack_id', 'sat', 'variant', null, 'stage', null, 'exam_date', null, 'target', null, 'active', true, 'created_at', null, 'implied', true)));
    end if;
    return jsonb_build_object('active_pack', v_active, 'implied', false, 'enrolments', '[]'::jsonb);
  end if;
  return jsonb_build_object('active_pack', v_active, 'implied', false, 'enrolments', rows);
end $$;

-- Enrols the signed-in student in a pack, or changes that enrolment. Refused
-- (consent_required) while the account waits for a parent or has no birth
-- year yet, like save_progress(); refused (invalid) for a pack that isn't
-- offered (unknown or hidden), one below its audience_min_age, or values out of
-- range. p_make_active: open the app with this pack (profiles.active_pack);
-- p_active false: stopped studying it (and no longer the active pack). The
-- first real enrolment of an account that used the SAT (it has sat-prep-*
-- progress) also writes its implied 'sat' enrolment, so that stays. Returns
-- my_enrolments().
create or replace function public.set_enrolment(p_pack text, p_variant text default null, p_stage text default null,
                                                p_exam_date date default null, p_target numeric default null,
                                                p_active boolean default true, p_make_active boolean default false)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  pk public.packs;
  pr public.profiles;
  v_active boolean := coalesce(p_active, true);
begin
  if uid is null then raise exception 'not signed in' using errcode = '28000'; end if;
  if not public.can_sync(uid) then raise exception 'consent_required' using errcode = '42501'; end if;
  select * into pk from public.packs where id = p_pack;
  if not found or pk.status = 'hidden' then raise exception 'invalid pack' using errcode = '22023'; end if;
  select * into pr from public.profiles where id = uid for update;
  if pr.birth_year is null or extract(year from now())::int - pr.birth_year - 1 < pk.audience_min_age then
    raise exception 'invalid: this pack isn''t offered at this age' using errcode = '22023';
  end if;
  if p_variant is not null and p_variant !~ '^[a-z0-9][a-z0-9-]{0,31}$' then raise exception 'invalid variant' using errcode = '22023'; end if;
  if p_stage is not null and p_stage !~ '^[a-z0-9][a-z0-9-]{0,31}$' then raise exception 'invalid stage' using errcode = '22023'; end if;
  if p_exam_date is not null and (p_exam_date < current_date - 366 or p_exam_date > current_date + 6 * 366) then
    raise exception 'invalid exam date' using errcode = '22023';
  end if;
  if p_target is not null and (p_target < 0 or p_target > 100000) then raise exception 'invalid target' using errcode = '22023'; end if;
  if p_make_active and not v_active then raise exception 'invalid: an inactive pack can''t be the active one' using errcode = '22023'; end if;
  if p_pack <> 'sat' and not exists (select 1 from public.enrolments where user_id = uid)
     and exists (select 1 from public.progress where user_id = uid and key like 'sat-prep-%') then
    insert into public.enrolments (user_id, pack_id) values (uid, 'sat') on conflict (user_id, pack_id) do nothing;
  end if;
  insert into public.enrolments (user_id, pack_id, variant, stage, exam_date, target, active)
  values (uid, p_pack, p_variant, p_stage, p_exam_date, round(p_target, 2), v_active)
  on conflict (user_id, pack_id) do update
    set variant = excluded.variant, stage = excluded.stage, exam_date = excluded.exam_date, target = excluded.target,
        active = excluded.active, updated_at = now();
  if p_make_active then
    update public.profiles set active_pack = p_pack, updated_at = now() where id = uid;
  elsif not v_active and pr.active_pack = p_pack then
    update public.profiles set active_pack = null, updated_at = now() where id = uid;
  end if;
  update public.profiles set last_active_at = now()
   where id = uid and last_active_at < now() - interval '1 hour';
  return public.my_enrolments();
end $$;

-- A student who deletes an enrolment row stops having it as the active pack.
create or replace function public.enrolment_removed()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.profiles set active_pack = null where id = old.user_id and active_pack = old.pack_id;
  return old;
end $$;
drop trigger if exists enrolment_removed on public.enrolments;
create trigger enrolment_removed after delete on public.enrolments
  for each row execute function public.enrolment_removed();

-- ── Row Level Security and grants ────────────────────────────

alter table public.packs enable row level security;
alter table public.banks enable row level security;
alter table public.enrolments enable row level security;
alter table public.entitlements enable row level security;
revoke all on public.packs, public.banks, public.enrolments, public.entitlements from anon, authenticated;
-- entitlements: no policy and no grant, so only the service role can touch it.

-- The catalogue is public, except packs and banks not offered yet.
grant select on public.packs, public.banks to anon, authenticated;
drop policy if exists packs_read on public.packs;
create policy packs_read on public.packs for select to anon, authenticated using (status <> 'hidden');
drop policy if exists banks_read on public.banks;
create policy banks_read on public.banks for select to anon, authenticated using (status <> 'hidden');

-- Students read and delete their own enrolments; writes go through set_enrolment().
grant select, delete on public.enrolments to authenticated;
drop policy if exists enrolments_read_own on public.enrolments;
create policy enrolments_read_own on public.enrolments for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists enrolments_delete_own on public.enrolments;
create policy enrolments_delete_own on public.enrolments for delete to authenticated using (user_id = (select auth.uid()));

-- profiles: the new columns are readable; only locale is the student's to set
-- (active_pack goes through set_enrolment()).
grant select (locale, active_pack) on public.profiles to authenticated;
grant update (locale) on public.profiles to authenticated;

revoke execute on function public.progress_key_shape_ok(text) from public, anon, authenticated;
revoke execute on function public.progress_key_ok(text) from public, anon, authenticated;
revoke execute on function public.progress_limit() from public, anon, authenticated;
revoke execute on function public.enrolment_removed() from public, anon, authenticated;
revoke execute on function public.my_enrolments() from public, anon;
revoke execute on function public.set_enrolment(text, text, text, date, numeric, boolean, boolean) from public, anon;
grant execute on function public.progress_key_shape_ok(text) to service_role;
grant execute on function public.progress_key_ok(text) to service_role;
grant execute on function public.my_enrolments() to authenticated;
grant execute on function public.set_enrolment(text, text, text, date, numeric, boolean, boolean) to authenticated;
