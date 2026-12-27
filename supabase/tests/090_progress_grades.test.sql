-- W13: progress and grades views and functions. The numbers, then who may read them.
begin;
create extension if not exists pgtap with schema extensions;

select plan(53);

select tests.make_world();

-- Extra fixtures (as postgres): a second live lesson, and kid1's tries that must and must not count.
-- kid1 already has a submitted exam at 8/10 (attempt1) and lesson1 completed at 98%.
insert into public.lessons (id, section_id, title, status, position) values
  ('21300000-0000-4000-8000-000000000001', tests.uid('section'), 'Second live lesson', 'published', 2);
-- It has a ready video, so it can be completed and counts in the totals (W35).
insert into public.lesson_videos (lesson_id, mux_playback_id, duration_s, status) values
  ('21300000-0000-4000-8000-000000000001', 'play3', 300, 'ready');
update public.lessons set position = 1 where id = tests.uid('lesson1');
insert into public.attempts (id, assessment_id, kid_id, status, started_at, deadline_at, submitted_at, score, max_score) values
  -- A late exam at full marks: expired, counts for nothing but uses an attempt.
  ('21300000-0000-4000-8000-000000000011', tests.uid('exam1'), tests.uid('kid1'), 'expired',
    now() + interval '1 minute', now() + interval '21 minutes', now() + interval '22 minutes', 10, 10),
  -- A finished quiz at 6/10: the best quiz grade.
  ('21300000-0000-4000-8000-000000000012', tests.uid('quiz1'), tests.uid('kid1'), 'submitted',
    now() - interval '2 days', null, now() - interval '2 days', 6, 10),
  -- An open quiz at 10/10 so far: does not count until it is submitted.
  ('21300000-0000-4000-8000-000000000013', tests.uid('quiz1'), tests.uid('kid1'), 'in_progress',
    now() - interval '1 day', null, null, 10, 10);

-- Kids and parents see complete lessons only (docs/adr/0137).
select tests.complete_lessons(array(select id from public.lessons));
-- Numbers (as admin, who sees everything) -------------------------------------------------------
select tests.authenticate_as(tests.uid('admin'));

select results_eq(
  $$ select lesson_id, status, watched_pct, quiz_attempts_submitted, best_quiz_pct, exam_attempts_used,
            exam_max_attempts, best_exam_pct, completed_at is not null
     from public.kid_lesson_progress(tests.uid('kid1'), p_subject => tests.uid('subject')) $$,
  $$ values
       (tests.uid('lesson1'), 'completed', 98.00::numeric(5, 2), 1, 60.00::numeric, 2, 2, 80.00::numeric, true),
       ('21300000-0000-4000-8000-000000000001'::uuid, 'not_started', 0.00::numeric(5, 2), 0, null::numeric, 0, null::integer, null::numeric, false) $$,
  'kid1 lessons: live lessons in order; expired and open attempts do not count; every exam try is used'
);
select is(
  (select count(*)::integer from public.v_lesson_progress where kid_id = tests.uid('kid1') and lesson_id = tests.uid('lesson2')),
  0, 'a draft lesson is not in progress'
);
select results_eq(
  $$ select status, watched_pct, best_exam_pct from public.kid_lesson_progress(tests.uid('kid3')) where lesson_id = tests.uid('lesson1') $$,
  $$ values ('in_progress', 50.00::numeric(5, 2), 50.00::numeric) $$,
  'kid3 lesson1: half watched, exam at 50%, not completed'
);
select results_eq(
  $$ select lessons_total, lessons_completed, completed_pct, avg_best_exam_pct, subject_id, section_title
     from public.kid_section_progress(tests.uid('kid1'), p_subject => tests.uid('subject')) $$,
  $$ values (2::bigint, 1::bigint, 50.00::numeric, null::numeric, tests.uid('subject'), 'Test section') $$,
  'kid1 section: 1 of 2 live lessons; no chapter exam taken, so no exam grade (W192)'
);
select results_eq(
  $$ select lessons_total, lessons_completed, completed_pct, avg_best_exam_pct from public.kid_section_progress(tests.uid('kid2'), p_subject => tests.uid('subject')) $$,
  $$ values (2::bigint, 0::bigint, 0.00::numeric, null::numeric) $$,
  'kid2 section: nothing done yet'
);
select results_eq(
  $$ select subject_id, subject_title, lessons_total, lessons_completed, completed_pct, avg_best_exam_pct
     from public.kid_subject_progress(tests.uid('kid1')) where subject_id = tests.uid('subject') $$,
  $$ values (tests.uid('subject'), 'Test subject', 2::bigint, 1::bigint, 50.00::numeric, null::numeric) $$,
  'kid1 subject: 1 of 2; no chapter exam taken, so no exam grade (W192)'
);
select is(
  (select last_activity_at from public.kid_subject_progress(tests.uid('kid1')) where subject_id = tests.uid('subject')),
  now() + interval '22 minutes', 'last activity is the latest attempt or progress time'
);
select results_eq(
  $$ select best_quiz_pct, best_exam_pct from public.v_lesson_grades where kid_id = tests.uid('kid1') and lesson_id = tests.uid('lesson1') $$,
  $$ values (60.00::numeric, 80.00::numeric) $$,
  'v_lesson_grades: only submitted attempts count'
);

