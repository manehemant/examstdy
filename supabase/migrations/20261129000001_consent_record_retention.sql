-- Parent accounts launch: how long consent records are kept (owner, 2026-11-19;
-- no lawyer view yet, compliance S1 set aside by the owner). Runs after
-- 20261128000001_family_limits_atomic.sql.
--
-- consent_records (pseudonymous evidence that a parent agreed, no names or
-- emails) were never deleted. Now run_retention() (the daily retention job)
-- deletes a record 3 years after the profile it belongs to was deleted or
-- consent was withdrawn (whichever is set; deleted first). privacy.html says the same.
--
-- Reverting: run run_retention() from 20261117000001_payments.sql again.

-- As in 20261117000001, plus the consent records.
create or replace function public.run_retention()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  n_logs int; n_invites int; n_unconfirmed int; n_inactive int; n_kept int; n_consents int;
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
  select count(*) into n_kept from auth.users u join public.profiles p on p.id = u.id
   where p.last_active_at < now() - interval '24 months'
     and coalesce(u.last_sign_in_at, u.created_at) < now() - interval '24 months'
     and public.has_paid_plan(u.id);
  if n_kept > 0 then raise log 'run_retention: kept % inactive account(s) with a paid plan', n_kept; end if;
  delete from auth.users u using public.profiles p
   where p.id = u.id and p.last_active_at < now() - interval '24 months'
     and coalesce(u.last_sign_in_at, u.created_at) < now() - interval '24 months'
     and not public.has_paid_plan(u.id)
     -- A child whose parent is kept for a paid plan stays with the parent.
     and not exists (select 1 from public.child_profiles c where c.user_id = u.id and public.has_paid_plan(c.parent_id));
  get diagnostics n_inactive = row_count;
  -- Consent records (pseudonymous evidence that a parent agreed): 3 years
  -- after the profile was deleted or consent was withdrawn (privacy.html).
  delete from public.consent_records
   where coalesce(deleted_at, withdrawn_at) is not null and coalesce(deleted_at, withdrawn_at) < now() - interval '3 years';
  get diagnostics n_consents = row_count;
  return jsonb_build_object('report_logs', n_logs, 'expired_invites', n_invites, 'unconfirmed_accounts', n_unconfirmed, 'inactive_accounts', n_inactive,
    'inactive_kept_paying', n_kept, 'consent_records', n_consents);
end $$;

revoke execute on function public.run_retention() from public, anon, authenticated;
