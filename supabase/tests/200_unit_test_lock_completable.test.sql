-- adr 0078: the unit test lock counts only the lessons that can be completed (lesson_completable,
-- as v_section_progress does), and a section has at most one published end-of-unit test.
begin;
create extension if not exists pgtap with schema extensions;

select plan(9);

select tests.make_world();
-- The rules below are about lessons with parts missing: kids see those while the switch of
-- docs/adr/0137 is off (353 tests it on).
select tests.show_unfinished_lessons();

-- The world's section holds lesson1 (published, ready video; kid1 completed it) and a draft lesson2.
-- Add the unit test and a published notes-only lesson: no ready video, a draft exam.
insert into public.assessments (id, kind, section_id, title, published) values
  ('30000000-0000-4000-8000-000000000781', 'exam', tests.uid('section'), 'Unit test', true);
insert into public.lessons (id, section_id, title, status, position) values
  ('30000000-0000-4000-8000-000000000782', tests.uid('section'), 'Notes only', 'published', 9);
insert into public.lesson_videos (lesson_id, status) values
  ('30000000-0000-4000-8000-000000000782', 'uploading');
insert into public.assessments (id, kind, lesson_id, title, published) values
  ('30000000-0000-4000-8000-000000000783', 'quiz', '30000000-0000-4000-8000-000000000782', 'Draft quiz', false);

-- A lesson that can never complete does not lock the test ---------------------------------------
select tests.authenticate_kid(tests.uid('kid1'));
select results_eq(
  format($$ select lessons_done, lessons_total, locked from public.kid_unit_test_progress(%L) $$, tests.uid('kid1')),
  $$ values (1, 1, false) $$,
  'a published lesson with no ready video and no published exam does not lock the unit test');
select tests.clear_authentication();
select is(
  (select lessons_total::integer from public.v_section_progress
   where kid_id = tests.uid('kid1') and section_id = tests.uid('section')),
  (select lessons_total from public.v_unit_test_progress
   where kid_id = tests.uid('kid1') and assessment_id = '30000000-0000-4000-8000-000000000781'),
  'the unit test counts the lessons the section header counts');

update public.assessments set published = true where id = '30000000-0000-4000-8000-000000000783';
select results_eq(
  format($$ select lessons_done, lessons_total, locked from public.v_unit_test_progress
     where kid_id = %L and assessment_id = '30000000-0000-4000-8000-000000000781' $$, tests.uid('kid1')),
  $$ values (1, 2, true) $$,
  'once the lesson has a published quiz (W192) it can complete, counts, and locks the test until done');

-- One published unit test per section -----------------------------------------------------------
select throws_ok(
  $$ insert into public.assessments (kind, section_id, title, published)
     values ('exam', tests.uid('section'), 'Second unit test', true) $$,
  '23505', null, 'a second published exam on the section is refused');
select lives_ok(
  $$ insert into public.assessments (id, kind, section_id, title, published)
     values ('30000000-0000-4000-8000-000000000784', 'exam', tests.uid('section'), 'Next unit test', false) $$,
  'a draft one may wait beside it');
select throws_ok(
  $$ update public.assessments set published = true where id = '30000000-0000-4000-8000-000000000784' $$,
  '23505', null, 'but cannot be published while the other one is');
select lives_ok(
  $$ insert into public.assessments (kind, section_id, title, published)
     values ('quiz', tests.uid('section'), 'Section quiz', true) $$,
  'a section quiz is not a unit test');

select tests.authenticate_as(tests.uid('editor'));
select throws_ok(
  $$ select public.save_assessment(
       jsonb_build_object('kind', 'exam', 'title', 'Builder unit test', 'section_id', tests.uid('section'),
         'time_limit_s', 1200, 'max_attempts', 2, 'published', true),
       '[]'::jsonb) $$,
  '23505', null, 'the builder cannot publish a second one either (the panel says unitTaken)');
select tests.clear_authentication();

update public.assessments set published = false where id = '30000000-0000-4000-8000-000000000781';
select lives_ok(
  $$ update public.assessments set published = true where id = '30000000-0000-4000-8000-000000000784' $$,
  'once the first is a draft, the other one can go live');

select * from finish();
rollback;
