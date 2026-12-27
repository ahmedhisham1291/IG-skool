-- Weak sessions read nothing but their own profile row (and public settings):
-- an adult at aal1, a kid whose session is not the registered one, a deactivated user.
-- Anonymous users read nothing at all.
begin;
create extension if not exists pgtap with schema extensions;

select plan(18);

select tests.make_world();

-- Adult at aal1.
select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select results_eq('select id from public.profiles', array[tests.uid('parent1')], 'aal1 parent reads only their own profile');
select is_empty('select 1 from public.attempts', 'aal1 parent reads no attempts');
select is_empty('select 1 from public.subjects', 'aal1 parent reads no content');
select is_empty('select 1 from public.notifications', 'aal1 parent reads no notifications');
select results_eq('select key from public.app_settings order by key', array['consent.guardian', 'feature.complete_lessons_only', 'feature.parent_invites', 'feature.parent_second_step', 'feature.question_figures', 'feature.teachers', 'free_period', 'test.public'], 'aal1 parent reads public settings only');
select is_empty(
  $$ update public.profiles set display_name = 'X' where id = tests.uid('parent1') returning id $$,
  'aal1 parent cannot update their profile'
);

select tests.authenticate_as(tests.uid('admin'), 'aal1');
select results_eq('select id from public.profiles', array[tests.uid('admin')], 'aal1 admin reads only their own profile');
select is_empty('select 1 from public.question_keys', 'aal1 admin reads no answer keys');
select is_empty('select 1 from public.audit_log', 'aal1 admin reads no audit log');
select throws_ok(
  $$ insert into public.subjects (slug, title) values ('weak', 'Weak') $$,
  '42501', null, 'aal1 admin cannot write content'
);

-- Kid on a session that is not the registered one.
select tests.authenticate_kid(tests.uid('kid1'));
select tests.authenticate_as(tests.uid('kid1'), 'aal1', gen_random_uuid());
select results_eq('select id from public.profiles', array[tests.uid('kid1')], 'unregistered kid session reads only the kid''s profile');
select is_empty('select 1 from public.attempts', 'unregistered kid session reads no attempts');
select is_empty('select 1 from public.lessons', 'unregistered kid session reads no lessons');
select is_empty('select 1 from public.kid_sessions', 'unregistered kid session reads no session rows');

-- Deactivated parent, even at aal2.
select tests.clear_authentication();
update public.profiles set deactivated_at = now() where id = tests.uid('parent2');
select tests.authenticate_as(tests.uid('parent2'));
select is_empty('select 1 from public.attempts', 'deactivated parent reads no attempts');

-- Anonymous.
select tests.authenticate_anon();
select throws_ok('select 1 from public.profiles', '42501', null, 'anon cannot read profiles');
select throws_ok('select 1 from public.app_settings', '42501', null, 'anon cannot read settings');
select throws_ok('select 1 from public.v_lesson_grades', '42501', null, 'anon cannot read grades');

select * from finish();
rollback;
