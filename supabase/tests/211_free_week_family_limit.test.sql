-- family.max_kids and the family's billing facts (W141, adr 0085), and the cancelled free week
-- (W242, adr 0127): a new kid gets none, and one given before runs to its own end.
begin;
create extension if not exists pgtap with schema extensions;

select plan(30);

select tests.make_world();

-- family.max_kids -----------------------------------------------------------------------------------
select is((select value from public.app_settings where key = 'family.max_kids'), '10'::jsonb,
  'family.max_kids is 10 (adr 0127)');
select ok(not (select is_public from public.app_settings where key = 'family.max_kids'),
  'it is read by the server only, so the public settings stay as they are');
select is(public.family_max_kids(), 10, 'family_max_kids() reads it');
select throws_ok($$ update public.app_settings set value = '11' where key = 'family.max_kids' $$, '23514', null,
  'more than 10 is refused');
select throws_ok($$ update public.app_settings set value = '"3"' where key = 'family.max_kids' $$, '23514', null,
  'a text value is refused');
update public.app_settings set value = '3' where key = 'family.max_kids';
select lives_ok(format($$ select tests.create_user('50000000-0000-4000-8000-000000000141', 'kid', 't_kid_w141a', %L) $$,
  tests.uid('parent1')), 'with 3, a third kid may be added');
select throws_ok(format($$ select tests.create_user('50000000-0000-4000-8000-000000000142', 'kid', 't_kid_w141b', %L) $$,
  tests.uid('parent1')), '23514', null, 'and a fourth is refused');
update public.app_settings set value = '10' where key = 'family.max_kids';
select lives_ok(format($$ select tests.create_user('50000000-0000-4000-8000-000000000142', 'kid', 't_kid_w141b', %L) $$,
  tests.uid('parent1')), 'back at 10, the fourth may be added');

-- No free week -----------------------------------------------------------------------------------
-- grant_free_week() is still called by functions deployed before W242, until they are replaced.
select is(public.grant_free_week(tests.uid('parent2'), tests.uid('kid3')), null::timestamptz,
  'a new kid gets no free week');
select is((select count(*) from public.entitlements where user_id = tests.uid('kid3')), 0::bigint, 'and no entitlement');
select is((select count(*) from public.family_billing where parent_id = tests.uid('parent2')), 0::bigint,
  'and nothing is counted for the family');
select throws_ok(format($$ select public.grant_free_week(%L, %L) $$, tests.uid('parent2'), tests.uid('kid1')),
  '22023', null, 'another family''s kid is still refused');
select hasnt_function('public', 'revoke_free_week', 'there is no week to give back');
select is(public.remember_family_trials(tests.uid('parent2'), array[repeat('a', 64)]), 0,
  'a deleted family is not remembered');
select is((select count(*) from public.trial_memory), 0::bigint, 'and no hash is stored');

-- A free week given before stays, with its own end.
insert into public.family_billing (parent_id, trials_used) values (tests.uid('parent2'), 1);
insert into public.entitlements (user_id, source, kind, starts_at, ends_at)
values (tests.uid('kid3'), 'free_week', 'trial', now() - interval '2 days', now() + interval '5 days');
select tests.create_user('50000000-0000-4000-8000-000000000144', 'kid', 't_kid_w141d', tests.uid('parent2'));

-- family_billing_state --------------------------------------------------------------------------
select is(public.family_billing_state(tests.uid('kid1')), null::jsonb, 'no facts for a kid id');
select ok(not public.family_billing_state(tests.uid('parent2')) ? 'trials_used', 'free weeks are no fact of a family any more');
select is(public.family_billing_state(tests.uid('parent2')) -> 'free_period', 'true'::jsonb, 'the switch');
select is(public.family_billing_state(tests.uid('parent2')) ->> 'max_kids', '10', 'the limit');
select is(jsonb_array_length(public.family_billing_state(tests.uid('parent2')) -> 'kids'), 2,
  'the family''s own kids only');
select is(public.family_billing_state(tests.uid('parent2')) #>> '{kids,0,access}', 'trial', 'a kid still in its free week');
select is(public.family_billing_state(tests.uid('parent2')) #>> '{kids,1,access}', 'none', 'a kid without one has no access');
select is(public.family_billing_state(tests.uid('parent2')) -> 'subscription', 'null'::jsonb, 'no subscription');
select ok(public.can_access_lesson('50000000-0000-4000-8000-000000000144', tests.uid('lesson1')),
  'while the free period is on, that kid still opens lessons');
update public.app_settings set value = 'false' where key = 'free_period';
select ok(not public.can_access_lesson('50000000-0000-4000-8000-000000000144', tests.uid('lesson1')),
  'with it off, the kid without a free week is locked');
select ok(public.can_access_lesson(tests.uid('kid3'), tests.uid('lesson1')), 'and the kid in its old free week is open');
update public.entitlements set ends_at = now() - interval '1 second' where user_id = tests.uid('kid3');
select ok(not public.can_access_lesson(tests.uid('kid3'), tests.uid('lesson1')), 'until that week ends');
update public.app_settings set value = 'true' where key = 'free_period';

-- Service role only ------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('parent2'));
select throws_ok(format($$ select public.grant_free_week(%L, %L) $$, tests.uid('parent2'), tests.uid('kid3')),
  '42501', null, 'a parent cannot grant a free week');
select throws_ok($$ select public.remember_family_trials(tests.uid('parent2'), '{}') $$,
  '42501', null, 'nor remember one');
select throws_ok(format($$ select public.family_billing_state(%L) $$, tests.uid('parent1')),
  '42501', null, 'nor read the billing facts of any family through the function');

select * from finish();
rollback;
