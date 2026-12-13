-- A kid with a registered session reads their own rows and live content, nothing of other kids,
-- no questions or keys, and writes nothing that functions own.
begin;
create extension if not exists pgtap with schema extensions;

select plan(23);

select tests.make_world();
select tests.authenticate_kid(tests.uid('kid1'));

select results_eq('select id from public.profiles', array[tests.uid('kid1')], 'kid reads only their own profile');
select results_eq('select kid_id from public.attempts', array[tests.uid('kid1')], 'kid reads only their own attempts');
select results_eq('select attempt_id from public.attempt_answers', array[tests.uid('attempt1')], 'kid reads only their own answers');
select results_eq('select kid_id from public.lesson_progress', array[tests.uid('kid1')], 'kid reads only their own progress');
select results_eq('select title from public.notifications', array['For kid1'], 'kid reads only their own notifications');
select results_eq('select kid_id from public.kid_sessions', array[tests.uid('kid1')], 'kid reads only their own session');
select results_eq('select kid_id from public.class_members', array[tests.uid('kid1')], 'kid reads only their own class membership');
select results_eq('select id from public.classes', array[tests.uid('class1')], 'kid reads only their own class');
select results_eq('select distinct kid_id from public.v_lesson_grades', array[tests.uid('kid1')], 'kid reads only their own grades');
select is((select best_exam_pct from public.v_lesson_grades where lesson_id = tests.uid('lesson1')), 80.00, 'best exam percentage is score over max score');

select set_eq(
  'select id from public.attachments',
  array[tests.uid('att_lesson'), tests.uid('att_class1')],
  'kid reads lesson-wide and own-class attachments, not other kids'' or draft-lesson ones'
);
select ok(exists (select 1 from public.lessons where id = tests.uid('lesson1')), 'kid reads a live lesson');
select is_empty($$ select 1 from public.lessons where id = tests.uid('lesson2') $$, 'kid does not read a draft lesson');
select is_empty($$ select 1 from public.lesson_videos where lesson_id = tests.uid('lesson2') $$, 'kid does not read a draft lesson''s video');
select set_eq('select id from public.assessments where lesson_id = tests.uid(''lesson1'')', array[tests.uid('quiz1'), tests.uid('exam1')], 'kid reads the published quiz and exam');
select is_empty('select 1 from public.questions', 'kid reads no questions directly');
select is_empty('select 1 from public.question_keys', 'kid reads no answer keys');
select is_empty('select 1 from public.app_settings where not is_public', 'kid reads no private settings');

select throws_ok(
  $$ insert into public.attempts (assessment_id, kid_id) values (tests.uid('exam1'), tests.uid('kid1')) $$,
  '42501', null, 'kid cannot create an attempt'
);
select throws_ok(
  $$ update public.lesson_progress set watched_pct = 100 $$,
  '42501', null, 'kid cannot write progress'
);
select throws_ok(
  $$ update public.profiles set role = 'admin' where id = tests.uid('kid1') $$,
  '42501', null, 'kid cannot change their role'
);
select is_empty(
  $$ update public.profiles set display_name = 'X' where id = tests.uid('kid2') returning id $$,
  'kid cannot rename another kid'
);
select is_empty(
  $$ update public.profiles set display_name = 'X' where id = tests.uid('kid1') returning id $$,
  'kid cannot rename themselves: the parent sets the first name'
);

select * from finish();
rollback;
