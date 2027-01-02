-- W549 (docs/adr/0192): what a kid did not solve in an exam waits in Master My Mistakes.
begin;
create extension if not exists pgtap with schema extensions;

select plan(20);

select tests.make_world();
create function pg_temp.id(n integer) returns uuid language sql immutable as
$$ select ('91000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid $$;

-- A training exam of four questions: three lessons teach them, one of these with nothing in it yet.
insert into public.sections (id, subject_id, title, published, position, book, exams_only)
values (pg_temp.id(1), tests.uid('subject'), 'Training 1', true, 901, 'Training', true),
  (pg_temp.id(3), tests.uid('subject'), 'Lessons', true, 902, 'Book', false);
insert into public.lessons (id, section_id, title, status, position)
values (pg_temp.id(11), pg_temp.id(3), 'Coming soon lesson', 'published', 1),
  (pg_temp.id(12), pg_temp.id(3), 'Draft lesson', 'draft', 2);
select tests.complete_lessons(array[tests.uid('lesson1')]);
insert into public.questions (id, type, stem_md, marks)
select pg_temp.id(n), 'numeric', 'Exam question ' || n, 2 from generate_series(21, 24) n;
insert into public.question_keys (question_id, answer_key, solution_md)
select pg_temp.id(n), '{"value": 4}', 'S' from generate_series(21, 24) n;
insert into public.assessments (id, kind, section_id, title, time_limit_s, max_attempts, published)
values (pg_temp.id(2), 'exam', pg_temp.id(1), 'Training 1', 3000, 4, true);
insert into public.assessment_questions (assessment_id, question_id, position, marks)
select pg_temp.id(2), pg_temp.id(n), n, 2 from generate_series(21, 24) n;
insert into public.question_lessons (question_id, lesson_id) values
  (pg_temp.id(21), tests.uid('lesson1')), (pg_temp.id(22), tests.uid('lesson1')),
  (pg_temp.id(23), pg_temp.id(11)), (pg_temp.id(24), pg_temp.id(12));

insert into public.attempts (id, assessment_id, kid_id, status, started_at, deadline_at, question_ids) values
  (pg_temp.id(31), pg_temp.id(2), tests.uid('kid1'), 'in_progress', now() - interval '1 hour', now() + interval '1 hour',
   array[pg_temp.id(21), pg_temp.id(22), pg_temp.id(23), pg_temp.id(24)]);
insert into public.attempt_answers (attempt_id, question_id, answer, is_correct, marks_awarded, answered_at) values
  (pg_temp.id(31), pg_temp.id(21), '{"text":"4"}', true, 2, now() - interval '30 minutes'),
  (pg_temp.id(31), pg_temp.id(22), '{"text":"5"}', false, 0, now() - interval '30 minutes');
create function pg_temp.open_ones() returns uuid[] language sql as
$$ select coalesce(array_agg(question_id order by question_id), '{}') from public.open_mistakes(tests.uid('kid1')) where in_exam $$;

select is(pg_temp.open_ones(), '{}'::uuid[], 'nothing while the exam runs');
update public.attempts set status = 'submitted', submitted_at = now() - interval '30 minutes', score = 2, max_score = 8
where id = pg_temp.id(31);
select is(pg_temp.open_ones(), array[pg_temp.id(22), pg_temp.id(23)], 'a wrong answer and an empty one wait; a right one does not, nor one of a draft lesson');
select is((select attempt_id from public.open_mistakes(tests.uid('kid1')) where question_id = pg_temp.id(23)), pg_temp.id(31), 'with the attempt it was missed in');
select is((select marks from public.open_mistakes(tests.uid('kid1')) where question_id = pg_temp.id(22)), 2, 'and its marks in the exam');
select is((select lesson_open from public.open_mistakes(tests.uid('kid1')) where question_id = pg_temp.id(22)), true, 'its lesson is open');
select is((select lesson_open from public.open_mistakes(tests.uid('kid1')) where question_id = pg_temp.id(23)), public.lesson_is_live(pg_temp.id(11)), 'or is said to be closed');
select is((select count(*)::int from public.open_mistakes(tests.uid('kid2')) where in_exam), 0, 'not for a sibling');

select tests.authenticate_kid(tests.uid('kid1'));
select is((select sum(mistakes)::int from public.kid_mistakes(tests.uid('kid1'))), 2, 'the kid''s count holds them');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('parent1'));
select is((select sum(mistakes)::int from public.kid_mistakes(tests.uid('kid1'))), 2, 'and the parent''s');
select throws_ok(format('select * from public.open_mistakes(%L)', tests.uid('kid1')), '42501', null, 'the list stays for functions only');
select tests.clear_authentication();

