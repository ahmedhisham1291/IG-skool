-- Review 15 Dec night: more access cases for the payment tables of W140 and W142 (adr 0085),
-- next to 210: the anon role, an editor and a teacher against a family's billing rows, a parent
-- against another family's, the service-role-only tables against every signed-in role, and the
-- bounds of billing_events, where the webhooks write provider event ids.
begin;
create extension if not exists pgtap with schema extensions;

select plan(84);

select tests.make_world();

-- Rows of both families, written as the server writes them.
update public.plans set active = true where code = 'pro1.monthly';
insert into public.subscriptions (parent_id, plan_id, status, provider, provider_ref, current_period_end) values
  (tests.uid('parent1'), (select id from public.plans where code = 'pro1.monthly'), 'active', 'mock', 'mock family one',
    now() + interval '20 days'),
  (tests.uid('parent2'), (select id from public.plans where code = 'pro1.monthly'), 'active', 'mock', 'mock family two',
    now() + interval '20 days');
insert into public.entitlements (user_id, kind, ends_at) values
  (tests.uid('kid1'), 'trial', now() + interval '6 days'),
  (tests.uid('kid3'), 'trial', now() + interval '6 days');
insert into public.family_billing (parent_id, trials_used) values (tests.uid('parent1'), 1), (tests.uid('parent2'), 1);
insert into public.billing_payments (parent_id, plan_id, provider, provider_txn_ref, kind, amount_cents, currency, paid_at)
values
  (tests.uid('parent1'), (select id from public.plans where code = 'pro1.monthly'), 'mock', 'mock payment one', 'first',
    50000, 'EGP', now()),
  (tests.uid('parent2'), (select id from public.plans where code = 'pro1.monthly'), 'mock', 'mock payment two', 'first',
    50000, 'EGP', now());
insert into public.billing_intents (parent_id, plan_id, provider, kind, amount_cents, expires_at)
values (tests.uid('parent1'), (select id from public.plans where code = 'pro1.monthly'), 'mock', 'new', 50000,
  now() + interval '30 minutes');
insert into public.billing_events (provider, event_id, kind) values ('mock', 'mock event one', 'paid');
insert into public.trial_memory (hash, used, expires_at)
values (encode(sha256(convert_to('a deleted family in a test', 'UTF8')), 'hex'), 1, now() + interval '1 year');

-- anon: nothing, plans included (prices are shown only to signed-in parents) ----------------------
select tests.authenticate_anon();
select throws_ok($$ select 1 from public.plans $$, '42501', null, 'anon cannot read plans');
select throws_ok($$ insert into public.plans default values $$, '42501', null, 'anon cannot insert into plans');
select throws_ok($$ update public.plans set active = active $$, '42501', null, 'anon cannot update plans');
select throws_ok($$ delete from public.plans $$, '42501', null, 'anon cannot delete from plans');
select throws_ok($$ select 1 from public.subscriptions $$, '42501', null, 'anon cannot read subscriptions');
select throws_ok($$ insert into public.subscriptions default values $$, '42501', null, 'anon cannot insert into subscriptions');
select throws_ok($$ update public.subscriptions set status = status $$, '42501', null, 'anon cannot update subscriptions');
select throws_ok($$ delete from public.subscriptions $$, '42501', null, 'anon cannot delete from subscriptions');
select throws_ok($$ select 1 from public.entitlements $$, '42501', null, 'anon cannot read entitlements');
select throws_ok($$ insert into public.entitlements default values $$, '42501', null, 'anon cannot insert into entitlements');
select throws_ok($$ update public.entitlements set kind = kind $$, '42501', null, 'anon cannot update entitlements');
select throws_ok($$ delete from public.entitlements $$, '42501', null, 'anon cannot delete from entitlements');
select throws_ok($$ select 1 from public.family_billing $$, '42501', null, 'anon cannot read family_billing');
select throws_ok($$ insert into public.family_billing default values $$, '42501', null, 'anon cannot insert into family_billing');
select throws_ok($$ update public.family_billing set trials_used = trials_used $$, '42501', null, 'anon cannot update family_billing');
select throws_ok($$ delete from public.family_billing $$, '42501', null, 'anon cannot delete from family_billing');
select throws_ok($$ select 1 from public.trial_memory $$, '42501', null, 'anon cannot read trial_memory');
select throws_ok($$ insert into public.trial_memory default values $$, '42501', null, 'anon cannot insert into trial_memory');
select throws_ok($$ update public.trial_memory set used = used $$, '42501', null, 'anon cannot update trial_memory');
select throws_ok($$ delete from public.trial_memory $$, '42501', null, 'anon cannot delete from trial_memory');
select throws_ok($$ select 1 from public.billing_intents $$, '42501', null, 'anon cannot read billing_intents');
select throws_ok($$ insert into public.billing_intents default values $$, '42501', null, 'anon cannot insert into billing_intents');
select throws_ok($$ update public.billing_intents set used_at = used_at $$, '42501', null, 'anon cannot update billing_intents');
select throws_ok($$ delete from public.billing_intents $$, '42501', null, 'anon cannot delete from billing_intents');
select throws_ok($$ select 1 from public.billing_events $$, '42501', null, 'anon cannot read billing_events');
select throws_ok($$ insert into public.billing_events default values $$, '42501', null, 'anon cannot insert into billing_events');
select throws_ok($$ update public.billing_events set kind = kind $$, '42501', null, 'anon cannot update billing_events');
select throws_ok($$ delete from public.billing_events $$, '42501', null, 'anon cannot delete from billing_events');
select throws_ok($$ select 1 from public.billing_payments $$, '42501', null, 'anon cannot read billing_payments');
select throws_ok($$ insert into public.billing_payments default values $$, '42501', null, 'anon cannot insert into billing_payments');
select throws_ok($$ update public.billing_payments set refunded_at = refunded_at $$, '42501', null, 'anon cannot update billing_payments');
select throws_ok($$ delete from public.billing_payments $$, '42501', null, 'anon cannot delete from billing_payments');

