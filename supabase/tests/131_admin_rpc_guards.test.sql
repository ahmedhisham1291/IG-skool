-- The admin RPCs refuse a signed-in non-admin. These functions run with the caller's rights and
-- guard themselves with require_admin()/is_admin(); a later change that drops a guard fails here.
-- (The Supabase linter flags these as callable by `authenticated` — that is by design: the guard
-- is inside, and a non-admin is refused, as proved below. anon can call none of them, 130_security_pass.)
begin;
create extension if not exists pgtap with schema extensions;

select plan(8);

select tests.make_world();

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
select throws_ok(
  $$ select * from public.admin_people(null::text, null::public.app_role, null::uuid, null::uuid, 20, 0) $$,
  '42501', null, 'parent cannot list people'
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
