-- W246 (adr 0127): Pro per kid. A plan is a number of seats, 1 to 10, and pro_seats says which kids
-- hold them; the parent chooses the kids and the choice travels with the purchase. Nothing is on
-- sale: every plan stays inactive, no provider is set up and free_period stays on.

-- 20 plans in place of 6, at the owner's price for each kid ---------------------------------------
alter table public.plans drop constraint plans_level_check;
alter table public.plans add constraint plans_level_check check (level between 1 and 10);
insert into public.plans (code, title, price_cents, currency, billing_interval, active, level, store_product_id)
select 'pro' || l || '.' || i.name, 'Pro ' || l || ' ' || i.name, l * i.per_kid, 'EGP', i.billing_interval,
  false, l, null
from generate_series(4, 10) as l
cross join (values ('monthly', 'month', 50000), ('yearly', 'year', 500000)) as i (name, billing_interval, per_kid)
on conflict (code) do nothing;

-- Seats: server only. The parent sees them through billing-state ----------------------------------
create table public.pro_seats (
  kid_id uuid primary key references public.profiles (id) on delete cascade,
  parent_id uuid not null references public.profiles (id) on delete cascade,
  assigned_at timestamptz not null default now()
);
create index pro_seats_parent_idx on public.pro_seats (parent_id, assigned_at);
comment on table public.pro_seats is
  'The kids who hold a seat of their parent''s Pro plan (adr 0127). recompute_family_access() turns seats into entitlements.';

create table public.pro_seat_moves (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.profiles (id) on delete cascade,
  moved_at timestamptz not null default now()
);
create index pro_seat_moves_parent_idx on public.pro_seat_moves (parent_id, moved_at);
comment on table public.pro_seat_moves is
  'One row for each seat taken from a kid who keeps their account: at most 2 in 30 days for a family (adr 0127).';

alter table public.pro_seats enable row level security;
alter table public.pro_seat_moves enable row level security;
revoke all on public.pro_seats, public.pro_seat_moves from anon, authenticated;
grant all on public.pro_seats, public.pro_seat_moves to service_role;
create policy strong_session on public.pro_seats as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));
create policy strong_session on public.pro_seat_moves as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));

-- The chosen kids travel with the purchase; an upgrade names the plan its price came from ---------
alter table public.billing_intents add column kid_ids uuid[] not null default '{}';
alter table public.billing_intents add column from_plan_id uuid references public.plans (id) on delete restrict;
alter table public.billing_intents add constraint billing_intents_kids_check check (cardinality(kid_ids) <= 10);
alter table public.subscriptions add column pending_kid_ids uuid[];
alter table public.subscriptions add constraint subscriptions_pending_kids_check check (cardinality(pending_kid_ids) <= 10);

-- A family that pays when this runs keeps what it has: the oldest kids, up to its level.
insert into public.pro_seats (kid_id, parent_id, assigned_at)
select ranked.id, ranked.parent_id, ranked.created_at
from (
  select k.id, k.parent_id, k.created_at, live.level,
    row_number() over (partition by k.parent_id order by k.created_at, k.id) as n
  from public.profiles k
  join (
    select s.parent_id, max(pl.level) as level
    from public.subscriptions s join public.plans pl on pl.id = s.plan_id
    where s.status in ('active', 'in_grace', 'billing_retry', 'cancelled', 'duplicate')
      and greatest(s.current_period_end, s.grace_ends_at) > now()
    group by s.parent_id
  ) live on live.parent_id = k.parent_id
  where k.role = 'kid'
) ranked
where ranked.n <= ranked.level
on conflict (kid_id) do nothing;

-- The family's seats become p_kids (its own kids only); with p_keep the others keep theirs.
-- The caller holds the parent's profiles row. Answers how many kids lost a seat.
create function public.write_pro_seats(p_parent uuid, p_kids uuid[], p_keep boolean)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_removed integer := 0;
begin
  -- The kid rows before the seats, as a kid's deletion takes them.
  perform 1 from public.profiles k
  where k.parent_id = p_parent and k.role = 'kid' order by k.id for key share;
  if not p_keep then
    delete from public.pro_seats s where s.parent_id = p_parent and s.kid_id <> all (p_kids);
    get diagnostics v_removed = row_count;
  end if;
  insert into public.pro_seats (kid_id, parent_id)
  select k.id, p_parent from public.profiles k
  where k.id = any (p_kids) and k.parent_id = p_parent and k.role = 'kid'
  on conflict (kid_id) do nothing;
  return v_removed;