-- History.
select results_eq(
  $$ select attempt_id, kind, status, attempt_number, percent, counts_for_grade
     from public.kid_attempt_history(tests.uid('kid1')) $$,
  $$ values
       ('21300000-0000-4000-8000-000000000011'::uuid, 'exam'::public.assessment_kind, 'expired'::public.attempt_status, 2, 100.00::numeric, false),
       (tests.uid('attempt1'), 'exam'::public.assessment_kind, 'submitted'::public.attempt_status, 1, 80.00::numeric, true),
       ('21300000-0000-4000-8000-000000000013'::uuid, 'quiz'::public.assessment_kind, 'in_progress'::public.attempt_status, 2, 100.00::numeric, false),
       ('21300000-0000-4000-8000-000000000012'::uuid, 'quiz'::public.assessment_kind, 'submitted'::public.attempt_status, 1, 60.00::numeric, true) $$,
  'history: newest first, numbered per assessment, only submitted attempts count'
);
select results_eq(
  $$ select attempt_id from public.kid_attempt_history(tests.uid('kid1'), p_limit => 1, p_before => now()) $$,
  $$ values ('21300000-0000-4000-8000-000000000013'::uuid) $$,
  'history pages with p_before and p_limit'
);
select is(
  (select count(*)::integer from public.kid_attempt_history(tests.uid('kid1'), p_lesson => '21300000-0000-4000-8000-000000000001')),
  0, 'history filters by lesson'
);
select throws_ok(
  $$ select * from public.kid_attempt_history(tests.uid('kid1'), p_limit => 0) $$,
  '22023', null, 'p_limit below 1 is refused'
);
select throws_ok(
  $$ select * from public.kid_attempt_history(tests.uid('kid1'), p_limit => 201) $$,
  '22023', null, 'p_limit above 200 is refused'
);

-- Summaries. The world's exam is a lesson's own exam, which is no grade since W192: the grade is
-- the chapter exam's (adr 0112, pgTAP 236).
select results_eq(
  $$ select kid_id, lessons_total, lessons_completed, completed_pct, avg_best_exam_pct
     from public.kids_progress_summary(p_subject => tests.uid('subject'))
     where kid_id in (tests.uid('kid1'), tests.uid('kid2'), tests.uid('kid3')) order by kid_id $$,
  $$ values
       (tests.uid('kid1'), 2, 1, 50.00::numeric, null::numeric),
       (tests.uid('kid2'), 2, 0, 0.00::numeric, null::numeric),
       (tests.uid('kid3'), 2, 0, 0.00::numeric, null::numeric) $$,
  'admin summary: every active kid with their numbers in a subject'
);
select results_eq(
  $$ select kid_id from public.kids_progress_summary(tests.uid('class2')) $$,
  $$ values (tests.uid('kid3')) $$,
  'admin summary of a class: its members only'
);
select is(
  (select count(*)::integer from public.class_lesson_progress(tests.uid('class1'))),
  2, 'admin class grid: one member times two live lessons'
);

-- Kid ---------------------------------------------------------------------------------------------
select tests.authenticate_kid(tests.uid('kid1'));
select is((select count(*)::integer from public.kid_lesson_progress(tests.uid('kid1'), p_subject => tests.uid('subject'))), 2, 'kid reads their own lessons');
select is((select count(*)::integer from public.kid_attempt_history(tests.uid('kid1'))), 4, 'kid reads their own history');
select ok((select count(*) from public.kid_subject_progress(tests.uid('kid1'))) >= 1, 'kid reads their own subjects');
select throws_ok($$ select * from public.kid_lesson_progress(tests.uid('kid2')) $$, '42501', null, 'kid cannot read a sibling');
select throws_ok($$ select * from public.kid_attempt_history(tests.uid('kid3')) $$, '42501', null, 'kid cannot read another family''s history');
select results_eq('select distinct kid_id from public.v_lesson_progress', array[tests.uid('kid1')], 'kid view rows are their own');
select results_eq('select distinct kid_id from public.v_attempt_history', array[tests.uid('kid1')], 'kid history rows are their own');
select results_eq('select kid_id from public.kids_progress_summary()', array[tests.uid('kid1')], 'kid summary is themselves');
select throws_ok($$ select * from public.class_lesson_progress(tests.uid('class1')) $$, '42501', null, 'kid cannot read a class grid');

