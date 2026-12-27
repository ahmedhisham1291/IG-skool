-- Review of 19 Dec, night (P-11, docs/adr/0110): playback-token opens a kid's lesson_progress row
-- with nothing watched (the insert below is the one the learning port sends), so the first
-- save_watch() may keep what was watched since the token, not only the slack. A row opened this
-- way counts as no start in admin_section_usage() and v_lesson_progress.
begin;
create extension if not exists pgtap with schema extensions;

select plan(8);

select tests.make_world();

insert into public.subjects (id, slug, title, published, school_year, position)
values ('30000000-0000-4000-8000-000000002200', 'watch-allowance', 'Watch allowance', true, 7, 91);
insert into public.sections (id, subject_id, title, published, position)
values ('30000000-0000-4000-8000-0000000022a0', '30000000-0000-4000-8000-000000002200', 'Section W', true, 1);
insert into public.lessons (id, section_id, title, status, position) values
  ('30000000-0000-4000-8000-0000000022a1', '30000000-0000-4000-8000-0000000022a0', 'W1', 'published', 1),
  ('30000000-0000-4000-8000-0000000022a2', '30000000-0000-4000-8000-0000000022a0', 'W2', 'published', 2);
insert into public.lesson_videos (lesson_id, mux_playback_id, duration_s, status) values
  ('30000000-0000-4000-8000-0000000022a1', 'play-w1', 600, 'ready'),
  ('30000000-0000-4000-8000-0000000022a2', 'play-w2', 600, 'ready');

-- Kids and parents see complete lessons only (docs/adr/0137).
select tests.complete_lessons(array(select id from public.lessons));
-- What SupabaseLearning.openProgress() sends: insert, on conflict do nothing.
create function pg_temp.open(p_kid text, p_lesson uuid) returns void language sql as $$
  insert into public.lesson_progress (kid_id, lesson_id) values (tests.uid(p_kid), p_lesson)
  on conflict (kid_id, lesson_id) do nothing
$$;
create function pg_temp.watch(p_kid text, p_lesson uuid, p_ranges jsonb) returns integer language sql as $$
  select (public.save_watch(tests.uid(p_kid), p_lesson, p_ranges, 0, 2, 75) -> 'progress' ->> 'watched_s')::integer
$$;

select pg_temp.open('kid2', '30000000-0000-4000-8000-0000000022a1');
select pg_temp.open('kid1', '30000000-0000-4000-8000-0000000022a1');
select is(
  (select (watched_s, watched_pct, last_position_s, completed_at, watched_ranges, updated_at = now())::text
   from public.lesson_progress
   where kid_id = tests.uid('kid2') and lesson_id = '30000000-0000-4000-8000-0000000022a1'),
  '(0,0.00,0,,{},t)', 'an opened row holds nothing watched and the time it was opened'
);
select is(
  (select status from public.v_lesson_progress
   where kid_id = tests.uid('kid1') and lesson_id = '30000000-0000-4000-8000-0000000022a1'),
  'not_started', 'an opened row is not a started lesson'
);

-- Four minutes pass (the updated_at trigger is off only while the row is moved back).
alter table public.lesson_progress disable trigger lesson_progress_updated_at;
update public.lesson_progress set updated_at = now() - interval '4 minutes'
where kid_id = tests.uid('kid2') and lesson_id = '30000000-0000-4000-8000-0000000022a1';
alter table public.lesson_progress enable trigger lesson_progress_updated_at;

select pg_temp.open('kid2', '30000000-0000-4000-8000-0000000022a1');
select is(
  (select updated_at from public.lesson_progress
   where kid_id = tests.uid('kid2') and lesson_id = '30000000-0000-4000-8000-0000000022a1'),
  now() - interval '4 minutes', 'a second open does not touch the row'
);
select is(
  pg_temp.watch('kid2', '30000000-0000-4000-8000-0000000022a1', '[[0, 240]]'), 240,
  'a first save into a row opened 4 minutes ago keeps the 240 seconds watched'
);

select pg_temp.open('kid3', '30000000-0000-4000-8000-0000000022a2');
select is(
  pg_temp.watch('kid3', '30000000-0000-4000-8000-0000000022a2', '[[0, 240]]'), 75,
  'a first save into a row opened just now keeps the slack only'
);
select is(
  pg_temp.watch('kid3', '30000000-0000-4000-8000-0000000022a1', '[[0, 240]]'), 75,
  'a first save with no opened row keeps the slack only, as before'
);
select is(
  (select status from public.v_lesson_progress
   where kid_id = tests.uid('kid2') and lesson_id = '30000000-0000-4000-8000-0000000022a1'),
  'in_progress', 'a row with something watched is a started lesson'
);

select tests.authenticate_as(tests.uid('admin'));
create temp table usage_rows as select * from public.admin_section_usage();
select tests.clear_authentication();
select results_eq(
  $$ select kids_started, lessons_completed from usage_rows
     where section_id = '30000000-0000-4000-8000-0000000022a0' $$,
  $$ values (2::bigint, 0::bigint) $$,
  'section usage counts the kids who watched something, not kid1 who only opened the video'
);

select * from finish();
rollback;
