-- Family accounts, two fixes from the first live E2E run (2026-11-16, Mumbai
-- dev project). Runs after 20261117000001_payments.sql.
--
-- 1. The parent's confirmation email when a child is added (childAddedEmail,
--    the "plus" step of email_plus) was sent once and its result ignored, while
--    the page said "We've emailed you a confirmation". Now each child profile
--    records when that email went out (confirm_sent_at). The "family" function
--    sends it at once and sets it; if sending fails it stays null, the page
--    says the email hasn't gone yet, and the hourly daily-report run retries
--    every one still unsent (_shared/family-mail.ts), as it already does for
--    the students' consent confirmations (consents.plus_due_at).
--    The consent itself stays as the family design has it: given when the
--    parent ticks the box with the notice version (add_child_profile() writes
--    the consent record then), with the email as its confirmation; the record
--    doesn't wait for the email, and the email is retried until it is sent.
-- 2. Adding a child wasn't idempotent: a retried request (a cold start, a
--    double click) could add the same child twice. The page sends a request
--    id per form submission; child_add_requests keeps (parent, request id) ->
--    the child, so a repeat returns the first child instead of adding another.
--    Rows are deleted after a day (purge_child_add_requests(), daily-report).

-- Children added before this migration: their confirmation was sent (or not)
-- under the old code; treat it as sent so nothing is emailed again.
alter table public.child_profiles add column if not exists confirm_sent_at timestamptz;
update public.child_profiles set confirm_sent_at = created_at where confirm_sent_at is null;

create table if not exists public.child_add_requests (
  parent_id uuid not null references auth.users (id) on delete cascade,
  request_id uuid not null,
  -- The child this request added (null while it is being added).
  child_id uuid references public.child_profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  primary key (parent_id, request_id)
);

create or replace function public.purge_child_add_requests()
returns int language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  delete from public.child_add_requests where created_at < now() - interval '1 day';
  get diagnostics n = row_count;
  return n;
end $$;

alter table public.child_add_requests enable row level security;
revoke all on public.child_add_requests from anon, authenticated;
-- No policy and no grant: only the service role (the "family" function).
revoke execute on function public.purge_child_add_requests() from public, anon, authenticated;
grant execute on function public.purge_child_add_requests() to service_role;
