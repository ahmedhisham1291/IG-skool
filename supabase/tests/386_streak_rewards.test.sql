-- W495 (docs/adr/0179): a streak pays at its milestones, once, and beside the limit of a day.
begin;
create extension if not exists pgtap with schema extensions;

select plan(18);

select tests.make_world();
delete from public.attempts where kid_id = tests.uid('kid1');
delete from public.lesson_progress where kid_id = tests.uid('kid1');
delete from public.point_events;

create function pg_temp.today() returns date language sql as $$ select (now() at time zone public.study_zone())::date $$;
create function pg_temp.streak_points() returns integer language sql as
  $$ select coalesce(sum(points), 0)::int from public.point_events where kid_id = tests.uid('kid1') and kind = 'streak' $$;
-- A quiz handed in at noon of a day, `p_ago` days before today.
create function pg_temp.study(p_ago int, p_score int default 3) returns void language sql as $$
  insert into public.attempts (assessment_id, kid_id, status, started_at, submitted_at, score, max_score)
  select s.id, tests.uid('kid1'), 'submitted', t.at, t.at, p_score, 10
  from (select id from public.assessments where kind = 'quiz' order by id limit 1) s,
    (select case when p_ago = 0 then now()
      else ((pg_temp.today() - p_ago) + time '12:00') at time zone public.study_zone() end as at) t $$;
create function pg_temp.fresh(p_days int) returns void language plpgsql as $$
begin
  delete from public.attempts where kid_id = tests.uid('kid1');
  delete from public.point_events;
  for i in reverse p_days .. 1 loop perform pg_temp.study(i); end loop;
  delete from public.point_events;
end $$;

select pg_temp.fresh(1);
select is(public.streak_with_today(tests.uid('kid1')), 0, 'before today is a study day there is nothing to pay');
select pg_temp.study(0, 0);
select is(public.streak_with_today(tests.uid('kid1')), 0, 'a quiz of no marks is no study day');
select pg_temp.study(0);
select is(public.streak_with_today(tests.uid('kid1')), 2, 'yesterday and today are two');
select is(pg_temp.streak_points(), 0, 'and two days pay nothing yet');

select pg_temp.fresh(2);
select is(pg_temp.streak_points(), 0, 'two days before today');
select pg_temp.study(0);
select is(pg_temp.streak_points(), 20, 'the third day pays 20');
select pg_temp.study(0);
select is(pg_temp.streak_points(), 20, 'once, however much is done that day');

select pg_temp.fresh(3);
select pg_temp.study(0);
select is(pg_temp.streak_points(), 0, 'the fourth day pays nothing');

select pg_temp.fresh(6);
select pg_temp.study(0);
select is(pg_temp.streak_points(), 50, 'the seventh day pays 50');

select pg_temp.fresh(99);
insert into public.point_events (kid_id, kind, ref, points) values (tests.uid('kid1'), 'quiz', 'a full day', 200);
select pg_temp.study(0);
select is(pg_temp.streak_points(), 1000, 'the hundredth pays 1000, whatever the day has earned');
delete from public.point_events where kind = 'quiz';
select public.award_points(tests.uid('kid1'), 'quiz', 'after the reward', 10);
select is((select points::int from public.point_events where ref = 'after the reward'), 10, 'and takes nothing from the limit of the day');

-- Rest days, counted as on the phone: two missed days of one week keep the streak, three end it. The
-- week is the last whole one, so the result is the same on every day of the week.
delete from public.attempts where kid_id = tests.uid('kid1');
select pg_temp.study(g) from generate_series(0, 27) g
where (pg_temp.today() - g) not in (select sat - 1 from (select pg_temp.today() - extract(dow from pg_temp.today())::int - 1 as sat) w
  union select sat - 2 from (select pg_temp.today() - extract(dow from pg_temp.today())::int - 1 as sat) w);
select is(public.streak_with_today(tests.uid('kid1')), 26, 'two missed days of a week are rest days');
delete from public.attempts where kid_id = tests.uid('kid1')
  and (submitted_at at time zone public.study_zone())::date = pg_temp.today() - extract(dow from pg_temp.today())::int - 4;
select is(public.streak_with_today(tests.uid('kid1')), extract(dow from pg_temp.today())::int + 2, 'a third one ends it');

-- Other ways to study pay too, and the gift is reached by a reward.
select pg_temp.fresh(2);
insert into public.gifts (kid_id, title, points) values (tests.uid('kid1'), 'Football', 50);
insert into public.point_events (kid_id, kind, ref, points, earned_at) values (tests.uid('kid1'), 'quiz', 'earlier', 25, now() - interval '3 days');
insert into public.lesson_progress (kid_id, lesson_id, completed_at)
select tests.uid('kid1'), l.id, now() from public.lessons l where l.kind = 'lesson' order by l.id limit 1;
select is(pg_temp.streak_points(), 20, 'a lesson makes the day');
select ok((select reached_at is not null from public.gifts where kid_id = tests.uid('kid1')), 'and the reward counts towards the gift');

select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok(format('select public.streak_with_today(%L)', tests.uid('kid1')), '42501', null, 'a kid does not call the rule');
select throws_ok(format('select * from public.study_days_of(%L, %L)', tests.uid('kid2'), 'UTC'), '42501', null, 'nor read the days of another kid past the guard');
select throws_ok(format('select public.award_points(%L, %L, %L, 1000)', tests.uid('kid1'), 'streak', 'x'), '42501', null, 'nor pay themselves');
select tests.clear_authentication();

select * from finish();
rollback;
