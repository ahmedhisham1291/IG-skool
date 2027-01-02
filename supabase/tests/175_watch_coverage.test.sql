-- W36: save_watch() counts video coverage, so watching a part again adds nothing, and coverage
-- grows no faster than the video can play since the last save (docs/adr/0031).
begin;
create extension if not exists pgtap with schema extensions;

select plan(15);

select tests.make_world();

create function pg_temp.watch(p_ranges jsonb, p_position integer default 0, p_lesson text default 'lesson1')
returns jsonb language sql as $$
  select public.save_watch(tests.uid('kid2'), tests.uid(p_lesson), p_ranges, p_position, 2, 75)
$$;
create function pg_temp.watched() returns integer language sql as $$
  select watched_s from public.lesson_progress
  where kid_id = tests.uid('kid2') and lesson_id = tests.uid('lesson1')
$$;
-- Time passes: move the last save back (the updated_at trigger is off inside this test).
create function pg_temp.ago(p interval) returns void language sql as $$
  update public.lesson_progress set updated_at = now() - p
  where kid_id = tests.uid('kid2') and lesson_id = tests.uid('lesson1')
$$;

select has_column('public', 'lesson_progress', 'watched_ranges', 'lesson_progress has watched_ranges');

select is(
  (pg_temp.watch('[[0, 600]]', 600) -> 'progress' ->> 'watched_s')::integer, 75,
  'a first save adds no more than the slack'
);
select is(
  (select last_position_s from public.lesson_progress where kid_id = tests.uid('kid2') and lesson_id = tests.uid('lesson1')),
  600, 'the position is stored'
);

alter table public.lesson_progress disable trigger lesson_progress_updated_at;
select pg_temp.ago('10 seconds');
select pg_temp.watch('[[0, 600]]', 30);
select is(pg_temp.watched(), 75 + 20 + 75, 'later saves add at most twice the elapsed time plus the slack');

select pg_temp.ago('1 hour');
select pg_temp.watch('[[0, 120]]', 120) from generate_series(1, 9);
select is(pg_temp.watched(), 170, 'watching the same part nine times adds nothing');

select pg_temp.watch('[[100, 130], [300, 400]]', 400);
select is(pg_temp.watched(), 270, 'only the new part counts');
select is(
  (select watched_ranges from public.lesson_progress where kid_id = tests.uid('kid2') and lesson_id = tests.uid('lesson1')),
  '{[0,170),[300,400)}'::int4multirange, 'the stored coverage is the union'
);
select is(
  (pg_temp.watch('[[590, 43200]]', 43200) -> 'progress' ->> 'watched_s')::integer, 280,
  'ranges past the end of the video are cut at its length'
);
select is(
  (select (last_position_s, watched_pct)::text from public.lesson_progress where kid_id = tests.uid('kid2') and lesson_id = tests.uid('lesson1')),
  '(600,46.66)', 'the percentage is the coverage, the position stays within the video'
);
select ok(
  not (pg_temp.watch('[[0, 10]]') -> 'progress') ? 'watched_ranges', 'the ranges are not returned'
);

select is(pg_temp.watch('[[0, 10]]', 0, 'lesson2') ->> 'outcome', 'forbidden', 'a draft lesson is refused');
update public.lesson_videos set status = 'uploading' where lesson_id = tests.uid('lesson1');
select is(pg_temp.watch('[[0, 10]]') ->> 'outcome', 'no_video', 'a lesson open without a ready video has nothing to watch (docs/adr/0202)');
select tests.show_unfinished_lessons();
select is(pg_temp.watch('[[0, 10]]') ->> 'outcome', 'no_video', 'a lesson without a ready video is refused');
select throws_ok(
  $$ select pg_temp.watch('{"a": 1}') $$, '22023', null, 'ranges must be an array'
);

select ok(
  not has_function_privilege('authenticated', 'public.save_watch(uuid, uuid, jsonb, integer, numeric, integer)', 'execute')
  and not has_function_privilege('anon', 'public.save_watch(uuid, uuid, jsonb, integer, numeric, integer)', 'execute')
  and has_function_privilege('service_role', 'public.save_watch(uuid, uuid, jsonb, integer, numeric, integer)', 'execute'),
  'only the service role can call save_watch'
);

select * from finish();
rollback;
