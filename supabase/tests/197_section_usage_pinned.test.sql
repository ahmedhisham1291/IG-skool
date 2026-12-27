-- Review of 14 Dec, night (item 1): admin_section_usage() reads each table once. These figures
-- were worked out by hand from the model below and hold for the old and the new body alike.
-- Since the review of 20 Dec night (adr 0112) the exam figure is the chapter exam's and a recap
-- item is not a live lesson.
begin;
create extension if not exists pgtap with schema extensions;

select plan(4);

select tests.make_world();

-- A subject of its own: section A with two live lessons, a recap item and a draft lesson, section B
-- without lessons, section C unpublished.
insert into public.subjects (id, slug, title, published, school_year, position)
values ('30000000-0000-4000-8000-000000001970', 'usage-pinned', 'Usage pinned', true, 7, 90);
insert into public.sections (id, subject_id, title, published, position) values
  ('30000000-0000-4000-8000-0000000019a0', '30000000-0000-4000-8000-000000001970', 'Section A', true, 1),
  ('30000000-0000-4000-8000-0000000019b0', '30000000-0000-4000-8000-000000001970', 'Section B', true, 2),
  ('30000000-0000-4000-8000-0000000019c0', '30000000-0000-4000-8000-000000001970', 'Section C', false, 3);
insert into public.lessons (id, section_id, title, status, position) values
  ('30000000-0000-4000-8000-0000000019a1', '30000000-0000-4000-8000-0000000019a0', 'A1', 'published', 1),
  ('30000000-0000-4000-8000-0000000019a2', '30000000-0000-4000-8000-0000000019a0', 'A2', 'published', 2),
  ('30000000-0000-4000-8000-0000000019a3', '30000000-0000-4000-8000-0000000019a0', 'A3 draft', 'draft', 3),
  ('30000000-0000-4000-8000-0000000019c1', '30000000-0000-4000-8000-0000000019c0', 'C1', 'published', 1);
insert into public.lessons (id, section_id, title, status, position, kind) values
  ('30000000-0000-4000-8000-0000000019a4', '30000000-0000-4000-8000-0000000019a0', 'Recap: A1 and A2', 'published', 4, 'recap');

-- Exams on A1, A2 and the draft A3, a quiz on A1, and an end-of-unit test on section A (an exam
-- with no lesson): only the end-of-unit test (the chapter exam) counts.
insert into public.assessments (id, kind, lesson_id, section_id, title, published, time_limit_s, max_attempts) values
  ('30000000-0000-4000-8000-0000000019e1', 'exam', '30000000-0000-4000-8000-0000000019a1', null, 'Exam A1', true, 1800, 9),
  ('30000000-0000-4000-8000-0000000019e2', 'exam', '30000000-0000-4000-8000-0000000019a2', null, 'Exam A2', true, 1800, 9),
  ('30000000-0000-4000-8000-0000000019e3', 'exam', '30000000-0000-4000-8000-0000000019a3', null, 'Exam A3', true, 1800, 9),
  ('30000000-0000-4000-8000-0000000019e4', 'exam', null, '30000000-0000-4000-8000-0000000019a0', 'Unit test A', true, 1800, 9),
  ('30000000-0000-4000-8000-0000000019f1', 'quiz', '30000000-0000-4000-8000-0000000019a1', null, 'Quiz A1', true, null, null);

-- Kids: u1 and u2 active, u3 deactivated.
select tests.create_user('30000000-0000-4000-8000-0000000019d1', 'kid', 't_usage1', tests.uid('parent1'));
select tests.create_user('30000000-0000-4000-8000-0000000019d2', 'kid', 't_usage2', tests.uid('parent1'));
select tests.create_user('30000000-0000-4000-8000-0000000019d3', 'kid', 't_usage3', tests.uid('parent2'));
update public.profiles set deactivated_at = now() where id = '30000000-0000-4000-8000-0000000019d3';

insert into public.lesson_progress (kid_id, lesson_id, watched_s, watched_pct, completed_at) values
  ('30000000-0000-4000-8000-0000000019d1', '30000000-0000-4000-8000-0000000019a1', 600, 100, now()),
  ('30000000-0000-4000-8000-0000000019d1', '30000000-0000-4000-8000-0000000019a2', 60, 10, null),
  ('30000000-0000-4000-8000-0000000019d1', '30000000-0000-4000-8000-0000000019a3', 600, 100, now()),
  ('30000000-0000-4000-8000-0000000019d2', '30000000-0000-4000-8000-0000000019a1', 600, 100, now()),
  ('30000000-0000-4000-8000-0000000019d3', '30000000-0000-4000-8000-0000000019a1', 600, 100, now()),
  ('30000000-0000-4000-8000-0000000019d3', '30000000-0000-4000-8000-0000000019a2', 600, 100, now()),
  ('30000000-0000-4000-8000-0000000019d3', '30000000-0000-4000-8000-0000000019c1', 600, 100, now());