-- Parent ------------------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('parent1'));
select results_eq(
  $$ select best_exam_pct from public.kid_lesson_progress(tests.uid('kid1')) where lesson_id = tests.uid('lesson1') $$,
  $$ values (80.00::numeric) $$, 'parent reads their kid''s grade'
);
select is((select count(*)::integer from public.kid_section_progress(tests.uid('kid2'), p_subject => tests.uid('subject'))), 1, 'parent reads each of their kids');
select throws_ok($$ select * from public.kid_lesson_progress(tests.uid('kid3')) $$, '42501', null, 'parent cannot read another family''s kid');
select set_eq('select kid_id from public.kids_progress_summary()', array[tests.uid('kid1'), tests.uid('kid2')], 'parent summary: their kids');
select set_eq('select distinct kid_id from public.v_subject_progress', array[tests.uid('kid1'), tests.uid('kid2')], 'parent subject rows: their kids');
select throws_ok($$ select * from public.kids_progress_summary(tests.uid('class1')) $$, '42501', null, 'parent cannot read a class summary');

select tests.authenticate_as(tests.uid('parent2'));
select throws_ok($$ select * from public.kid_subject_progress(tests.uid('kid1')) $$, '42501', null, 'the other parent cannot read kid1');

-- Teacher -----------------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('teacher1'));
select is((select count(*)::integer from public.kid_lesson_progress(tests.uid('kid1'), p_subject => tests.uid('subject'))), 2, 'teacher reads a kid in their class');
select throws_ok($$ select * from public.kid_lesson_progress(tests.uid('kid2')) $$, '42501', null, 'teacher cannot read a kid outside their classes');
select results_eq('select kid_id from public.kids_progress_summary(tests.uid(''class1''))', array[tests.uid('kid1')], 'teacher class summary: its members');
select results_eq('select kid_id from public.kids_progress_summary()', array[tests.uid('kid1')], 'teacher summary: their kids only');
select set_eq(
  'select lesson_id from public.class_lesson_progress(tests.uid(''class1''))',
  array[tests.uid('lesson1'), '21300000-0000-4000-8000-000000000001'::uuid],
  'teacher class grid: the live lessons of the class subject'
);
select throws_ok($$ select * from public.class_lesson_progress(tests.uid('class2')) $$, '42501', null, 'teacher cannot read another teacher''s class');
select throws_ok($$ select * from public.kids_progress_summary(tests.uid('class2')) $$, '42501', null, 'teacher cannot summarise another teacher''s class');
select results_eq('select distinct kid_id from public.v_attempt_history', array[tests.uid('kid1')], 'teacher history rows: their kids only');

select tests.authenticate_as(tests.uid('teacher2'));
select throws_ok($$ select * from public.kid_attempt_history(tests.uid('kid1')) $$, '42501', null, 'another teacher cannot read kid1');

-- Editor: content, not people ---------------------------------------------------------------------
select tests.authenticate_as(tests.uid('editor'));
select throws_ok($$ select * from public.kid_lesson_progress(tests.uid('kid1')) $$, '42501', null, 'editor cannot read a kid');
select is_empty('select 1 from public.v_lesson_progress', 'editor reads no lesson progress');
select is_empty('select 1 from public.v_attempt_history', 'editor reads no history');
select is_empty('select 1 from public.kids_progress_summary()', 'editor summary is empty');

-- Weak sessions -----------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select throws_ok($$ select * from public.kid_lesson_progress(tests.uid('kid1')) $$, '42501', null, 'aal1 parent is refused');
select throws_ok($$ select * from public.kids_progress_summary() $$, '42501', null, 'aal1 parent summary is refused');
select is_empty('select 1 from public.v_subject_progress', 'aal1 parent reads no subject progress');

select tests.authenticate_as(tests.uid('admin'), 'aal1');
select throws_ok($$ select * from public.kid_attempt_history(tests.uid('kid1')) $$, '42501', null, 'aal1 admin is refused');

select tests.authenticate_kid(tests.uid('kid1'));
select tests.authenticate_as(tests.uid('kid1'), 'aal1', gen_random_uuid());
select throws_ok($$ select * from public.kid_lesson_progress(tests.uid('kid1')) $$, '42501', null, 'unregistered kid session is refused');
select is_empty('select 1 from public.v_lesson_progress', 'unregistered kid session reads no lesson progress');

-- Anonymous ---------------------------------------------------------------------------------------
select tests.authenticate_anon();
select throws_ok($$ select * from public.kid_lesson_progress(tests.uid('kid1')) $$, '42501', null, 'anon cannot call the functions');
select throws_ok('select 1 from public.v_attempt_history', '42501', null, 'anon cannot read the history view');

select * from finish();
rollback;
