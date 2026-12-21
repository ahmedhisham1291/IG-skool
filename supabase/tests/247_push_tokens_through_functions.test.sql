-- Review of 21 December, night: `push_tokens` is written only through register_push_token() and
-- unregister_push_token(). A direct insert or update by a signed-in user is refused, so the
-- limits (one token for a kid, ten for an adult) and the move of a token from its previous owner
-- always hold. A user still reads and deletes their own rows.
begin;
create extension if not exists pgtap with schema extensions;

select plan(15);

select tests.make_world();

select ok(
  not has_table_privilege('authenticated', 'public.push_tokens', 'insert')
    and not has_table_privilege('authenticated', 'public.push_tokens', 'update')
    and has_table_privilege('authenticated', 'public.push_tokens', 'select')
    and has_table_privilege('authenticated', 'public.push_tokens', 'delete'),
  'signed-in users may read and delete push tokens, not insert or update them'
);

-- A strong kid -----------------------------------------------------------------------------------
select tests.authenticate_kid(tests.uid('kid1'));
select lives_ok($$ select public.register_push_token('ExponentPushToken[kid_one_first]', 'ios') $$,
  'a kid registers a token');
select throws_ok(
  $$ insert into public.push_tokens (user_id, token, platform) values (tests.uid('kid1'), 'not a token', 'ios') $$,
  '42501', null, 'a kid cannot insert a token directly');
select throws_ok(
  $$ update public.push_tokens set token = 'not a token' where user_id = tests.uid('kid1') $$,
  '42501', null, 'a kid cannot update a token directly');
select lives_ok($$ select public.register_push_token('ExponentPushToken[kid_one_second]', 'android') $$,
  'a kid registers a second device');
select results_eq($$ select token from public.push_tokens $$, $$ values ('ExponentPushToken[kid_one_second]') $$,
  'a kid keeps one token');

-- A strong parent --------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok(
  $$ insert into public.push_tokens (user_id, token, platform) values (tests.uid('parent1'), 'token-parent2', 'ios') $$,
  '42501', null, 'a parent cannot insert another person''s token as their own');
select throws_ok(
  $$ update public.push_tokens set token = 'token-parent2' where token = 'token-parent1' $$,
  '42501', null, 'a parent cannot update a token directly');
select lives_ok(
  $$ select public.register_push_token(format('ExponentPushToken[parent%s]', i), 'ios') from generate_series(1, 11) i $$,
  'a parent registers eleven devices');
select is((select count(*)::integer from public.push_tokens), 10, 'an adult keeps ten tokens');
select is(public.unregister_push_token((select min(token) from public.push_tokens)), true,
  'unregister_push_token still removes a token');
select is((select count(*)::integer from public.push_tokens), 9, 'one token fewer');
with gone as (delete from public.push_tokens where token = (select max(token) from public.push_tokens) returning 1)
select is((select count(*)::integer from gone), 1, 'a user still deletes their own token');
select set_config('tests.held_token', (select min(token) from public.push_tokens), true);

-- The token moves from its previous owner.
select tests.authenticate_as(tests.uid('parent2'));
select lives_ok($$ select public.register_push_token(current_setting('tests.held_token'), 'android') $$,
  'another user registers a device that parent1 held');
select tests.clear_authentication();
select results_eq(
  $$ select user_id from public.push_tokens where token = current_setting('tests.held_token') $$,
  $$ values (tests.uid('parent2')) $$,
  'one user holds the token: it moved from its previous owner');

select * from finish();
rollback;
