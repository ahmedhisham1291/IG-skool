-- questions_met(): what a kid met of an exam's questions in quizzes and other exams, as the same
-- text, choices and picture, and that no signed-in user can call it (W543, docs/adr/0191).
begin;
select plan(9);
select tests.make_world();

create function pg_temp.q(p_n integer) returns uuid language sql immutable as
$$ select ('90000000-0000-4000-8000-0000000000' || lpad(p_n::text, 2, '0'))::uuid $$;
create function pg_temp.met(p_kid text) returns text language sql as $$
  select coalesce(string_agg(right(question_id::text, 2), ',' order by question_id), '')
  from public.questions_met(tests.uid('exam1'), tests.uid(p_kid))
$$;

-- 1 to 5 stand in the exam, 11 to 15 in the quiz: 11 is a copy of 1; 12 has the choices of 2 in
-- another order; 13 has other choices than 3; 14 has another picture than 4; 15 is a copy of 5.
insert into public.questions (id, type, stem_md, marks, options, figure) values
  (pg_temp.q(1), 'numeric', 'Work out $7 \times 8$.', 1, null, null),
  (pg_temp.q(2), 'mcq', 'Which is prime?', 1, '[{"id":"a","text_md":"$7$"},{"id":"b","text_md":"$8$"},{"id":"c","text_md":"$9$"}]', null),
  (pg_temp.q(3), 'mcq', 'Which is even?', 1, '[{"id":"a","text_md":"$1$"},{"id":"b","text_md":"$2$"},{"id":"c","text_md":"$3$"}]', null),
  (pg_temp.q(4), 'numeric', 'Find $x$.', 1, null, null),
  (pg_temp.q(5), 'numeric', 'Work out $6 \times 9$.', 1, null, null),
  (pg_temp.q(11), 'numeric', 'Work out $7 \times 8$.', 1, null, null),
  (pg_temp.q(12), 'mcq', 'Which is prime?', 1, '[{"id":"a","text_md":"$9$"},{"id":"b","text_md":"$7$"},{"id":"c","text_md":"$8$"}]', null),
  (pg_temp.q(13), 'mcq', 'Which is even?', 1, '[{"id":"a","text_md":"$5$"},{"id":"b","text_md":"$6$"},{"id":"c","text_md":"$7$"}]', null),
  (pg_temp.q(14), 'numeric', 'Find $x$.', 1, null, null),
  (pg_temp.q(15), 'numeric', 'Work out $6 \times 9$.', 1, null, null);
insert into public.question_keys (question_id, answer_key, solution_md, figure_source)
select pg_temp.q(n), '{"value": 1}', '$1$',
  case n when 4 then '{"figure": {"side": 3}}'::jsonb when 14 then '{"figure": {"side": 4}}'::jsonb end
from unnest(array[1, 2, 3, 4, 5, 11, 12, 13, 14, 15]) as n;
insert into public.assessment_questions (assessment_id, question_id, position, marks)
select tests.uid('exam1'), pg_temp.q(n), 10 + n, 1 from generate_series(1, 5) as n;
insert into public.assessment_questions (assessment_id, question_id, position, marks)
select tests.uid('quiz1'), pg_temp.q(n), 10 + n, 1 from generate_series(11, 15) as n;

select is(pg_temp.met('kid1'), '', 'nothing met yet');
insert into public.attempts (assessment_id, kid_id, status, started_at, submitted_at, score, max_score, question_ids)
values (tests.uid('quiz1'), tests.uid('kid1'), 'submitted', '2026-12-01T10:00:00Z', '2026-12-01T10:20:00Z', 1, 4,
  array[pg_temp.q(11), pg_temp.q(12), pg_temp.q(13), pg_temp.q(14)]);
select is(pg_temp.met('kid1'), '01,02', 'a copy counts, the choices in any order; other choices or another picture do not');
select is(pg_temp.met('kid2'), '', 'a sibling has met nothing');
select is(
  (select met_at from public.questions_met(tests.uid('exam1'), tests.uid('kid1')) where question_id = pg_temp.q(1)),
  '2026-12-01T10:00:00Z'::timestamptz, 'with the time it was shown');
insert into public.attempts (assessment_id, kid_id, status, started_at, submitted_at, score, max_score, question_ids)
values (tests.uid('exam1'), tests.uid('kid1'), 'submitted', '2026-12-02T10:00:00Z', '2026-12-02T10:20:00Z', 1, 1,
  array[pg_temp.q(5)]);
select is(pg_temp.met('kid1'), '01,02', 'the attempts of the exam itself are not in it');
insert into public.attempts (assessment_id, kid_id, status, started_at, submitted_at, score, max_score, question_ids)
values (tests.uid('quiz1'), tests.uid('kid1'), 'submitted', '2026-12-03T10:00:00Z', '2026-12-03T10:20:00Z', 1, 2,
  array[pg_temp.q(11), pg_temp.q(15)]);
select is(pg_temp.met('kid1'), '01,02,05', 'a later quiz adds to it');
select is(
  (select met_at from public.questions_met(tests.uid('exam1'), tests.uid('kid1')) where question_id = pg_temp.q(1)),
  '2026-12-03T10:00:00Z'::timestamptz, 'the last time counts');

select is(has_function_privilege('authenticated', 'public.questions_met(uuid, uuid)', 'execute'), false, 'no signed-in user calls it');
select is(has_function_privilege('anon', 'public.questions_met(uuid, uuid)', 'execute'), false, 'nor anyone signed out');
select * from finish();
rollback;
