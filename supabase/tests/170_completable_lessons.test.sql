-- W35: a lesson with no ready video and no published exam can never complete, so it is left
-- out of the section, subject and summary totals; it still shows in the lesson list.
begin;
create extension if not exists pgtap with schema extensions;

select plan(9);

select tests.make_world();
-- The rules below are about lessons with parts missing: kids see those while the switch of
-- docs/adr/0137 is off (353 tests it on).
select tests.show_unfinished_lessons();

-- A live notes-only lesson next to lesson1 (kid1 completed lesson1), and a draft quiz on it (W192).
insert into public.lessons (id, section_id, title, status, position) values
  ('23500000-0000-4000-8000-000000000001', tests.uid('section'), 'Notes only', 'published', 2);
insert into public.lesson_videos (lesson_id, status) values
  ('23500000-0000-4000-8000-000000000001', 'uploading');
insert into public.assessments (id, kind, lesson_id, title, published) values
  ('23500000-0000-4000-8000-000000000002', 'quiz', '23500000-0000-4000-8000-000000000001', 'Draft quiz', false);

select tests.authenticate_as(tests.uid('admin'));

select is(
  (select count(*)::integer from public.kid_lesson_progress(tests.uid('kid1'), p_subject => tests.uid('subject'))),
  2, 'the notes-only lesson still shows in the lesson list'
);
select results_eq(
  $$ select lessons_total, lessons_completed, completed_pct
     from public.kid_section_progress(tests.uid('kid1'), p_subject => tests.uid('subject')) $$,
  $$ values (1::bigint, 1::bigint, 100.00::numeric) $$,
  'section: a lesson with no ready video and no published exam is not counted, so it can reach 100%'
);
select results_eq(
  $$ select lessons_total, lessons_completed, completed_pct
     from public.kid_subject_progress(tests.uid('kid1')) where subject_id = tests.uid('subject') $$,
  $$ values (1::bigint, 1::bigint, 100.00::numeric) $$,
  'subject: the same rule'
);
select results_eq(
  $$ select lessons_total, lessons_completed, completed_pct
     from public.kids_progress_summary(p_subject => tests.uid('subject')) where kid_id = tests.uid('kid1') $$,
  $$ values (1, 1, 100.00::numeric) $$,
  'summary: the same rule'
);

-- Once the lesson gets a published quiz, it can complete and counts again (W192: the quiz, not an exam).
select tests.clear_authentication();
update public.assessments set published = true where id = '23500000-0000-4000-8000-000000000002';
select tests.authenticate_as(tests.uid('admin'));
select results_eq(
  $$ select lessons_total, lessons_completed, completed_pct
     from public.kid_section_progress(tests.uid('kid1'), p_subject => tests.uid('subject')) $$,
  $$ values (2::bigint, 1::bigint, 50.00::numeric) $$,
  'a published quiz makes the lesson count'
);

-- A ready video alone does too.
select tests.clear_authentication();
update public.assessments set published = false where id = '23500000-0000-4000-8000-000000000002';
update public.lesson_videos set status = 'ready', duration_s = 120
  where lesson_id = '23500000-0000-4000-8000-000000000001';
select tests.authenticate_as(tests.uid('admin'));
select results_eq(
  $$ select lessons_total from public.kid_subject_progress(tests.uid('kid1')) where subject_id = tests.uid('subject') $$,
  $$ values (2::bigint) $$,
  'a ready video makes the lesson count'
);
select ok(public.lesson_completable('23500000-0000-4000-8000-000000000001'), 'lesson_completable: ready video');

-- Who may call the helper.
select tests.clear_authentication();
select ok(
  not has_function_privilege('anon', 'public.lesson_completable(uuid)', 'execute'),
  'anon cannot call lesson_completable'
);
select ok(
  has_function_privilege('authenticated', 'public.lesson_completable(uuid)', 'execute'),
  'signed-in users can call lesson_completable'
);

select * from finish();
rollback;
