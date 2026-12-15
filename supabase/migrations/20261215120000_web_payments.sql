-- W142 (docs/adr/0085, stage P3): the web payment route on the server, behind a provider port.
-- Nothing changes for any user: app_settings.free_period stays true (content_open_for() answers
-- true for everyone), the six Pro plans stay inactive (billing-intent sells only active plans),
-- and no web provider is configured on a hosted project (the functions answer not_configured).
--
-- 1. billing_intents: the amount a charge must have, and its kind (new subscription or upgrade).
-- 2. billing_payments: each web payment with its plan and amount, and when it was refunded.
--    Read by the parent (own) and admins; never by a kid; written by functions only.
-- 3. web_billing_apply(): one provider transaction, as the provider's API stated it, applied once
--    per event id and per transaction, in one database transaction with the family locked.
-- 4. web_billing_schedule(): a plan at renewal, taking it back, or a cancel at the period end.

-- 1. Intents -------------------------------------------------------------------------------------
alter table public.billing_intents
  add column kind text not null default 'new' check (kind in ('new', 'upgrade')),
  add column amount_cents integer check (amount_cents > 0),
  add column subscription_id uuid references public.subscriptions (id) on delete cascade,
  add constraint billing_intents_upgrade_names_subscription
    check ((kind = 'upgrade') = (subscription_id is not null));
create index billing_intents_subscription_idx on public.billing_intents (subscription_id);
comment on column public.billing_intents.amount_cents is
  'The amount the charge must have: the plan price, or the prorated difference of an upgrade.';

-- 2. Payments ------------------------------------------------------------------------------------
create table public.billing_payments (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.profiles (id) on delete cascade,
  subscription_id uuid references public.subscriptions (id) on delete set null,
  plan_id uuid not null references public.plans (id) on delete restrict,
  provider text not null check (provider in ('paymob', 'mock')),
  provider_txn_ref text not null check (char_length(provider_txn_ref) between 1 and 200),
  kind text not null check (kind in ('first', 'renewal', 'upgrade')),
  amount_cents integer not null check (amount_cents > 0),
  currency char(3) not null,
  paid_at timestamptz not null,
  refunded_at timestamptz,
  created_at timestamptz not null default now(),
  constraint billing_payments_provider_txn_key unique (provider, provider_txn_ref)
);
comment on table public.billing_payments is
  'Web payments (adr 0085): one row per provider transaction, kept for receipts and refunds. No card data.';
create index billing_payments_parent_idx on public.billing_payments (parent_id);
create index billing_payments_subscription_idx on public.billing_payments (subscription_id);
create index billing_payments_plan_idx on public.billing_payments (plan_id);

alter table public.billing_payments enable row level security;
revoke all on public.billing_payments from anon, authenticated;
grant select on public.billing_payments to authenticated;
create policy "billing_payments: parent and admin read" on public.billing_payments for select to authenticated
  using (parent_id = (select auth.uid()) or (select public.is_admin()));
create policy strong_session on public.billing_payments as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));

-- 3. Applying a provider transaction -------------------------------------------------------------
-- The helpers below run inside web_billing_apply(), which has recorded the event and locked the
-- family. Each answers applied, duplicate, mismatch or ignored.

create function public.web_billing_interval(p_plan uuid)
returns interval
language sql
stable
security definer
set search_path = ''
as $$
  select case pl.billing_interval when 'year' then interval '1 year' else interval '1 month' end
  from public.plans pl where pl.id = p_plan
$$;
revoke all on function public.web_billing_interval(uuid) from public, anon, authenticated;

