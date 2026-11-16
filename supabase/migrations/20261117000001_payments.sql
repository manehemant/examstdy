-- Platform P7 (ops/backlog.md "Platform completion"): plans and payments.
-- Runs after 20261116000002_content_reports.sql (see ../README.md, "Payments
-- (Razorpay)"). Razorpay, in TEST MODE until the owner adds live keys.
--
-- What is stored (privacy.html, "Payments"): per payment the Razorpay order,
-- payment and subscription ids, the plan, the exam, the amount and currency,
-- its status and dates; per entitlement what it unlocks and until when. Never
-- card, UPI or bank details: Razorpay (the payment processor) collects those
-- on its own checkout and keeps them; we never see them.
--
-- Who can do what:
--   * Only the service role (the "payments" and "razorpay-webhook" Edge
--     Functions) writes payments and entitlements, through the functions
--     below. An order's amount comes from plans.json as deployed with the
--     function, never from the browser; record_payment() refuses a payment
--     whose amount or currency differ from the order's.
--   * A student reads their own entitlements; a parent reads their children's
--     too (the parent dashboard). A payer reads the payments they made (the
--     invoices list); a child reads none.
--   * Under-18s never buy (purchase_check(), the same rule as plans-core.js
--     purchaseProblem()): a parent account buys for its own child profiles; a
--     child profile can't buy; an adult student buys for themselves.
--   * Deleting an account deletes its payments rows and entitlements (on
--     delete cascade), like every other per-student table; a child removed by
--     their parent keeps the parent's payment rows (beneficiary set null, for
--     the parent's invoices) and loses the entitlement. Before either, the
--     "account" and "family" functions cancel the payer's subscriptions at
--     Razorpay at once (subscriptions_to_cancel()); should one slip through,
--     it is cancelled and the charge refunded the next time Razorpay reports
--     a charge for it (the webhook: record_payment() answers 'unknown' or
--     'orphan'). Whether payment records
--     must be kept longer for tax law (GST) is an open question for the owner.
--
-- Entitlements (20261113000001_platform.sql) referenced public.packs. Since
-- 20261116000003_family_compliance.sql that catalogue lists every pack (GRE
-- hidden), but a plan's exam doesn't have to wait for its pack row: the
-- reference becomes a check on the id's shape here, and the Edge Function
-- checks the exam is one that is sold (razorpay.ts SELLABLE).

-- ── Entitlements: what paid plans unlock ─────────────────────

alter table public.entitlements drop constraint if exists entitlements_pack_id_fkey;
alter table public.entitlements drop constraint if exists entitlement_pack_shape;
alter table public.entitlements add constraint entitlement_pack_shape
  check (pack_id is null or (pack_id ~ '^[a-z0-9][a-z0-9-]{1,19}$' and pack_id <> 'pf'));
-- source_ref: the Razorpay order id (a yearly plan) or subscription id (a
-- monthly one) the entitlement came from; one entitlement per order or
-- subscription, so a payment reported twice grants once.
alter table public.entitlements add column if not exists source_ref text check (source_ref ~ '^[A-Za-z0-9_-]{1,64}$');
-- The parent who bought it for this child (null: bought by the student, or granted).
alter table public.entitlements add column if not exists granted_by uuid references auth.users (id) on delete set null;
-- A monthly subscription renews (true) until cancelled; cancelled_at: when
-- renewal was stopped (access lasts until ends_at).
alter table public.entitlements add column if not exists auto_renew boolean not null default false;
alter table public.entitlements add column if not exists cancelled_at timestamptz;
create unique index if not exists entitlements_source_ref on public.entitlements (source, source_ref) where source_ref is not null;

-- ── Payments ─────────────────────────────────────────────────

create table if not exists public.payments (
  id bigint generated always as identity primary key,
  -- Who paid (an adult student, or a parent).
  payer_id uuid not null references auth.users (id) on delete cascade,
  -- Whose account the plan is for (the payer, or their child; null once that child is removed).
  beneficiary_id uuid references auth.users (id) on delete set null,
  plan text not null check (plan ~ '^[a-z0-9][a-z0-9-]{0,31}$'),
  -- The exam of a one-exam plan; null for the all-exams bundle.
  pack_id text check (pack_id is null or (pack_id ~ '^[a-z0-9][a-z0-9-]{1,19}$' and pack_id <> 'pf')),
  billing text not null check (billing in ('order', 'subscription')),
  -- What one payment buys: a month or a year (plans.json period).
  period text not null check (period in ('month', 'year')),
  rzp_order_id text unique check (rzp_order_id ~ '^order_[A-Za-z0-9]{1,40}$'),
  rzp_subscription_id text check (rzp_subscription_id ~ '^sub_[A-Za-z0-9]{1,40}$'),
  rzp_payment_id text unique check (rzp_payment_id ~ '^pay_[A-Za-z0-9]{1,40}$'),
  amount_paise int not null check (amount_paise between 100 and 10000000),
  currency text not null default 'INR' check (currency ~ '^[A-Z]{3}$'),
  status text not null default 'created' check (status in ('created', 'paid', 'failed', 'refunded', 'cancelled')),
  -- The end of the period this payment paid for.
  period_end timestamptz,
  created_at timestamptz not null default now(),
  paid_at timestamptz,
  receipt_sent_at timestamptz,
  constraint payment_ref check ((billing = 'order' and rzp_order_id is not null) or (billing = 'subscription' and rzp_subscription_id is not null))
);
create index if not exists payments_payer on public.payments (payer_id);
create index if not exists payments_subscription on public.payments (rzp_subscription_id) where rzp_subscription_id is not null;

-- Razorpay webhook deliveries already handled (x-razorpay-event-id): a
-- redelivery is answered without doing anything again. No personal data;
-- rows older than 30 days are deleted by purge_payment_events() (daily-report
-- calls it hourly, like the other clean-ups).
create table if not exists public.payment_events (
  event_id text primary key check (event_id ~ '^[A-Za-z0-9_.-]{1,80}$'),
  event text not null check (event ~ '^[a-z_.]{1,60}$'),
  received_at timestamptz not null default now()
);

-- ── Functions (service role: the Edge Functions) ─────────────

-- Whether p_payer may buy a plan for p_beneficiary (null: for themselves):
-- 'ok', or why not (plans-core.js purchaseProblem() codes). Adults are
-- counted as the consent rules count ages: someone is under 18 in the whole
-- year they turn 18.
create or replace function public.purchase_check(p_payer uuid, p_beneficiary uuid default null)
returns text language plpgsql stable security definer set search_path = '' as $$
declare
  pr public.profiles;
begin
  select * into pr from public.profiles where id = p_payer;
  if not found then return 'no-account'; end if;
  if pr.role = 'child' then return 'child'; end if;
  if pr.birth_year is null then return 'no-birth-year'; end if;
  if extract(year from now())::int - pr.birth_year - 1 < 18 then return 'under-18'; end if;
  if pr.role = 'parent' then
    if p_beneficiary is null or p_beneficiary = p_payer then return 'parent-buys-for-child'; end if;
    if not exists (select 1 from public.child_profiles c where c.parent_id = p_payer and c.user_id = p_beneficiary) then return 'not-your-child'; end if;
    return 'ok';
  end if;
  if p_beneficiary is not null and p_beneficiary <> p_payer then return 'students-buy-for-themselves'; end if;
  return 'ok';
end $$;

-- An order or subscription the payments function just created at Razorpay:
-- checked with purchase_check() and recorded as 'created'. Returns the row id.
create or replace function public.create_payment(p_payer uuid, p_beneficiary uuid, p_plan text, p_pack text, p_billing text, p_period text,
                                                 p_order text, p_subscription text, p_amount int, p_currency text)
returns bigint language plpgsql security definer set search_path = '' as $$
declare
  why text := public.purchase_check(p_payer, p_beneficiary);
  new_id bigint;
begin
  if why <> 'ok' then raise exception 'purchase refused: %', why using errcode = '42501'; end if;
  insert into public.payments (payer_id, beneficiary_id, plan, pack_id, billing, period, rzp_order_id, rzp_subscription_id, amount_paise, currency)
  values (p_payer, coalesce(p_beneficiary, p_payer), p_plan, p_pack, p_billing, p_period, p_order, p_subscription, p_amount, coalesce(p_currency, 'INR'))
  returning id into new_id;
  return new_id;
end $$;

-- A captured payment (the checkout's verified answer, or the webhook's
-- payment.captured / order.paid / subscription.charged): marks the payment
-- paid and grants (or extends) the entitlement, idempotently: the same
-- payment id twice changes nothing the second time. p_order for a one-off
-- order, p_subscription for a subscription's charge; p_period_end: the end of
-- the period paid for when Razorpay says it (a subscription's current_end),
-- else null: 365 days from now for a year, 31 for a month (plans-core.js
-- periodEnd()). Returns { state }:
--   granted   recorded now ({ payment, payer, beneficiary, plan, pack, ends_at, first })
--   already   this payment was recorded before
--   unknown   no such order or subscription here (deleted account): the
--             function cancels the subscription and refunds
--   orphan    the child it was for has been removed: likewise
--   mismatch  the amount or currency differ from the order's: nothing granted
create or replace function public.record_payment(p_order text, p_subscription text, p_payment text, p_amount int, p_currency text, p_period_end timestamptz)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  pay public.payments;
  ent_ref text;
  ent_end timestamptz;
  v_end timestamptz;
  first_charge boolean := false;
begin
  if p_payment is null or p_payment !~ '^pay_[A-Za-z0-9]{1,40}$' then raise exception 'invalid payment id' using errcode = '22023'; end if;
  if p_period_end is not null and (p_period_end <= now() or p_period_end > now() + interval '400 days') then raise exception 'invalid period end' using errcode = '22023'; end if;
  -- One at a time per order or subscription (the webhook and the checkout's
  -- return may arrive together).
  perform pg_advisory_xact_lock(hashtext('payment:' || coalesce(p_order, p_subscription, '')));
  if exists (select 1 from public.payments where rzp_payment_id = p_payment) then
    return jsonb_build_object('state', 'already');
  end if;
  if p_order is not null then
    select * into pay from public.payments where rzp_order_id = p_order for update;
  elsif p_subscription is not null then
    -- The subscription's first charge fills its 'created' row; later charges
    -- (renewals) are new rows like it.
    select * into pay from public.payments where rzp_subscription_id = p_subscription and rzp_payment_id is null and status = 'created'
      order by id limit 1 for update;
    if found then
      first_charge := true;
    else
      select * into pay from public.payments where rzp_subscription_id = p_subscription order by id desc limit 1;
    end if;
  end if;
  if pay.id is null then return jsonb_build_object('state', 'unknown'); end if;
  if p_amount is distinct from pay.amount_paise or upper(coalesce(p_currency, '')) <> pay.currency then
    return jsonb_build_object('state', 'mismatch', 'expected', pay.amount_paise, 'currency', pay.currency);
  end if;
  if pay.beneficiary_id is null then return jsonb_build_object('state', 'orphan'); end if;
  v_end := coalesce(p_period_end, now() + case when pay.period = 'year' then interval '365 days' else interval '31 days' end);
  if p_order is not null or first_charge then
    if pay.status = 'paid' then return jsonb_build_object('state', 'already'); end if;
    update public.payments set rzp_payment_id = p_payment, status = 'paid', paid_at = now(), period_end = v_end where id = pay.id;
  else
    insert into public.payments (payer_id, beneficiary_id, plan, pack_id, billing, period, rzp_subscription_id, rzp_payment_id, amount_paise, currency, status, period_end, paid_at)
    values (pay.payer_id, pay.beneficiary_id, pay.plan, pay.pack_id, 'subscription', pay.period, p_subscription, p_payment, pay.amount_paise, pay.currency, 'paid', v_end, now())
    returning * into pay;
  end if;
  ent_ref := coalesce(p_order, p_subscription);
  insert into public.entitlements (user_id, pack_id, plan, source, source_ref, granted_by, starts_at, ends_at, auto_renew)
  values (pay.beneficiary_id, pay.pack_id, pay.plan, 'razorpay', ent_ref, nullif(pay.payer_id, pay.beneficiary_id), now(), v_end, p_subscription is not null)
  on conflict (source, source_ref) where source_ref is not null do update
    set ends_at = greatest(public.entitlements.ends_at, excluded.ends_at),
        -- A charge after a cancellation (Razorpay's last cycle) doesn't turn renewal back on.
        auto_renew = public.entitlements.auto_renew and public.entitlements.cancelled_at is null
  returning ends_at into ent_end;
  return jsonb_build_object('state', 'granted', 'payment', pay.id, 'payer', pay.payer_id, 'beneficiary', pay.beneficiary_id,
    'plan', pay.plan, 'pack', pay.pack_id, 'amount', pay.amount_paise, 'currency', pay.currency, 'ends_at', ent_end,
    'first', p_order is not null or first_charge);
end $$;

-- A payment that failed (payment.failed): the 'created' order is marked failed.
create or replace function public.payment_failed(p_order text)
returns jsonb language plpgsql security definer set search_path = '' as $$
begin
  update public.payments set status = 'failed' where rzp_order_id = p_order and status = 'created';
  return jsonb_build_object('state', case when found then 'failed' else 'unchanged' end);
end $$;

-- A subscription's renewal stops (p_mode 'cancel': the student or parent
-- cancelled, or Razorpay's subscription.cancelled; access lasts until the
-- period paid for ends) or the subscription ends now (p_mode 'end':
-- subscription.halted after failed charges, .completed, .expired). Idempotent.
create or replace function public.end_subscription(p_subscription text, p_mode text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  n int;
begin
  if p_mode not in ('cancel', 'end') then raise exception 'invalid mode' using errcode = '22023'; end if;
  if p_mode = 'cancel' then
    update public.entitlements set auto_renew = false, cancelled_at = coalesce(cancelled_at, now())
     where source = 'razorpay' and source_ref = p_subscription;
  else
    update public.entitlements set auto_renew = false, cancelled_at = coalesce(cancelled_at, now()),
           ends_at = case when ends_at is null or ends_at > now() then greatest(now(), starts_at + interval '1 second') else ends_at end
     where source = 'razorpay' and source_ref = p_subscription;
  end if;
  get diagnostics n = row_count;
  -- A subscription created and never paid is marked cancelled.
  update public.payments set status = 'cancelled' where rzp_subscription_id = p_subscription and status = 'created';
  return jsonb_build_object('state', case when n > 0 then 'ok' else 'unknown' end);
end $$;

-- A refund (refund.processed, or the owner refunding in the dashboard): the
-- payment is marked refunded, and a one-off order's entitlement ends now. A
-- refunded subscription charge leaves the subscription alone (cancel it too
-- if that's the intent).
create or replace function public.refund_payment(p_payment text)
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  pay public.payments;
begin
  update public.payments set status = 'refunded' where rzp_payment_id = p_payment and status <> 'refunded' returning * into pay;
  if pay.id is null then return jsonb_build_object('state', 'unchanged'); end if;
  if pay.billing = 'order' then
    update public.entitlements set ends_at = greatest(now(), starts_at + interval '1 second'), auto_renew = false
     where source = 'razorpay' and source_ref = pay.rzp_order_id and (ends_at is null or ends_at > now());
  end if;
  return jsonb_build_object('state', 'refunded', 'payment', pay.id);
end $$;

-- The payer cancels renewal from the billing section: only their own
-- subscription (the function then cancels it at Razorpay at the cycle's end).
create or replace function public.subscription_payer_ok(p_payer uuid, p_subscription text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.payments where rzp_subscription_id = p_subscription and payer_id = p_payer)
$$;

-- The subscriptions to cancel at Razorpay before an account is deleted or a
-- child removed (compliance P7 F2; the "account" and "family" functions call
-- it, then cancel each at once with cancel_at_cycle_end 0): those p_payer pays
-- for (only those for p_beneficiary when given) that still renew or were
-- never paid, and those paying for p_payer's own account (a student's).
create or replace function public.subscriptions_to_cancel(p_payer uuid, p_beneficiary uuid default null)
returns text[] language sql stable security definer set search_path = '' as $$
  select coalesce(array_agg(distinct p.rzp_subscription_id), '{}')
    from public.payments p
   where p.rzp_subscription_id is not null
     and ((p.payer_id = p_payer and (p_beneficiary is null or p.beneficiary_id = p_beneficiary))
          or (p_beneficiary is null and p.beneficiary_id = p_payer))
     and (p.status = 'created'
          or exists (select 1 from public.entitlements e where e.source = 'razorpay' and e.source_ref = p.rzp_subscription_id and e.auto_renew))
$$;

-- Webhook deliveries: whether an event id was handled already, and noting it
-- once handled (after it succeeded, so a delivery that failed is retried).
create or replace function public.payment_event_seen(p_event text)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.payment_events where event_id = p_event)
$$;

create or replace function public.payment_event_once(p_event text, p_type text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  insert into public.payment_events (event_id, event) values (p_event, p_type) on conflict (event_id) do nothing;
  return found;
end $$;

create or replace function public.purge_payment_events()
returns int language plpgsql security definer set search_path = '' as $$
declare n int;
begin
  delete from public.payment_events where received_at < now() - interval '30 days';
  get diagnostics n = row_count;
  return n;
end $$;

-- ── Retention: never delete a paying account (compliance P7 N2) ──

-- Whether p_user holds a plan in force, or pays for one: an entitlement of
-- theirs or of one of their children that hasn't ended, or a subscription
-- they pay that still renews (or was never paid). The 24-month inactivity
-- purge skips such accounts (SQL can't cancel at Razorpay, so skipping is the
-- safe choice: a payer is never deleted with a live mandate); it reports and
-- logs how many it kept.
create or replace function public.has_paid_plan(p_user uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.entitlements e
                  where (e.user_id = p_user or e.user_id in (select c.user_id from public.child_profiles c where c.parent_id = p_user))
                    and (e.ends_at is null or e.ends_at > now()))
      or exists (select 1 from public.payments p
                  where p.payer_id = p_user and p.rzp_subscription_id is not null
                    and (p.status = 'created' or exists (select 1 from public.entitlements e where e.source = 'razorpay' and e.source_ref = p.rzp_subscription_id and e.auto_renew)))
$$;

-- run_retention() as in 20261012000001_schema.sql, except that an inactive
-- account with a paid plan (has_paid_plan(), which covers a parent through
-- their children's plans and a child through their own) is kept: the
-- deletion would also cascade to the parent's children. Result: also
-- "inactive_kept_paying".
create or replace function public.run_retention()
returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  n_logs int; n_invites int; n_unconfirmed int; n_inactive int; n_kept int;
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
  return jsonb_build_object('report_logs', n_logs, 'expired_invites', n_invites, 'unconfirmed_accounts', n_unconfirmed, 'inactive_accounts', n_inactive,
    'inactive_kept_paying', n_kept);
end $$;

-- ── Row Level Security and grants ────────────────────────────

alter table public.payments enable row level security;
alter table public.payment_events enable row level security;
revoke all on public.payments, public.payment_events from anon, authenticated;

-- Entitlements: read own, and a parent their children's. No writes.
grant select (id, user_id, pack_id, plan, source, source_ref, starts_at, ends_at, auto_renew, cancelled_at, created_at) on public.entitlements to authenticated;
drop policy if exists entitlements_read_own on public.entitlements;
create policy entitlements_read_own on public.entitlements for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists entitlements_read_children on public.entitlements;
create policy entitlements_read_children on public.entitlements for select to authenticated
  using (user_id in (select c.user_id from public.child_profiles c where c.parent_id = (select auth.uid())));

-- Payments: the payer reads theirs (the invoices list). No writes.
grant select (id, payer_id, beneficiary_id, plan, pack_id, billing, period, rzp_order_id, rzp_subscription_id, rzp_payment_id,
              amount_paise, currency, status, period_end, created_at, paid_at) on public.payments to authenticated;
drop policy if exists payments_read_payer on public.payments;
create policy payments_read_payer on public.payments for select to authenticated using (payer_id = (select auth.uid()));

revoke execute on function public.purchase_check(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.create_payment(uuid, uuid, text, text, text, text, text, text, int, text) from public, anon, authenticated;
revoke execute on function public.payment_event_seen(text) from public, anon, authenticated;
revoke execute on function public.record_payment(text, text, text, int, text, timestamptz) from public, anon, authenticated;
revoke execute on function public.payment_failed(text) from public, anon, authenticated;
revoke execute on function public.end_subscription(text, text) from public, anon, authenticated;
revoke execute on function public.refund_payment(text) from public, anon, authenticated;
revoke execute on function public.subscription_payer_ok(uuid, text) from public, anon, authenticated;
revoke execute on function public.payment_event_once(text, text) from public, anon, authenticated;
revoke execute on function public.purge_payment_events() from public, anon, authenticated;
revoke execute on function public.subscriptions_to_cancel(uuid, uuid) from public, anon, authenticated;
revoke execute on function public.has_paid_plan(uuid) from public, anon, authenticated;
revoke execute on function public.run_retention() from public, anon, authenticated;
-- Removing a child goes through the "family" function (remove-child), which
-- cancels the parent's plan for that child at Razorpay first (compliance P7
-- N9): the RPC is no longer callable from the app.
revoke execute on function public.remove_child(uuid) from authenticated;
grant execute on function public.purchase_check(uuid, uuid) to service_role;
grant execute on function public.create_payment(uuid, uuid, text, text, text, text, text, text, int, text) to service_role;
grant execute on function public.payment_event_seen(text) to service_role;
grant execute on function public.record_payment(text, text, text, int, text, timestamptz) to service_role;
grant execute on function public.payment_failed(text) to service_role;
grant execute on function public.end_subscription(text, text) to service_role;
grant execute on function public.refund_payment(text) to service_role;
grant execute on function public.subscription_payer_ok(uuid, text) to service_role;
grant execute on function public.payment_event_once(text, text) to service_role;
grant execute on function public.purge_payment_events() to service_role;
grant execute on function public.subscriptions_to_cancel(uuid, uuid) to service_role;
grant execute on function public.has_paid_plan(uuid) to service_role;
