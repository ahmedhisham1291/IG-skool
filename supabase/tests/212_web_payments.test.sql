-- W142 (adr 0085, stage P3): web payments on the server. web_billing_apply() applies each provider
-- transaction once (replays, repeats and late arrivals), matches it to the family's intent or
-- subscription, and recomputes access; web_billing_schedule() changes the plan at renewal or
-- cancels. While free_period is true no answer of can_access_lesson() or can_access_section()
-- changes for anyone, whatever happens here.
begin;
create extension if not exists pgtap with schema extensions;

select plan(65);

select tests.make_world();

create function tests.w142_txn(p_ref text, p_status text, p_intent uuid, p_sub text, p_amount integer,
  p_at timestamptz default now(), p_env text default 'sandbox')
returns jsonb language sql immutable as $$
  select jsonb_build_object('ref', p_ref, 'status', p_status, 'merchant_ref', p_intent,
    'subscription_ref', p_sub, 'amount_cents', p_amount, 'currency', 'EGP', 'occurred_at', p_at,
    'environment', p_env)
$$;
create function tests.w142_apply(p_event text, p_txn jsonb) returns text language sql as $$
  select public.web_billing_apply('mock', p_event, 'sandbox', p_txn)
$$;
create function tests.w142_plan(p_code text) returns uuid language sql stable as $$
  select id from public.plans where code = p_code
$$;
create function tests.w142_sub(p_ref text) returns public.subscriptions language sql stable as $$
  select * from public.subscriptions where provider = 'mock' and provider_ref = p_ref
$$;
create function tests.w142_pro(p_parent uuid) returns bigint language sql stable as $$
  select count(*) from public.entitlements e join public.profiles k on k.id = e.user_id
  where k.parent_id = p_parent and e.kind = 'pro' and e.ends_at > now()
$$;

-- Every answer of the access helpers today, for every user and every lesson and unit.
create temp table w142_before as
  select u.id as user_id, l.id as item, 'lesson' as kind, public.can_access_lesson(u.id, l.id) as open
  from public.profiles u cross join public.lessons l
  union all
  select u.id, s.id, 'section', public.can_access_section(u.id, s.id)
  from public.profiles u cross join public.sections s;
create function tests.w142_changed() returns bigint language sql stable as $$
  select count(*) from w142_before b
  where b.open <> case b.kind when 'lesson' then public.can_access_lesson(b.user_id, b.item)
                              else public.can_access_section(b.user_id, b.item) end
$$;

insert into public.billing_intents (id, parent_id, plan_id, provider, kind, amount_cents, expires_at) values
  ('42000000-0000-4000-8000-000000000001', tests.uid('parent1'), tests.w142_plan('pro2.monthly'), 'mock', 'new', 100000, now() + interval '30 minutes'),
  ('42000000-0000-4000-8000-000000000002', tests.uid('parent2'), tests.w142_plan('pro1.monthly'), 'mock', 'new', 50000, now() + interval '30 minutes'),
  ('42000000-0000-4000-8000-000000000003', tests.uid('parent2'), tests.w142_plan('pro1.monthly'), 'mock', 'new', 50000, now() + interval '30 minutes'),
  ('42000000-0000-4000-8000-000000000004', tests.uid('parent2'), tests.w142_plan('pro1.monthly'), 'mock', 'new', 50000, now() + interval '30 minutes'),
  ('42000000-0000-4000-8000-000000000005', tests.uid('parent2'), tests.w142_plan('pro1.monthly'), 'mock', 'new', 50000, now() + interval '30 minutes');
-- The kids chosen with each purchase (adr 0127).
update public.billing_intents set kid_ids = array[tests.uid('kid1'), tests.uid('kid2')] where parent_id = tests.uid('parent1');

select throws_ok(format($$ insert into public.billing_intents (parent_id, plan_id, provider, kind, amount_cents, expires_at)
  values (%L, %L, 'mock', 'upgrade', 100, now() + interval '5 minutes') $$, tests.uid('parent1'), tests.w142_plan('pro2.monthly')),
  '23514', null, 'an upgrade intent names its subscription');
