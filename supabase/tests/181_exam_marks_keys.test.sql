-- adr 0047: an attempt's score and max_score count only the questions the kid could answer
-- (score_attempt with attempts.question_ids and p_void), and a question whose answer was shown in
-- a quiz or in another exam's closed attempt cannot go live in an exam (exam_key_revealed from the
-- answer history). The key checks are deferred; this test runs them at the end of each statement.
begin;
create extension if not exists pgtap with schema extensions;

select plan(22);

select tests.make_world();
set constraints all immediate;

-- Fresh questions: qa (2 marks), qb (3), qc (5) for the marks; qq, qm, qf, qo for the key checks.
insert into public.questions (id, type, stem_md, marks) values
  ('41000000-0000-4000-8000-0000000000a1', 'numeric', 'What is $1+1$?', 2),
  ('41000000-0000-4000-8000-0000000000a2', 'numeric', 'What is $1+2$?', 3),
  ('41000000-0000-4000-8000-0000000000a3', 'numeric', 'What is $1+3$?', 5),
  ('41000000-0000-4000-8000-0000000000b1', 'numeric', 'What is $2+1$?', 1),
  ('41000000-0000-4000-8000-0000000000b2', 'numeric', 'What is $2+2$?', 1),
  ('41000000-0000-4000-8000-0000000000b3', 'numeric', 'What is $2+3$?', 1),
  ('41000000-0000-4000-8000-0000000000b4', 'numeric', 'What is $2+4$?', 1);

-- Shown keys ------------------------------------------------------------------------------------

-- A section quiz holds qq; kid1 answered it there (the quiz showed the worked solution), and the
-- quiz attempt is still open.
-- A section has one published exam (adr 0078), so exams B, the draft and E each have their own.
insert into public.sections (id, subject_id, title, published) values
  ('41000000-0000-4000-8000-0000000000d3', tests.uid('subject'), 'Section B', true),
  ('41000000-0000-4000-8000-0000000000d4', tests.uid('subject'), 'Section D', true),
  ('41000000-0000-4000-8000-0000000000d1', tests.uid('subject'), 'Section E', true);
insert into public.assessments (id, kind, section_id, title, published) values
  ('41000000-0000-4000-8000-0000000000c1', 'quiz', tests.uid('section'), 'Section quiz', true),
  ('41000000-0000-4000-8000-0000000000e2', 'exam', tests.uid('section'), 'Exam A', true),
  ('41000000-0000-4000-8000-0000000000e3', 'exam', '41000000-0000-4000-8000-0000000000d3', 'Exam B', true),
  ('41000000-0000-4000-8000-0000000000e4', 'exam', '41000000-0000-4000-8000-0000000000d4', 'Draft exam', false);
insert into public.assessment_questions (assessment_id, question_id, position, marks) values
  ('41000000-0000-4000-8000-0000000000c1', '41000000-0000-4000-8000-0000000000b1', 1, 1);
insert into public.attempts (id, assessment_id, kid_id, max_score) values
  ('41000000-0000-4000-8000-0000000000f5', '41000000-0000-4000-8000-0000000000c1', tests.uid('kid1'), 1);
insert into public.attempt_answers (attempt_id, question_id, answer, is_correct, marks_awarded) values
  ('41000000-0000-4000-8000-0000000000f5', '41000000-0000-4000-8000-0000000000b1', '{"text": "3"}', true, 1);
delete from public.assessment_questions where assessment_id = '41000000-0000-4000-8000-0000000000c1';

select throws_ok(
  $$ insert into public.assessment_questions (assessment_id, question_id, position, marks)
     values ('41000000-0000-4000-8000-0000000000e3', '41000000-0000-4000-8000-0000000000b1', 1, 1) $$,
  'IG001', null, 'a question answered in a quiz cannot go into a published exam');
select lives_ok(
  $$ insert into public.assessment_questions (assessment_id, question_id, position, marks)
     values ('41000000-0000-4000-8000-0000000000e4', '41000000-0000-4000-8000-0000000000b1', 1, 1) $$,
  'a draft exam may still take it');
select throws_ok(
  $$ update public.assessments set published = true where id = '41000000-0000-4000-8000-0000000000e4' $$,
  'IG001', null, 'but that draft cannot be published');
select ok(
  public.exam_key_revealed('41000000-0000-4000-8000-0000000000e4', '41000000-0000-4000-8000-0000000000b1'),
  'exam_key_revealed() names the question answered in a quiz');

-- Exam A holds qm, qf and qo. kid1 handed in an attempt that answered qm; kid2's open attempt
-- answered qo. qf was never answered.
insert into public.assessment_questions (assessment_id, question_id, position, marks) values
  ('41000000-0000-4000-8000-0000000000e2', '41000000-0000-4000-8000-0000000000b2', 1, 1),
  ('41000000-0000-4000-8000-0000000000e2', '41000000-0000-4000-8000-0000000000b3', 2, 1),
  ('41000000-0000-4000-8000-0000000000e2', '41000000-0000-4000-8000-0000000000b4', 3, 1);
