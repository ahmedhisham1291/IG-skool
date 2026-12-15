-- W140 (docs/adr/0085): payments, stage 1 of 2 in this item: the tables. Nothing here is read by
-- an app yet and nothing is switched on; app_settings.free_period stays the master switch.
--
-- 1. plans: a Pro level (1 to 3), a provider and a store product id; six inactive Pro plans.
--    Kids never read a plan (nothing a kid reads carries a price).
-- 2. subscriptions: provider, status and renewal facts; one live subscription per family.
-- 3. entitlements: a kind (trial, pro or grant); one trial and one pro row per kid at most.
-- 4. family_billing: the family's count of free weeks used, kept when a kid is deleted.
-- 5. trial_memory, billing_intents, billing_events: service role only.

-- 1. Plans ---------------------------------------------------------------------------------------
alter table public.plans
  add column level smallint check (level between 1 and 3),
  add column provider text not null default 'any' check (provider in ('any', 'apple', 'paymob', 'google')),
  add column store_product_id text;
comment on column public.plans.level is 'Pro level: the number of kids the plan covers (1 to 3).';
comment on column public.plans.store_product_id is 'Product id in the store (Apple), such as pro2.monthly.';

-- Inactive until the switch; prices in piasters (500 EGP a month, 5,000 EGP a year per kid).
insert into public.plans (code, title, price_cents, currency, billing_interval, active, level, store_product_id)
select 'pro' || l || '.' || i.name, 'Pro ' || l || ' ' || i.name, l * i.per_kid, 'EGP', i.billing_interval,
  false, l, 'pro' || l || '.' || i.name
from generate_series(1, 3) as l
cross join (values ('monthly', 'month', 50000), ('yearly', 'year', 500000)) as i (name, billing_interval, per_kid)
on conflict (code) do nothing;

drop policy "plans: active or admin read" on public.plans;
create policy "plans: active or admin read" on public.plans for select to authenticated
  using (
    (active and (select public.current_app_role()) is distinct from 'kid')
    or (select public.is_admin())
  );

create function public.audit_plan_change()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE'
     and new.store_product_id is not distinct from old.store_product_id
     and new.price_cents = old.price_cents and new.active = old.active
     and new.level is not distinct from old.level then
    return null;
  end if;
  insert into public.audit_log (actor_id, action, entity, entity_id, data)
  values (
    auth.uid(), 'plans.' || lower(tg_op), 'plans', coalesce(new.id, old.id)::text,
    jsonb_strip_nulls(jsonb_build_object(
      'code', coalesce(new.code, old.code),
      'old', case when tg_op = 'INSERT' then null else jsonb_build_object(
        'store_product_id', old.store_product_id, 'price_cents', old.price_cents,
        'active', old.active, 'level', old.level) end,
      'new', case when tg_op = 'DELETE' then null else jsonb_build_object(
        'store_product_id', new.store_product_id, 'price_cents', new.price_cents,
        'active', new.active, 'level', new.level) end
    ))
  );
  return null;
end;
$$;
revoke all on function public.audit_plan_change() from public, anon, authenticated;
create trigger plans_audit after insert or update or delete on public.plans
  for each row execute function public.audit_plan_change();

-- 2. Subscriptions -------------------------------------------------------------------------------
alter table public.subscriptions
  add constraint subscriptions_provider_check check (provider in ('apple', 'paymob', 'google', 'mock')),
  add constraint subscriptions_status_check check (status in (
    'active', 'in_grace', 'billing_retry', 'cancelled', 'expired', 'refunded', 'revoked', 'duplicate')),
  add column environment text not null default 'production' check (environment in ('production', 'sandbox')),
  add column auto_renew boolean not null default true,
  add column grace_ends_at timestamptz,
  add column pending_plan_id uuid references public.plans (id) on delete restrict,
  add column last_event_at timestamptz;
create unique index subscriptions_provider_ref_key on public.subscriptions (provider, provider_ref)
  where provider_ref is not null;
-- One live Pro per family across both routes; a second one is stored as 'duplicate' (adr 0085).
create unique index subscriptions_one_live_per_family on public.subscriptions (parent_id)
  where status in ('active', 'in_grace', 'billing_retry');
create index subscriptions_pending_plan_idx on public.subscriptions (pending_plan_id);

-- 3. Entitlements --------------------------------------------------------------------------------
alter table public.entitlements
  add column kind text not null default 'grant' check (kind in ('trial', 'pro', 'grant'));
comment on column public.entitlements.kind is
  'Why a kid has access: trial (the free week), pro (covered by the family''s level), grant (staff).';
create unique index entitlements_one_trial_or_pro on public.entitlements (user_id, kind)
  where kind in ('trial', 'pro');

-- 4. Family billing ------------------------------------------------------------------------------
create table public.family_billing (
  parent_id uuid primary key references public.profiles (id) on delete cascade,
  trials_used smallint not null default 0 check (trials_used between 0 and 3),
  updated_at timestamptz not null default now()
);
comment on table public.family_billing is
  'Free weeks a family has used (at most 3 for life); deleting a kid does not give one back (adr 0085).';
create trigger family_billing_updated_at before update on public.family_billing
  for each row execute function public.set_updated_at();
alter table public.family_billing enable row level security;
revoke all on public.family_billing from anon, authenticated;
grant select on public.family_billing to authenticated;
create policy "family_billing: parent and admin read" on public.family_billing for select to authenticated
  using (parent_id = (select auth.uid()) or (select public.is_admin()));
create policy strong_session on public.family_billing as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));

-- 5. Service-role tables -------------------------------------------------------------------------
create table public.trial_memory (
  hash text primary key check (hash ~ '^[0-9a-f]{64}$'),
  used smallint not null check (used between 0 and 3),
  expires_at timestamptz not null
);
comment on table public.trial_memory is
  'Keyed hashes (HMAC-SHA-256) of a deleted family''s sign-in identities with its free weeks used, kept 12 months. No raw values.';

create table public.billing_intents (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.profiles (id) on delete cascade,
  plan_id uuid not null references public.plans (id) on delete restrict,
  provider text not null check (provider in ('apple', 'paymob', 'google', 'mock')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  used_at timestamptz,
  constraint billing_intents_short check (expires_at <= created_at + interval '1 hour')
);
create index billing_intents_parent_idx on public.billing_intents (parent_id);
create index billing_intents_plan_idx on public.billing_intents (plan_id);

create table public.billing_events (
  provider text not null check (provider in ('apple', 'paymob', 'google', 'mock')),
  event_id text not null check (char_length(event_id) between 1 and 200),
  received_at timestamptz not null default now(),
  kind text not null check (char_length(kind) between 1 and 100),
  primary key (provider, event_id)
);
comment on table public.billing_events is 'Store and provider events already handled (replay guard). No raw payloads.';

alter table public.trial_memory enable row level security;
alter table public.billing_intents enable row level security;
alter table public.billing_events enable row level security;
revoke all on public.trial_memory, public.billing_intents, public.billing_events from anon, authenticated;
create policy strong_session on public.trial_memory as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));
create policy strong_session on public.billing_intents as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));
create policy strong_session on public.billing_events as restrictive for all to authenticated
  using ((select public.strong_session())) with check ((select public.strong_session()));