select throws_ok($$ select tests.w142_apply('bad', tests.w142_txn('t0', 'paid', null, 's0', 100)) $$,
  '22023', null, 'an unknown transaction status is refused');

-- A first payment -------------------------------------------------------------------------------
select is(tests.w142_apply('e1', tests.w142_txn('t1', 'succeeded', '42000000-0000-4000-8000-000000000001', 's1', 100000)),
  'applied', 'a paid checkout is applied');
select is((tests.w142_sub('s1')).status, 'active', 'it starts an active subscription');
select is((tests.w142_sub('s1')).parent_id, tests.uid('parent1'), 'for the family of the intent');
select is((tests.w142_sub('s1')).plan_id, tests.w142_plan('pro2.monthly'), 'at the plan of the intent');
select is((tests.w142_sub('s1')).current_period_end, now() + interval '1 month', 'for one month from the payment');
select is((select kind || ' ' || amount_cents from public.billing_payments where provider_txn_ref = 't1'), 'first 100000',
  'the payment is kept');
select isnt((select used_at from public.billing_intents where id = '42000000-0000-4000-8000-000000000001'), null::timestamptz,
  'the intent is used up');
select is(tests.w142_pro(tests.uid('parent1')), 2::bigint, 'Pro 2 covers both kids of the family');
select is((select count(*) from public.audit_log where action = 'billing.web_event' and data ->> 'result' = 'applied'), 1::bigint,
  'the event is audited');
select is(tests.w142_changed(), 0::bigint, 'free period: no access answer changes for anyone');

-- Replays, repeats, mismatches -------------------------------------------------------------------
select is(tests.w142_apply('e1', tests.w142_txn('t1', 'succeeded', '42000000-0000-4000-8000-000000000001', 's1', 100000)),
  'duplicate', 'a replayed event is not applied again');
select is(tests.w142_apply('e1b', tests.w142_txn('t1', 'succeeded', '42000000-0000-4000-8000-000000000001', 's1', 100000)),
  'duplicate', 'nor another event about the same transaction');
select is(tests.w142_apply('e1c', tests.w142_txn('t1x', 'succeeded', '42000000-0000-4000-8000-000000000001', 's1x', 100000)),
  'mismatch', 'a second payment of a used intent opens nothing');
select is((select count(*) from public.subscriptions), 1::bigint, 'one subscription so far');
select is(tests.w142_apply('e2', tests.w142_txn('t2', 'succeeded', '42000000-0000-4000-8000-000000000002', 's2', 100)),
  'mismatch', 'an amount that is not the intent''s opens nothing');
select is(tests.w142_apply('e3', tests.w142_txn('t3', 'succeeded', '42000000-0000-4000-8000-000000000002', 's3', 50000, now(), 'production')),
  'ignored', 'a transaction of the other environment is refused');
select is(public.web_billing_apply('mock', 'e3b', 'production', tests.w142_txn('t3b', 'succeeded', '42000000-0000-4000-8000-000000000002', 's3b', 50000)),
  'ignored', 'a sandbox payment in production is refused');
select is(tests.w142_apply('e4', tests.w142_txn('t4', 'succeeded', gen_random_uuid(), 's4', 50000)),
  'unknown', 'an intent we never made is unknown');
select is(tests.w142_apply('e5', tests.w142_txn('t5', 'succeeded', null, 'not ours', 50000)),
  'unknown', 'so is a subscription we never made');
select is((select count(*) from public.subscriptions where parent_id = tests.uid('parent2')), 0::bigint,
  'none of these started anything');

-- Renewals, failures and the order of arrival ----------------------------------------------------
select is(tests.w142_apply('e6', tests.w142_txn('t6', 'failed', null, 's1', 100000, now() + interval '1 day')),
  'applied', 'a failed renewal is applied');
