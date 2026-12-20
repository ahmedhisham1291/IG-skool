-- W181 (docs/adr/0108): a lesson shown in a unit of a second book is one lesson, never a copy.
-- The world's lesson1 (home: 'Test section') is placed in a 'Learner 9' unit of the same subject.
-- kid1 completed it with one submitted exam; kid3 watched half; kid2 has nothing.
begin;
create extension if not exists pgtap with schema extensions;

select plan(37);

select tests.make_world();

update public.sections set book = 'Learner 8' where id = tests.uid('section');
insert into public.sections (id, subject_id, title, position, published, book) values
  ('21600000-0000-4000-8000-000000000001', tests.uid('subject'), 'Graphs', 110, true, 'Learner 9'),
  ('21600000-0000-4000-8000-000000000002', tests.uid('subject'), 'Fractions', 108, false, 'Learner 9'),
  ('21600000-0000-4000-8000-000000000006', tests.uid('subject'), 'Angles', 105, true, 'Learner 9');
insert into public.subjects (id, slug, title, published, school_year) values
  ('21600000-0000-4000-8000-000000000003', 'other-year', 'Other year', true, 9);
insert into public.sections (id, subject_id, title, published) values
  ('21600000-0000-4000-8000-000000000004', '21600000-0000-4000-8000-000000000003', 'Elsewhere', true);
insert into public.lesson_placements (lesson_id, section_id, position) values
  (tests.uid('lesson1'), '21600000-0000-4000-8000-000000000001', 0);

-- Rules of a placement --------------------------------------------------------------------------
select throws_ok(
  $$ insert into public.lesson_placements (lesson_id, section_id) values
     (tests.uid('lesson1'), tests.uid('section')) $$,
  '23514', null, 'a lesson is not placed in its own unit');
select throws_ok(
  $$ insert into public.lesson_placements (lesson_id, section_id) values
     (tests.uid('lesson1'), '21600000-0000-4000-8000-000000000004') $$,
  '23514', null, 'nor in a unit of another subject (another school year)');
select throws_ok(
  $$ insert into public.lesson_placements (lesson_id, section_id) values
     (tests.uid('lesson1'), '21600000-0000-4000-8000-000000000001') $$,
  '23505', null, 'nor twice in the same unit');

-- One lesson: progress, attempts and grades count once -------------------------------------------
select tests.authenticate_kid(tests.uid('kid1'));
select results_eq(
  format($$ select lesson_id, section_id, position from public.kid_lesson_placements(%L) $$, tests.uid('kid1')),
  $$ values (tests.uid('lesson1'), '21600000-0000-4000-8000-000000000001'::uuid, 0) $$,
  'the kid reads where the lesson is also shown');
select is(
  (select count(*)::integer from public.kid_lesson_progress(tests.uid('kid1')) where lesson_id = tests.uid('lesson1')),
  1, 'the lesson is one row of lesson progress, at its home unit');
select results_eq(
  format($$ select status, exam_attempts_used, best_exam_pct from public.kid_lesson_progress(%L)
     where lesson_id = %L $$, tests.uid('kid1'), tests.uid('lesson1')),
  $$ values ('completed'::text, 1, 80.00::numeric) $$,
  'its one exam attempt counts once and its grade is kept');
select results_eq(
  format($$ select section_id, lessons_total, lessons_completed, book from public.kid_section_progress(%L)
     where section_id in (%L, '21600000-0000-4000-8000-000000000001', '21600000-0000-4000-8000-000000000002')
     order by section_position $$, tests.uid('kid1'), tests.uid('section')),
  $$ values (tests.uid('section'), 1::bigint, 1::bigint, 'Learner 8'::text),
            ('21600000-0000-4000-8000-000000000001'::uuid, 1::bigint, 1::bigint, 'Learner 9'::text) $$,
  'each book''s unit counts the lesson it shows, done in both (the unpublished unit is not listed)');
