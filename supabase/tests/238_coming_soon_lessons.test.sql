-- W204 (adr 0117): a coming-soon lesson (published, nothing to complete) is shown but never counts
-- against a kid: not completable, not in unit, subject or weekly totals, no lock on the chapter
-- exam, no "new lesson" notification. Abuse: anon cannot read the computed field, a kid of
-- another family gains nothing, a weak session reads no lesson, a draft stays hidden.
begin;
create extension if not exists pgtap with schema extensions;

select plan(20);

select tests.make_world();
-- The rules below are about lessons with parts missing: kids see those while the switch of
-- docs/adr/0137 is off (353 tests it on).
select tests.show_unfinished_lessons();

-- The weekly figures before the empty lessons arrive (seed content may count too).
create temporary table w204_before on commit drop as
  select lessons_total, lessons_completed from public.weekly_kid_summary(
    array[tests.uid('kid1')], now() - interval '7 days', now() + interval '1 minute');

-- lesson1 (world) has a ready video and a published quiz; kid1 completed it. Two coming-soon
-- lessons in the same unit, one with notes only; a draft coming-soon lesson.
insert into public.lessons (id, section_id, title, status, position, notes_md) values
  ('23600000-0000-4000-8000-000000000001', tests.uid('section'), 'Rounding', 'published', 2, ''),
  ('23600000-0000-4000-8000-000000000002', tests.uid('section'), 'Estimating', 'published', 3, '## Remember\nRound first.'),
  ('23600000-0000-4000-8000-000000000003', tests.uid('section'), 'Not yet', 'draft', 4, '');
insert into public.assessments (id, kind, section_id, title, published, max_attempts) values
  ('23600000-0000-4000-8000-000000000031', 'exam', tests.uid('section'), 'Chapter exam', true, 2);

-- The computed field -------------------------------------------------------------------------------
select tests.authenticate_kid(tests.uid('kid1'));
select is(
  (select jsonb_object_agg(l.title, public.completable(l)) from public.lessons l
   where l.section_id = tests.uid('section')),
  '{"Live lesson": true, "Rounding": false, "Estimating": false}'::jsonb,
  'a kid reads which live lessons have something to complete; the draft stays hidden');
select is(
  (select count(*)::integer from public.v_lesson_progress
   where kid_id = tests.uid('kid1') and section_id = tests.uid('section')),
  3, 'the coming-soon lessons are listed for the kid');

-- Counts and grades ---------------------------------------------------------------------------------
select is(
  (select array[lessons_total, lessons_completed]::bigint[] from public.kid_section_progress(tests.uid('kid1'))
   where section_id = tests.uid('section')),
  array[1, 1]::bigint[], 'the unit counts 1 of 1: an empty lesson does not lower it');
select is(
  (select completed_pct from public.kid_section_progress(tests.uid('kid1'))
   where section_id = tests.uid('section')),
  100.00::numeric, 'the unit stays complete');
select is(
  (select array[lessons_total, lessons_completed]::bigint[] from public.kid_subject_progress(tests.uid('kid1'))
   where subject_id = tests.uid('subject')),
  array[1, 1]::bigint[], 'the subject counts 1 of 1 too');
select is(
  (select locked from public.kid_unit_test_progress(tests.uid('kid1'))
   where section_id = tests.uid('section')),
  false, 'the chapter exam is not locked by empty lessons');
select is(
  (select lessons_total from public.kid_unit_test_progress(tests.uid('kid1'))
   where section_id = tests.uid('section')),
  1, 'and counts only the lesson with something in it');
select tests.clear_authentication();
select is(
  (select array[lessons_total, lessons_completed] from public.weekly_kid_summary(
     array[tests.uid('kid1')], now() - interval '7 days', now() + interval '1 minute')),
  (select array[lessons_total, lessons_completed] from w204_before),
  'the weekly report counts no empty lesson');

-- Filling a lesson makes it count ---------------------------------------------------------------
insert into public.assessments (id, kind, lesson_id, title, published) values
  ('23600000-0000-4000-8000-000000000021', 'quiz', '23600000-0000-4000-8000-000000000001', 'Quiz', true);
select ok(public.lesson_completable('23600000-0000-4000-8000-000000000001'), 'a published quiz fills it');
select tests.authenticate_kid(tests.uid('kid1'));
select is(
  (select array[lessons_total, lessons_completed]::bigint[] from public.kid_section_progress(tests.uid('kid1'))
   where section_id = tests.uid('section')),
  array[2, 1]::bigint[], 'then the unit counts it');
select is(
  (select locked from public.kid_unit_test_progress(tests.uid('kid1')) where section_id = tests.uid('section')),
  true, 'and the chapter exam waits for it');
select tests.clear_authentication();
delete from public.assessments where id = '23600000-0000-4000-8000-000000000021';

-- Notifications -----------------------------------------------------------------------------------
select is(
  (select count(*)::integer from public.notification_audience('lesson_published', '23600000-0000-4000-8000-000000000001')),
  0, 'a coming-soon lesson tells no one it is new');
select is(
  (select count(*)::integer from public.notification_audience('lesson_published', '23600000-0000-4000-8000-000000000002')),
  0, 'nor one with notes only');
select ok(
  (select count(*) from public.notification_audience('lesson_published', tests.uid('lesson1'))) > 0,
  'a lesson with something to do still does');

-- Abuse -------------------------------------------------------------------------------------------
select tests.authenticate_anon();
select throws_ok(
  $$ select public.completable(l) from public.lessons l limit 1 $$,
  '42501', null, 'anon cannot read the field');
select tests.clear_authentication();
select tests.authenticate_kid(tests.uid('kid3'));
select throws_ok(
  format($$ select * from public.kid_section_progress(%L) $$, tests.uid('kid1')),
  '42501', null, 'a kid of another family reads no counts of kid1');
select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select is((select count(*)::integer from public.lessons l where public.completable(l) is not null), 0,
  'a weak session reads no lesson and so no field');
select tests.authenticate_as(tests.uid('parent1'));
select is((select count(*)::integer from public.lessons l
  where l.section_id = tests.uid('section') and not public.completable(l)), 2,
  'a parent sees the two coming-soon lessons as such');
update public.lessons set status = 'draft' where id = '23600000-0000-4000-8000-000000000001';
select is((select status::text from public.lessons where id = '23600000-0000-4000-8000-000000000001'),
  'published', 'and cannot change one');
select tests.authenticate_as(tests.uid('editor'));
select is((select public.completable(l) from public.lessons l where l.id = '23600000-0000-4000-8000-000000000003'),
  false, 'an editor sees a draft coming-soon lesson marked too');

select * from finish();
rollback;