select is((tests.w142_sub('s1')).status, 'in_grace', 'it opens the grace period');
select is((tests.w142_sub('s1')).grace_ends_at, now() + interval '1 month' + interval '16 days', 'of 16 days after the period');
select is(tests.w142_apply('e7', tests.w142_txn('t7', 'succeeded', null, 's1', 100000, now() + interval '2 days')),
  'applied', 'a paid renewal is applied');
select is((tests.w142_sub('s1')).status || ' ' || coalesce((tests.w142_sub('s1')).grace_ends_at::text, 'no grace'),
  'active no grace', 'it ends the grace period');
select is((tests.w142_sub('s1')).current_period_end, now() + interval '1 month' + interval '1 month', 'and adds one period');
select is(tests.w142_apply('e8', tests.w142_txn('t8', 'failed', null, 's1', 100000, now() + interval '36 hours')),
  'ignored', 'a failure older than the last event, arriving late, changes nothing');
select is((tests.w142_sub('s1')).status, 'active', 'the subscription stays active');
select is(tests.w142_apply('e9', tests.w142_txn('t9', 'succeeded', null, 's1', 100000, now() + interval '1 day')),
  'applied', 'an older renewal arriving late still counts');
select is((tests.w142_sub('s1')).current_period_end, now() + interval '1 month' + interval '1 month' + interval '1 month', 'and the period only grows');
select is(tests.w142_apply('e10', tests.w142_txn('t10', 'succeeded', null, 's1', 50000)),
  'mismatch', 'a renewal at the wrong amount opens nothing');

-- Changes at renewal, upgrades, cancel ------------------------------------------------------------
select is(public.web_billing_schedule(tests.uid('parent1'), (tests.w142_sub('s1')).id, 'pending', tests.w142_plan('pro1.monthly')),
  'applied', 'a move down waits for the renewal');
select is((tests.w142_sub('s1')).plan_id, tests.w142_plan('pro2.monthly'), 'the level stays until then');
select is(public.web_billing_schedule(tests.uid('parent1'), (tests.w142_sub('s1')).id, 'pending', tests.w142_plan('pro2.monthly')),
  'applied', 'choosing the current plan again');
select is((tests.w142_sub('s1')).pending_plan_id, null::uuid, 'takes the waiting change back');
select throws_ok(format($$ select public.web_billing_schedule(%L, %L, 'cancel', null) $$, tests.uid('parent2'), (tests.w142_sub('s1')).id),
  '22023', null, 'another family cannot touch the subscription');
select public.web_billing_schedule(tests.uid('parent1'), (tests.w142_sub('s1')).id, 'pending', tests.w142_plan('pro1.monthly'));
select is(tests.w142_apply('e11', tests.w142_txn('t11', 'succeeded', null, 's1', 50000, now() + interval '3 days')),
  'applied', 'the renewal at the lower price');
select is((tests.w142_sub('s1')).plan_id, tests.w142_plan('pro1.monthly'), 'starts the lower level');
select is(tests.w142_pro(tests.uid('parent1')), 1::bigint, 'which covers one kid only');

insert into public.billing_intents (id, parent_id, plan_id, provider, kind, amount_cents, subscription_id, expires_at) values
  ('42000000-0000-4000-8000-000000000011', tests.uid('parent1'), tests.w142_plan('pro2.monthly'), 'mock', 'upgrade', 1234,
   (tests.w142_sub('s1')).id, now() + interval '30 minutes');
select is(tests.w142_apply('e12', tests.w142_txn('t12', 'succeeded', '42000000-0000-4000-8000-000000000011', 's1', 999)),
  'mismatch', 'an upgrade charge must be the prorated amount');
select is(tests.w142_apply('e13', tests.w142_txn('t13', 'succeeded', '42000000-0000-4000-8000-000000000011', 's1', 1234)),
  'applied', 'an upgrade charge is applied');
