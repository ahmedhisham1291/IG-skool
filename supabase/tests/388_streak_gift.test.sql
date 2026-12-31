-- W496 (docs/adr/0181): a gift for a streak, beside the one for points and never mixed up with it.
begin;
create extension if not exists pgtap with schema extensions;

select plan(27);

select tests.make_world();
delete from public.attempts where kid_id = tests.uid('kid1');
delete from public.lesson_progress where kid_id = tests.uid('kid1');
delete from public.point_events;

create function pg_temp.study(p_ago int) returns void language sql as $$
  insert into public.attempts (assessment_id, kid_id, status, started_at, submitted_at, score, max_score)
  select s.id, tests.uid('kid1'), 'submitted', t.at, t.at, 3, 10
  from (select id from public.assessments where kind = 'quiz' order by id limit 1) s,
    (select case when p_ago = 0 then now()
      else (((now() at time zone public.study_zone())::date - p_ago) + time '12:00') at time zone public.study_zone() end as at) t $$;
create function pg_temp.promise(p_kid text, p_title text, p_days int) returns text language sql as
  $$ select format('select public.set_streak_gift(%L, %L, %s)', tests.uid(p_kid), p_title, coalesce(p_days::text, 'null')) $$;
create function pg_temp.reached() returns boolean language sql as
  $$ select reached_at is not null from public.gifts where kid_id = tests.uid('kid1') and streak_days is not null and given_at is null $$;
grant execute on function pg_temp.promise(text, text, int) to authenticated;

select pg_temp.study(g) from generate_series(1, 3) g;
select is(public.streak_with_today(tests.uid('kid1')), 0, 'today is no study day yet');

select tests.authenticate_as(tests.uid('parent1'));
select throws_ok(pg_temp.promise('kid1', 'Football', 3), '22023', null, 'a gift asks for more days than the streak has, also before today is studied');
select throws_ok(pg_temp.promise('kid1', 'Football', 2), '22023', null, 'and for three at least');
select throws_ok(pg_temp.promise('kid1', 'Football', 366), '22023', null, 'and for a year at most');
select throws_ok(pg_temp.promise('kid1', 'Football', null), '22023', null, 'and for a number');
select throws_ok(pg_temp.promise('kid1', '   ', 5), '22023', null, 'and has a name');
select throws_ok(pg_temp.promise('kid1', repeat('x', 61), 5), '22023', null, 'of 60 letters at most');
select lives_ok(pg_temp.promise('kid1', ' Bicycle ', 30), 'a parent promises one');
select lives_ok(pg_temp.promise('kid1', 'Football', 5), 'and changes it');
select lives_ok(format('select public.set_gift(%L, %L, 300)', tests.uid('kid1'), '100 EGP'), 'a gift for points stands beside it');
select is(public.kid_rewards(tests.uid('kid1')) -> 'streak_gift', '{"title": "Football", "days": 5, "reached_at": null}'::jsonb, 'the family reads the one for the streak');
select is(public.kid_rewards(tests.uid('kid1')) #>> '{gift,title}', '100 EGP', 'apart from the one for points');
select throws_ok(format('select public.give_gift(%L, true)', tests.uid('kid1')), '22023', null, 'it is not given before it is reached');
select tests.clear_authentication();

select pg_temp.study(0);
select is(pg_temp.reached(), false, 'four days do not reach five');
delete from public.attempts where kid_id = tests.uid('kid1') and submitted_at >= now();
select pg_temp.study(4);
select is(pg_temp.reached(), false, 'nor does an older day by itself');
select pg_temp.study(0);
select is(pg_temp.reached(), true, 'the fifth day of study does');
select pg_temp.study(0);
select is((select count(*)::int from public.notification_events e, lateral public.notification_audience(e.kind, e.entity_id) a
  where e.kind = 'gift_reached' and a.user_id = tests.uid('parent1') and a.kid_id = tests.uid('kid1')), 1, 'and the parent is told, once');
select is((select reached_at from public.gifts where kid_id = tests.uid('kid1') and streak_days is null), null, 'the gift for points is not reached by it');

-- A streak that ends afterwards takes nothing back.
delete from public.attempts where kid_id = tests.uid('kid1');
create temporary table before_giving on commit drop as select public.points_left(tests.uid('kid1')) as points;
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok(pg_temp.promise('kid1', 'Football', 50), '22023', null, 'a reached gift is not made harder');
select throws_ok(format('select public.give_gift(%L)', tests.uid('kid1')), '22023', null, 'an older app does not give it for the one for points');
select lives_ok(format('select public.give_gift(%L, true)', tests.uid('kid1')), 'the parent gives it');
select is(public.kid_rewards(tests.uid('kid1')) #>> '{given_streak,0,title}', 'Football', 'and it stays in the list');
select lives_ok(pg_temp.promise('kid1', 'Cinema', 10), 'and promises the next one');
select public.remove_gift(tests.uid('kid1'), true);
select is(public.kid_rewards(tests.uid('kid1')) #>> '{gift,title}', '100 EGP', 'taking it back leaves the gift for points');
select tests.clear_authentication();
select is(public.points_left(tests.uid('kid1')), (select points from before_giving), 'a gift for a streak spends no points');

select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok(pg_temp.promise('kid1', 'Phone', 30), '42501', null, 'a kid promises themselves nothing');
select tests.clear_authentication();
select tests.authenticate_as(tests.uid('parent2'));
select throws_ok(pg_temp.promise('kid1', 'Phone', 30), '42501', null, 'another family is refused');
select tests.clear_authentication();

select * from finish();
rollback;
