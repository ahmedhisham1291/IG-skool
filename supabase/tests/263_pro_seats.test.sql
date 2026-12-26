-- W246 (adr 0127): seats. Which kids of a paying family have Pro is the parent's choice, kept in
-- pro_seats and turned into entitlements; at most 2 moves in 30 days; the choice travels with a
-- purchase, an upgrade and a change that waits for the renewal; nobody but the service role writes.
begin;
create extension if not exists pgtap with schema extensions;

select plan(47);

select tests.make_world();
create function tests.w251_id(p_n integer) returns uuid language sql immutable as $$
  select ('51000000-0000-4000-8000-000000251' || lpad(p_n::text, 3, '0'))::uuid
$$;
create function tests.w251_ids(variadic p_n integer[]) returns uuid[] language sql immutable as $$
  select array(select tests.w251_id(n) from unnest(p_n) as n)
$$;
create function tests.w251_plan(p_code text) returns uuid language sql stable as $$
  select id from public.plans where code = p_code
$$;
create function tests.w251_txn(p_ref text, p_intent uuid, p_amount integer, p_at timestamptz default now())
returns text language sql as $$
  select public.web_billing_apply('mock', 'event ' || p_ref, 'sandbox', jsonb_build_object('ref', p_ref,
    'status', 'succeeded', 'merchant_ref', p_intent, 'subscription_ref', 'w251 sub', 'amount_cents', p_amount,
    'currency', 'EGP', 'occurred_at', p_at, 'environment', 'sandbox'))
$$;
-- The kids of the family with Pro now, by their number.
create function tests.w251_pro() returns text language sql stable as $$
  select coalesce(string_agg(right(e.user_id::text, 1), ' ' order by e.user_id), '')
  from public.entitlements e join public.profiles k on k.id = e.user_id
  where k.parent_id = tests.w251_id(1) and e.kind = 'pro' and e.ends_at > now()
$$;
create function tests.w251_sub() returns public.subscriptions language sql stable as $$
  select * from public.subscriptions where provider_ref = 'w251 sub'
$$;
create function tests.w251_left() returns text language sql stable as $$
  select public.family_billing_state(tests.w251_id(1)) ->> 'moves_left'
$$;

select tests.create_user(tests.w251_id(1), 'parent');
select tests.create_user(tests.w251_id(n), 'kid', 't_kid_w251_' || n, tests.w251_id(1)) from generate_series(2, 6) as n;

-- The purchase carries the kids -------------------------------------------------------------------
insert into public.billing_intents (id, parent_id, plan_id, provider, kind, amount_cents, expires_at, kid_ids) values
  (tests.w251_id(50), tests.w251_id(1), tests.w251_plan('pro2.monthly'), 'mock', 'new', 100000, now() + interval '30 minutes',
   tests.w251_ids(3, 4) || tests.uid('kid1'));
select is(public.set_pro_seats(tests.w251_id(1), tests.w251_ids(2)), 'conflict', 'no seats without a plan');
select is((select count(*) from public.pro_seats), 0::bigint, 'and nothing is written');
select is(tests.w251_txn('t1', tests.w251_id(50), 100000), 'applied', 'a purchase for two kids');
select is(tests.w251_pro(), '3 4', 'gives Pro to the kids it named, not to the oldest');
select is((select count(*) from public.pro_seats where kid_id = tests.uid('kid1')), 0::bigint,
  'a kid of another family named in it gets nothing');
select is((select count(*) from public.pro_seat_moves), 0::bigint, 'choosing kids with a purchase is no move');
select is((select string_agg(k ->> 'id', ' ' order by k ->> 'id') from jsonb_array_elements(
    public.family_billing_state(tests.w251_id(1)) -> 'kids') k where (k ->> 'seat')::boolean),
  tests.w251_id(3) || ' ' || tests.w251_id(4), 'the parent''s state says who holds a seat');

-- Moves -------------------------------------------------------------------------------------------
select is(public.set_pro_seats(tests.w251_id(1), tests.w251_ids(2, 3, 4)), 'conflict', 'three kids do not fit in two seats');
select is(tests.w251_left(), '2', 'two moves to begin with');
select is(public.set_pro_seats(tests.w251_id(1), tests.w251_ids(4, 2)), 'applied', 'a seat moves from one kid to another');
select is(tests.w251_pro(), '2 4', 'and Pro with it, at once');
select is(tests.w251_left(), '1', 'one move is left');
select is(public.set_pro_seats(tests.w251_id(1), tests.w251_ids(2, 4)), 'applied', 'the same kids again');
select is(tests.w251_left(), '1', 'is no move');
select is(public.set_pro_seats(tests.w251_id(1), tests.w251_ids(5, 6)), 'moves_used', 'two more moves at once are too many');
select is(tests.w251_pro(), '2 4', 'and nothing changes');
select is(public.set_pro_seats(tests.w251_id(1), tests.w251_ids(2)), 'applied', 'taking a seat away');
select is(tests.w251_left(), '0', 'is a move too');
select is(tests.w251_pro(), '2', 'the kid it was taken from has no Pro');
select is(public.set_pro_seats(tests.w251_id(1), tests.w251_ids(2, 5)), 'applied', 'an empty seat is filled without a move left');
select is(public.set_pro_seats(tests.w251_id(1), tests.w251_ids(2, 6)), 'moves_used', 'but not moved on');
update public.pro_seat_moves set moved_at = now() - interval '30 days';
select is(tests.w251_left(), '2', 'after 30 days both moves are back');
select is(public.set_pro_seats(tests.w251_id(1), tests.w251_ids(2, 6)), 'applied', 'and a seat can move');
select is((select count(*) from public.pro_seat_moves), 1::bigint, 'the old moves are not kept');