end;
$$;
revoke all on function public.write_pro_seats(uuid, uuid[], boolean) from public, anon, authenticated;
grant execute on function public.write_pro_seats(uuid, uuid[], boolean) to service_role;

-- Access follows the seats ------------------------------------------------------------------------
create or replace function public.recompute_family_access(parent uuid)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_level integer := 0;
  v_pending integer;
  v_pending_kids uuid[];
  v_period_end timestamptz;
  v_end timestamptz;
  v_count integer;
begin
  perform 1 from public.profiles p where p.id = recompute_family_access.parent and p.role = 'parent' for update;
  if not found then
    raise exception 'not a parent' using errcode = '22023';
  end if;
  -- The family's kids in a fixed order, after the parent: a kid deletion under way finishes
  -- first (and the kid is then gone), or waits until this recompute has committed.
  perform 1 from public.profiles k
  where k.parent_id = recompute_family_access.parent and k.role = 'kid'
  order by k.id
  for key share;

  select pl.level, pp.level, s.pending_kid_ids, s.current_period_end,
    case when s.status = 'cancelled' then s.current_period_end
      else greatest(s.current_period_end, s.grace_ends_at) end
  into v_level, v_pending, v_pending_kids, v_period_end, v_end
  from public.subscriptions s
  join public.plans pl on pl.id = s.plan_id
  left join public.plans pp on pp.id = s.pending_plan_id
  where s.parent_id = recompute_family_access.parent
    and s.status in ('active', 'in_grace', 'billing_retry', 'cancelled', 'duplicate')
    and pl.level is not null
    and s.current_period_end is not null
    and greatest(s.current_period_end, s.grace_ends_at) > now()
  order by pl.level desc, s.current_period_end desc
  limit 1;
  v_level := coalesce(v_level, 0);

  delete from public.entitlements e
  using public.profiles k
  where e.user_id = k.id and e.kind = 'pro' and k.parent_id = recompute_family_access.parent;

  if v_level = 0 then
    return 0;
  end if;

  -- The longest-held seats first, up to the level. A kid the waiting plan leaves out keeps Pro to
  -- the renewal date and not into the grace period after it.
  insert into public.entitlements (user_id, subject_id, source, kind, starts_at, ends_at)
  select ranked.kid_id, null, 'subscription', 'pro', now(),
    case when v_pending is not null and (case when v_pending_kids is null then ranked.n > v_pending
        else ranked.kid_id <> all (v_pending_kids) end)
      then least(v_end, v_period_end) else v_end end
  from (
    select s.kid_id, row_number() over (order by s.assigned_at, k.created_at, k.id) as n
    from public.pro_seats s
    join public.profiles k on k.id = s.kid_id and k.parent_id = s.parent_id and k.role = 'kid'
    where s.parent_id = recompute_family_access.parent
  ) ranked
  where ranked.n <= v_level;
  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

-- The parent's choice of kids inside the plan that is paid. An empty seat is filled freely; taking
-- a seat from a kid who keeps their account is a move, at most 2 in any 30 days for a family.
create function public.set_pro_seats(p_parent uuid, p_kids uuid[])
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  c_moves constant integer := 2;
  v_level integer;
  v_removed integer;
  v_used integer;
begin
  perform 1 from public.profiles p where p.id = p_parent and p.role = 'parent' for update;
  if not found then
    raise exception 'not a parent' using errcode = '22023';
  end if;
  if p_kids is null or cardinality(p_kids) = 0 or cardinality(p_kids) > 10
     or (select count(distinct k.id) from public.profiles k
         where k.id = any (p_kids) and k.parent_id = p_parent and k.role = 'kid') <> cardinality(p_kids) then
    raise exception 'not the kids of this family' using errcode = '22023';
  end if;
  select pl.level into v_level
  from public.subscriptions s join public.plans pl on pl.id = s.plan_id
  where s.parent_id = p_parent and s.status in ('active', 'in_grace', 'billing_retry')
    and greatest(s.current_period_end, s.grace_ends_at) > now();
  if v_level is null or cardinality(p_kids) > v_level then
    return 'conflict';
  end if;
  select count(*) into v_removed from public.pro_seats s
  where s.parent_id = p_parent and s.kid_id <> all (p_kids);
  delete from public.pro_seat_moves m where m.parent_id = p_parent and m.moved_at <= now() - interval '30 days';
  select count(*) into v_used from public.pro_seat_moves m where m.parent_id = p_parent;
  if v_removed > 0 and v_used + v_removed > c_moves then
    return 'moves_used';
  end if;
  insert into public.pro_seat_moves (parent_id) select p_parent from generate_series(1, v_removed);
  perform public.write_pro_seats(p_parent, p_kids, false);
  perform public.recompute_family_access(p_parent);
  return 'applied';