select results_eq(
  format($$ select lessons_total, lessons_completed, avg_best_exam_pct from public.kid_subject_progress(%L)
     where subject_id = %L $$, tests.uid('kid1'), tests.uid('subject')),
  $$ values (1::bigint, 1::bigint, null::numeric) $$,
  'the subject counts the lesson once (its grade is the chapter exams'', none taken here, W192)');

-- Placements of units that are not published are not given -------------------------------------
select tests.clear_authentication();
insert into public.lesson_placements (lesson_id, section_id, position) values
  (tests.uid('lesson1'), '21600000-0000-4000-8000-000000000002', 0);
select tests.authenticate_kid(tests.uid('kid1'));
select is((select count(*)::integer from public.kid_lesson_placements(tests.uid('kid1'))), 1,
  'a placement in an unpublished unit is not in the outline');
select is((select count(*)::integer from public.lesson_placements), 1,
  'nor readable in the table');

-- Who sees what ----------------------------------------------------------------------------------
select throws_ok(
  $$ insert into public.lesson_placements (lesson_id, section_id) values
     (tests.uid('lesson1'), '21600000-0000-4000-8000-000000000006') $$,
  '42501', null, 'a kid cannot place a lesson');
select throws_ok(format($$ select * from public.kid_lesson_placements(%L) $$, tests.uid('kid3')),
  '42501', null, 'a kid cannot read another kid''s placements');

select tests.authenticate_as(tests.uid('parent1'));
select is((select count(*)::integer from public.kid_lesson_placements(tests.uid('kid1'))), 1,
  'the parent reads their kid''s placements');
select is((select count(*)::integer from public.kid_lesson_placements(tests.uid('kid2'))), 1,
  'also for a kid with no progress');
select throws_ok(format($$ select * from public.kid_lesson_placements(%L) $$, tests.uid('kid3')),
  '42501', null, 'not another family''s kid');
select is_empty(
  $$ delete from public.lesson_placements where lesson_id = tests.uid('lesson1') returning 1 $$,
  'a parent cannot remove a placement');

select tests.authenticate_as(tests.uid('teacher1'));
select is((select count(*)::integer from public.kid_lesson_placements(tests.uid('kid1'))), 1,
  'the teacher reads a kid of their class');
select throws_ok(format($$ select * from public.kid_lesson_placements(%L) $$, tests.uid('kid3')),
  '42501', null, 'not a kid of another class');
select results_eq(
  format($$ select count(*)::integer from public.class_lesson_progress(%L) where lesson_id = %L $$,
    tests.uid('class1'), tests.uid('lesson1')),
  $$ values (1) $$, 'the class sees the lesson once, as before');
select throws_ok(
  $$ insert into public.lesson_placements (lesson_id, section_id) values
     (tests.uid('lesson1'), '21600000-0000-4000-8000-000000000006') $$,
  '42501', null, 'a teacher cannot place a lesson');

-- Only an editor with a strong session writes placements -------------------------------------------
select tests.authenticate_as(tests.uid('editor'));
select lives_ok(
  $$ insert into public.lesson_placements (lesson_id, section_id) values
     (tests.uid('lesson1'), '21600000-0000-4000-8000-000000000006') $$,
  'an editor places a lesson');
select isnt_empty(
  $$ delete from public.lesson_placements where section_id = '21600000-0000-4000-8000-000000000006' returning 1 $$,
  'and removes the placement');
select tests.authenticate_as(tests.uid('editor'), 'aal1');
select throws_ok(
  $$ insert into public.lesson_placements (lesson_id, section_id) values
     (tests.uid('lesson1'), '21600000-0000-4000-8000-000000000006') $$,
  '42501', null, 'an editor with a weak session cannot place a lesson');
select is((select count(*)::integer from public.lesson_placements), 0,
  'nor read a placement');
select tests.authenticate_as(tests.uid('kid1'), 'aal1', gen_random_uuid());
select is((select count(*)::integer from public.lesson_placements), 0,
  'a kid session that is not the registered one reads no placement');

