-- W40: a kid moved to another school year by mistake and moved back gets every attempt, grade and
-- completion back. Nothing is deleted when the year changes; the progress views show the lessons
-- of the kid's current year only (W34, adr 0030).
begin;
create extension if not exists pgtap with schema extensions;

select plan(9);

select tests.make_world();

-- kid1 has submitted exam1 (8 of 10) and completed lesson1, a Year 7 lesson.
select tests.authenticate_as(tests.uid('parent1'));
select results_eq(
  $$ select best_exam_pct, completed_at is not null, exam_attempts_used
     from public.kid_lesson_progress(tests.uid('kid1')) where lesson_id = tests.uid('lesson1') $$,
  $$ values (80.00::numeric, true, 1) $$,
  'Year 7: the parent sees the grade, the completion and the attempt');
select is(
  (select lessons_completed from public.kids_progress_summary() where kid_id = tests.uid('kid1')), 1,
  'Year 7: the summary counts the completed lesson');

-- Moved to Year 8 (update-kid writes the year with the service role).
select tests.clear_authentication();
update public.profiles set school_year = 8 where id = tests.uid('kid1');
select tests.authenticate_as(tests.uid('parent1'));
select is(
  (select count(*) from public.kid_lesson_progress(tests.uid('kid1')) where lesson_id = tests.uid('lesson1')),
  1::bigint, 'W191: after a move to Year 8 the Year 7 lesson is still in the progress');
select is(
  coalesce((select lessons_completed from public.kids_progress_summary() where kid_id = tests.uid('kid1')), 0), 1,
  'W191: after a move to Year 8 the summary still counts the completed Year 7 lesson');
select is((select count(*) from public.attempts where kid_id = tests.uid('kid1')), 1::bigint,
  'Year 8: the parent still reads the stored attempt');
select tests.clear_authentication();
select is((select count(*) from public.lesson_progress where kid_id = tests.uid('kid1')), 1::bigint,
  'Year 8: the lesson progress row is kept');

-- Moved back to Year 7.
update public.profiles set school_year = 7 where id = tests.uid('kid1');
select tests.authenticate_as(tests.uid('parent1'));
select results_eq(
  $$ select best_exam_pct, completed_at is not null, exam_attempts_used
     from public.kid_lesson_progress(tests.uid('kid1')) where lesson_id = tests.uid('lesson1') $$,
  $$ values (80.00::numeric, true, 1) $$,
  'back in Year 7: the grade, the completion and the attempt are back');
select is(
  (select lessons_completed from public.kids_progress_summary() where kid_id = tests.uid('kid1')), 1,
  'back in Year 7: the summary counts the lesson again');
select tests.clear_authentication();
select ok(public.can_access_lesson(tests.uid('kid1'), tests.uid('lesson1')),
  'back in Year 7: the kid can open the lesson again');

select * from finish();
rollback;