end;
$$;
revoke all on function public.set_pro_seats(uuid, uuid[]) from public, anon, authenticated;
grant execute on function public.set_pro_seats(uuid, uuid[]) to service_role;
comment on function public.set_pro_seats(uuid, uuid[]) is
  'Which kids hold the seats of the family''s live plan: applied, conflict (no plan or too few seats) or moves_used (adr 0127). Service role only.';

-- One open upgrade for a subscription, so that a double tap cannot charge twice (adr 0085) --------
create function public.web_billing_open_upgrade(p_parent uuid, p_subscription uuid, p_plan uuid,
  p_provider text, p_amount integer, p_kids uuid[], p_expires timestamptz)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_from uuid;
  v_id uuid;
begin
  perform 1 from public.profiles p where p.id = p_parent and p.role = 'parent' for update;
  select s.plan_id into v_from from public.subscriptions s
  where s.id = p_subscription and s.parent_id = p_parent and s.status = 'active' for update;
  if v_from is null or exists (
    select 1 from public.billing_intents i
    where i.subscription_id = p_subscription and i.kind = 'upgrade'
      and i.used_at is null and i.expires_at > now()) then
    return null;
  end if;
  insert into public.billing_intents
    (parent_id, plan_id, provider, kind, amount_cents, subscription_id, from_plan_id, kid_ids, expires_at)
  values (p_parent, p_plan, p_provider, 'upgrade', p_amount, p_subscription, v_from, p_kids, p_expires)
  returning id into v_id;
  return v_id;
end;
$$;
revoke all on function public.web_billing_open_upgrade(uuid, uuid, uuid, text, integer, uuid[], timestamptz)
  from public, anon, authenticated;
grant execute on function public.web_billing_open_upgrade(uuid, uuid, uuid, text, integer, uuid[], timestamptz)
  to service_role;

-- The web route carries the kids ------------------------------------------------------------------
create or replace function public.web_billing_paid_intent(p_provider text, p_environment text, p_txn jsonb)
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
  v_status text := 'active';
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
      and (v_intent.from_plan_id is null or s.plan_id = v_intent.from_plan_id)
      and s.status in ('active', 'in_grace', 'billing_retry')
      and (v_sub_ref is null or s.provider_ref = v_sub_ref)
    for update;
    if v_sub_id is null then
      return 'mismatch';
    end if;
    update public.subscriptions s
    set plan_id = v_plan.id, pending_plan_id = null, pending_kid_ids = null, last_event_at = greatest(s.last_event_at, v_at)
    where s.id = v_sub_id;
  end if;

  -- A first purchase names every kid with Pro; an upgrade, or a second plan by mistake, only adds.
  perform public.write_pro_seats(v_intent.parent_id, v_intent.kid_ids,
    v_intent.kind = 'upgrade' or v_status = 'duplicate');
  update public.billing_intents set used_at = now() where id = v_intent.id;
  insert into public.billing_payments
    (parent_id, subscription_id, plan_id, provider, provider_txn_ref, kind, amount_cents, currency, paid_at)
  values (v_intent.parent_id, v_sub_id, v_plan.id, p_provider, p_txn ->> 'ref',
    case v_intent.kind when 'new' then 'first' else 'upgrade' end,
    (p_txn ->> 'amount_cents')::integer, p_txn ->> 'currency', v_at);
  return 'applied';
end;
$$;

create or replace function public.web_billing_renewed(p_provider text, p_txn jsonb)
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
  set plan_id = v_plan.id, pending_plan_id = null, pending_kid_ids = null, status = 'active', grace_ends_at = null,
    current_period_end = greatest(coalesce(s.current_period_end, v_at), v_at) + public.web_billing_interval(v_plan.id),
    last_event_at = greatest(s.last_event_at, v_at)
  where s.id = v_sub.id;
  -- The kids chosen with a change that waited for this renewal: part of the new plan, not a move.
  if v_sub.pending_plan_id is not null and v_sub.pending_kid_ids is not null then
    perform public.write_pro_seats(v_sub.parent_id, v_sub.pending_kid_ids, false);
  end if;
  insert into public.billing_payments
    (parent_id, subscription_id, plan_id, provider, provider_txn_ref, kind, amount_cents, currency, paid_at)
  values (v_sub.parent_id, v_sub.id, v_plan.id, p_provider, p_txn ->> 'ref', 'renewal',
    (p_txn ->> 'amount_cents')::integer, p_txn ->> 'currency', v_at);
  return 'applied';
