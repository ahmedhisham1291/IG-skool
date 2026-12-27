-- Review 19 Dec night (docs/adr/0109): the unit and unit-test progress views read placed lessons
-- through indexes (P-10) and a unit test waits only for live lessons (B-14), so start-attempt
-- (service role) and the phone (the kid, row-level security) count the same lessons.
-- World: unit X (the world's 'Test section', home of lesson1 and of the draft lesson2), unit Y with
-- its own lesson ly, a lesson ln that cannot be completed, the placed lesson1, lesson2 and lh, and a
-- unit test; unit H, home of lh; unit Z, empty (not listed, adr 0118). kid1 completed lesson1 and ly; kid3 (another
-- family) completed ly and lh but not lesson1.
begin;
create extension if not exists pgtap with schema extensions;

select plan(23);

select tests.make_world();
-- The rules below are about lessons with parts missing: kids see those while the switch of
-- docs/adr/0137 is off (353 tests it on).
select tests.show_unfinished_lessons();

insert into public.sections (id, subject_id, title, position, published) values
  ('21800000-0000-4000-8000-000000000001', tests.uid('subject'), 'Unit Y', 101, true),
  ('21800000-0000-4000-8000-000000000002', tests.uid('subject'), 'Unit Z', 102, true),
  ('21800000-0000-4000-8000-000000000003', tests.uid('subject'), 'Unit H', 103, true);
insert into public.lessons (id, section_id, title, status) values
  ('21800000-0000-4000-8000-000000000011', '21800000-0000-4000-8000-000000000001', 'Ly', 'published'),
  ('21800000-0000-4000-8000-000000000012', '21800000-0000-4000-8000-000000000001', 'Ln, nothing to complete', 'published'),
  ('21800000-0000-4000-8000-000000000013', '21800000-0000-4000-8000-000000000003', 'Lh', 'published');
insert into public.lesson_videos (lesson_id, mux_playback_id, duration_s, status) values
  ('21800000-0000-4000-8000-000000000011', 'play-y', 600, 'ready'),
  ('21800000-0000-4000-8000-000000000013', 'play-h', 600, 'ready');
insert into public.lesson_placements (lesson_id, section_id, position) values
  (tests.uid('lesson1'), '21800000-0000-4000-8000-000000000001', 1),
  (tests.uid('lesson2'), '21800000-0000-4000-8000-000000000001', 2),
  ('21800000-0000-4000-8000-000000000013', '21800000-0000-4000-8000-000000000001', 3);
insert into public.assessments (id, kind, section_id, title, published) values
  ('21800000-0000-4000-8000-000000000021', 'exam', '21800000-0000-4000-8000-000000000001', 'Unit Y test', true);
insert into public.lesson_progress (kid_id, lesson_id, watched_s, watched_pct, completed_at) values
  (tests.uid('kid1'), '21800000-0000-4000-8000-000000000011', 600, 100, now()),
  (tests.uid('kid3'), '21800000-0000-4000-8000-000000000011', 600, 100, now()),
  (tests.uid('kid3'), '21800000-0000-4000-8000-000000000013', 600, 100, now());

create function pg_temp.units(p_kid uuid)
returns table (section_id uuid, lessons_total bigint, lessons_completed bigint, completed_pct numeric)
language sql
as $$
  select v.section_id, v.lessons_total, v.lessons_completed, v.completed_pct
  from public.kid_section_progress(p_kid) v
  where v.section_id in (tests.uid('section'), '21800000-0000-4000-8000-000000000001',
    '21800000-0000-4000-8000-000000000002', '21800000-0000-4000-8000-000000000003')
  order by v.section_position
$$;
create function pg_temp.unit_test(p_kid uuid)
returns table (lessons_done integer, lessons_total integer, locked boolean)
language sql
as $$
  select v.lessons_done, v.lessons_total, v.locked from public.v_unit_test_progress v
  where v.kid_id = p_kid and v.assessment_id = '21800000-0000-4000-8000-000000000021'
$$;
-- What the kid reads and what start-attempt reads (the service role, no row-level security).
create temp table seen (reader text, lessons_done integer, lessons_total integer, locked boolean);
grant select, insert on seen to authenticated, service_role;
-- The service role has no usage on schema tests: it reads the kids' ids from here.
create temp table ids as select n as name, tests.uid(n) as id from unnest(array['kid1', 'kid3']) n;
grant select on ids to service_role;
grant execute on all functions in schema pg_temp to authenticated, service_role;

-- What must not change: placed live lessons count in every unit that shows them -----------------
select tests.authenticate_kid(tests.uid('kid1'));
select results_eq(
  format($$ select * from pg_temp.units(%L) $$, tests.uid('kid1')),
  $$ values (tests.uid('section'), 1::bigint, 1::bigint, 100.00::numeric),
            ('21800000-0000-4000-8000-000000000001'::uuid, 3::bigint, 2::bigint, 66.67::numeric),
            ('21800000-0000-4000-8000-000000000003'::uuid, 1::bigint, 0::bigint, 0.00::numeric) $$,
  'a placed lesson counts in its home unit and in the unit it is placed in; draft and uncompletable lessons do not count; an empty unit is not listed (adr 0118)');
select results_eq(
  format($$ select * from pg_temp.unit_test(%L) $$, tests.uid('kid1')),
  $$ values (2, 3, true) $$,
  'the unit test waits for the live lesson placed from a published unit (Lh), not for draft or uncompletable ones');
select tests.clear_authentication();
set local role service_role;
select results_eq(
  format($$ select * from pg_temp.unit_test(%L) $$, (select id from ids where name = 'kid1')),
  $$ values (2, 3, true) $$,
  'start-attempt counts the same lessons');
reset role;

select tests.authenticate_kid(tests.uid('kid3'));
select results_eq(
  format($$ select * from pg_temp.unit_test(%L) $$, tests.uid('kid3')),
  $$ values (2, 3, true) $$,
  'a placed lesson the kid has not completed (lesson1) holds the unit test it is placed in');

-- B-14: the home unit of a placed lesson is hidden -----------------------------------------------
select tests.clear_authentication();
update public.sections set published = false where id = '21800000-0000-4000-8000-000000000003';
set local role service_role;
select results_eq(
  format($$ select * from pg_temp.unit_test(%L) $$, (select id from ids where name = 'kid1')),
  $$ values (2, 2, false) $$,
  'start-attempt no longer counts a placed lesson whose home unit is hidden (it could never be completed)');
insert into seen select 'server', * from pg_temp.unit_test((select id from ids where name = 'kid1'));
reset role;
select tests.authenticate_kid(tests.uid('kid1'));
insert into seen select 'kid', * from pg_temp.unit_test(tests.uid('kid1'));
select tests.clear_authentication();
select results_eq(
  $$ select lessons_done, lessons_total, locked from seen where reader = 'kid' $$,
  $$ select lessons_done, lessons_total, locked from seen where reader = 'server' $$,
  'the kid and start-attempt agree on the unit test: open for both');
select tests.authenticate_kid(tests.uid('kid1'));
select results_eq(
  format($$ select lessons_done, lessons_total, locked from public.kid_unit_test_progress(%L)
     where assessment_id = '21800000-0000-4000-8000-000000000021' $$, tests.uid('kid1')),
  $$ values (2, 2, false) $$,
  'the phone''s read of the unit test counts the same');
select results_eq(
  format($$ select * from pg_temp.units(%L) $$, tests.uid('kid1')),
  $$ values (tests.uid('section'), 1::bigint, 1::bigint, 100.00::numeric),
            ('21800000-0000-4000-8000-000000000001'::uuid, 2::bigint, 2::bigint, 100.00::numeric) $$,
  'the unit counts drop the hidden lesson and the hidden unit, as before');

select tests.authenticate_kid(tests.uid('kid3'));
select results_eq(
  format($$ select * from pg_temp.unit_test(%L) $$, tests.uid('kid3')),
  $$ values (1, 2, true) $$,
  'the kid who has not completed the placed live lesson is still held');
select tests.clear_authentication();
set local role service_role;
select results_eq(
  format($$ select * from pg_temp.unit_test(%L) $$, (select id from ids where name = 'kid3')),
  $$ values (1, 2, true) $$,
  'and start-attempt agrees');
reset role;

-- A lesson that is not live through its own status is not counted either --------------------------
select tests.clear_authentication();
update public.lessons set status = 'draft' where id = '21800000-0000-4000-8000-000000000011';
select tests.authenticate_kid(tests.uid('kid3'));
select results_eq(
  format($$ select * from pg_temp.unit_test(%L) $$, tests.uid('kid3')),
  $$ values (0, 1, true) $$,
  'a home lesson put back to draft no longer counts for the kid');
select tests.clear_authentication();
set local role service_role;
select results_eq(
  format($$ select * from pg_temp.unit_test(%L) $$, (select id from ids where name = 'kid3')),
  $$ values (0, 1, true) $$,
  'nor for start-attempt');
reset role;
select tests.clear_authentication();
update public.lessons set status = 'published' where id = '21800000-0000-4000-8000-000000000011';

-- Who gets nothing ---------------------------------------------------------------------------------
select tests.authenticate_kid(tests.uid('kid3'));
select throws_ok(format($$ select * from public.kid_section_progress(%L) $$, tests.uid('kid1')),
  '42501', null, 'another kid cannot read the unit progress');
select throws_ok(format($$ select * from public.kid_unit_test_progress(%L) $$, tests.uid('kid1')),
  '42501', null, 'nor the unit tests');

select tests.authenticate_as(tests.uid('parent2'));
select throws_ok(format($$ select * from public.kid_section_progress(%L) $$, tests.uid('kid1')),
  '42501', null, 'another family cannot read the unit progress');
select throws_ok(format($$ select * from public.kid_unit_test_progress(%L) $$, tests.uid('kid1')),
  '42501', null, 'nor the unit tests');

select tests.authenticate_as(tests.uid('kid1'), 'aal1');
select throws_ok(format($$ select * from public.kid_section_progress(%L) $$, tests.uid('kid1')),
  '42501', null, 'a weak kid session cannot read its unit progress');
select throws_ok(format($$ select * from public.kid_unit_test_progress(%L) $$, tests.uid('kid1')),
  '42501', null, 'nor its unit tests');
select is_empty(
  $$ select 1 from public.v_section_progress union all select 1 from public.v_unit_test_progress $$,
  'and reads nothing from the views themselves');

select tests.authenticate_kid(tests.uid('kid2'));
select isnt_empty(
  format($$ select 1 from public.v_unit_test_progress where kid_id = %L $$, tests.uid('kid2')),
  'a kid of this year has a row for the unit test through the view');
select tests.clear_authentication();
update public.profiles set school_year = 9 where id = tests.uid('kid2');
select tests.authenticate_kid(tests.uid('kid2'));
select isnt_empty(format($$ select * from pg_temp.units(%L) $$, tests.uid('kid2')),
  'W191: a kid of another year has rows for these units');
select isnt_empty(format($$ select 1 from public.kid_unit_test_progress(%L) $$, tests.uid('kid2')),
  'and for their unit test');
select isnt_empty(
  format($$ select 1 from public.v_unit_test_progress where kid_id = %L $$, tests.uid('kid2')),
  'and through the view, once in another year');

select * from finish();
rollback;
