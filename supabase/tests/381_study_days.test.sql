-- W480 (docs/adr/0170): the days a kid studied, and who may read them.
begin;
create extension if not exists pgtap with schema extensions;

select plan(10);

select tests.make_world();
delete from public.attempts where kid_id = tests.uid('kid1');
delete from public.lesson_progress where kid_id = tests.uid('kid1');

select tests.authenticate_kid(tests.uid('kid1'));
select is((select count(*)::int from public.kid_study_days(tests.uid('kid1'), 'Africa/Cairo')), 0, 'nothing studied, no day');
select tests.clear_authentication();

-- 22:30 UTC is still the same day in London and already the next one in Cairo.
insert into public.lesson_progress (kid_id, lesson_id, completed_at)
select tests.uid('kid1'), l.id, date_trunc('day', now(), 'UTC') - interval '10 days' + interval '22 hours 30 minutes'
from public.lessons l order by l.id limit 1
on conflict (kid_id, lesson_id) do update set completed_at = excluded.completed_at;
insert into public.attempts (assessment_id, kid_id, status, started_at, submitted_at, score, max_score)
select s.id, tests.uid('kid1'), 'submitted', t.at - interval '5 minutes', t.at, t.score, 5
from (select id from public.assessments where kind = 'quiz' order by id limit 1) s,
  (values (now() - interval '5 days', 3), (now() - interval '3 days', 0)) t (at, score);

select tests.authenticate_kid(tests.uid('kid1'));
select is((select count(*)::int from public.kid_study_days(tests.uid('kid1'), 'UTC')), 2, 'a lesson and a quiz count, a quiz of no marks does not');
select is((select min(day) from public.kid_study_days(tests.uid('kid1'), 'Africa/Cairo')) - (select min(day) from public.kid_study_days(tests.uid('kid1'), 'UTC')), 1, 'the day is the one of the phone');
select throws_ok(format('select public.kid_study_days(%L, %L)', tests.uid('kid1'), 'Mars/Olympus'), '22023', null, 'an unknown time zone is refused');
select throws_ok(format('select public.kid_study_days(%L, %L)', tests.uid('kid2'), 'UTC'), '42501', null, 'not the days of another kid');
select tests.clear_authentication();

insert into public.practice_answers (kid_id, question_id, is_correct, answered_at)
select tests.uid('kid1'), q.id, true, now() - interval '1 day' from public.questions q order by q.id limit 2;
select tests.authenticate_as(tests.uid('parent1'));
select is((select count(*)::int from public.kid_study_days(tests.uid('kid1'), 'UTC')), 2, 'the parent reads them; two mistakes put right are no day yet');
select tests.clear_authentication();
insert into public.questions (id, type, stem_md, marks) values (gen_random_uuid(), 'exact', 'one more', 1);
insert into public.practice_answers (kid_id, question_id, is_correct, answered_at)
select tests.uid('kid1'), q.id, true, now() - interval '1 day' from public.questions q
where not exists (select 1 from public.practice_answers p where p.question_id = q.id) limit 1;
select tests.authenticate_as(tests.uid('parent1'));
select is((select count(*)::int from public.kid_study_days(tests.uid('kid1'), 'UTC')), 3, 'three are');
select tests.clear_authentication();

select tests.authenticate_as(tests.uid('parent2'));
select throws_ok(format('select public.kid_study_days(%L, %L)', tests.uid('kid1'), 'UTC'), '42501', null, 'another family is refused');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('kid1'), 'aal1', gen_random_uuid());
select throws_ok(format('select public.kid_study_days(%L, %L)', tests.uid('kid1'), 'UTC'), '42501', null, 'so is a session that is not the registered one');
select tests.clear_authentication();
select tests.authenticate_anon();
select throws_ok(format('select public.kid_study_days(%L, %L)', tests.uid('kid1'), 'UTC'), '42501', null, 'and a signed-out caller');
select tests.clear_authentication();

select * from finish();
rollback;