end;
$$;

create or replace function public.web_billing_refunded(p_provider text, p_parent uuid, p_txn jsonb)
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
  v_ends boolean := true;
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
      -- An upgrade charge that was never applied goes back; the plan it did not change runs on.
      v_ends := v_intent.kind <> 'upgrade';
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
  set status = 'refunded', auto_renew = false, pending_plan_id = null, pending_kid_ids = null, last_event_at = greatest(s.last_event_at, v_at)
  where s.id = v_sub_id and s.status <> 'refunded' and v_ends;
  return 'applied';
end;
$$;

drop function public.web_billing_schedule(uuid, uuid, text, uuid);
create function public.web_billing_schedule(p_parent uuid, p_subscription uuid, p_action text, p_plan uuid, p_kids uuid[] default null)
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
    update public.subscriptions set pending_plan_id = nullif(p_plan, v_sub.plan_id),
      pending_kid_ids = case when p_plan = v_sub.plan_id then null else p_kids end
    where id = v_sub.id;
  elsif p_action = 'cancel' then
    update public.subscriptions set status = 'cancelled', auto_renew = false, pending_plan_id = null, pending_kid_ids = null
    where id = v_sub.id;
  else
    raise exception 'unknown action' using errcode = '22023';
  end if;
  perform public.recompute_family_access(p_parent);
  return 'applied';
end;
$$;
revoke all on function public.web_billing_schedule(uuid, uuid, text, uuid, uuid[]) from public, anon, authenticated;
grant execute on function public.web_billing_schedule(uuid, uuid, text, uuid, uuid[]) to service_role;
comment on function public.web_billing_schedule(uuid, uuid, text, uuid, uuid[]) is
  'A web plan change at renewal, with the kids who keep Pro after it, or a cancel at the period end, for the family''s own subscription (adr 0085, 0127). Service role only.';

create or replace function public.family_billing_state(p_parent uuid)
returns jsonb
language sql
stable
security definer
set search_path = ''
as $$
  select jsonb_build_object(
    'free_period', coalesce((select s.value = 'true'::jsonb from public.app_settings s where s.key = 'free_period'), false),
    'max_kids', public.family_max_kids(),
    'moves_left', greatest(0, 2 - (select count(*) from public.pro_seat_moves m
      where m.parent_id = p_parent and m.moved_at > now() - interval '30 days')),
    'subscription', (
      select jsonb_build_object(
        'level', pl.level, 'billing_interval', pl.billing_interval, 'provider', s.provider,
        'status', s.status, 'current_period_end', s.current_period_end,
        'grace_ends_at', s.grace_ends_at, 'pending_level', pp.level, 'pending_interval', pp.billing_interval,
        'pending_kid_ids', s.pending_kid_ids, 'auto_renew', s.auto_renew)
      from public.subscriptions s
      join public.plans pl on pl.id = s.plan_id
      left join public.plans pp on pp.id = s.pending_plan_id
      where s.parent_id = p_parent and s.status in ('active', 'in_grace', 'billing_retry')
      limit 1
    ),
    'kids', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', k.id, 'first_name', k.display_name, 'created_at', k.created_at,
        'seat', exists (select 1 from public.pro_seats ps where ps.kid_id = k.id),
        'access', coalesce((
          select e.kind from public.entitlements e
          where e.user_id = k.id and e.subject_id is null and e.starts_at <= now()
            and (e.ends_at is null or e.ends_at > now())
          order by case e.kind when 'grant' then 0 when 'pro' then 1 else 2 end
          limit 1), 'none'),
        'access_ends_at', (
          select case when bool_or(e.ends_at is null) then null else max(e.ends_at) end
          from public.entitlements e
          where e.user_id = k.id and e.subject_id is null and e.starts_at <= now()
            and (e.ends_at is null or e.ends_at > now()))
      ) order by k.created_at, k.id)
      from public.profiles k
      where k.parent_id = p_parent and k.role = 'kid'
    ), '[]'::jsonb)
  )
  where exists (select 1 from public.profiles p where p.id = p_parent and p.role = 'parent')
$$;