-- An editor manages content, not people or money -------------------------------------------------
select tests.authenticate_as(tests.uid('editor'));
select is((select count(*) from public.subscriptions), 0::bigint, 'an editor reads no subscription');
select is((select count(*) from public.entitlements), 0::bigint, 'nor any entitlement');
select is((select count(*) from public.family_billing), 0::bigint, 'nor any family''s free weeks');
select is((select count(*) from public.billing_payments), 0::bigint, 'nor any payment');
select is((select count(*) from public.plans where level is not null), 1::bigint, 'an editor reads active plans only');
select lives_ok($$ update public.plans set price_cents = 1 where code = 'pro1.monthly' $$,
  'an editor''s update of a plan runs');
select throws_ok($$ insert into public.plans (code, title, price_cents, currency, billing_interval, active)
  values ('editor.plan', 'Editor plan', 1, 'EGP', 'month', true) $$, '42501', null, 'an editor cannot add a plan');
select throws_ok($$ update public.subscriptions set status = 'active' $$, '42501', null,
  'an editor cannot change a subscription');
select tests.clear_authentication();
select is((select price_cents from public.plans where code = 'pro1.monthly'), 50000,
  'and the editor''s plan update changed nothing');

-- A teacher of kid1 reads none of kid1's family billing ------------------------------------------
select tests.authenticate_as(tests.uid('teacher1'));
select is((select count(*) from public.subscriptions), 0::bigint, 'a teacher reads no subscription');
select is((select count(*) from public.family_billing), 0::bigint, 'nor any family''s free weeks');
select is((select count(*) from public.billing_payments), 0::bigint, 'nor any payment');
select is((select count(*) from public.entitlements where user_id = tests.uid('kid1')), 0::bigint,
  'nor the entitlement of a kid in their class');

-- A parent reads the family's own rows only -------------------------------------------------------
select tests.authenticate_as(tests.uid('parent1'));
select is((select count(*) from public.billing_payments), 1::bigint, 'a parent reads one payment, their own');
select is((select count(*) from public.subscriptions), 1::bigint, 'one subscription, their own');
select is((select count(*) from public.entitlements), 1::bigint, 'their own kid''s entitlement, not another family''s');
select is((select count(*) from public.family_billing), 1::bigint, 'their own free weeks');
select throws_ok($$ update public.billing_payments set refunded_at = now() $$, '42501', null,
  'a parent cannot mark a payment refunded');
select tests.authenticate_as(tests.uid('parent2'));
select is((select count(*) from public.billing_payments where parent_id = tests.uid('parent1')), 0::bigint,
  'another family''s parent reads none of its payments');
select tests.authenticate_kid(tests.uid('kid1'));
select is((select count(*) from public.billing_payments), 0::bigint, 'a kid reads no payment');

