-- feature.teachers (docs/adr/0124): off by default, readable by the apps, and while it is off an
-- admin cannot make or fill a class, by an insert or by an update (B-25). On, both work as before.
begin;
create extension if not exists pgtap with schema extensions;

select plan(20);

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
select throws_ok(
  $$ update public.class_members set kid_id = tests.uid('kid2') where class_id = tests.uid('class1') $$,
  '42501', null, 'off: an admin cannot swap the kid of a membership'
);
select throws_ok(
  $$ update public.class_members set class_id = tests.uid('class2') where class_id = tests.uid('class1') $$,
  '42501', null, 'off: an admin cannot move a membership to another class'
);
select throws_ok(
  $$ update public.classes set teacher_id = tests.uid('teacher2') where id = tests.uid('class1') $$,
  '42501', null, 'off: an admin cannot give a class to another teacher'
);
select isnt_empty($$ select 1 from public.classes $$, 'off: nothing is deleted');
select results_eq(
  $$ update public.classes set name = 'Renamed', teacher_id = teacher_id where id = tests.uid('class1') returning name $$,
  $$ values ('Renamed') $$, 'off: an admin renames a class that keeps its teacher'
);
select results_eq(
  $$ update public.classes set teacher_id = null where id = tests.uid('class2') returning id $$,
  $$ values (tests.uid('class2')) $$, 'off: an admin takes the teacher off a class'
);
select throws_ok(
  $$ update public.classes set teacher_id = tests.uid('teacher2') where id = tests.uid('class2') $$,
  '42501', null, 'off: an admin cannot give a teacher to a class without one'
);
select results_eq(
  $$ delete from public.class_members where class_id = tests.uid('class2') returning kid_id $$,
  $$ values (tests.uid('kid3')) $$, 'off: an admin removes a kid from a class'
);
select results_eq(
  $$ delete from public.classes where id = tests.uid('class2') returning id $$,
  $$ values (tests.uid('class2')) $$, 'off: an admin deletes a class'
);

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
delete from public.class_members where class_id = tests.uid('class1') and kid_id = tests.uid('kid2');
select results_eq(
  $$ update public.class_members set kid_id = tests.uid('kid2') where class_id = tests.uid('class1') returning kid_id $$,
  $$ values (tests.uid('kid2')) $$, 'on: an admin swaps the kid of a membership'
);
select results_eq(
  $$ update public.classes set teacher_id = tests.uid('teacher2') where id = tests.uid('class1') returning teacher_id $$,
  $$ values (tests.uid('teacher2')) $$, 'on: an admin gives a class to another teacher'
);
select results_eq(
  $$ select entity_id, data from public.audit_log where action = 'class.member_update' $$,
  $$ values (tests.uid('class1')::text, jsonb_build_object('kid_id', tests.uid('kid2'),
       'old_kid_id', tests.uid('kid1'), 'old_class_id', tests.uid('class1'))) $$,
  'a changed membership is recorded with the new kid, the old kid and the old class'
);
select results_eq(
  $$ select distinct data from public.audit_log where action = 'class.member_remove' and entity_id = tests.uid('class1')::text $$,
  $$ values (jsonb_build_object('kid_id', tests.uid('kid2'))) $$,
  'a removed membership is recorded as before'
);

select * from finish();
rollback;
