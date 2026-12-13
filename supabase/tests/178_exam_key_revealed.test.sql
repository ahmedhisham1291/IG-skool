-- W40 (adr 0045): a question whose key a finished exam's review may have shown cannot go live in
-- another exam. The checks are deferred to the end of the transaction; this test runs them at the
-- end of each statement instead.
begin;
create extension if not exists pgtap with schema extensions;

select plan(11);

select tests.make_world();
set constraints all immediate;

-- question1 is in exam1, which kid1 and kid3 have submitted; question3 has never been seen.
insert into public.questions (id, type, stem_md, marks) values
  ('40000000-0000-4000-8000-000000000003', 'numeric', 'What is $5+5$?', 5),
  ('40000000-0000-4000-8000-000000000004', 'numeric', 'What is $6+6$?', 5),
  ('40000000-0000-4000-8000-000000000005', 'numeric', 'What is $7+7$?', 5);
insert into public.question_keys (question_id, answer_key, solution_md) values
  ('40000000-0000-4000-8000-000000000003', '{"value": 10}', '$10$'),
  ('40000000-0000-4000-8000-000000000004', '{"value": 12}', '$12$'),
  ('40000000-0000-4000-8000-000000000005', '{"value": 14}', '$14$');

-- A draft exam may hold it: drafts stay free to build.
insert into public.assessments (id, kind, section_id, title, published) values
  ('40000000-0000-4000-8000-0000000000b1', 'exam', tests.uid('section'), 'Draft section exam', false);
select lives_ok(
  $$ insert into public.assessment_questions (assessment_id, question_id, position, marks)
     values ('40000000-0000-4000-8000-0000000000b1', tests.uid('question1'), 1, 1) $$,
  'a draft exam may take a question whose key was shown');
select throws_ok(
  $$ update public.assessments set published = true where id = '40000000-0000-4000-8000-0000000000b1' $$,
  'IG001', null, 'that draft cannot be published (the draft-published-later case of W35)');
-- A published exam of fresh questions.
insert into public.assessments (id, kind, lesson_id, title, published) values
  ('40000000-0000-4000-8000-0000000000c1', 'exam', tests.uid('lesson2'), 'Second exam', true);
select lives_ok(
  $$ insert into public.assessment_questions (assessment_id, question_id, position, marks)
     values ('40000000-0000-4000-8000-0000000000c1', '40000000-0000-4000-8000-000000000003', 1, 5) $$,
  'a published exam takes a question never seen');
select throws_ok(
  $$ insert into public.assessment_questions (assessment_id, question_id, position, marks)
     values ('40000000-0000-4000-8000-0000000000c1', tests.uid('question1'), 2, 1) $$,
  'IG001', null, 'a published exam refuses a question whose key was shown');
select throws_ok(
  $$ update public.assessment_questions set question_id = tests.uid('question1')
     where assessment_id = '40000000-0000-4000-8000-0000000000c1' $$,
  'IG001', null, 'swapping a question in for one never seen is refused too');

-- Questions that two live exams shared before W40 stay live, and later edits of either exam
-- still save. Such rows predate the check, so they are written here with it switched off.
alter table public.assessment_questions disable trigger assessment_questions_key_revealed;
insert into public.assessment_questions (assessment_id, question_id, position, marks) values
  ('40000000-0000-4000-8000-0000000000c1', '40000000-0000-4000-8000-000000000004', 2, 5),
  (tests.uid('exam1'), '40000000-0000-4000-8000-000000000004', 2, 5);
alter table public.assessment_questions enable trigger assessment_questions_key_revealed;
insert into public.attempts (assessment_id, kid_id, status, submitted_at, score, max_score)
values ('40000000-0000-4000-8000-0000000000c1', tests.uid('kid1'), 'submitted', now(), 5, 10);
select tests.authenticate_as(tests.uid('editor'));
select lives_ok(
  $$ select public.save_assessment(
       jsonb_build_object('kind', 'exam', 'title', 'Exam, renamed', 'lesson_id', tests.uid('lesson1'),
         'time_limit_s', 1200, 'max_attempts', 2, 'published', true),
       jsonb_build_array(
         jsonb_build_object('question_id', '40000000-0000-4000-8000-000000000004', 'marks', 5),
         jsonb_build_object('question_id', tests.uid('question1'), 'marks', 10)),
       tests.uid('exam1')) $$,
  'an editor reorders and renames a live exam whose questions are shared');
select throws_ok(
  $$ select public.save_assessment(
       jsonb_build_object('kind', 'exam', 'title', 'Draft section exam', 'section_id', tests.uid('section'),
         'time_limit_s', 1200, 'max_attempts', 2, 'published', true),
       jsonb_build_array(jsonb_build_object('question_id', tests.uid('question1'), 'marks', 1)),
       '40000000-0000-4000-8000-0000000000b1') $$,
  'IG001', null, 'the builder cannot publish the draft either');
set constraints all deferred;
select public.save_assessment(
  jsonb_build_object('kind', 'exam', 'title', 'Draft section exam', 'section_id', tests.uid('section'),
    'time_limit_s', 1200, 'max_attempts', 2, 'published', true),
  jsonb_build_array(jsonb_build_object('question_id', '40000000-0000-4000-8000-000000000005', 'marks', 1)),
  '40000000-0000-4000-8000-0000000000b1');
select lives_ok($$ set constraints all immediate $$,
  'dropping the shown question and publishing in one save is judged on the result');

-- Nobody calls the check directly.
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok($$ select public.exam_key_revealed(tests.uid('exam1')) $$, '42501', null,
  'a parent cannot call exam_key_revealed()');
select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok($$ select public.exam_key_revealed(tests.uid('exam1')) $$, '42501', null,
  'a kid cannot call exam_key_revealed()');
select tests.authenticate_as(tests.uid('editor'));
select throws_ok($$ select public.exam_key_revealed(tests.uid('exam1')) $$, '42501', null,
  'an editor cannot call it either');

select * from finish();
rollback;
