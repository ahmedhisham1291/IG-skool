-- W81 (adr 0070): a unit test is locked for a kid until every published lesson of its section is
-- completed. v_unit_test_progress names lessons_done, lessons_total and locked; the kid, the parent
-- and the kid's teacher read them through kid_unit_test_progress(); nobody else does.
begin;
create extension if not exists pgtap with schema extensions;

select plan(12);

select tests.make_world();

-- The world's section holds lesson1 (published; kid1 completed it, kid3 has not) and lesson2 (draft).
insert into public.assessments (id, kind, section_id, title, published) values
  ('30000000-0000-4000-8000-000000000081', 'exam', tests.uid('section'), 'Unit test', true);

-- Service role (start-attempt) ----------------------------------------------------------------------
select results_eq(
  format($$ select lessons_done, lessons_total, locked from public.v_unit_test_progress
     where kid_id = %L and assessment_id = '30000000-0000-4000-8000-000000000081' $$, tests.uid('kid1')),
  $$ values (1, 1, false) $$,
  'every published lesson done: open (a draft lesson does not count)');
select results_eq(
  format($$ select lessons_done, lessons_total, locked from public.v_unit_test_progress
     where kid_id = %L and assessment_id = '30000000-0000-4000-8000-000000000081' $$, tests.uid('kid3')),
  $$ values (0, 1, true) $$,
  'a lesson watched but not completed: locked');
select is(
  (select locked from public.v_unit_test_progress
   where kid_id = tests.uid('kid2') and assessment_id = '30000000-0000-4000-8000-000000000081'),
  true, 'no progress at all: locked');

insert into public.lessons (id, section_id, title, status, position) values
  ('30000000-0000-4000-8000-000000000082', tests.uid('section'), 'New lesson', 'published', 9);
-- With a ready video, so that it can be completed (adr 0078: only such lessons count).
insert into public.lesson_videos (lesson_id, duration_s, status) values
  ('30000000-0000-4000-8000-000000000082', 300, 'ready');
-- And with its other parts, so that kids see it and it counts (docs/adr/0137).
select tests.complete_lessons(array['30000000-0000-4000-8000-000000000082'::uuid]);
select results_eq(
  format($$ select lessons_done, lessons_total, locked from public.v_unit_test_progress
     where kid_id = %L and assessment_id = '30000000-0000-4000-8000-000000000081' $$, tests.uid('kid1')),
  $$ values (1, 2, true) $$,
  'a new published lesson locks it again until it is done');
insert into public.lesson_progress (kid_id, lesson_id, watched_s, watched_pct, completed_at)
values (tests.uid('kid1'), '30000000-0000-4000-8000-000000000082', 100, 95, now());
select is(
  (select locked from public.v_unit_test_progress
   where kid_id = tests.uid('kid1') and assessment_id = '30000000-0000-4000-8000-000000000081'),
  false, 'and opens when it is completed');

-- Clients -----------------------------------------------------------------------------------------
select tests.authenticate_kid(tests.uid('kid1'));
select results_eq(
  format($$ select lessons_done, lessons_total, locked from public.kid_unit_test_progress(%L) $$, tests.uid('kid1')),
  $$ values (2, 2, false) $$, 'the kid reads their own lock state');
select is((select count(*) from public.v_unit_test_progress where kid_id <> auth.uid()), 0::bigint,
  'and no other kid''s rows');
select tests.authenticate_as(tests.uid('parent1'));
select results_eq(
  format($$ select lessons_done, lessons_total, locked from public.kid_unit_test_progress(%L) $$, tests.uid('kid2')),
  $$ values (0, 2, true) $$, 'the parent reads their kid''s lock state');
select tests.authenticate_as(tests.uid('teacher1'));
select is((select locked from public.kid_unit_test_progress(tests.uid('kid1'))), false,
  'the kid''s teacher reads it');
select tests.authenticate_as(tests.uid('parent2'));
select throws_ok(format($$ select * from public.kid_unit_test_progress(%L) $$, tests.uid('kid1')),
  '42501', null, 'another family cannot');
select is((select count(*) from public.v_unit_test_progress where kid_id = tests.uid('kid1')), 0::bigint,
  'nor through the view');
select tests.authenticate_kid(tests.uid('kid3'));
select is((select count(*) from public.v_unit_test_progress where kid_id = tests.uid('kid1')), 0::bigint,
  'nor another kid');

select * from finish();
rollback;
