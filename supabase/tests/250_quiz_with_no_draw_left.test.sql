-- Review of 21 December night: an open quiz of whose draw no question is left in the quiz (a
-- publish replaced them all) is closed by the functions as expired. This pins what that close
-- means in SQL: score_attempt() expires a quiz, and an expired quiz attempt is no try, no grade
-- and does not count for the grade in the history (adr 0050, addendum of 21 December, night).
begin;
create extension if not exists pgtap with schema extensions;

select plan(7);

select tests.make_world();

-- A quiz question drawn for kid2's open attempt and answered right, then removed from the quiz.
insert into public.questions (id, type, stem_md, marks) values
  ('25000000-0000-4000-8000-000000000001', 'numeric', 'What is $4+4$?', 10);
insert into public.assessment_questions (assessment_id, question_id, position, marks) values
  (tests.uid('quiz1'), '25000000-0000-4000-8000-000000000001', 2, 10);
insert into public.attempts (id, assessment_id, kid_id, status, max_score, question_ids) values
  ('25000000-0000-4000-8000-000000000011', tests.uid('quiz1'), tests.uid('kid2'), 'in_progress', 10,
   array['25000000-0000-4000-8000-000000000001']::uuid[]);
insert into public.attempt_answers (attempt_id, question_id, answer, is_correct, marks_awarded, feedback) values
  ('25000000-0000-4000-8000-000000000011', '25000000-0000-4000-8000-000000000001', '{"text": "8"}', true, 10, 'correct');
delete from public.assessment_questions
where assessment_id = tests.uid('quiz1') and question_id = '25000000-0000-4000-8000-000000000001';

select is(
  (public.score_attempt('25000000-0000-4000-8000-000000000011', 'expired', now())).status,
  'expired'::public.attempt_status, 'score_attempt() closes a quiz as expired'
);
select results_eq(
  $$ select score, max_score from public.attempts where id = '25000000-0000-4000-8000-000000000011' $$,
  $$ values (0::numeric(8, 2), 0::numeric(8, 2)) $$,
  'nothing of the draw is left: no marks and no maximum'
);
select is(
  (select best_quiz_pct from public.v_lesson_grades
   where kid_id = tests.uid('kid2') and lesson_id = tests.uid('lesson1')),
  null, 'v_lesson_grades: an expired quiz sets no grade'
);
select is(
  (select quiz_attempts_submitted from public.v_lesson_progress
   where kid_id = tests.uid('kid2') and lesson_id = tests.uid('lesson1')),
  0, 'v_lesson_progress: an expired quiz is no try'
);
select is(
  (select best_quiz_pct from public.v_lesson_progress
   where kid_id = tests.uid('kid2') and lesson_id = tests.uid('lesson1')),
  null, 'v_lesson_progress: an expired quiz sets no best percentage'
);
select is(
  (select counts_for_grade from public.v_attempt_history
   where attempt_id = '25000000-0000-4000-8000-000000000011'),
  false, 'v_attempt_history: an expired quiz does not count for the grade'
);
select is(
  (select completed_at from public.lesson_progress
   where kid_id = tests.uid('kid2') and lesson_id = tests.uid('lesson1')),
  null, 'the close completes nothing'
);

select * from finish();
rollback;
