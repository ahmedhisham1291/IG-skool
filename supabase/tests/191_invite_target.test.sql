-- Review 14 Dec (E-5 follow-up): invite-teacher looks the address up before it asks Auth for an
-- invite, so an invitation never changes the role of an account that already exists.
-- invite_target(email) answers the account's id, role and whether its email is confirmed; only
-- the functions (service role) may call it.
begin;
create extension if not exists pgtap with schema extensions;

select plan(8);

select tests.make_world();
select tests.create_user('70000000-0000-4000-8000-000000000001', 'parent', 'pendingparent');
select tests.create_user('70000000-0000-4000-8000-000000000002', 'teacher', 'pendingteacher');
select tests.create_user('70000000-0000-4000-8000-000000000003', 'editor', 'sureeditor');
update auth.users set email_confirmed_at = null
where id in ('70000000-0000-4000-8000-000000000001', '70000000-0000-4000-8000-000000000002');

select has_function('public', 'invite_target', array['text'], 'invite_target(text) exists');
select ok(
  not has_function_privilege('anon', 'public.invite_target(text)', 'execute')
  and not has_function_privilege('authenticated', 'public.invite_target(text)', 'execute'),
  'no client may call it: it would tell who has an account');
select ok(has_function_privilege('service_role', 'public.invite_target(text)', 'execute'),
  'the functions may call it');

set local role service_role;
select is_empty($$ select * from public.invite_target('nobody.here@test.invalid') $$,
  'an unknown address has no account');
select results_eq(
  $$ select user_id, role, confirmed from public.invite_target('pendingparent@test.invalid') $$,
  $$ values ('70000000-0000-4000-8000-000000000001'::uuid, 'parent'::text, false) $$,
  'an unconfirmed parent is found with its role');
select results_eq(
  $$ select user_id, role, confirmed from public.invite_target('  PendingTeacher@Test.Invalid ') $$,
  $$ values ('70000000-0000-4000-8000-000000000002'::uuid, 'teacher'::text, false) $$,
  'the address is matched without case or spaces: a pending teacher');
select results_eq(
  $$ select role, confirmed from public.invite_target('sureeditor@test.invalid') $$,
  $$ values ('editor'::text, true) $$,
  'a confirmed editor is found as confirmed');
select is_empty($$ select * from public.invite_target('') $$, 'an empty address finds nothing');
reset role;

select * from finish();
rollback;