-- Bad input ---------------------------------------------------------------------------------------
select throws_ok(format('select public.set_pro_seats(%L, %L)', tests.w251_id(1), array[tests.w251_id(2), tests.uid('kid1')]),
  '22023', null, 'a kid of another family is refused');
select throws_ok(format('select public.set_pro_seats(%L, %L)', tests.w251_id(1), tests.w251_ids(2, 2)),
  '22023', null, 'the same kid twice is refused');
select throws_ok(format('select public.set_pro_seats(%L, %L)', tests.w251_id(1), '{}'::uuid[]), '22023', null, 'no kid is refused');
select throws_ok(format('select public.set_pro_seats(%L, %L)', tests.w251_id(2), tests.w251_ids(2)), '22023', null,
  'a kid is not a parent');

-- An upgrade adds kids, and only one can be open --------------------------------------------------
create temp table w251_up as select public.web_billing_open_upgrade(tests.w251_id(1), (tests.w251_sub()).id,
  tests.w251_plan('pro3.monthly'), 'mock', 4000, tests.w251_ids(2, 6, 3), now() + interval '30 minutes') as id;
select isnt((select id from w251_up), null, 'an upgrade is opened');
select is(public.web_billing_open_upgrade(tests.w251_id(1), (tests.w251_sub()).id, tests.w251_plan('pro3.monthly'),
  'mock', 4000, tests.w251_ids(2, 6, 3), now() + interval '30 minutes'), null, 'a second one at the same time is not');
select is(public.web_billing_open_upgrade(tests.uid('parent1'), (tests.w251_sub()).id, tests.w251_plan('pro3.monthly'),
  'mock', 4000, tests.w251_ids(2), now() + interval '30 minutes'), null, 'nor one for another family''s plan');
select is(tests.w251_txn('t2', (select id from w251_up), 4000), 'applied', 'its charge is applied');
select is(tests.w251_pro(), '2 3 6', 'and the added kid has Pro');
insert into public.billing_intents (id, parent_id, plan_id, provider, kind, amount_cents, subscription_id, from_plan_id, expires_at, kid_ids)
values (tests.w251_id(51), tests.w251_id(1), tests.w251_plan('pro4.monthly'), 'mock', 'upgrade', 4000, (tests.w251_sub()).id,
  tests.w251_plan('pro2.monthly'), now() + interval '30 minutes', tests.w251_ids(4));
select is(tests.w251_txn('t3', tests.w251_id(51), 4000), 'mismatch', 'a charge priced from a plan the family has left is not applied');

select is(public.web_billing_apply('mock', 'event t3 back', 'sandbox', jsonb_build_object('ref', 't3', 'status', 'refunded',
  'merchant_ref', tests.w251_id(51), 'subscription_ref', 'w251 sub', 'amount_cents', 4000, 'currency', 'EGP',
  'occurred_at', now(), 'environment', 'sandbox')), 'applied', 'its refund is kept');
select is((tests.w251_sub()).status || ' ' || tests.w251_pro(), 'active 2 3 6', 'and does not end the plan that runs');

-- A smaller plan waits for the renewal and names who stays ----------------------------------------
select is(public.web_billing_schedule(tests.w251_id(1), (tests.w251_sub()).id, 'pending', tests.w251_plan('pro1.monthly'),
  tests.w251_ids(6)), 'applied', 'from the renewal on, one kid');
select is(tests.w251_pro(), '2 3 6', 'until then nobody loses Pro');
update public.subscriptions set status = 'in_grace', grace_ends_at = current_period_end + interval '16 days'
where provider_ref = 'w251 sub';
select public.recompute_family_access(tests.w251_id(1));
select is((select string_agg(right(e.user_id::text, 1), ' ') from public.entitlements e
  where e.kind = 'pro' and e.ends_at > (tests.w251_sub()).current_period_end), '6', 'only the kid who stays keeps Pro in the grace period');
select is(tests.w251_txn('t4', null, 50000, now() + interval '1 month'), 'applied', 'the renewal at the smaller price');
select is(tests.w251_pro(), '6', 'leaves the kid the parent chose, not the one with the oldest seat');
select is(tests.w251_left(), '1', 'and is no move');

-- Who may call and read ---------------------------------------------------------------------------
select tests.authenticate_as(tests.w251_id(1));
select throws_ok(format('select public.set_pro_seats(%L, %L)', tests.w251_id(1), tests.w251_ids(2)), '42501', null,
  'a client cannot set seats');
select throws_ok(format('select public.write_pro_seats(%L, %L, true)', tests.w251_id(1), tests.w251_ids(2)), '42501', null,
  'by neither function');
select throws_ok('select 1 from public.pro_seats', '42501', null, 'nor read the seats');
select throws_ok(format('insert into public.pro_seats (kid_id, parent_id) values (%L, %L)', tests.w251_id(2), tests.w251_id(1)),
  '42501', null, 'nor write one');
select throws_ok('delete from public.pro_seat_moves', '42501', null, 'nor clear the moves');
select tests.clear_authentication();

select * from finish();
rollback;
