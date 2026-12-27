-- W191 (adr 0112): every kid sees every book, whatever their school year. What still holds: drafts
-- and hidden units stay hidden, a kid session must be the registered one, a kid's progress is
-- theirs and their parent's only, payments still lock a kid without access once the free period
-- ends, and a subject with no live lesson is not in a kid's outline.
begin;
create extension if not exists pgtap with schema extensions;

select plan(18);

select tests.make_world();

-- A Year 8 subject: a live lesson with its video, a draft lesson, and a live lesson in a hidden unit.
insert into public.subjects (id, slug, title, published, school_year)
values ('23100000-0000-4000-8000-000000000001', 'w191-year-8', 'Year 8 maths', true, 8);
insert into public.sections (id, subject_id, title, published, book) values
  ('23100000-0000-4000-8000-000000000002', '23100000-0000-4000-8000-000000000001', 'Integers', true, 'Learner 8'),
  ('23100000-0000-4000-8000-000000000003', '23100000-0000-4000-8000-000000000001', 'Hidden unit', false, 'Learner 9');
insert into public.lessons (id, section_id, title, status) values
  ('23100000-0000-4000-8000-000000000011', '23100000-0000-4000-8000-000000000002', 'Factors', 'published'),
  ('23100000-0000-4000-8000-000000000012', '23100000-0000-4000-8000-000000000002', 'Multiples', 'draft'),
  ('23100000-0000-4000-8000-000000000013', '23100000-0000-4000-8000-000000000003', 'Bias', 'published');
insert into public.lesson_videos (lesson_id, mux_playback_id, duration_s, status) values
  ('23100000-0000-4000-8000-000000000011', 'w191 live', 300, 'ready'),
  ('23100000-0000-4000-8000-000000000012', 'w191 draft', 300, 'ready');
-- A published Year 9 subject whose only lesson is a draft.
insert into public.subjects (id, slug, title, published, school_year)
values ('23100000-0000-4000-8000-000000000021', 'w191-year-9', 'Year 9 maths', true, 9);
insert into public.sections (id, subject_id, title, published)
values ('23100000-0000-4000-8000-000000000022', '23100000-0000-4000-8000-000000000021', 'Number', true);
insert into public.lessons (id, section_id, title, status)
values ('23100000-0000-4000-8000-000000000023', '23100000-0000-4000-8000-000000000022', 'Standard form', 'draft');
-- kid1 is in Year 7 and has watched part of the Year 8 lesson.
insert into public.lesson_progress (kid_id, lesson_id, watched_s, watched_pct, last_position_s)
values (tests.uid('kid1'), '23100000-0000-4000-8000-000000000011', 120, 40, 120);

-- Kids and parents see complete lessons only (docs/adr/0137).
select tests.complete_lessons(array(select id from public.lessons));
-- A Year 7 kid reads the Year 8 book --------------------------------------------------------------
select tests.authenticate_kid(tests.uid('kid1'));
select is((select count(*) from public.lessons where id = '23100000-0000-4000-8000-000000000011'), 1::bigint,
  'a Year 7 kid reads a live Year 8 lesson');
select is((select count(*) from public.lesson_videos where lesson_id = '23100000-0000-4000-8000-000000000011'), 1::bigint,
  'and its video row');
select is((select count(*) from public.lessons where id = '23100000-0000-4000-8000-000000000012'), 0::bigint,
  'but not a draft lesson');
select is((select count(*) from public.lesson_videos where lesson_id = '23100000-0000-4000-8000-000000000012'), 0::bigint,
  'nor a draft lesson''s video');
select is((select count(*) from public.lessons where id = '23100000-0000-4000-8000-000000000013'), 0::bigint,
  'nor a lesson of a hidden unit');
select is(
  (select array_agg(lesson_id) from public.kid_lesson_progress(tests.uid('kid1'))
   where subject_id = '23100000-0000-4000-8000-000000000001'),
  array['23100000-0000-4000-8000-000000000011'::uuid], 'the outline has the live Year 8 lesson only');
select is(
  (select watched_pct from public.kid_lesson_progress(tests.uid('kid1'))
   where lesson_id = '23100000-0000-4000-8000-000000000011'), 40.00::numeric(5,2),
  'with the kid''s own progress');
select is(
  (select count(*) from public.kid_subject_progress(tests.uid('kid1'))
   where subject_id = '23100000-0000-4000-8000-000000000001'), 1::bigint,
  'the Year 8 subject is in the outline');
select is(
  (select count(*) from public.kid_subject_progress(tests.uid('kid1'))
   where subject_id = '23100000-0000-4000-8000-000000000021'), 0::bigint,
  'a subject with no live lesson is not');
select is((select book from public.kid_section_progress(tests.uid('kid1'))
   where section_id = '23100000-0000-4000-8000-000000000002'), 'Learner 8',
  'units keep their book heading');

-- A kid session that is not the registered one gets nothing ---------------------------------------
select tests.authenticate_as(tests.uid('kid1'), 'aal1', gen_random_uuid());
select is((select count(*) from public.lessons where id = '23100000-0000-4000-8000-000000000011'), 0::bigint,
  'an unregistered kid session reads no lesson of any year');

-- A kid's progress stays theirs -------------------------------------------------------------------
select tests.authenticate_kid(tests.uid('kid3'));
select is((select count(*) from public.lesson_progress where kid_id = tests.uid('kid1')), 0::bigint,
  'a kid of another family reads none of it, though both see the lesson');
select throws_ok(format($$ select * from public.kid_lesson_progress(%L) $$, tests.uid('kid1')),
  '42501', null, 'nor through the outline');
select tests.authenticate_as(tests.uid('parent2'));
select throws_ok(format($$ select * from public.kid_lesson_progress(%L) $$, tests.uid('kid1')),
  '42501', null, 'another family''s parent cannot read it');
select tests.authenticate_as(tests.uid('parent1'));
select is(
  (select count(*) from public.kid_lesson_progress(tests.uid('kid1'))
   where lesson_id = '23100000-0000-4000-8000-000000000011'), 1::bigint,
  'the kid''s own parent can');

-- The functions' check, and payments --------------------------------------------------------------
select tests.clear_authentication();
select ok(public.can_access_lesson(tests.uid('kid1'), '23100000-0000-4000-8000-000000000011'),
  'can_access_lesson(): a Year 7 kid may open a live Year 8 lesson');
select ok(not public.can_access_lesson(tests.uid('kid1'), '23100000-0000-4000-8000-000000000012'),
  'but not a draft');
update public.app_settings set value = 'false' where key = 'free_period';
select ok(not public.can_access_lesson(tests.uid('kid1'), '23100000-0000-4000-8000-000000000011'),
  'after the free period a kid without access is locked out of every year');

select * from finish();
rollback;
