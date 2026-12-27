-- W34 School years (adr 0033): a kid reads the content of their own school year only; parents,
-- teachers, editors and admins are not limited by year. can_access_lesson() and progress follow.
begin;
create extension if not exists pgtap with schema extensions;

select plan(27);

select tests.make_world();

-- A published Year 8 subject with a live lesson, its video and its exam.
insert into public.subjects (id, slug, title, published, school_year)
values ('30000000-0000-4000-8000-000000000081', 'year-8-maths', 'Year 8 maths', true, 8);
insert into public.sections (id, subject_id, title, published)
values ('30000000-0000-4000-8000-000000000082', '30000000-0000-4000-8000-000000000081', 'Year 8 section', true);
insert into public.lessons (id, section_id, title, status)
values ('30000000-0000-4000-8000-000000000083', '30000000-0000-4000-8000-000000000082', 'Year 8 lesson', 'published');
insert into public.lesson_videos (lesson_id, mux_playback_id, duration_s, status)
values ('30000000-0000-4000-8000-000000000083', 'play8', 600, 'ready');
insert into public.assessments (id, kind, lesson_id, title, published)
values ('30000000-0000-4000-8000-000000000084', 'exam', '30000000-0000-4000-8000-000000000083', 'Year 8 exam', true);
insert into public.assessments (id, kind, section_id, title, published)
values ('30000000-0000-4000-8000-000000000085', 'exam', '30000000-0000-4000-8000-000000000082', 'Year 8 section exam', true);

-- Columns, defaults and checks. ----------------------------------------------------------------
select has_column('public', 'profiles', 'school_year', 'profiles.school_year exists');
select has_column('public', 'subjects', 'school_year', 'subjects.school_year exists');
-- Kids and parents see complete lessons only (docs/adr/0137).
select tests.complete_lessons(array(select id from public.lessons));
select is((select school_year from public.subjects where id = tests.uid('subject')), 7::smallint,
  'a subject is Year 7 unless set');
select is((select school_year from public.profiles where id = tests.uid('kid1')), 7::smallint,
  'a kid is Year 7 unless set');
select is((select school_year from public.profiles where id = tests.uid('teacher1')), null::smallint,
  'only kids have a school year');
select throws_ok(
  format('update public.profiles set school_year = 13 where id = %L', tests.uid('kid1')),
  '23514', null, 'a school year is 7 to 12');
select throws_ok(
  format('update public.subjects set school_year = 6 where id = %L', tests.uid('subject')),
  '23514', null, 'a subject''s year is 7 to 12');

-- A Year 7 kid. ------------------------------------------------------------------------------------
select tests.authenticate_kid(tests.uid('kid1'));
select ok((select count(*) from public.subjects where school_year <> 7) > 0,
  'W191: a Year 7 kid reads the subjects of other years too');
select is((select count(*) from public.sections where id = '30000000-0000-4000-8000-000000000082'), 1::bigint,
  'W191: a Year 7 kid reads a Year 8 section');
select is((select count(*) from public.lessons where id = '30000000-0000-4000-8000-000000000083'), 1::bigint,
  'W191: a Year 7 kid reads a Year 8 lesson');
select is((select count(*) from public.lesson_videos where lesson_id = '30000000-0000-4000-8000-000000000083'), 1::bigint,
  'W191: a Year 7 kid reads a Year 8 video row');
select is((select count(*) from public.assessments where id in (
    '30000000-0000-4000-8000-000000000084', '30000000-0000-4000-8000-000000000085')), 2::bigint,
  'W191: a Year 7 kid reads Year 8 exams');
select is((select count(*) from public.lessons where id = tests.uid('lesson1')), 1::bigint,
  'a Year 7 kid still reads their own year''s lesson');
select is(
  (select count(*) from public.kid_lesson_progress(tests.uid('kid1')) where lesson_id = '30000000-0000-4000-8000-000000000083'),
  1::bigint, 'W191: a Year 8 lesson is in a Year 7 kid''s progress');
select throws_ok(
  format('update public.profiles set school_year = 8 where id = %L', tests.uid('kid1')),
  '42501', null, 'a kid cannot change their own school year');

-- Adults are not limited by year. ------------------------------------------------------------------
select tests.authenticate_as(tests.uid('parent1'));
select is((select count(*) from public.lessons where id = '30000000-0000-4000-8000-000000000083'), 1::bigint,
  'a parent reads a Year 8 lesson');
select is(
  (select lessons_total from public.kids_progress_summary(null, '30000000-0000-4000-8000-000000000081')
   where kid_id = tests.uid('kid1')) > 0, true,
  'W191: a parent''s summary counts the lessons of another year');
select throws_ok(
  format('update public.profiles set school_year = 9 where id = %L', tests.uid('kid1')),
  '42501', null, 'a parent changes the year through update-kid only');
select tests.authenticate_as(tests.uid('teacher1'));
select is((select count(*) from public.lessons where id = '30000000-0000-4000-8000-000000000083'), 1::bigint,
  'a teacher reads a Year 8 lesson');
select tests.authenticate_as(tests.uid('editor'));
select is((select count(*) from public.subjects where school_year = 8), 1::bigint,
  'an editor reads Year 8 subjects');
select tests.authenticate_as(tests.uid('admin'));
select is((select count(*) from public.assessments where id = '30000000-0000-4000-8000-000000000085'), 1::bigint,
  'an admin reads a Year 8 section exam');

-- The functions' check. ----------------------------------------------------------------------------
select tests.clear_authentication();
select ok(public.can_access_lesson(tests.uid('kid1'), '30000000-0000-4000-8000-000000000083'),
  'W191: can_access_lesson(): a lesson of another year too');
select ok(public.can_access_lesson(tests.uid('kid1'), tests.uid('lesson1')),
  'can_access_lesson(): a lesson of the kid''s year');
select ok(public.can_access_lesson(tests.uid('parent1'), '30000000-0000-4000-8000-000000000083'),
  'can_access_lesson(): adults are not limited by year');

-- A new year moves the kid to that year's content. --------------------------------------------------
update public.profiles set school_year = 8 where id = tests.uid('kid1');
select ok(public.can_access_lesson(tests.uid('kid1'), '30000000-0000-4000-8000-000000000083'),
  'can_access_lesson(): the new year''s lesson');
select tests.authenticate_kid(tests.uid('kid1'));
select is((select count(*) from public.lessons l join public.sections s on s.id = l.section_id
    join public.subjects su on su.id = s.subject_id where su.school_year <> 8) > 0, true,
  'W191: a Year 8 kid reads the lessons of other years too');
select is((select count(*) from public.lessons where id = '30000000-0000-4000-8000-000000000083'), 1::bigint,
  'a Year 8 kid reads the Year 8 lesson');

select * from finish();
rollback;
