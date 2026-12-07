-- W27 kid sign-in by code: the code functions, the kid auth user guard, the notification, and
-- what a kid session that is not the registered one may read.
begin;
create extension if not exists pgtap with schema extensions;

select plan(40);

select tests.make_world();

create function pg_temp.h(p_n integer) returns text language sql as $$
  select lpad(to_hex(p_n), 64, '0')
$$;

-- Who may call the functions: the service role only. -------------------------------------------
select ok(
  not has_function_privilege('anon', 'public.issue_device_code(uuid, uuid, text)', 'execute')
  and not has_function_privilege('authenticated', 'public.issue_device_code(uuid, uuid, text)', 'execute')
  and not has_function_privilege('anon', 'public.find_kid_code(text)', 'execute')
  and not has_function_privilege('authenticated', 'public.find_kid_code(text)', 'execute')
  and not has_function_privilege('anon', 'public.complete_kid_sign_in(uuid, uuid, text, uuid)', 'execute')
  and not has_function_privilege('authenticated', 'public.complete_kid_sign_in(uuid, uuid, text, uuid)', 'execute')
  and not has_function_privilege('anon', 'public.rate_limit_count(text, integer)', 'execute')
  and not has_function_privilege('authenticated', 'public.rate_limit_count(text, integer)', 'execute'),
  'anonymous and signed-in users cannot call the kid code functions'
);
select ok(
  has_function_privilege('service_role', 'public.issue_device_code(uuid, uuid, text)', 'execute')
  and has_function_privilege('service_role', 'public.find_kid_code(text)', 'execute')
  and has_function_privilege('service_role', 'public.complete_kid_sign_in(uuid, uuid, text, uuid)', 'execute')
  and has_function_privilege('service_role', 'public.rate_limit_count(text, integer)', 'execute'),
  'the service role can call them'
);
select ok(
  not has_function_privilege('authenticated', 'public.guard_kid_auth_user()', 'execute'),
  'nobody calls the auth user guard directly'
);
select ok(
  not has_function_privilege('authenticated', 'public.release_rate_limit(text, integer)', 'execute')
  and not has_function_privilege('anon', 'public.release_rate_limit(text, integer)', 'execute')
  and has_function_privilege('service_role', 'public.release_rate_limit(text, integer)', 'execute'),
  'only the functions give a limit slot back'
);
select is(
  array(select public.check_rate_limit('w27-test', 2, 900) from generate_series(1, 3)),
  array[true, true, false], 'claims made one by one stop at the limit'
);
select public.release_rate_limit('w27-test', 900);
select is(public.rate_limit_count('w27-test', 900), 2, 'a slot of a code that worked is given back');
select hasnt_column('public', 'device_codes', 'channel', 'device codes have no channel');
select hasnt_column('public', 'device_codes', 'attempts', 'device codes have no per-code tries');
select throws_ok(
  $$ insert into public.device_codes (kid_id, created_by, code_hash) values (tests.uid('kid1'), tests.uid('parent1'), '12345678') $$,
  '23514', null, 'only a 64-character hex hash is stored, never a code'
);

-- Clients cannot reach the codes, with any session. ----------------------------------------------
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok($$ select * from public.device_codes $$, '42501', null, 'a parent cannot read device codes');
select throws_ok($$ select public.find_kid_code('x') $$, '42501', null, 'a parent cannot look up a code');
select tests.authenticate_anon();
select throws_ok(
  $$ select public.complete_kid_sign_in(gen_random_uuid(), gen_random_uuid(), 'device-x', gen_random_uuid()) $$,
  '42501', null, 'an anonymous caller cannot register a session'
);
select tests.clear_authentication();

-- issue_device_code. ------------------------------------------------------------------------------
select ok(
  public.issue_device_code(tests.uid('kid1'), tests.uid('parent1'), pg_temp.h(1))
    between now() + interval '9 minutes' and now() + interval '11 minutes',
  'a code lasts 10 minutes'
);
select ok(
  public.issue_device_code(tests.uid('kid1'), tests.uid('parent1'), pg_temp.h(2)) is not null,
  'a second code is made'
);
select is(
  (select array_agg(code_hash) from public.device_codes where kid_id = tests.uid('kid1')),
  array[pg_temp.h(2)], 'the new code replaces the older unused one'
);
select is(
  public.issue_device_code(tests.uid('kid2'), tests.uid('parent1'), pg_temp.h(2)), null,
  'a hash taken by an unused code of another kid is refused'
);
select ok(
  exists (select 1 from public.device_codes where kid_id = tests.uid('kid1') and code_hash = pg_temp.h(2)),
  'and the other kid''s code stays'
);