select is((tests.w142_sub('s1')).plan_id, tests.w142_plan('pro2.monthly'), 'the higher level starts at once');
select is((tests.w142_sub('s1')).current_period_end, now() + interval '1 month' + interval '1 month' + interval '1 month' + interval '1 month', 'and the renewal date is kept');

select is(public.web_billing_schedule(tests.uid('parent1'), (tests.w142_sub('s1')).id, 'cancel', null), 'applied',
  'a cancel is applied');
select is((tests.w142_sub('s1')).status || ' ' || (tests.w142_sub('s1')).auto_renew, 'cancelled false', 'renewals stop');
select is((select max(e.ends_at) from public.entitlements e where e.user_id = tests.uid('kid1') and e.kind = 'pro'),
  now() + interval '1 month' + interval '1 month' + interval '1 month' + interval '1 month', 'access runs to the end of the paid period');
select is(public.web_billing_schedule(tests.uid('parent1'), (tests.w142_sub('s1')).id, 'cancel', null), 'conflict',
  'a cancelled plan is not cancelled twice');

-- Refunds -------------------------------------------------------------------------------------------
select is(tests.w142_apply('e14', tests.w142_txn('t1', 'refunded', '42000000-0000-4000-8000-000000000001', 's1', 100000)),
  'applied', 'a refund is applied');
select is((tests.w142_sub('s1')).status, 'refunded', 'it ends the subscription');
select is(tests.w142_pro(tests.uid('parent1')), 0::bigint, 'and the access it gave, at once');
select is(tests.w142_apply('e15', tests.w142_txn('t1', 'refunded', '42000000-0000-4000-8000-000000000001', 's1', 100000)),
  'duplicate', 'the same refund twice is applied once');
select is(tests.w142_apply('e16', tests.w142_txn('t3r', 'refunded', '42000000-0000-4000-8000-000000000003', 's3r', 50000)),
  'applied', 'a refund that arrives before its payment');
select is(tests.w142_apply('e17', tests.w142_txn('t3r', 'succeeded', '42000000-0000-4000-8000-000000000003', 's3r', 50000)),
  'duplicate', 'means the late payment opens nothing');
select is((select count(*) from public.subscriptions where parent_id = tests.uid('parent2')), 0::bigint,
  'the family has no subscription from it');

-- Two checkouts paid in a race --------------------------------------------------------------------
select tests.w142_apply('e18', tests.w142_txn('t4a', 'succeeded', '42000000-0000-4000-8000-000000000004', 's4a', 50000));
select tests.w142_apply('e19', tests.w142_txn('t5a', 'succeeded', '42000000-0000-4000-8000-000000000005', 's5a', 50000));
select is((tests.w142_sub('s5a')).status, 'duplicate', 'a second live Pro of a family is kept as a duplicate');

select is(tests.w142_changed(), 0::bigint, 'after all of it, free period: no access answer changed for anyone');

-- RLS ----------------------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('parent1'));
select is((select count(*) from public.billing_payments where parent_id <> tests.uid('parent1')), 0::bigint,
  'a parent reads only their own payments');
select throws_ok($$ update public.billing_payments set refunded_at = null $$, '42501', null, 'and cannot change them');
select throws_ok($$ select public.web_billing_apply('mock', 'x', 'sandbox', '{}'::jsonb) $$, '42501', null,
  'a client cannot apply a transaction');
select throws_ok(format($$ select public.web_billing_schedule(%L, gen_random_uuid(), 'cancel', null) $$, tests.uid('parent1')),
  '42501', null, 'nor change a plan');
select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select is((select count(*) from public.billing_payments), 0::bigint, 'a weak session reads no payment');
select tests.authenticate_kid(tests.uid('kid1'));
select is((select count(*) from public.billing_payments), 0::bigint, 'a kid reads no payment or amount');
select tests.authenticate_as(tests.uid('admin'));
select ok((select count(*) from public.billing_payments where parent_id = tests.uid('parent2')) > 0, 'an admin reads every payment');
select tests.clear_authentication();

select * from finish();
rollback;
