-- The admin RPCs refuse a signed-in non-admin, and the two internal guard functions are off the
-- authenticated RPC surface (migration 20261227140000). A later change that drops a guard, or
-- re-grants a helper to the client roles, fails here.
begin;
create extension if not exists pgtap with schema extensions;

select plan(11);

select tests.make_world();

-- The internal guards are not callable by the client roles.
select ok(
  not has_function_privilege('authenticated', 'public.assert_strong_user()', 'execute'),
  'authenticated cannot call assert_strong_user'
);
select ok(
  not has_function_privilege('authenticated', 'public.require_admin()', 'execute'),
  'authenticated cannot call require_admin'
);
select ok(
  not has_function_privilege('anon', 'public.require_admin()', 'execute'),
  'anon cannot call require_admin'
);

-- A signed-in editor (a strong session, but not an admin) is refused by every admin RPC.
select tests.authenticate_as(tests.uid('editor'));
select throws_ok(
  $$ select public.admin_set_deactivated(tests.uid('kid1'), true) $$,
  '42501', null, 'editor cannot deactivate a user'
);
select throws_ok(
  $$ select public.admin_set_lessons_free(true, tests.uid('lesson2'), null::uuid) $$,
  '42501', null, 'editor cannot mark lessons free'
);
select throws_ok(
  $$ select * from public.admin_people(null::text, null::public.app_role, null::uuid, null::uuid, 20, 0) $$,
  '42501', null, 'editor cannot list people'
);
select throws_ok(
  $$ select * from public.admin_find_kids('a') $$,
  '42501', null, 'editor cannot search kids'
);

-- A signed-in parent too.
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok(
  $$ select public.admin_set_deactivated(tests.uid('kid1'), true) $$,
  '42501', null, 'parent cannot deactivate a user'
);

-- The admin can.
select tests.authenticate_as(tests.uid('admin'));
select lives_ok(
  $$ select public.admin_set_lessons_free(true, tests.uid('lesson2'), null::uuid) $$,
  'admin can mark a lesson free'
);
select isnt_empty(
  $$ select 1 from public.admin_people(null::text, null::public.app_role, null::uuid, null::uuid, 20, 0) $$,
  'admin can list people'
);

select * from finish();
rollback;
