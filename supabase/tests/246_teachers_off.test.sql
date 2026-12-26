-- feature.teachers (docs/adr/0124): off by default, readable by the apps, and while it is off an
-- admin cannot make or fill a class. On, both work as before.
begin;
create extension if not exists pgtap with schema extensions;

select plan(8);

select tests.make_world();

select results_eq(
  $$ select value, is_public from public.app_settings where key = 'feature.teachers' $$,
  $$ values ('false'::jsonb, true) $$, 'teachers are off on every project, and the switch is public'
);
select is(
  (select value ->> 'text' from public.app_settings where key = 'consent.guardian') ~* 'teacher|class',
  false, 'the guardian consent names no teachers or classes'
);

select tests.authenticate_as(tests.uid('admin'));
select throws_ok(
  $$ insert into public.classes (subject_id, name) values (tests.uid('subject'), 'New') $$,
  '42501', null, 'off: an admin cannot make a class'
);
select throws_ok(
  $$ insert into public.class_members (class_id, kid_id) values (tests.uid('class1'), tests.uid('kid2')) $$,
  '42501', null, 'off: an admin cannot add a kid to a class'
);
select isnt_empty($$ select 1 from public.classes $$, 'off: nothing is deleted');

select lives_ok(
  $$ update public.app_settings set value = 'true' where key = 'feature.teachers' $$,
  'an admin turns teachers on'
);
select lives_ok(
  $$ insert into public.classes (subject_id, name) values (tests.uid('subject'), 'New') $$,
  'on: an admin makes a class'
);
select lives_ok(
  $$ insert into public.class_members (class_id, kid_id) values (tests.uid('class1'), tests.uid('kid2')) $$,
  'on: an admin adds a kid to a class'
);

select * from finish();
rollback;
