-- W11: attempt_answers.feedback, score_attempt() and record_lesson_progress().
begin;
create extension if not exists pgtap with schema extensions;

select plan(20);

select tests.make_world();

-- Feedback column.
select has_column('public', 'attempt_answers', 'feedback', 'attempt_answers has feedback');
select throws_ok(
  $$ update public.attempt_answers set feedback = 'nearly' where attempt_id = tests.uid('attempt1') $$,
  '23514', null, 'feedback takes only the engine''s codes'
);
select lives_ok(
  $$ update public.attempt_answers set feedback = 'too_long' where attempt_id = tests.uid('attempt1') $$,
  'feedback takes an engine code'
);

-- score_attempt: an open attempt with one answer.
insert into public.attempts (id, assessment_id, kid_id, status, max_score)
values ('21000000-0000-4000-8000-000000000001', tests.uid('quiz1'), tests.uid('kid2'), 'in_progress', 10);
insert into public.attempt_answers (attempt_id, question_id, answer, is_correct, marks_awarded, feedback)
values ('21000000-0000-4000-8000-000000000001', tests.uid('question1'), '{"text": "4"}', true, 10, 'correct');

select is(
  (public.score_attempt('21000000-0000-4000-8000-000000000001')).score, 10::numeric(8, 2),
  'score_attempt sums the stored marks'
);
select is(
  (select status from public.attempts where id = '21000000-0000-4000-8000-000000000001'),
  'in_progress'::public.attempt_status, 'without p_close the attempt stays open'
);
select is(
  (public.score_attempt('21000000-0000-4000-8000-000000000001', 'submitted', '2026-12-07 10:00:00+00')).status,
  'submitted'::public.attempt_status, 'p_close closes the attempt'
);
select is(
  (select submitted_at from public.attempts where id = '21000000-0000-4000-8000-000000000001'),
  '2026-12-07 10:00:00+00'::timestamptz, 'the close time is stored'
);
update public.attempt_answers set marks_awarded = 0 where attempt_id = '21000000-0000-4000-8000-000000000001';
select is(
  (public.score_attempt('21000000-0000-4000-8000-000000000001', 'expired', now())).status,
  'submitted'::public.attempt_status, 'a closed attempt is returned unchanged'
);
select is(
  (select score from public.attempts where id = '21000000-0000-4000-8000-000000000001'),
  10::numeric(8, 2), 'a closed attempt keeps its score'
);
select throws_ok(
  $$ select public.score_attempt(tests.uid('attempt1'), 'in_progress') $$,
  '22023', null, 'score_attempt cannot reopen'
);
select ok(
  (public.score_attempt(gen_random_uuid())).id is null, 'an unknown attempt gives an empty row'
);

-- record_lesson_progress never lowers progress and keeps completion.
select is(
  (public.record_lesson_progress(tests.uid('kid2'), tests.uid('lesson1'), 120, 20, 118)).watched_s,
  120, 'the first save creates the row'
);
select is(
  (public.record_lesson_progress(tests.uid('kid2'), tests.uid('lesson1'), 60, 10, 30)).watched_s,
  120, 'a lower watched time does not lower progress'
);
select results_eq(
  $$ select watched_pct, last_position_s from public.lesson_progress where kid_id = tests.uid('kid2') and lesson_id = tests.uid('lesson1') $$,
  $$ values (20::numeric(5, 2), 30) $$,
  'the percentage stays and the position moves'
);
select is(
  (public.record_lesson_progress(tests.uid('kid2'), tests.uid('lesson1'), p_completed_at => '2026-12-07 10:00:00+00')).completed_at,
  '2026-12-07 10:00:00+00'::timestamptz, 'completion is set'
);
select is(
  (public.record_lesson_progress(tests.uid('kid2'), tests.uid('lesson1'), 590, 98, 590, now())).completed_at,
  '2026-12-07 10:00:00+00'::timestamptz, 'completion is set once'
);
select is(
  (select watched_s from public.lesson_progress where kid_id = tests.uid('kid2') and lesson_id = tests.uid('lesson1')),
  590, 'a higher watched time is kept'
);

-- Only the service role may call them.
select ok(
  not has_function_privilege('authenticated', 'public.score_attempt(uuid, public.attempt_status, timestamptz, uuid[])', 'execute')
  and not has_function_privilege('anon', 'public.score_attempt(uuid, public.attempt_status, timestamptz, uuid[])', 'execute'),
  'signed-in and anonymous users cannot call score_attempt'
);
select ok(
  not has_function_privilege('authenticated', 'public.record_lesson_progress(uuid, uuid, integer, numeric, integer, timestamptz)', 'execute')
  and not has_function_privilege('anon', 'public.record_lesson_progress(uuid, uuid, integer, numeric, integer, timestamptz)', 'execute'),
  'signed-in and anonymous users cannot call record_lesson_progress'
);
select ok(
  has_function_privilege('service_role', 'public.score_attempt(uuid, public.attempt_status, timestamptz, uuid[])', 'execute')
  and has_function_privilege('service_role', 'public.record_lesson_progress(uuid, uuid, integer, numeric, integer, timestamptz)', 'execute'),
  'the service role can call both'
);

select * from finish();
rollback;
