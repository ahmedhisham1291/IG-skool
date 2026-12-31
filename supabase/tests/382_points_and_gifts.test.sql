-- W481 (docs/adr/0171): points are earned once and up to a daily limit; a gift belongs to the family.
begin;
create extension if not exists pgtap with schema extensions;

select plan(30);

select tests.make_world();
delete from public.attempts where kid_id = tests.uid('kid1');
delete from public.lesson_progress where kid_id = tests.uid('kid1');
delete from public.point_events;

create function pg_temp.points() returns integer language sql as
  $$ select coalesce(sum(points), 0)::int from public.point_events where kid_id = tests.uid('kid1') $$;
create function pg_temp.hand_in(p_quiz uuid, p_score int) returns void language sql as $$
  insert into public.attempts (assessment_id, kid_id, status, started_at, submitted_at, score, max_score)
  values (p_quiz, tests.uid('kid1'), 'submitted', now(), now(), p_score, 10) $$;

-- Lessons.
insert into public.lesson_progress (kid_id, lesson_id, watched_pct)
select tests.uid('kid1'), l.id, 10 from public.lessons l where l.kind = 'lesson' order by l.id limit 1;
select is(pg_temp.points(), 0, 'a lesson begun earns nothing');
update public.lesson_progress set completed_at = now() where kid_id = tests.uid('kid1');
select is(pg_temp.points(), 20, 'finished, it earns 20');
update public.lesson_progress set completed_at = null where kid_id = tests.uid('kid1');
update public.lesson_progress set completed_at = now() where kid_id = tests.uid('kid1');
select is(pg_temp.points(), 20, 'and only once');

-- The week: a goal of one lesson is reached by the next one finished.
insert into public.study_plans (kid_id, weekly_goal) values (tests.uid('kid1'), 2) on conflict (kid_id) do update set weekly_goal = 2;
insert into public.lesson_progress (kid_id, lesson_id, completed_at)
select tests.uid('kid1'), l.id, now() from public.lessons l
where l.kind = 'lesson' and not exists (select 1 from public.lesson_progress p where p.lesson_id = l.id and p.kid_id = tests.uid('kid1'))
order by l.id limit 1;
select is(pg_temp.points(), 60, 'the second lesson earns 20, and the goal of two reached 20 more');

-- Quizzes.
select pg_temp.hand_in((select id from public.assessments where kind = 'quiz' order by id limit 1), 6);
select is(pg_temp.points(), 60, 'a quiz under 70% earns nothing yet');
select pg_temp.hand_in((select id from public.assessments where kind = 'quiz' order by id limit 1), 7);
select pg_temp.hand_in((select id from public.assessments where kind = 'quiz' order by id limit 1), 10);
select is(pg_temp.points(), 70, 'from 70% it earns 10, once');

-- Mistakes.
insert into public.practice_answers (kid_id, question_id, is_correct) select tests.uid('kid1'), id, false from public.questions order by id limit 1;
select is(pg_temp.points(), 70, 'a wrong answer earns nothing');
update public.practice_answers set is_correct = true where kid_id = tests.uid('kid1');
select is(pg_temp.points(), 75, 'a mistake put right earns 5');

-- The daily limit.
select public.award_points(tests.uid('kid1'), 'quiz', 'a big one', 190);
select is(pg_temp.points(), 200, 'a day earns 200 at most');
select public.award_points(tests.uid('kid1'), 'quiz', 'one more', 10);
select is(pg_temp.points(), 200, 'and nothing after that');

-- The gift.
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok(format('select public.set_gift(%L, %L, 200)', tests.uid('kid1'), 'Football'), '22023', null, 'a gift asks for more than the kid has');
select throws_ok(format('select public.set_gift(%L, %L, 300)', tests.uid('kid1'), '  '), '22023', null, 'and has a name');
select throws_ok(format('select public.set_gift(%L, %L, 99999)', tests.uid('kid1'), 'Car'), '22023', null, 'and an end in sight');
select lives_ok(format('select public.set_gift(%L, %L, 300)', tests.uid('kid1'), ' 100 EGP '), 'a parent promises a gift');
select lives_ok(format('select public.set_gift(%L, %L, 210)', tests.uid('kid1'), 'Football'), 'and changes it');
select is(public.kid_rewards(tests.uid('kid1')) #>> '{gift,title}', 'Football', 'there is one open gift');
select throws_ok(format('select public.give_gift(%L)', tests.uid('kid1')), '22023', null, 'it is not given before it is reached');
select tests.clear_authentication();

update public.point_events set earned_at = now() - interval '2 days' where kid_id = tests.uid('kid1');
select public.award_points(tests.uid('kid1'), 'quiz', 'the last', 30);
select ok((select reached_at is not null from public.gifts where kid_id = tests.uid('kid1')), 'enough points reach it');
select is((select count(*)::int from public.notification_events e, lateral public.notification_audience(e.kind, e.entity_id) a
  where e.kind = 'gift_reached' and a.user_id = tests.uid('parent1') and a.kid_id = tests.uid('kid1')), 1, 'and the parent is told, once');

select tests.authenticate_as(tests.uid('parent1'));
select throws_ok(format('select public.set_gift(%L, %L, 900)', tests.uid('kid1'), 'Football'), '22023', null, 'a reached gift is not made harder');
select lives_ok(format('select public.give_gift(%L)', tests.uid('kid1')), 'the parent gives it');
select is((public.kid_rewards(tests.uid('kid1')) ->> 'points')::int, 20, 'which spends its points');
select is(jsonb_array_length(public.kid_rewards(tests.uid('kid1')) -> 'given'), 1, 'and stays in the list');
select tests.clear_authentication();

-- Who may do what.
select tests.authenticate_kid(tests.uid('kid1'));
select is((public.kid_rewards(tests.uid('kid1')) ->> 'points')::int, 20, 'the kid reads their points');
select throws_ok(format('select public.set_gift(%L, %L, 100)', tests.uid('kid1'), 'Phone'), '42501', null, 'and promises themselves nothing');
select throws_ok('select * from public.point_events', '42501', null, 'the tables are not read directly');
select throws_ok(format('select public.kid_rewards(%L)', tests.uid('kid2')), '42501', null, 'nor another kid''s points');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('parent2'));
select throws_ok(format('select public.set_gift(%L, %L, 100)', tests.uid('kid1'), 'Phone'), '42501', null, 'another family is refused');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('teacher1'));
select throws_ok(format('select public.kid_rewards(%L)', tests.uid('kid1')), '42501', null, 'a gift is no matter of the teacher');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('kid1'), 'aal1', gen_random_uuid());
select throws_ok(format('select public.kid_rewards(%L)', tests.uid('kid1')), '42501', null, 'a weak session reads nothing');
select tests.clear_authentication();

select * from finish();
rollback;