insert into public.attempts (id, assessment_id, kid_id, status, submitted_at, score, max_score) values
  ('41000000-0000-4000-8000-0000000000f6', '41000000-0000-4000-8000-0000000000e2', tests.uid('kid1'), 'submitted', now(), 1, 3);
insert into public.attempts (id, assessment_id, kid_id, max_score) values
  ('41000000-0000-4000-8000-0000000000f7', '41000000-0000-4000-8000-0000000000e2', tests.uid('kid2'), 3);
insert into public.attempt_answers (attempt_id, question_id, answer, is_correct, marks_awarded) values
  ('41000000-0000-4000-8000-0000000000f6', '41000000-0000-4000-8000-0000000000b2', '{"text": "4"}', true, 1),
  ('41000000-0000-4000-8000-0000000000f7', '41000000-0000-4000-8000-0000000000b4', '{"text": "6"}', true, 1);
delete from public.assessment_questions where assessment_id = '41000000-0000-4000-8000-0000000000e2';

select lives_ok(
  $$ insert into public.assessment_questions (assessment_id, question_id, position, marks)
     values ('41000000-0000-4000-8000-0000000000e2', '41000000-0000-4000-8000-0000000000b2', 1, 1) $$,
  'an exam may take back a question its own attempts answered');
delete from public.assessment_questions where assessment_id = '41000000-0000-4000-8000-0000000000e2';
select throws_ok(
  $$ insert into public.assessment_questions (assessment_id, question_id, position, marks)
     values ('41000000-0000-4000-8000-0000000000e3', '41000000-0000-4000-8000-0000000000b2', 1, 1) $$,
  'IG001', null, 'a question answered in another exam''s closed attempt cannot move into a published exam');
select lives_ok(
  $$ insert into public.assessment_questions (assessment_id, question_id, position, marks)
     values ('41000000-0000-4000-8000-0000000000e3', '41000000-0000-4000-8000-0000000000b3', 1, 1) $$,
  'a question nobody answered still moves freely');
select lives_ok(
  $$ insert into public.assessment_questions (assessment_id, question_id, position, marks)
     values ('41000000-0000-4000-8000-0000000000e3', '41000000-0000-4000-8000-0000000000b4', 2, 1) $$,
  'an answer in an open exam attempt has shown no key yet');
select ok(
  not public.exam_key_revealed('41000000-0000-4000-8000-0000000000e3'),
  'exam B holds no question whose key was shown');

-- The builder: save_assessment publishing a draft that holds the quiz's question is refused.
select tests.authenticate_as(tests.uid('editor'));
select throws_ok(
  $$ select public.save_assessment(
       jsonb_build_object('kind', 'exam', 'title', 'Draft exam', 'section_id', '41000000-0000-4000-8000-0000000000d4',
         'time_limit_s', 1200, 'max_attempts', 2, 'published', true),
       jsonb_build_array(jsonb_build_object('question_id', '41000000-0000-4000-8000-0000000000b1', 'marks', 1)),
       '41000000-0000-4000-8000-0000000000e4') $$,
  'IG001', null, 'the builder cannot publish it either');
select throws_ok(
  $$ select public.exam_key_revealed('41000000-0000-4000-8000-0000000000e3') $$, '42501', null,
  'an editor cannot call exam_key_revealed()');
select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok(
  $$ select public.exam_key_revealed('41000000-0000-4000-8000-0000000000e3') $$, '42501', null,
  'a kid cannot call it');
select tests.clear_authentication();
select ok(
  exists (select 1 from pg_indexes where schemaname = 'public' and tablename = 'attempt_answers'
          and indexdef like '%(question_id)%'),
  'attempt_answers has an index by question for the history check');

-- Marks -----------------------------------------------------------------------------------------

select has_column('public', 'attempts', 'question_ids', 'attempts records the questions it started with');

-- Exam E (section level, published) holds qa and qb.
insert into public.assessments (id, kind, section_id, title, published) values
  ('41000000-0000-4000-8000-0000000000e1', 'exam', '41000000-0000-4000-8000-0000000000d1', 'Exam E', true);
insert into public.assessment_questions (assessment_id, question_id, position, marks) values
  ('41000000-0000-4000-8000-0000000000e1', '41000000-0000-4000-8000-0000000000a1', 1, 2),
  ('41000000-0000-4000-8000-0000000000e1', '41000000-0000-4000-8000-0000000000a2', 2, 3);

-- One kid takes it more than once below.
update public.assessments set max_attempts = 5 where id = '41000000-0000-4000-8000-0000000000e1';

-- T1 starts with qa and qb, answers both right; qb is removed and qc added before it is handed in.
insert into public.attempts (id, assessment_id, kid_id, max_score, question_ids) values
  ('41000000-0000-4000-8000-0000000000f1', '41000000-0000-4000-8000-0000000000e1', tests.uid('kid1'), 5,
   array['41000000-0000-4000-8000-0000000000a1', '41000000-0000-4000-8000-0000000000a2']::uuid[]);
