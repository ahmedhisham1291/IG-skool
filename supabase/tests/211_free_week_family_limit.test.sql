-- W141 (adr 0085): the free week, family.max_kids, the family's billing facts and the free-week
-- memory of deleted families. Service role only; nothing locks while free_period is true.
begin;
create extension if not exists pgtap with schema extensions;

select plan(36);

select tests.make_world();

-- family.max_kids -----------------------------------------------------------------------------------
select is((select value from public.app_settings where key = 'family.max_kids'), '8'::jsonb,
  'family.max_kids starts at 8, the limit of today');
select ok(not (select is_public from public.app_settings where key = 'family.max_kids'),
  'it is read by the server only, so the public settings stay as they are');
select is(public.family_max_kids(), 8, 'family_max_kids() reads it');
select throws_ok($$ update public.app_settings set value = '9' where key = 'family.max_kids' $$, '23514', null,
  'more than 8 is refused');
select throws_ok($$ update public.app_settings set value = '"3"' where key = 'family.max_kids' $$, '23514', null,
  'a text value is refused');
update public.app_settings set value = '3' where key = 'family.max_kids';
select lives_ok(format($$ select tests.create_user('50000000-0000-4000-8000-000000000141', 'kid', 't_kid_w141a', %L) $$,
  tests.uid('parent1')), 'with 3, a third kid may be added');
select throws_ok(format($$ select tests.create_user('50000000-0000-4000-8000-000000000142', 'kid', 't_kid_w141b', %L) $$,
  tests.uid('parent1')), '23514', null, 'and a fourth is refused');
update public.app_settings set value = '8' where key = 'family.max_kids';
select lives_ok(format($$ select tests.create_user('50000000-0000-4000-8000-000000000142', 'kid', 't_kid_w141b', %L) $$,
  tests.uid('parent1')), 'back at 8, the fourth may be added');

-- grant_free_week ---------------------------------------------------------------------------------
-- BETWEEN would call the function twice: one call, kept.
with g as materialized (select public.grant_free_week(tests.uid('parent2'), tests.uid('kid3')) as until)
select ok((select until = now() + interval '7 days' from g), 'the first kid gets 7 days from now');
select is((select trials_used from public.family_billing where parent_id = tests.uid('parent2')), 1::smallint,
  'the family has used one free week');
select is((select kind from public.entitlements where user_id = tests.uid('kid3')), 'trial', 'as a trial entitlement');
select is(public.grant_free_week(tests.uid('parent2'), tests.uid('kid3')), null::timestamptz,
  'a kid never gets a second free week');
select is((select trials_used from public.family_billing where parent_id = tests.uid('parent2')), 1::smallint,
  'and the count does not move');
select throws_ok(format($$ select public.grant_free_week(%L, %L) $$, tests.uid('parent2'), tests.uid('kid1')),
  '22023', null, 'another family''s kid is refused');
select throws_ok(format($$ select public.grant_free_week(%L, %L) $$, tests.uid('kid1'), tests.uid('kid1')),
  '22023', null, 'a kid is not a parent');

select tests.create_user('50000000-0000-4000-8000-000000000143', 'kid', 't_kid_w141c', tests.uid('parent2'));
select tests.create_user('50000000-0000-4000-8000-000000000144', 'kid', 't_kid_w141d', tests.uid('parent2'));
select tests.create_user('50000000-0000-4000-8000-000000000145', 'kid', 't_kid_w141e', tests.uid('parent2'));
update public.family_billing set trials_used = 2 where parent_id = tests.uid('parent2');
-- Two kids at used = 2: the row lock lets one have the last free week.
select isnt(public.grant_free_week(tests.uid('parent2'), '50000000-0000-4000-8000-000000000143'), null::timestamptz,
  'at 2 used, the next kid gets the last free week');
select is(public.grant_free_week(tests.uid('parent2'), '50000000-0000-4000-8000-000000000144'), null::timestamptz,
  'the kid after it gets none');
delete from auth.users where id = '50000000-0000-4000-8000-000000000143';
select is((select trials_used from public.family_billing where parent_id = tests.uid('parent2')), 3::smallint,
  'deleting a kid does not give its free week back');
select is(public.grant_free_week(tests.uid('parent2'), '50000000-0000-4000-8000-000000000145'), null::timestamptz,
  'and a kid added after it gets none');

-- family_billing_state --------------------------------------------------------------------------
select is(public.family_billing_state(tests.uid('kid1')), null::jsonb, 'no facts for a kid id');
select is(public.family_billing_state(tests.uid('parent2')) ->> 'trials_used', '3', 'free weeks used');
select is(public.family_billing_state(tests.uid('parent2')) -> 'free_period', 'true'::jsonb, 'the switch');
select is(public.family_billing_state(tests.uid('parent2')) ->> 'max_kids', '8', 'the limit');
select is(jsonb_array_length(public.family_billing_state(tests.uid('parent2')) -> 'kids'), 3,
  'the family''s own kids only');
select is(public.family_billing_state(tests.uid('parent2')) #>> '{kids,0,access}', 'trial', 'the oldest kid is in its free week');
select is(public.family_billing_state(tests.uid('parent2')) #>> '{kids,1,access}', 'none', 'a kid without one has no access');
select is(public.family_billing_state(tests.uid('parent2')) -> 'subscription', 'null'::jsonb, 'no subscription');
select ok(public.can_access_lesson('50000000-0000-4000-8000-000000000144', tests.uid('lesson1')),
  'while the free period is on, that kid still opens lessons');
update public.app_settings set value = 'false' where key = 'free_period';
select ok(not public.can_access_lesson('50000000-0000-4000-8000-000000000144', tests.uid('lesson1')),
  'with it off, the kid without a free week is locked');
select ok(public.can_access_lesson(tests.uid('kid3'), tests.uid('lesson1')), 'and the kid in its free week is open');
update public.app_settings set value = 'true' where key = 'free_period';

-- Free-week memory -------------------------------------------------------------------------------
select is(public.remember_family_trials(tests.uid('parent2'), array[repeat('a', 64), repeat('a', 64), 'not a hash']), 1,
  'a deleted family is remembered under each valid hash once');
select is((select used from public.trial_memory where hash = repeat('a', 64)), 3::smallint, 'with its free weeks used');
select is(public.remember_family_trials(tests.uid('parent1'), array[repeat('b', 64)]), 0,
  'a family that used none is not remembered');
select tests.create_user('50000000-0000-4000-8000-000000000146', 'parent');
select tests.create_user('50000000-0000-4000-8000-000000000147', 'kid', 't_kid_w141f', '50000000-0000-4000-8000-000000000146');
select is(public.grant_free_week('50000000-0000-4000-8000-000000000146', '50000000-0000-4000-8000-000000000147',
  array[repeat('a', 64)]), null::timestamptz, 'a new account that matches a remembered family gets no free week');

-- Service role only ------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('parent2'));
select throws_ok(format($$ select public.grant_free_week(%L, %L) $$, tests.uid('parent2'), tests.uid('kid3')),
  '42501', null, 'a parent cannot grant a free week');
select throws_ok(format($$ select public.family_billing_state(%L) $$, tests.uid('parent1')),
  '42501', null, 'nor read the billing facts of any family through the function');

select * from finish();
rollback;