insert into public.attempts (assessment_id, kid_id, status, submitted_at, score, max_score) values
  -- u1: 20 on the unit test, the chapter grade; lesson exams, the draft lesson and the quiz do not count.
  ('30000000-0000-4000-8000-0000000019e1', '30000000-0000-4000-8000-0000000019d1', 'submitted', now(), 6, 10),
  ('30000000-0000-4000-8000-0000000019e1', '30000000-0000-4000-8000-0000000019d1', 'submitted', now(), 9, 10),
  ('30000000-0000-4000-8000-0000000019e2', '30000000-0000-4000-8000-0000000019d1', 'submitted', now(), 5, 10),
  ('30000000-0000-4000-8000-0000000019e3', '30000000-0000-4000-8000-0000000019d1', 'submitted', now(), 10, 10),
  ('30000000-0000-4000-8000-0000000019e4', '30000000-0000-4000-8000-0000000019d1', 'submitted', now(), 2, 10),
  ('30000000-0000-4000-8000-0000000019f1', '30000000-0000-4000-8000-0000000019d1', 'submitted', now(), 0, 10),
  -- u2: 70 on A1 (a lesson exam) and 60 on the unit test; a unit test with max_score 0 and an
  -- expired one do not count.
  ('30000000-0000-4000-8000-0000000019e1', '30000000-0000-4000-8000-0000000019d2', 'submitted', now(), 7, 10),
  ('30000000-0000-4000-8000-0000000019e4', '30000000-0000-4000-8000-0000000019d2', 'submitted', now(), 6, 10),
  ('30000000-0000-4000-8000-0000000019e4', '30000000-0000-4000-8000-0000000019d2', 'submitted', now(), 0, 0),
  ('30000000-0000-4000-8000-0000000019e4', '30000000-0000-4000-8000-0000000019d2', 'expired', null, 10, 10),
  ('30000000-0000-4000-8000-0000000019e2', '30000000-0000-4000-8000-0000000019d2', 'submitted', now(), 0, 0),
  ('30000000-0000-4000-8000-0000000019e2', '30000000-0000-4000-8000-0000000019d2', 'expired', null, 1, 10),
  -- u3 is deactivated.
  ('30000000-0000-4000-8000-0000000019e1', '30000000-0000-4000-8000-0000000019d3', 'submitted', now(), 1, 10),
  ('30000000-0000-4000-8000-0000000019e4', '30000000-0000-4000-8000-0000000019d3', 'submitted', now(), 1, 10);

-- Kids and parents see complete lessons only (docs/adr/0137).
select tests.complete_lessons(array(select id from public.lessons));
select tests.authenticate_as(tests.uid('admin'));
create temp table usage_rows as select * from public.admin_section_usage();
select tests.clear_authentication();

select results_eq(
  $$ select section_title, lessons_live, kids_started, lessons_completed, avg_exam_pct from usage_rows
     where subject_id = '30000000-0000-4000-8000-000000001970' order by section_title $$,
  $$ values ('Section A'::text, 2::bigint, 2::bigint, 2::bigint, 40.0::numeric),
            ('Section B'::text, 0::bigint, 0::bigint, 0::bigint, null::numeric) $$,
  'per section: live lessons (no recap item), active kids started, completed live lessons, average best chapter exam'
);
select results_eq(
  $$ select section_title, lessons_live, kids_started, lessons_completed, avg_exam_pct from usage_rows
     where section_id = tests.uid('section') $$,
  $$ values ('Test section'::text, 1::bigint, 2::bigint, 1::bigint, null::numeric) $$,
  'the fixture section keeps its figures; its exam is a lesson''s own, no grade'
);
select is(
  (select array_agg(section_title::text order by section_title) from usage_rows
   where subject_id = '30000000-0000-4000-8000-000000001970'),
  array['Section A', 'Section B'], 'an unpublished section is not listed'
);
select tests.authenticate_as(tests.uid('admin'));
select is(
  (select array_agg(u.section_title::text order by u.n)
   from public.admin_section_usage() with ordinality
     as u(subject_id, subject_title, section_id, section_title, a, b, c, d, n)
   where u.subject_id = '30000000-0000-4000-8000-000000001970'),
  array['Section A', 'Section B'], 'sections come in their position order'
);
select tests.clear_authentication();

select * from finish();
rollback;