-- find_kid_code. ----------------------------------------------------------------------------------
select results_eq(
  $$ select kid_id, parent_id from public.find_kid_code(pg_temp.h(2)) $$,
  $$ values (tests.uid('kid1'), tests.uid('parent1')) $$,
  'the code alone finds the kid and the parent'
);
select is((select count(*)::integer from public.find_kid_code(pg_temp.h(1))), 0, 'a replaced code is not found');
select is((select count(*)::integer from public.find_kid_code(pg_temp.h(99))), 0, 'an unknown code is not found');

update public.profiles set deactivated_at = now() where id = tests.uid('kid1');
select is((select count(*)::integer from public.find_kid_code(pg_temp.h(2))), 0, 'not for a deactivated kid');
update public.profiles set deactivated_at = null where id = tests.uid('kid1');
update public.profiles set deactivated_at = now() where id = tests.uid('parent1');
select is((select count(*)::integer from public.find_kid_code(pg_temp.h(2))), 0, 'not for a deactivated parent');
update public.profiles set deactivated_at = null where id = tests.uid('parent1');

update public.device_codes set expires_at = now() - interval '1 second' where code_hash = pg_temp.h(2);
select is((select count(*)::integer from public.find_kid_code(pg_temp.h(2))), 0, 'not when expired');
update public.device_codes set expires_at = now() + interval '10 minutes' where code_hash = pg_temp.h(2);

-- complete_kid_sign_in. ---------------------------------------------------------------------------
create temp table t_code on commit drop as
  select code_id from public.find_kid_code(pg_temp.h(2));

update public.profiles set deactivated_at = now() where id = tests.uid('parent1');
select is(
  public.use_kid_code((select code_id from t_code), tests.uid('kid1')),
  false, 'a code is not used while the parent is deactivated'
);
update public.profiles set deactivated_at = null where id = tests.uid('parent1');
select is(
  public.use_kid_code((select code_id from t_code), tests.uid('kid2')),
  false, 'a code works only for its own kid'
);
select is(
  public.complete_kid_sign_in((select code_id from t_code), tests.uid('kid1'), 'device-tab', '50000000-0000-4000-8000-000000000001'),
  false, 'no session is registered with an unused code'
);
select is(public.use_kid_code((select code_id from t_code), tests.uid('kid1')), true, 'the code is used');
select is(
  public.use_kid_code((select code_id from t_code), tests.uid('kid1')),
  false, 'a used code works only once, so a second caller never reaches Auth'
);
select is(
  public.complete_kid_sign_in((select code_id from t_code), tests.uid('kid1'), 'device-tab', '50000000-0000-4000-8000-000000000001'),
  true, 'the session made with the used code is registered'
);
select results_eq(
  $$ select device_id, session_id from public.kid_sessions where kid_id = tests.uid('kid1') $$,
  $$ values ('device-tab'::text, '50000000-0000-4000-8000-000000000001'::uuid) $$,
  'the device and the session are stored'
);
select public.restore_kid_code((select code_id from t_code));
select ok(
  (select used_at is not null from public.device_codes where id = (select code_id from t_code)),
  'a code that registered a session is never given back'
);
select results_eq(
  $$ select user_id, recipient from public.notification_audience('kid_signed_in', (select code_id from t_code)) $$,
  $$ values (tests.uid('parent1'), 'parent'::text) $$,
  'the parent, and only the parent, hears of the sign-in'
);
select ok(
  exists (select 1 from public.notification_events where kind = 'kid_signed_in' and entity_id = (select code_id from t_code)),
  'the sign-in raised its notification event'
);

-- A kid session that is not the registered one reads only the kid's own profile. ---------------
select tests.authenticate_as(tests.uid('kid1'), 'aal1', '50000000-0000-4000-8000-000000000009');
select is((select count(*)::integer from public.profiles), 1, 'an unregistered kid session sees its own profile only');
select is((select count(*)::integer from public.lessons), 0, 'and no lessons');
select is((select count(*)::integer from public.kid_sessions), 0, 'and not its device');
select tests.authenticate_as(tests.uid('kid1'), 'aal1', '50000000-0000-4000-8000-000000000001');
select is((select count(*)::integer from public.kid_sessions), 1, 'the registered session reads its device');
select tests.clear_authentication();

-- A kid never has a password, and keeps the internal address. -----------------------------------
update auth.users set encrypted_password = extensions.crypt('some words here', extensions.gen_salt('bf'))
where id = tests.uid('kid1');
select is(
  (select encrypted_password from auth.users where id = tests.uid('kid1')), '',
  'a password written for a kid is dropped'
);
select throws_ok(
  $$ update auth.users set email = 'mine@example.com' where id = tests.uid('kid1') $$,
  '42501', null, 'a kid''s address cannot change'
);
update auth.users set encrypted_password = 'not-a-kid-hash' where id = tests.uid('parent1');
select is(
  (select encrypted_password from auth.users where id = tests.uid('parent1')), 'not-a-kid-hash',
  'adults keep their passwords'
);

select * from finish();
rollback;