insert into public.attempt_answers (attempt_id, question_id, answer, is_correct, marks_awarded) values
  ('41000000-0000-4000-8000-0000000000f1', '41000000-0000-4000-8000-0000000000a1', '{"text": "2"}', true, 2),
  ('41000000-0000-4000-8000-0000000000f1', '41000000-0000-4000-8000-0000000000a2', '{"text": "3"}', true, 3);
delete from public.assessment_questions
where assessment_id = '41000000-0000-4000-8000-0000000000e1'
  and question_id = '41000000-0000-4000-8000-0000000000a2';
insert into public.assessment_questions (assessment_id, question_id, position, marks) values
  ('41000000-0000-4000-8000-0000000000e1', '41000000-0000-4000-8000-0000000000a3', 3, 5);
select is(
  (select (r.score, r.max_score)::text
   from public.score_attempt('41000000-0000-4000-8000-0000000000f1', 'submitted', now()) r),
  '(2.00,2.00)',
  'a removed question and a question added but not answered count in neither score nor max');
select is(
  (select (r.status, r.score, r.max_score)::text
   from public.score_attempt('41000000-0000-4000-8000-0000000000f1', 'expired', now()) r),
  '(submitted,2.00,2.00)', 'a closed attempt is returned unchanged');

-- T2 starts with qa only; qc, added meanwhile, is answered: it counts.
insert into public.attempts (id, assessment_id, kid_id, max_score, question_ids) values
  ('41000000-0000-4000-8000-0000000000f2', '41000000-0000-4000-8000-0000000000e1', tests.uid('kid1'), 2,
   array['41000000-0000-4000-8000-0000000000a1']::uuid[]);
insert into public.attempt_answers (attempt_id, question_id, answer, is_correct, marks_awarded) values
  ('41000000-0000-4000-8000-0000000000f2', '41000000-0000-4000-8000-0000000000a1', '{"text": "9"}', false, 0),
  ('41000000-0000-4000-8000-0000000000f2', '41000000-0000-4000-8000-0000000000a3', '{"text": "4"}', true, 5);
select is(
  (select (r.score, r.max_score)::text
   from public.score_attempt('41000000-0000-4000-8000-0000000000f2', 'submitted', now()) r),
  '(5.00,7.00)', 'a question added during the attempt and answered counts');

-- T3: qc cannot be marked (p_void), so it counts in neither.
insert into public.attempts (id, assessment_id, kid_id, max_score, question_ids) values
  ('41000000-0000-4000-8000-0000000000f3', '41000000-0000-4000-8000-0000000000e1', tests.uid('kid1'), 7,
   array['41000000-0000-4000-8000-0000000000a1', '41000000-0000-4000-8000-0000000000a3']::uuid[]);
insert into public.attempt_answers (attempt_id, question_id, answer, is_correct, marks_awarded) values
  ('41000000-0000-4000-8000-0000000000f3', '41000000-0000-4000-8000-0000000000a1', '{"text": "2"}', true, 2);
select is(
  (select (r.score, r.max_score)::text
   from public.score_attempt('41000000-0000-4000-8000-0000000000f3', 'submitted', now(),
     array['41000000-0000-4000-8000-0000000000a3']::uuid[]) r),
  '(2.00,2.00)', 'an unmarkable question counts in neither score nor max');

-- T4 predates the record: today's rule, max_score as it was set at the start.
insert into public.attempts (id, assessment_id, kid_id, max_score) values
  ('41000000-0000-4000-8000-0000000000f4', '41000000-0000-4000-8000-0000000000e1', tests.uid('kid1'), 10);
insert into public.attempt_answers (attempt_id, question_id, answer, is_correct, marks_awarded) values
  ('41000000-0000-4000-8000-0000000000f4', '41000000-0000-4000-8000-0000000000a1', '{"text": "2"}', true, 2);
select is(
  (select (r.score, r.max_score)::text
   from public.score_attempt('41000000-0000-4000-8000-0000000000f4', 'submitted', now()) r),
  '(2.00,10.00)', 'an attempt without the record keeps its max_score');

select ok(
  not has_function_privilege('authenticated', 'public.score_attempt(uuid, public.attempt_status, timestamptz, uuid[])', 'execute')
  and not has_function_privilege('anon', 'public.score_attempt(uuid, public.attempt_status, timestamptz, uuid[])', 'execute'),
  'signed-in and anonymous users cannot call score_attempt');
select ok(
  has_function_privilege('service_role', 'public.score_attempt(uuid, public.attempt_status, timestamptz, uuid[])', 'execute'),
  'the functions can call score_attempt');
select is(
  (select count(*)::int from pg_proc p join pg_namespace n on n.oid = p.pronamespace
   where n.nspname = 'public' and p.proname = 'score_attempt'),
  1, 'one score_attempt, so calls with fewer arguments are not ambiguous');

select * from finish();
rollback;
