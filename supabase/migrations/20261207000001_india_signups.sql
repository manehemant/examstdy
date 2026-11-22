-- Sign-ups in India only (owner, 2026-11-21: "Whole site: India only" for
-- now). Runs after 20261206000001_real_signups.sql (which counts finished
-- sign-ups; nothing here touches it: a refused profile is never made, so never counted).
--
-- Visitors anywhere can browse every exam; a NEW account (a student's own, a
-- parent's) can be made only for a country in signup_countries(), the twin of
-- consent.js SIGNUP_COUNTRIES (tests/india-signup-test.js checks they agree;
-- opening another country is one change in each). India's age rules are
-- unchanged: 18 and over sign up themselves (is_minor_year() and
-- profiles_adults_only() as before), 13 to 17 join through a parent's family
-- account, under 13 nothing.
--
-- Accounts made before keep working wherever they are: the check runs only
-- when a profile gets its birth year and country for the first time (the
-- sign-up's metadata through handle_new_user(), or complete_profile() after a
-- Google or email-link sign-up), or if its country were ever changed (no
-- client can change it today). Child profiles have no birth year and aren't
-- checked; a parent account is IN already (handle_new_user()).
--
-- A refused sign-up raises
--   region_closed: accounts are open to students in India for now
-- (the page checks first and never sends one; backend.js maps the message to
-- the "region-closed" code).
--
-- Reverting:
--   drop trigger if exists profiles_signup_country on public.profiles;
--   drop function if exists public.profiles_signup_country(), public.signup_open(text), public.signup_countries();

-- The countries where new accounts can be made (consent.js SIGNUP_COUNTRIES).
create or replace function public.signup_countries()
returns text[] language sql immutable set search_path = '' as $$
  select array['IN']::text[]
$$;

create or replace function public.signup_open(p_country text)
returns boolean language sql stable set search_path = '' as $$
  select p_country is not null and upper(p_country) = any (public.signup_countries())
$$;

create or replace function public.profiles_signup_country()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if new.role is distinct from 'child' and new.birth_year is not null and new.country is not null
     and not public.signup_open(new.country)
     and (tg_op = 'INSERT' or old.birth_year is null or old.country is distinct from new.country) then
    raise exception 'region_closed: accounts are open to students in India for now' using errcode = '22023';
  end if;
  return new;
end $$;
drop trigger if exists profiles_signup_country on public.profiles;
create trigger profiles_signup_country before insert or update of birth_year, country on public.profiles
  for each row execute function public.profiles_signup_country();

-- Only the trigger uses these (the page has consent.js SIGNUP_COUNTRIES).
revoke execute on function public.profiles_signup_country() from public, anon, authenticated;
revoke execute on function public.signup_open(text) from public, anon, authenticated;
revoke execute on function public.signup_countries() from public, anon, authenticated;
