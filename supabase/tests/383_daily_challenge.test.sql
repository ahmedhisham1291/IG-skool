-- W482 (docs/adr/0172): five questions a day from finished lessons, drawn once.
begin;
create extension if not exists pgtap with schema extensions;

select plan(20);

select tests.make_world();
delete from public.attempts where kid_id = tests.uid('kid1');
delete from public.lesson_progress where kid_id = tests.uid('kid1');
delete from public.point_events;
-- The lessons of the tests hold no video or notes.
update public.app_settings set value = 'false' where key = 'feature.complete_lessons_only';

create function pg_temp.today() returns date language sql as $$ select (now() at time zone 'Africa/Cairo')::date $$;
create temp table quiz on commit drop as
  select s.id, s.lesson_id from public.assessments s
  where s.kind = 'quiz' and s.published and public.lesson_is_live(s.lesson_id) order by s.id limit 1;
insert into public.questions (id, type, stem_md, marks)
  select ('70000000-0000-4000-8000-00000000000' || n)::uuid, 'exact', 'question ' || n, 1 from generate_series(1, 7) n;
insert into public.assessment_questions (assessment_id, question_id, position, marks)
  select quiz.id, ('70000000-0000-4000-8000-00000000000' || n)::uuid, 100 + n, 1 from quiz, generate_series(1, 7) n;
insert into public.attempts (id, assessment_id, kid_id, status, started_at, submitted_at, score, max_score)
  select '71000000-0000-4000-8000-000000000001', quiz.id, tests.uid('kid1'), 'submitted', now() - interval '9 days', now() - interval '9 days', 1, 10 from quiz;
-- Question 1 was answered wrong; 2 to 7 right, 7 the longest ago.
insert into public.attempt_answers (attempt_id, question_id, answer, is_correct, marks_awarded, answered_at)
  select '71000000-0000-4000-8000-000000000001', ('70000000-0000-4000-8000-00000000000' || n)::uuid, '{"text": "1"}', n > 1, 1, now() - make_interval(days => 9 + n)
  from generate_series(1, 7) n;

select is((select count(*)::int from public.daily_pool(tests.uid('kid1'))), 0, 'a lesson that is not finished asks nothing');
insert into public.lesson_progress (kid_id, lesson_id, completed_at) select tests.uid('kid1'), lesson_id, now() - interval '9 days' from quiz;
select is((select count(*)::int from public.daily_pool(tests.uid('kid1'))), 6, 'a finished one offers what was answered right');

select tests.authenticate_kid(tests.uid('kid1'));
select is(public.my_daily_challenge(), '{"total": 5, "answered": 0, "right": 0}'::jsonb, 'the home knows of it before it is drawn');
select throws_ok('select * from public.daily_questions', '42501', null, 'the table is not read directly');
select throws_ok(format('select public.draw_daily_questions(%L)', tests.uid('kid1')), '42501', null, 'nor drawn by the app');
select tests.clear_authentication();

create temp table drawn on commit drop as select * from public.draw_daily_questions(tests.uid('kid1'));
select is((select count(*)::int from drawn), 5, 'five are drawn');
select is((select question_id from drawn where position = 1), '70000000-0000-4000-8000-000000000007'::uuid, 'the one seen longest ago first');
select is((select count(*)::int from drawn where question_id = '70000000-0000-4000-8000-000000000001'), 0, 'an open mistake is not among them');
select is((select array_agg(d.question_id order by d.position) from public.draw_daily_questions(tests.uid('kid1')) d),
  (select array_agg(question_id order by position) from drawn), 'a second call gives the same five');

delete from public.point_events;
update public.daily_questions set is_correct = true, answered_at = now() where kid_id = tests.uid('kid1') and position < 5;
select is((select count(*)::int from public.point_events where kind = 'challenge'), 0, 'four answers earn nothing yet');
select tests.authenticate_kid(tests.uid('kid1'));
select is(public.my_daily_challenge(), '{"total": 5, "answered": 4, "right": 4}'::jsonb, 'the home shows how far it is');
select is((select count(*)::int from public.kid_study_days(tests.uid('kid1'), 'Africa/Cairo') where day = pg_temp.today()), 0, 'and today is no day of study yet');
select tests.clear_authentication();
update public.daily_questions set is_correct = false, answered_at = now() where kid_id = tests.uid('kid1') and position = 5;
select is((select points::int from public.point_events where kind = 'challenge'), 15, 'the last one earns 15, right or wrong');
select tests.authenticate_kid(tests.uid('kid1'));
select is((select count(*)::int from public.kid_study_days(tests.uid('kid1'), 'Africa/Cairo') where day = pg_temp.today()), 1, 'and makes today a day of study');
select tests.clear_authentication();

-- Tomorrow: the sixth question comes first, and one of the five again after it.
update public.daily_questions set day = day - 1 where kid_id = tests.uid('kid1');
select is((select question_id from public.draw_daily_questions(tests.uid('kid1')) where position = 1),
  (select p from (select ('70000000-0000-4000-8000-00000000000' || n)::uuid as p from generate_series(2, 7) n) x where p not in (select question_id from drawn)), 'the next day begins with the one left over');

delete from public.daily_questions;
delete from public.attempt_answers where question_id in ('70000000-0000-4000-8000-000000000006', '70000000-0000-4000-8000-000000000007');
select is((select count(*)::int from public.draw_daily_questions(tests.uid('kid1'))), 0, 'four questions are no challenge');
select tests.authenticate_kid(tests.uid('kid1'));
select is((public.my_daily_challenge() ->> 'total')::int, 0, 'and the home shows none');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok('select public.my_daily_challenge()', '42501', null, 'a parent has none');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('kid1'), 'aal1', gen_random_uuid());
select throws_ok('select public.my_daily_challenge()', '42501', null, 'a weak session is refused');
select tests.clear_authentication();
select tests.authenticate_anon();
select throws_ok('select public.my_daily_challenge()', '42501', null, 'and a signed-out caller');
select tests.clear_authentication();

select * from finish();
rollback;