-- W191: a kid of another year sees this year too ------------------------------------------------
select tests.clear_authentication();
update public.profiles set school_year = 9 where id = tests.uid('kid2');
select tests.authenticate_kid(tests.uid('kid2'));
select ok((select count(*)::integer from public.lesson_placements) > 0,
  'a kid of another year reads the placements');
select ok((select count(*)::integer from public.kid_lesson_placements(tests.uid('kid2'))) > 0,
  'and finds them in the outline');
select is((select count(*)::integer from public.kid_section_progress(tests.uid('kid2'))
           where section_id = '21600000-0000-4000-8000-000000000001'), 1,
  'and the other book''s unit');
select tests.clear_authentication();
update public.profiles set school_year = 7 where id = tests.uid('kid2');

-- An end-of-unit test of the second book's unit waits for the placed lesson -----------------------
insert into public.assessments (id, kind, section_id, title, published) values
  ('21600000-0000-4000-8000-000000000005', 'exam', '21600000-0000-4000-8000-000000000001', 'Unit test', true);
select results_eq(
  $$ select kid_id, lessons_done, lessons_total, locked from public.v_unit_test_progress
     where assessment_id = '21600000-0000-4000-8000-000000000005' and kid_id in (tests.uid('kid1'), tests.uid('kid3'))
     order by lessons_done desc $$,
  $$ values (tests.uid('kid1'), 1, 1, false), (tests.uid('kid3'), 0, 1, true) $$,
  'open for the kid who completed the placed lesson, locked for the kid who did not');

-- Publishing: the placed unit follows its lesson ---------------------------------------------------
insert into public.content_sources (source_key, lesson_id, pack_hash, video_hash)
values ('year-8/01-integers/1-1-placed', tests.uid('lesson1'), repeat('a', 64), null);
select is(public.publish_content_lesson(tests.uid('lesson1')), 'published', 'the lesson is published');
select ok((select published from public.sections where id = '21600000-0000-4000-8000-000000000002'),
  'and the unpublished unit it is placed in is published with it');

-- Moving the lesson home keeps every record and drops the placement it made its home --------------
create temp table before_move as
  select (select count(*) from public.lesson_progress where lesson_id = tests.uid('lesson1')) as progress,
         (select count(*) from public.attempts a join public.assessments s on s.id = a.assessment_id
          where s.lesson_id = tests.uid('lesson1')) as attempts;
update public.lessons set section_id = '21600000-0000-4000-8000-000000000001' where id = tests.uid('lesson1');
select is((select count(*)::integer from public.lesson_placements
           where lesson_id = tests.uid('lesson1') and section_id = '21600000-0000-4000-8000-000000000001'),
  0, 'the unit that became home is no longer a placement');
select is((select count(*)::integer from public.lesson_placements where lesson_id = tests.uid('lesson1')),
  1, 'the other placement stays');
select results_eq(
  $$ select (select count(*) from public.lesson_progress where lesson_id = tests.uid('lesson1')),
            (select count(*) from public.attempts a join public.assessments s on s.id = a.assessment_id
             where s.lesson_id = tests.uid('lesson1')) $$,
  $$ select progress, attempts from before_move $$,
  'no progress and no attempt is lost by the move');
select results_eq(
  format($$ select status, best_exam_pct from public.v_lesson_progress where kid_id = %L and lesson_id = %L $$,
    tests.uid('kid1'), tests.uid('lesson1')),
  $$ values ('completed'::text, 80.00::numeric) $$,
  'completion and grade are the same after the move');

-- Deleting the unit removes only its placements ---------------------------------------------------
delete from public.sections where id = '21600000-0000-4000-8000-000000000002';
select is((select count(*)::integer from public.lesson_placements where lesson_id = tests.uid('lesson1')), 0,
  'a deleted unit takes its placements with it');
select is((select count(*)::integer from public.lessons where id = tests.uid('lesson1')), 1,
  'and not the lesson');

select * from finish();
rollback;