insert into public.practice_answers (kid_id, question_id, is_correct, answered_at)
values (tests.uid('kid1'), pg_temp.id(23), true, now());
select is(pg_temp.open_ones(), array[pg_temp.id(22)], 'put right in practice: off the list');

-- An exam handed in late counts for no grade, and what was wrong in it waits; what was empty does not.
insert into public.attempts (id, assessment_id, kid_id, status, started_at, deadline_at, submitted_at, question_ids) values
  (pg_temp.id(32), pg_temp.id(2), tests.uid('kid1'), 'expired', now() - interval '3 hours', now() - interval '2 hours', now(),
   array[pg_temp.id(21), pg_temp.id(22)]);
delete from public.attempts where id = pg_temp.id(31);
select is(pg_temp.open_ones(), '{}'::uuid[], 'an exam that was never handed in adds nothing');
insert into public.attempt_answers (attempt_id, question_id, answer, is_correct, marks_awarded, answered_at)
values (pg_temp.id(32), pg_temp.id(21), '{"text":"5"}', false, 0, now());
select is(pg_temp.open_ones(), array[pg_temp.id(21)], 'late, but answered wrong: it waits');

-- An exam closed from the saved answers (docs/adr/0204) is handed in as of its very deadline: what the
-- kid never reached is no mistake, as in an exam that expired.
update public.attempts set status = 'submitted', submitted_at = deadline_at, score = 0, max_score = 4
where id = pg_temp.id(32);
select is(pg_temp.open_ones(), array[pg_temp.id(21)], 'closed at the deadline: only what was answered waits');
update public.attempts set submitted_at = deadline_at - interval '1 second' where id = pg_temp.id(32);
select is(pg_temp.open_ones(), array[pg_temp.id(21), pg_temp.id(22)], 'handed in by the kid: the empty one waits too');
update public.assessments set published = false where id = pg_temp.id(2);
select is(pg_temp.open_ones(), '{}'::uuid[], 'nothing of an exam that is not shown any more');

-- The lesson of each question of a chapter exam
insert into public.content_unit_tests (unit_key, assessment_id, question_refs)
values ('year-9/391-exam', pg_temp.id(2), jsonb_build_object('own', pg_temp.id(21)));
select lives_ok($$ select public.set_unit_test_lessons('year-9/391-exam', jsonb_build_object(
  'own', tests.uid('lesson1'), pg_temp.id(22)::text, tests.uid('lesson1'), tests.uid('question1')::text, tests.uid('lesson1'))) $$,
  'an own question by its ref, a question of a lesson by its id');
select is((select array_agg(question_id order by question_id) from public.question_lessons
  where question_id in (pg_temp.id(21), pg_temp.id(22), tests.uid('question1'))), array[pg_temp.id(21), pg_temp.id(22)], 'a question of another exam is left out');
select is((select count(*)::int from public.question_lessons where question_id = pg_temp.id(23)), 0, 'what was recorded before is replaced');
select public.set_unit_test_lessons('year-9/391-exam', '{}');
select is_empty(format('select 1 from public.question_lessons where question_id = %L', pg_temp.id(22)), 'an empty list takes them away');

select * from finish();
rollback;