-- The service-role-only tables refuse every signed-in role ----------------------------------------
select tests.authenticate_as(tests.uid('admin'));
select throws_ok($$ select 1 from public.trial_memory $$, '42501', null, 'trial_memory: a signed-in admin cannot read it');
select throws_ok($$ select 1 from public.billing_intents $$, '42501', null, 'billing_intents: a signed-in admin cannot read it');
select throws_ok($$ select 1 from public.billing_events $$, '42501', null, 'billing_events: a signed-in admin cannot read it');
select tests.authenticate_as(tests.uid('editor'));
select throws_ok($$ select 1 from public.trial_memory $$, '42501', null, 'trial_memory: a signed-in editor cannot read it');
select throws_ok($$ select 1 from public.billing_intents $$, '42501', null, 'billing_intents: a signed-in editor cannot read it');
select throws_ok($$ select 1 from public.billing_events $$, '42501', null, 'billing_events: a signed-in editor cannot read it');
select tests.authenticate_as(tests.uid('teacher1'));
select throws_ok($$ select 1 from public.trial_memory $$, '42501', null, 'trial_memory: a signed-in teacher cannot read it');
select throws_ok($$ select 1 from public.billing_intents $$, '42501', null, 'billing_intents: a signed-in teacher cannot read it');
select throws_ok($$ select 1 from public.billing_events $$, '42501', null, 'billing_events: a signed-in teacher cannot read it');
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok($$ select 1 from public.trial_memory $$, '42501', null, 'trial_memory: a signed-in parent cannot read it');
select throws_ok($$ select 1 from public.billing_intents $$, '42501', null, 'billing_intents: a signed-in parent cannot read it');
select throws_ok($$ select 1 from public.billing_events $$, '42501', null, 'billing_events: a signed-in parent cannot read it');
select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok($$ select 1 from public.trial_memory $$, '42501', null, 'trial_memory: a signed-in kid cannot read it');
select throws_ok($$ select 1 from public.billing_intents $$, '42501', null, 'billing_intents: a signed-in kid cannot read it');
select throws_ok($$ select 1 from public.billing_events $$, '42501', null, 'billing_events: a signed-in kid cannot read it');
select tests.authenticate_as(tests.uid('admin'));
select throws_ok($$ insert into public.trial_memory (hash, used, expires_at)
  values (repeat('0', 64), 1, now()) $$, '42501', null, 'an admin cannot write trial_memory');
select throws_ok(format($$ insert into public.billing_intents (parent_id, plan_id, provider, expires_at)
  values (%L, (select id from public.plans where code = 'pro1.monthly'), 'mock', now()) $$, tests.uid('parent1')),
  '42501', null, 'nor billing_intents');
select throws_ok($$ insert into public.billing_events (provider, event_id, kind) values ('mock', 'admin event', 'paid') $$,
  '42501', null, 'nor billing_events');
select throws_ok(format($$ insert into public.billing_payments (parent_id, plan_id, provider, provider_txn_ref, kind,
  amount_cents, currency, paid_at) values (%L, (select id from public.plans where code = 'pro1.monthly'), 'mock',
  'admin payment', 'first', 1, 'EGP', now()) $$, tests.uid('parent1')), '42501', null, 'nor billing_payments');
select throws_ok(format($$ insert into public.family_billing (parent_id) values (%L) $$, tests.uid('admin')),
  '42501', null, 'nor family_billing');
select throws_ok(format($$ insert into public.subscriptions (parent_id, plan_id, status, provider)
  values (%L, (select id from public.plans where code = 'pro1.monthly'), 'duplicate', 'mock') $$, tests.uid('parent1')),
  '42501', null, 'nor subscriptions');
select throws_ok(format($$ insert into public.entitlements (user_id, kind) values (%L, 'grant') $$, tests.uid('kid2')),
  '42501', null, 'nor entitlements (grants go through billing-grant)');
select is((select count(*) from public.billing_payments), 2::bigint, 'an admin reads every payment');
select tests.clear_authentication();

-- billing_events: bounded ids and kinds -----------------------------------------------------------
select lives_ok($$ insert into public.billing_events (provider, event_id, kind) values ('mock', repeat('e', 200), 'paid') $$,
  'an event id of 200 characters is stored');
select throws_ok($$ insert into public.billing_events (provider, event_id, kind) values ('mock', repeat('e', 201), 'paid') $$,
  '23514', null, 'an event id of 201 characters is refused');
select throws_ok($$ insert into public.billing_events (provider, event_id, kind) values ('mock', '', 'paid') $$,
  '23514', null, 'an empty event id is refused');
select throws_ok($$ insert into public.billing_events (provider, event_id, kind) values ('mock', null, 'paid') $$,
  '23502', null, 'a missing event id is refused');
select throws_ok($$ insert into public.billing_events (provider, event_id, kind) values ('mock', 'mock event two', repeat('k', 101)) $$,
  '23514', null, 'a kind of 101 characters is refused');
select throws_ok($$ insert into public.billing_events (provider, event_id, kind) values ('mock', 'mock event two', '') $$,
  '23514', null, 'an empty kind is refused');
select throws_ok($$ insert into public.billing_events (provider, event_id, kind) values ('stripe', 'mock event two', 'paid') $$,
  '23514', null, 'an unknown provider is refused');
select throws_ok($$ insert into public.billing_events (provider, event_id, kind) values ('mock', 'mock event one', 'paid') $$,
  '23505', null, 'an event is stored once per provider (the replay guard)');
select throws_ok(format($$ insert into public.billing_payments (parent_id, plan_id, provider, provider_txn_ref, kind,
  amount_cents, currency, paid_at) values (%L, (select id from public.plans where code = 'pro1.monthly'), 'mock',
  repeat('t', 201), 'first', 1, 'EGP', now()) $$, tests.uid('parent1')), '23514', null,
  'a provider transaction reference of 201 characters is refused');

select * from finish();
rollback;
