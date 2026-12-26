-- W15: classes and the teacher dashboard. A teacher reaches only their own classes, by any id;
-- admins manage classes and find kids; role checks and the audit trail.
begin;
create extension if not exists pgtap with schema extensions;

select plan(32);

select tests.make_world();
-- Classes belong to feature.teachers, which is off by default (docs/adr/0124).
update public.app_settings set value = 'true' where key = 'feature.teachers';

-- A teacher reaches only their own class ------------------------------------------------------
select tests.authenticate_as(tests.uid('teacher1'));

select is_empty(
  $$ select 1 from public.classes where id = tests.uid('class2') $$,
  'teacher1 cannot read class2 by id'
);
select is_empty(
  $$ select 1 from public.class_members where class_id = tests.uid('class2') $$,
  'teacher1 cannot read the members of class2 by id'
);
select throws_ok(
  $$ select * from public.class_lesson_progress(tests.uid('class2')) $$,
  '42501', null, 'teacher1 cannot read the grid of class2'
);
select throws_ok(
  $$ select * from public.kids_progress_summary(tests.uid('class2')) $$,
  '42501', null, 'teacher1 cannot read the summary of class2'
);
select throws_ok(
  $$ select * from public.kid_lesson_progress(tests.uid('kid3')) $$,
  '42501', null, 'teacher1 cannot read the progress of a kid in class2'
);
select throws_ok(
  $$ select * from public.kid_attempt_history(tests.uid('kid3')) $$,
  '42501', null, 'teacher1 cannot read the attempts of a kid in class2'
);
select is_empty(
  $$ select 1 from public.attempt_answers where attempt_id = tests.uid('attempt3') $$,
  'teacher1 cannot read the answers of an attempt by a kid in class2'
);
select set_eq(
  $$ select kid_id from public.kids_progress_summary(tests.uid('class1')) $$,
  array[tests.uid('kid1')], 'teacher1 reads the summary of their own class'
);
select isnt_empty(
  $$ select 1 from public.class_lesson_progress(tests.uid('class1')) $$,
  'teacher1 reads the grid of their own class'
);
select set_eq(
  $$ select distinct kid_id from public.class_lesson_progress(tests.uid('class1')) $$,
  array[tests.uid('kid1')], 'the grid holds only the members of the class'
);
select throws_ok(
  $$ select * from public.admin_find_kids('t_kid') $$,
  '42501', null, 'a teacher cannot search for kids'
);
update public.classes set name = 'Mine now' where id = tests.uid('class1');
delete from public.class_members where class_id = tests.uid('class1');
update public.classes set teacher_id = tests.uid('teacher1') where id = tests.uid('class2');
select tests.clear_authentication();
select is((select name from public.classes where id = tests.uid('class1')), 'Class 1', 'a teacher cannot rename their class');
select is((select count(*)::integer from public.class_members where class_id = tests.uid('class1')), 1, 'a teacher cannot remove kids from their class');
select is((select teacher_id from public.classes where id = tests.uid('class2')), tests.uid('teacher2'), 'a teacher cannot take another class');

-- A weak teacher session gets nothing -----------------------------------------------------------
select tests.authenticate_as(tests.uid('teacher1'), 'aal1');
select is_empty($$ select 1 from public.classes $$, 'a weak teacher session reads no classes');
select throws_ok(
  $$ select * from public.class_lesson_progress(tests.uid('class1')) $$,
  '42501', null, 'a weak teacher session cannot read their grid'
);

-- Editors and parents cannot search for kids ------------------------------------------------------
select tests.authenticate_as(tests.uid('editor'));
select throws_ok($$ select * from public.admin_find_kids('t_kid') $$, '42501', null, 'an editor cannot search for kids');
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok($$ select * from public.admin_find_kids('t_kid') $$, '42501', null, 'a parent cannot search for kids');
select tests.authenticate_as(tests.uid('admin'), 'aal1');
select throws_ok($$ select * from public.admin_find_kids('t_kid') $$, '42501', null, 'a weak admin session cannot search for kids');

-- Admins find kids by username or by the parent's email --------------------------------------------
select tests.authenticate_as(tests.uid('admin'));
select set_eq(
  $$ select kid_id from public.admin_find_kids('T_KID') $$,
  array[tests.uid('kid1'), tests.uid('kid2'), tests.uid('kid3')], 'username prefix, case ignored'
);
select set_eq(
  $$ select kid_id from public.admin_find_kids('10000000000040008000000000000005@TEST.INVALID') $$,
  array[tests.uid('kid1'), tests.uid('kid2')], 'the parent''s exact email finds their kids'
);
select is_empty(
  $$ select 1 from public.admin_find_kids('t_kid1@test.invalid') $$,
  'a kid''s own internal address finds nothing'
);
select throws_ok($$ select * from public.admin_find_kids('t') $$, '22023', null, 'a one-letter search is refused');
select throws_ok($$ select * from public.admin_find_kids(repeat('a', 255)) $$, '22023', null, 'an oversized search is refused');

-- Admins manage classes; role checks hold ------------------------------------------------------------
select lives_ok(
  $$ insert into public.class_members (class_id, kid_id) values (tests.uid('class1'), tests.uid('kid2')) $$,
  'an admin adds a kid to a class'
);
select throws_ok(
  $$ insert into public.class_members (class_id, kid_id) values (tests.uid('class1'), tests.uid('parent1')) $$,
  '23514', null, 'a parent cannot be a class member'
);
select throws_ok(
  $$ update public.classes set teacher_id = tests.uid('editor') where id = tests.uid('class1') $$,
  '23514', null, 'an editor cannot teach a class'
);
select lives_ok(
  $$ update public.classes set teacher_id = tests.uid('teacher2') where id = tests.uid('class1') $$,
  'an admin gives a class to another teacher'
);
select lives_ok(
  $$ delete from public.class_members where class_id = tests.uid('class1') and kid_id = tests.uid('kid2') $$,
  'an admin removes a kid from a class'
);

-- The audit trail (as postgres) ----------------------------------------------------------------------
select tests.clear_authentication();
select set_eq(
  $$ select action, actor_id from public.audit_log where entity in ('classes', 'class_members') and actor_id is not null $$,
  $$ values ('class.member_add', tests.uid('admin')), ('class.update', tests.uid('admin')),
            ('class.member_remove', tests.uid('admin')) $$,
  'every change by the admin is in audit_log with the actor'
);
select is(
  (select data ->> 'old_teacher_id' from public.audit_log where action = 'class.update'),
  tests.uid('teacher1')::text, 'a new teacher is recorded with the old one'
);

-- teacher2 now teaches class1 and reads it; teacher1 no longer does.
select tests.authenticate_as(tests.uid('teacher1'));
select is_empty($$ select 1 from public.classes where id = tests.uid('class1') $$, 'teacher1 lost class1');

select * from finish();
rollback;
