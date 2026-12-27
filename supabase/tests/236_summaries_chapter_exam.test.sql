-- Review 20 Dec night (S-1, E-14, D-28, E-16; adr 0112): the summaries read the chapter exam.
-- kids_progress_summary(), weekly_kid_summary(), admin_section_usage() and admin_usage_summary()
-- give the average of a kid's best chapter exam percentages over the published sections in scope,
-- the figure of v_subject_progress; a lesson's own exam, an expired attempt and a hidden section
-- count for nothing. v_lesson_progress and lesson_progress_of_kids() tell a recap item by its kind.
-- admin_question_misses() names a chapter exam. Abuse: another family's kids, a weak session and
-- five thousand unknown ids answer no grade.
begin;
create extension if not exists pgtap with schema extensions;

select plan(34);

select tests.make_world();
-- The rules below are about lessons with parts missing: kids see those while the switch of
-- docs/adr/0137 is off (353 tests it on).
select tests.show_unfinished_lessons();

-- The world: lesson1 has a lesson exam (kid1 80, kid3 50), which is no grade. The unit
-- 'section' (book Learner 8) gets a chapter exam: kid1 3 of 4 (75) and an expired 4 of 4, kid3
-- 1 of 4 (25). A hidden unit of the same subject: kid1 4 of 4. A second subject's unit: kid1 2 of 4
-- (50), kid2 1 of 3 (33.33). A recap item in 'section'. None of these count (reviewer of #300):
-- a draft chapter exam in a published unit (kid1 0 of 4), a published unit of a hidden subject
-- (kid1 4 of 4) and a quiz attached to 'section' (kid1 4 of 4).
update public.sections set book = 'Learner 8' where id = tests.uid('section');
insert into public.subjects (id, slug, title, published, school_year, position)
values ('23600000-0000-4000-8000-000000000011', 'w236-other', 'Other subject', true, 8, 50);
insert into public.sections (id, subject_id, title, published, position) values
  ('23600000-0000-4000-8000-000000000002', tests.uid('subject'), 'Hidden unit', false, 5),
  ('23600000-0000-4000-8000-000000000012', '23600000-0000-4000-8000-000000000011', 'Other unit', true, 1),
  ('23600000-0000-4000-8000-000000000042', tests.uid('subject'), 'Draft exam unit', true, 6);
insert into public.subjects (id, slug, title, published, school_year, position)
values ('23600000-0000-4000-8000-000000000031', 'w236-hidden', 'Hidden subject', false, 9, 51);
insert into public.sections (id, subject_id, title, published, position)
values ('23600000-0000-4000-8000-000000000032', '23600000-0000-4000-8000-000000000031', 'Unit of a hidden subject', true, 1);
insert into public.lessons (id, section_id, title, status, position, kind) values
  ('23600000-0000-4000-8000-000000000021', tests.uid('section'), 'Recap: the live lesson', 'published', 9, 'recap');
insert into public.questions (id, type, stem_md, marks)
values ('23600000-0000-4000-8000-000000000101', 'numeric', 'What is $5+5$?', 4);
insert into public.question_keys (question_id, answer_key, solution_md)
values ('23600000-0000-4000-8000-000000000101', '{"value": 10}', '$10$');
insert into public.assessments (id, kind, section_id, title, published, time_limit_s, max_attempts) values
  ('23600000-0000-4000-8000-000000000001', 'exam', tests.uid('section'), 'Chapter exam', true, 2700, 2),
  ('23600000-0000-4000-8000-000000000003', 'exam', '23600000-0000-4000-8000-000000000002', 'Hidden exam', true, 2700, 2),
  ('23600000-0000-4000-8000-000000000013', 'exam', '23600000-0000-4000-8000-000000000012', 'Other exam', true, 2700, 2),
  ('23600000-0000-4000-8000-000000000043', 'exam', '23600000-0000-4000-8000-000000000042', 'Draft exam', true, 2700, 2),
  ('23600000-0000-4000-8000-000000000033', 'exam', '23600000-0000-4000-8000-000000000032', 'Exam of a hidden subject', true, 2700, 2);
insert into public.assessments (id, kind, section_id, title, published)
values ('23600000-0000-4000-8000-000000000005', 'quiz', tests.uid('section'), 'Quiz on a unit', true);
insert into public.assessment_questions (assessment_id, question_id, position, marks)
values ('23600000-0000-4000-8000-000000000001', '23600000-0000-4000-8000-000000000101', 1, 4);
insert into public.attempts (id, assessment_id, kid_id, status, started_at, submitted_at, score, max_score) values
  ('23600000-0000-4000-8000-000000000201', '23600000-0000-4000-8000-000000000001', tests.uid('kid1'), 'submitted', now() - interval '1 hour', now() - interval '30 minutes', 3, 4),
  ('23600000-0000-4000-8000-000000000202', '23600000-0000-4000-8000-000000000001', tests.uid('kid1'), 'expired', now() - interval '3 hours', null, 4, 4),
  ('23600000-0000-4000-8000-000000000203', '23600000-0000-4000-8000-000000000001', tests.uid('kid3'), 'submitted', now() - interval '1 hour', now() - interval '30 minutes', 1, 4),
  ('23600000-0000-4000-8000-000000000204', '23600000-0000-4000-8000-000000000003', tests.uid('kid1'), 'submitted', now() - interval '1 hour', now() - interval '30 minutes', 4, 4),
  ('23600000-0000-4000-8000-000000000205', '23600000-0000-4000-8000-000000000013', tests.uid('kid1'), 'submitted', now() - interval '1 hour', now() - interval '30 minutes', 2, 4),
  ('23600000-0000-4000-8000-000000000206', '23600000-0000-4000-8000-000000000013', tests.uid('kid2'), 'submitted', now() - interval '1 hour', now() - interval '30 minutes', 1, 3),
  ('23600000-0000-4000-8000-000000000207', '23600000-0000-4000-8000-000000000043', tests.uid('kid1'), 'submitted', now() - interval '1 hour', now() - interval '30 minutes', 0, 4),
  ('23600000-0000-4000-8000-000000000208', '23600000-0000-4000-8000-000000000033', tests.uid('kid1'), 'submitted', now() - interval '1 hour', now() - interval '30 minutes', 4, 4),
  ('23600000-0000-4000-8000-000000000209', '23600000-0000-4000-8000-000000000005', tests.uid('kid1'), 'submitted', now() - interval '1 hour', now() - interval '30 minutes', 4, 4);
-- The draft exam was published, attempted, and set back to draft.
update public.assessments set published = false where id = '23600000-0000-4000-8000-000000000043';
insert into public.attempt_answers (attempt_id, question_id, answer, is_correct, marks_awarded)
values ('23600000-0000-4000-8000-000000000201', '23600000-0000-4000-8000-000000000101', '"9"', false, 0);

create function pg_temp.grades(p_sql text) returns text[] language plpgsql as $$
declare v text[];
begin
  execute format('select array_agg((kid_id, avg_best_exam_pct)::text order by kid_id) from (%s) x', p_sql) into v;
  return v;
end;
$$;

-- kids_progress_summary(), as each caller --------------------------------------------------------
select tests.authenticate_as(tests.uid('parent1'));
select is(pg_temp.grades('select * from public.kids_progress_summary()'),
  array[format('(%s,62.50)', tests.uid('kid1')), format('(%s,33.33)', tests.uid('kid2'))],
  'a parent: every subject''s chapters, (75 + 50) / 2, and 1 of 3 kept at two places');
select is(pg_temp.grades(format('select * from public.kids_progress_summary(null, %L)', tests.uid('subject'))),
  array[format('(%s,75.00)', tests.uid('kid1')), format('(%s,)', tests.uid('kid2'))],
  'a parent, one subject: its chapters only (not the hidden unit, not the lesson exam, not the expired attempt)');
select is(
  (select avg_best_exam_pct from public.kids_progress_summary(null, tests.uid('subject')) where kid_id = tests.uid('kid1')),
  (select avg_best_exam_pct from public.kid_subject_progress(tests.uid('kid1')) where subject_id = tests.uid('subject')),
  'the same figure as v_subject_progress');
select tests.authenticate_as(tests.uid('teacher1'));
select is(pg_temp.grades(format('select * from public.kids_progress_summary(%L)', tests.uid('class1'))),
  array[format('(%s,75.00)', tests.uid('kid1'))], 'a teacher: the class subject''s chapter grade');
select tests.authenticate_as(tests.uid('admin'));
select is(pg_temp.grades(format('select * from public.kids_progress_summary(null, %L) where kid_id::text like ''10000000-%%''', tests.uid('subject'))),
  array[format('(%s,75.00)', tests.uid('kid1')), format('(%s,)', tests.uid('kid2')), format('(%s,25.00)', tests.uid('kid3'))],
  'an admin: every kid''s chapter grade in the subject');
select tests.authenticate_kid(tests.uid('kid1'));
select is(pg_temp.grades('select * from public.kids_progress_summary()'),
  array[format('(%s,62.50)', tests.uid('kid1'))], 'a kid: their own grade');
select tests.authenticate_as(tests.uid('parent2'));
select is(pg_temp.grades('select * from public.kids_progress_summary()'),
  array[format('(%s,25.00)', tests.uid('kid3'))], 'another family: their own kid only');
select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select throws_ok($$ select * from public.kids_progress_summary() $$, '42501', null, 'a weak session is refused');

-- The helpers: the caller's policies decide ---------------------------------------------------------
select tests.authenticate_as(tests.uid('parent2'));
select is_empty(format('select 1 from public.chapter_grades(%L::uuid[])', array[tests.uid('kid1'), tests.uid('kid2')]),
  'another family''s kid ids give no grade');
select is_empty(format('select 1 from public.chapter_exam_bests(%L::uuid[])', array[tests.uid('kid1')]),
  'and no chapter exam best');
select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select is_empty(format('select 1 from public.chapter_grades(%L::uuid[])', array[tests.uid('kid1')]),
  'a weak session gets no grade');
select tests.authenticate_as(tests.uid('parent1'));
select results_eq(
  format('select kid_id, grade_pct from public.chapter_grades(array(select gen_random_uuid() from generate_series(1, 5000)) || %L::uuid[])',
    array[tests.uid('kid1'), tests.uid('kid3')]),
  format('values (%L::uuid, 62.50::numeric)', tests.uid('kid1')),
  'five thousand unknown ids and another family''s kid beside one''s own: one''s own grade only');
select tests.clear_authentication();
select results_eq(
  format($$ select section_id, best_pct from public.chapter_exam_bests(%L::uuid[]) order by best_pct, section_id $$, array[tests.uid('kid1')]),
  $$ values ('23600000-0000-4000-8000-000000000012'::uuid, 50.00::numeric),
            ('20000000-0000-4000-8000-000000000002'::uuid, 75.00::numeric),
            ('23600000-0000-4000-8000-000000000002'::uuid, 100.00::numeric),
            ('23600000-0000-4000-8000-000000000032'::uuid, 100.00::numeric) $$,
  'chapter_exam_bests: each unit''s best submitted published chapter exam, hidden or not; no draft exam, no quiz');
select is(
  format('%s', (select best_pct from public.chapter_exam_bests(array[tests.uid('kid2')]))),
  '33.33', 'a best is kept at two places');
select is(public.chapter_exam_best_pct(tests.uid('kid1'), tests.uid('section')), 75.00::numeric,
  'chapter_exam_best_pct reads the same rule');
select is(public.chapter_exam_best_pct(tests.uid('kid1'), '23600000-0000-4000-8000-000000000012'), 50.00::numeric,
  'chapter_exam_best_pct answers the chapter asked');
select is(public.chapter_exam_best_pct(tests.uid('kid1'), '23600000-0000-4000-8000-000000000042'), null,
  'and nothing for a chapter whose only exam is a draft');

-- The weekly email, as the service role reads it -------------------------------------------------
set local role service_role;
select results_eq(
  $$ select kid_id, avg_grade_pct from public.weekly_kid_summary(
       array['10000000-0000-4000-8000-000000000007', '10000000-0000-4000-8000-000000000008',
             '10000000-0000-4000-8000-000000000009']::uuid[], now() - interval '7 days', now()) order by kid_id $$,
  $$ values ('10000000-0000-4000-8000-000000000007'::uuid, 62.50::numeric),
            ('10000000-0000-4000-8000-000000000008'::uuid, 33.33::numeric),
            ('10000000-0000-4000-8000-000000000009'::uuid, 25.00::numeric) $$,
  'weekly_kid_summary as the service role: the chapter grade of every published subject; no draft exam, no hidden subject, no quiz');
reset role;

-- The admin's reports -------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('admin'));
select results_eq(
  $$ select section_title, lessons_live, avg_exam_pct from public.admin_section_usage()
     where section_id in ('20000000-0000-4000-8000-000000000002', '23600000-0000-4000-8000-000000000012',
                          '23600000-0000-4000-8000-000000000042')
     order by section_title $$,
  $$ values ('Draft exam unit'::text, 0::bigint, null::numeric), ('Other unit'::text, 0::bigint, 41.7::numeric),
            ('Test section'::text, 1::bigint, 50.0::numeric) $$,
  'per unit: the average best chapter exam of its kids, (75 + 25) / 2 and (50 + 33.33) / 2; no draft exam; the recap item is no live lesson');
select is(format('%s', (select avg_exam_pct from public.admin_usage_summary())), '45.8',
  'the summary: every kid''s best on every live chapter, (75 + 25 + 50 + 33.33) / 4, at one place');
select is((select avg_best_exam_pct from public.v_subject_progress
   where kid_id = tests.uid('kid1') and subject_id = tests.uid('subject')), 75.00::numeric,
  'an admin reads v_subject_progress without the draft exam');
select is(
  (select where_used from public.admin_question_misses() where question_id = '23600000-0000-4000-8000-000000000101'),
  'Learner 8 › Test section (chapter exam)', 'a chapter exam question is used in its book''s chapter exam');
select tests.clear_authentication();
update public.sections set book = null where id = tests.uid('section');
select tests.authenticate_as(tests.uid('admin'));
select is(
  (select where_used from public.admin_question_misses() where question_id = '23600000-0000-4000-8000-000000000101'),
  'Test section (chapter exam)', 'and by its title alone when the unit has no book');
select is(
  (select where_used from public.admin_question_misses() where question_id = tests.uid('question1')),
  'Live lesson (exam)', 'a lesson''s exam keeps its name');

-- The lesson's kind ----------------------------------------------------------------------------------
select is(
  (select array_agg(attname::text order by attnum) from pg_attribute
   where attrelid = 'public.v_lesson_progress'::regclass and attnum > 0 and not attisdropped),
  array['kid_id', 'subject_id', 'subject_position', 'section_id', 'section_position', 'lesson_id',
    'lesson_title', 'lesson_position', 'watched_pct', 'last_position_s', 'quiz_attempts_submitted',
    'best_quiz_pct', 'exam_attempts_used', 'exam_max_attempts', 'best_exam_pct', 'completed_at',
    'last_activity_at', 'status', 'kind', 'completable'],
  'v_lesson_progress: every column where it was, then the kind and whether the lesson is completable (adr 0117)');
select tests.authenticate_as(tests.uid('parent1'));
select results_eq(
  format($$ select lesson_id, kind from public.kid_lesson_progress(%L, %L) order by lesson_id $$, tests.uid('kid1'), tests.uid('subject')),
  format($$ values (%L::uuid, 'lesson'::text), ('23600000-0000-4000-8000-000000000021'::uuid, 'recap'::text) $$, tests.uid('lesson1')),
  'a parent reads each row''s kind: a lesson and a recap item');
select results_eq(
  format($$ select lesson_id, kind, status from public.lesson_progress_of_kids(%L::uuid[]) order by lesson_id $$, array[tests.uid('kid1')]),
  format($$ select lesson_id, kind, status from public.v_lesson_progress where kid_id = %L order by lesson_id $$, tests.uid('kid1')),
  'lesson_progress_of_kids() answers the kind of the view');
select tests.authenticate_as(tests.uid('teacher1'));
select is(
  (select array_agg(e ->> 'kind' order by e ->> 'lesson_title')
   from public.class_progress_by_kid(tests.uid('class1')) c, jsonb_array_elements(c.lessons) e),
  array['lesson', 'recap'], 'the class grid carries the kind');
select tests.authenticate_kid(tests.uid('kid1'));
select is(
  (select kind from public.v_lesson_progress where lesson_id = '23600000-0000-4000-8000-000000000021'),
  'recap', 'a kid reads the kind of their own rows');
select tests.authenticate_as(tests.uid('parent2'));
select is_empty(
  format($$ select 1 from public.lesson_progress_of_kids(%L::uuid[]) $$, array[tests.uid('kid1')]),
  'another family reads no row of kid1');

-- Nothing else moved ------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('parent1'));
select results_eq(
  format($$ select kid_id, lessons_total, lessons_completed, completed_pct from public.kids_progress_summary(null, %L) order by kid_id $$, tests.uid('subject')),
  format($$ values (%L::uuid, 1, 1, 100.00::numeric), (%L::uuid, 1, 0, 0.00::numeric) $$, tests.uid('kid1'), tests.uid('kid2')),
  'the lesson counts still count one-topic lessons only');
select is(
  (select avg_best_exam_pct from public.kid_section_progress(tests.uid('kid1')) where section_id = tests.uid('section')),
  75.00::numeric, 'a unit still shows its chapter exam best');
select is(
  (select best_exam_pct from public.v_lesson_progress where kid_id = tests.uid('kid1') and lesson_id = tests.uid('lesson1')),
  80.00::numeric, 'and a lesson row keeps its lesson exam figure, which is no grade');
select tests.authenticate_as(tests.uid('editor'));
select throws_ok($$ select * from public.admin_section_usage() $$, '42501', null, 'an editor reads no usage report');

select * from finish();
rollback;
