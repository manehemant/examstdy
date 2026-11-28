-- Parent accounts launch, tester B1 (2026-11-19): a parent who has signed up
-- but not added a child has no parent PIN (it is set with the first child),
-- so their session could never be unlocked, and deleting the account,
-- downloading their data, changing the password and cancelling a plan were
-- refused ("Enter your parent PIN first"). Runs after 20261129000001 (and
-- before the switch-on, 20261130000001).
--
-- Now, for the parent's OWN account actions only (delete-account,
-- change-password, the data export, cancelling a plan): a parent with NO
-- parent PIN and NO children counts as unlocked. Once a PIN exists (or a
-- child), the family lock applies as before. Child actions (add a child,
-- update_child, reset_child_pin, remove a child, reading the children's
-- progress, buying a plan) keep the strict check, parent_unlocked_for(),
-- unchanged.
--
--   parent_account_unlocked_for(parent, session)  the account functions
--       (util.ts parentLocked(..., { ownAccount: true })), service role only
--   family_session_state()  adds account_unlocked (the same rule, for the
--       page's own check before the export)
--
-- Reverting: drop function public.parent_account_unlocked_for(uuid, text);
-- and run family_session_state() from 20261126000001_family_lock.sql again.

create or replace function public.parent_account_unlocked_for(p_parent uuid, p_session text)
returns boolean language sql stable security definer set search_path = '' as $$
  select public.parent_unlocked_for(p_parent, p_session)
      or (not exists (select 1 from public.family_pins where parent_id = p_parent)
          and not exists (select 1 from public.child_profiles where parent_id = p_parent)
          and not exists (select 1 from public.family_sessions where parent_id = p_parent and session_key = p_session and active_child is not null))
$$;

-- As in 20261126000001, plus account_unlocked.
create or replace function public.family_session_state()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  fs public.family_sessions;
  cp public.child_profiles;
  v_unlocked boolean;
begin
  if auth.uid() is null then raise exception 'not signed in' using errcode = '28000'; end if;
  select * into fs from public.family_sessions where parent_id = auth.uid() and session_key = public.family_session_key();
  if fs.active_child is not null then select * into cp from public.child_profiles where id = fs.active_child and parent_id = auth.uid(); end if;
  v_unlocked := coalesce(fs.active_child is null and fs.unlocked_until > now(), false);
  return jsonb_build_object('unlocked', v_unlocked,
    'account_unlocked', v_unlocked or public.parent_account_unlocked_for(auth.uid(), public.family_session_key()),
    'child', case when cp.id is null then null else jsonb_build_object('id', cp.id, 'user_id', cp.user_id, 'name', cp.display_name, 'exams', to_jsonb(cp.exams)) end);
end $$;

revoke execute on function public.parent_account_unlocked_for(uuid, text) from public, anon, authenticated;
grant execute on function public.parent_account_unlocked_for(uuid, text) to service_role;
revoke execute on function public.family_session_state() from public, anon;
grant execute on function public.family_session_state() to authenticated;