-- A first payment (intent kind new) starts the subscription; an upgrade charge moves its plan and
-- keeps the renewal date. The amount and currency must be the intent's; an intent pays once.
create function public.web_billing_paid_intent(p_provider text, p_environment text, p_txn jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_at timestamptz := (p_txn ->> 'occurred_at')::timestamptz;
  v_sub_ref text := p_txn ->> 'subscription_ref';
  v_intent public.billing_intents;
  v_plan public.plans;
  v_sub_id uuid;
  v_status text;
begin
  select * into v_intent from public.billing_intents i where i.id = (p_txn ->> 'merchant_ref')::uuid for update;
  select * into v_plan from public.plans pl where pl.id = v_intent.plan_id;
  if v_intent.used_at is not null
     or v_intent.amount_cents is distinct from (p_txn ->> 'amount_cents')::integer
     or v_plan.currency is distinct from (p_txn ->> 'currency') then
    return 'mismatch';
  end if;

  if v_intent.kind = 'new' then
    if v_sub_ref is null or exists (
      select 1 from public.subscriptions s where s.provider = p_provider and s.provider_ref = v_sub_ref) then
      return 'mismatch';
    end if;
    -- A second live Pro (a race between two checkouts) is kept as 'duplicate' for the parent to cancel.
    v_status := case when exists (
      select 1 from public.subscriptions s
      where s.parent_id = v_intent.parent_id and s.status in ('active', 'in_grace', 'billing_retry'))
      then 'duplicate' else 'active' end;
    insert into public.subscriptions
      (parent_id, plan_id, status, provider, provider_ref, environment, current_period_end, auto_renew, last_event_at)
    values (v_intent.parent_id, v_plan.id, v_status, p_provider, v_sub_ref, p_environment,
      v_at + public.web_billing_interval(v_plan.id), true, v_at)
    returning id into v_sub_id;
  else
    select s.id into v_sub_id from public.subscriptions s
    where s.id = v_intent.subscription_id and s.parent_id = v_intent.parent_id
      and s.status in ('active', 'in_grace', 'billing_retry')
      and (v_sub_ref is null or s.provider_ref = v_sub_ref)
    for update;
    if v_sub_id is null then
      return 'mismatch';
    end if;
    update public.subscriptions s
    set plan_id = v_plan.id, pending_plan_id = null, last_event_at = greatest(s.last_event_at, v_at)
    where s.id = v_sub_id;
  end if;

  update public.billing_intents set used_at = now() where id = v_intent.id;
  insert into public.billing_payments
    (parent_id, subscription_id, plan_id, provider, provider_txn_ref, kind, amount_cents, currency, paid_at)
  values (v_intent.parent_id, v_sub_id, v_plan.id, p_provider, p_txn ->> 'ref',
    case v_intent.kind when 'new' then 'first' else 'upgrade' end,
    (p_txn ->> 'amount_cents')::integer, p_txn ->> 'currency', v_at);
  return 'applied';
end;
$$;
revoke all on function public.web_billing_paid_intent(text, text, jsonb) from public, anon, authenticated;

-- A renewal: the plan it renews at (a waiting change first) must match the amount; the period
-- grows from its end (never shrinks, whatever the order of arrival) and grace ends.
create function public.web_billing_renewed(p_provider text, p_txn jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_at timestamptz := (p_txn ->> 'occurred_at')::timestamptz;
  v_sub public.subscriptions;
  v_plan public.plans;
begin
  select * into v_sub from public.subscriptions s
  where s.provider = p_provider and s.provider_ref = p_txn ->> 'subscription_ref' for update;
  if v_sub.status not in ('active', 'in_grace', 'billing_retry') then
    return 'ignored';
  end if;
  select * into v_plan from public.plans pl where pl.id = coalesce(v_sub.pending_plan_id, v_sub.plan_id);
  if v_plan.price_cents <> (p_txn ->> 'amount_cents')::integer or v_plan.currency <> (p_txn ->> 'currency') then
    return 'mismatch';
  end if;
  update public.subscriptions s
  set plan_id = v_plan.id, pending_plan_id = null, status = 'active', grace_ends_at = null,
    current_period_end = greatest(coalesce(s.current_period_end, v_at), v_at) + public.web_billing_interval(v_plan.id),
    last_event_at = greatest(s.last_event_at, v_at)
  where s.id = v_sub.id;
  insert into public.billing_payments
    (parent_id, subscription_id, plan_id, provider, provider_txn_ref, kind, amount_cents, currency, paid_at)
  values (v_sub.parent_id, v_sub.id, v_plan.id, p_provider, p_txn ->> 'ref', 'renewal',
    (p_txn ->> 'amount_cents')::integer, p_txn ->> 'currency', v_at);
  return 'applied';
end;
$$;
revoke all on function public.web_billing_renewed(text, jsonb) from public, anon, authenticated;

-- A failed renewal opens 16 days of grace (design 5.6). A failure older than the last event
-- applied (it arrived late) changes nothing; a failed checkout or upgrade charge changes nothing.
create function public.web_billing_failed(p_provider text, p_txn jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_at timestamptz := (p_txn ->> 'occurred_at')::timestamptz;
  v_sub public.subscriptions;
begin
  if p_txn ->> 'merchant_ref' is not null then
    return 'ignored';
  end if;
  select * into v_sub from public.subscriptions s
  where s.provider = p_provider and s.provider_ref = p_txn ->> 'subscription_ref' for update;
  if v_sub.status not in ('active', 'in_grace', 'billing_retry') or v_at < v_sub.last_event_at then
    return 'ignored';
  end if;
  update public.subscriptions s
  set status = 'in_grace', grace_ends_at = coalesce(s.grace_ends_at, s.current_period_end + interval '16 days'),
    last_event_at = v_at
  where s.id = v_sub.id;
  return 'applied';
end;
$$;
revoke all on function public.web_billing_failed(text, jsonb) from public, anon, authenticated;

-- A refund ends the subscription at once (owner, 07:18: access ends when a refund is made). A
-- refund seen before its payment is stored as a refunded payment and uses up its intent, so the
-- payment arriving late cannot open anything.
create function public.web_billing_refunded(p_provider text, p_parent uuid, p_txn jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_at timestamptz := (p_txn ->> 'occurred_at')::timestamptz;
  v_pay public.billing_payments;
  v_intent public.billing_intents;
  v_sub_id uuid;
begin
  select * into v_pay from public.billing_payments b
  where b.provider = p_provider and b.provider_txn_ref = p_txn ->> 'ref' for update;
  if found then
    if v_pay.refunded_at is not null then
      return 'duplicate';
    end if;
    update public.billing_payments set refunded_at = v_at where id = v_pay.id;
    v_sub_id := v_pay.subscription_id;
  else
    if p_txn ->> 'merchant_ref' is not null then
      select * into v_intent from public.billing_intents i where i.id = (p_txn ->> 'merchant_ref')::uuid for update;
      update public.billing_intents set used_at = coalesce(used_at, now()) where id = v_intent.id;
      v_sub_id := v_intent.subscription_id;
    else
      select s.id into v_sub_id from public.subscriptions s
      where s.provider = p_provider and s.provider_ref = p_txn ->> 'subscription_ref';
    end if;
    insert into public.billing_payments
      (parent_id, subscription_id, plan_id, provider, provider_txn_ref, kind, amount_cents, currency, paid_at, refunded_at)
    values (p_parent, v_sub_id,
      coalesce(v_intent.plan_id, (select s.plan_id from public.subscriptions s where s.id = v_sub_id)),
      p_provider, p_txn ->> 'ref',
      case when v_intent.id is null then 'renewal' when v_intent.kind = 'new' then 'first' else 'upgrade' end,
      (p_txn ->> 'amount_cents')::integer, p_txn ->> 'currency', v_at, v_at);
  end if;
  update public.subscriptions s
  set status = 'refunded', auto_renew = false, pending_plan_id = null, last_event_at = greatest(s.last_event_at, v_at)
  where s.id = v_sub_id and s.status <> 'refunded';
  return 'applied';
end;
$$;
revoke all on function public.web_billing_refunded(text, uuid, jsonb) from public, anon, authenticated;

create function public.web_billing_apply(p_provider text, p_event_id text, p_environment text, p_txn jsonb)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_status text := p_txn ->> 'status';
  v_intent uuid := (p_txn ->> 'merchant_ref')::uuid;
  v_parent uuid;
  v_result text;
begin
  if p_provider not in ('paymob', 'mock') or p_environment not in ('production', 'sandbox')
     or coalesce(v_status, '') not in ('succeeded', 'failed', 'refunded')
     or p_txn ->> 'ref' is null or (p_txn ->> 'occurred_at')::timestamptz is null
     or coalesce((p_txn ->> 'amount_cents')::integer, 0) <= 0 then
    raise exception 'not a web payment transaction' using errcode = '22023';
  end if;
  insert into public.billing_events (provider, event_id, kind)
  values (p_provider, p_event_id, 'web.' || v_status)
  on conflict do nothing;
  if not found then
    return 'duplicate';
  end if;

  if v_intent is not null then
    select i.parent_id into v_parent from public.billing_intents i
    where i.id = v_intent and i.provider = p_provider;
  else
    select s.parent_id into v_parent from public.subscriptions s
    where s.provider = p_provider and s.provider_ref = p_txn ->> 'subscription_ref';
  end if;

  if v_parent is null then
    v_result := 'unknown';
  elsif p_txn ->> 'environment' is distinct from p_environment then
    v_result := 'ignored';
  else
    -- The family lock that create-kid and recompute_family_access() take: one change at a time.
    perform 1 from public.profiles p where p.id = v_parent for update;
    if v_status = 'refunded' then
      v_result := public.web_billing_refunded(p_provider, v_parent, p_txn);
    elsif exists (select 1 from public.billing_payments b
                  where b.provider = p_provider and b.provider_txn_ref = p_txn ->> 'ref') then
      v_result := 'duplicate';
    elsif v_status = 'failed' then
      v_result := public.web_billing_failed(p_provider, p_txn);
    elsif v_intent is not null then
      v_result := public.web_billing_paid_intent(p_provider, p_environment, p_txn);
    else
      v_result := public.web_billing_renewed(p_provider, p_txn);
    end if;
    if v_result = 'applied' then
      perform public.recompute_family_access(v_parent);
    end if;
  end if;

  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (null, 'billing.web_event', 'billing_events', p_event_id, jsonb_build_object(
    'provider', p_provider, 'status', v_status, 'result', v_result, 'txn', p_txn ->> 'ref',
    'amount_cents', (p_txn ->> 'amount_cents')::integer, 'currency', p_txn ->> 'currency',
    'parent_id', v_parent));
  return v_result;
end;
$$;
comment on function public.web_billing_apply(text, text, text, jsonb) is
  'Applies one web provider transaction once per event and per transaction (adr 0085). Service role only.';
revoke all on function public.web_billing_apply(text, text, text, jsonb) from public, anon, authenticated;
grant execute on function public.web_billing_apply(text, text, text, jsonb) to service_role;

-- 4. Changes the parent asks for -----------------------------------------------------------------
-- 'pending': the plan the subscription renews at (its own plan takes a waiting change back);
-- 'cancel': no renewal, access to the period end. Only the family's own live web subscription.
create function public.web_billing_schedule(p_parent uuid, p_subscription uuid, p_action text, p_plan uuid)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_sub public.subscriptions;
begin
  perform 1 from public.profiles p where p.id = p_parent and p.role = 'parent' for update;
  if not found then
    raise exception 'not a parent' using errcode = '22023';
  end if;
  select * into v_sub from public.subscriptions s
  where s.id = p_subscription and s.parent_id = p_parent and s.provider in ('paymob', 'mock')
  for update;
  if not found then
    raise exception 'not this family''s web subscription' using errcode = '22023';
  end if;
  if v_sub.status not in ('active', 'in_grace', 'billing_retry') then
    return 'conflict';
  end if;
  if p_action = 'pending' then
    if not exists (select 1 from public.plans pl where pl.id = p_plan and pl.level is not null) then
      raise exception 'not a Pro plan' using errcode = '22023';
    end if;
    update public.subscriptions set pending_plan_id = nullif(p_plan, v_sub.plan_id) where id = v_sub.id;
  elsif p_action = 'cancel' then
    update public.subscriptions set status = 'cancelled', auto_renew = false, pending_plan_id = null
    where id = v_sub.id;
  else
    raise exception 'unknown action' using errcode = '22023';
  end if;
  perform public.recompute_family_access(p_parent);
  return 'applied';
end;
$$;
comment on function public.web_billing_schedule(uuid, uuid, text, uuid) is
  'A web plan change at renewal, or a cancel at the period end, for the family''s own subscription (adr 0085). Service role only.';
revoke all on function public.web_billing_schedule(uuid, uuid, text, uuid) from public, anon, authenticated;
grant execute on function public.web_billing_schedule(uuid, uuid, text, uuid) to service_role;
