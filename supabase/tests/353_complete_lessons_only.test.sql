-- W353 (docs/adr/0137, 0202): kids and parents see a lesson only when it has notes, a quiz and a
-- lab (a recap item needs a video and no quiz), a chapter only when it holds such a lesson, and a chapter's exam
-- only when every lesson of it is complete. Editors and admins see everything, nothing is deleted,
-- an open attempt can be finished, and the switch brings the old behaviour back.
begin;
create extension if not exists pgtap with schema extensions;

select plan(65);

select tests.make_world();

-- lesson1 (complete, with progress of kid1) is in 'section' beside the draft lesson2. A second
-- chapter holds a complete lesson A, a recap R and an exam; a third holds one lesson with no part.
create function pg_temp.id(n integer) returns uuid language sql immutable
  as $$ select ('35300000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid $$;
insert into public.sections (id, subject_id, title, published, position) values
  (pg_temp.id(1), tests.uid('subject'), 'Two lessons', true, 2),
  (pg_temp.id(2), tests.uid('subject'), 'Empty shells', true, 3);
insert into public.lessons (id, section_id, title, status, position, kind) values
  (pg_temp.id(11), pg_temp.id(1), 'A', 'published', 1, 'lesson'),
  (pg_temp.id(12), pg_temp.id(1), 'Recap: A', 'published', 3, 'recap'),
  (pg_temp.id(21), pg_temp.id(2), 'Shell', 'published', 1, 'lesson');
select tests.complete_lessons(array[pg_temp.id(11)]);
insert into public.assessments (id, kind, section_id, title, published) values
  (pg_temp.id(31), 'exam', pg_temp.id(1), 'Chapter exam', true),
  (pg_temp.id(32), 'exam', pg_temp.id(2), 'Exam of shells', true);

-- What one caller sees of a lesson: the row, its video, its quiz, its progress row.
create function pg_temp.seen(p_lesson uuid) returns text language sql as $$
  select concat_ws('/',
    (select count(*) from public.lessons where id = p_lesson),
    (select count(*) from public.lesson_videos where lesson_id = p_lesson),
    (select count(*) from public.assessments where lesson_id = p_lesson and kind = 'quiz'),
    (select count(*) from public.v_lesson_progress where lesson_id = p_lesson and kid_id = tests.uid('kid1'))) $$;
-- The same for kid1, their parent, an editor and an admin.
create function pg_temp.seen_by_all(p_lesson uuid) returns text[] language plpgsql as $$
declare v text[];
begin
  perform tests.authenticate_kid(tests.uid('kid1'));
  v := array['kid ' || pg_temp.seen(p_lesson)];
  perform tests.authenticate_as(tests.uid('parent1'));
  v := v || ('parent ' || pg_temp.seen(p_lesson));
  perform tests.authenticate_as(tests.uid('editor'));
  v := v || ('editor ' || (select count(*) from public.lessons where id = p_lesson));
  perform tests.authenticate_as(tests.uid('admin'));
  v := v || ('admin ' || (select count(*) from public.lessons where id = p_lesson));
  perform tests.clear_authentication();
  return v;
end $$;
-- The server's answer for kid1, parent1, the editor and the admin.
create function pg_temp.open_to(p_lesson uuid) returns boolean[] language sql as $$
  select array[public.can_access_lesson(tests.uid('kid1'), p_lesson),
    public.can_access_lesson(tests.uid('parent1'), p_lesson),
    public.can_access_lesson(tests.uid('editor'), p_lesson),
    public.can_access_lesson(tests.uid('admin'), p_lesson)] $$;

-- The switch --------------------------------------------------------------------------------------
select is((select value from public.app_settings where key = 'feature.complete_lessons_only'), 'true'::jsonb,
  'the migration switches the rule on');
delete from public.app_settings where key = 'feature.complete_lessons_only';
select ok(public.complete_lessons_only(), 'a missing row reads as on');
insert into public.app_settings (key, value, is_public) values ('feature.complete_lessons_only', 'true', true);

-- A complete lesson -------------------------------------------------------------------------------
select is(public.lesson_missing_parts(tests.uid('lesson1')), '{}'::text[], 'nothing is missing');
select is(pg_temp.seen_by_all(tests.uid('lesson1')), array['kid 1/1/1/1', 'parent 1/1/1/1', 'editor 1', 'admin 1'],
  'a complete lesson: everybody sees it, with its video, quiz and progress');
select is(pg_temp.open_to(tests.uid('lesson1')), array[true, true, true, true], 'and may open it');
select is(public.lesson_missing_parts(gen_random_uuid()), null, 'an unknown lesson has no answer');
select ok(not public.lesson_is_complete(gen_random_uuid()), 'and is not complete');
select ok(not public.lesson_is_complete(tests.uid('lesson2')), 'nor is a draft');

-- Each missing part hides it ----------------------------------------------------------------------
savepoint parts;
update public.lesson_videos set status = 'uploading' where lesson_id = tests.uid('lesson1');
select is(public.lesson_missing_parts(tests.uid('lesson1')), '{}'::text[], 'no ready video: nothing that keeps it closed (docs/adr/0202)');
select is(pg_temp.seen_by_all(tests.uid('lesson1')), array['kid 1/1/1/1', 'parent 1/1/1/1', 'editor 1', 'admin 1'],
  'no ready video: the kid and the parent see the lesson');
select is(pg_temp.open_to(tests.uid('lesson1')), array[true, true, true, true], 'and may open it');
delete from public.lesson_videos where lesson_id = tests.uid('lesson1');
select is(pg_temp.open_to(tests.uid('lesson1')), array[true, true, true, true], 'nor does it need a video row');
select tests.authenticate_kid(tests.uid('kid1'));
select is((select count(*) from public.coming_soon_lessons(tests.uid('kid1')) where lesson_id = tests.uid('lesson1')), 0::bigint,
  'and it is not listed as coming soon');
select is((select completable from public.kid_lesson_progress(tests.uid('kid1')) where lesson_id = tests.uid('lesson1')), true,
  'it counts: its quiz completes it');
select tests.clear_authentication();
rollback to savepoint parts;
update public.lesson_videos set duration_s = null where lesson_id = tests.uid('lesson1');
select is(public.lesson_missing_parts(tests.uid('lesson1')), '{}'::text[], 'nor a video of no length');
rollback to savepoint parts;
update public.lessons set notes_md = E' \n ' where id = tests.uid('lesson1');
select is(public.lesson_missing_parts(tests.uid('lesson1')), array['notes'], 'blank notes are no notes');
select is(pg_temp.seen_by_all(tests.uid('lesson1')), array['kid 0/0/0/0', 'parent 0/0/0/0', 'editor 1', 'admin 1'],
  'no notes: hidden from the kid and the parent only');
select is(pg_temp.open_to(tests.uid('lesson1')), array[false, false, true, true], 'and closed to them');
rollback to savepoint parts;
update public.lessons set lab_slug = null where id = tests.uid('lesson1');
select is(public.lesson_missing_parts(tests.uid('lesson1')), array['lab'], 'no lab');
select is(pg_temp.seen_by_all(tests.uid('lesson1')), array['kid 0/0/0/0', 'parent 0/0/0/0', 'editor 1', 'admin 1'],
  'no lab: hidden from the kid and the parent only');
select is(pg_temp.open_to(tests.uid('lesson1')), array[false, false, true, true], 'and closed to them');
rollback to savepoint parts;
update public.assessments set published = false where id = tests.uid('quiz1');
select is(public.lesson_missing_parts(tests.uid('lesson1')), array['quiz'], 'a draft quiz is no quiz');
select is(pg_temp.seen_by_all(tests.uid('lesson1')), array['kid 0/0/0/0', 'parent 0/0/0/0', 'editor 1', 'admin 1'],
  'no quiz: hidden from the kid and the parent only');
select is(pg_temp.open_to(tests.uid('lesson1')), array[false, false, true, true], 'and closed to them');
rollback to savepoint parts;
delete from public.assessment_questions where assessment_id = tests.uid('quiz1');
select is(public.lesson_missing_parts(tests.uid('lesson1')), array['quiz'], 'a quiz without a question is no quiz');
rollback to savepoint parts;
select is(public.lesson_missing_parts(pg_temp.id(21)), array['notes', 'quiz', 'lab'], 'a shell misses all three');

-- What hangs on a hidden lesson, and what is kept ----------------------------------------------------
update public.lessons set lab_slug = null where id = tests.uid('lesson1');
insert into public.notifications (user_id, kind, title, data) values
  (tests.uid('kid1'), 'lesson_published', 'New lesson', jsonb_build_object('lesson_id', tests.uid('lesson1')));
select ok(not public.attachment_may_read(tests.uid('kid1'), tests.uid('lesson1'), null, null, tests.uid('editor')),
  'the kid cannot open a file of a hidden lesson');
select is((select count(*) from public.notification_audience('lesson_published', tests.uid('lesson1'))), 0::bigint,
  'a hidden lesson is announced to nobody');
select is(public.save_watch(tests.uid('kid1'), tests.uid('lesson1'), '[[0, 10]]', 10, 2, 60) ->> 'outcome', 'forbidden',
  'nor is watching it saved');
select tests.authenticate_kid(tests.uid('kid1'));
select is((select count(*) from public.my_notifications() where kind = 'lesson_published'), 0::bigint,
  'a notification that leads to it is left out');
select is((select count(*) from public.kid_attempt_history(tests.uid('kid1'))), 0::bigint,
  'so are the attempts at it');
select is((select lessons_total || ' of ' || lessons_completed from public.kid_subject_progress(tests.uid('kid1'))
  where subject_id = tests.uid('subject')), '1 of 0', 'the subject counts the one lesson that can be opened');
select tests.clear_authentication();
select is((select lessons_total || ' of ' || lessons_completed from public.weekly_kid_summary(
  array[tests.uid('kid1')], now() - interval '7 days', now() + interval '1 day')),
  (select count(*) || ' of 0' from public.lessons l where public.lesson_is_live(l.id) and l.kind = 'lesson'),
  'the weekly report counts the same lessons');
select is((select count(*) from public.lesson_progress where kid_id = tests.uid('kid1') and lesson_id = tests.uid('lesson1')
  and completed_at is not null), 1::bigint, 'the kid''s progress is kept');
select is((select score from public.attempts where id = tests.uid('attempt1')), 8::numeric, 'and their attempt with its score');
update public.lessons set lab_slug = 'y7-test-lab' where id = tests.uid('lesson1');
select tests.authenticate_kid(tests.uid('kid1'));
select is((select lessons_total || ' of ' || lessons_completed from public.kid_subject_progress(tests.uid('kid1'))
  where subject_id = tests.uid('subject')), '2 of 1', 'once the lesson is complete again, its completion is back');
select is((select count(*) from public.kid_attempt_history(tests.uid('kid1'))), 1::bigint, 'and so is the attempt');
select tests.clear_authentication();

-- Recap items -------------------------------------------------------------------------------------
select is(public.lesson_missing_parts(pg_temp.id(12)), array['video', 'notes', 'lab'], 'a recap item never misses a quiz');
select is(pg_temp.open_to(pg_temp.id(12)), array[false, false, true, true], 'an incomplete recap item is hidden');
update public.lessons set notes_md = 'Notes', lab_slug = 'y7-test-lab' where id = pg_temp.id(12);
insert into public.lesson_videos (lesson_id, duration_s, status) values (pg_temp.id(12), 300, 'ready');
select is(pg_temp.open_to(pg_temp.id(12)), array[true, true, true, true], 'with a video, notes and a lab it is shown');

-- Chapters and their exams -------------------------------------------------------------------------
create function pg_temp.chapters() returns text language sql as $$
  select (select string_agg(title, ', ' order by position) from public.sections where subject_id = tests.uid('subject'))
    || ' | ' || coalesce((select string_agg(title, ', ' order by title) from public.assessments
      where section_id in (pg_temp.id(1), pg_temp.id(2))), 'no exam') $$;
create function pg_temp.exam_open(p_user text, p_section uuid) returns boolean language sql as $$
  select public.can_access_section(tests.uid(p_user), p_section) $$;
select tests.authenticate_kid(tests.uid('kid1'));
select is(pg_temp.chapters(), 'Test section, Two lessons, Empty shells | Chapter exam',
  'the kid sees every chapter with a lesson (docs/adr/0182), and the exam of the chapter that is whole');
select set_eq(format($$ select section_title from public.kid_section_progress(%L) where subject_id = %L $$,
  tests.uid('kid1'), tests.uid('subject')), array['Test section', 'Two lessons', 'Empty shells'], 'the outline agrees');
select is((select count(*) from public.kid_unit_test_progress(tests.uid('kid1'))), 1::bigint, 'and the list of exams');
select tests.authenticate_as(tests.uid('parent1'));
select is(pg_temp.chapters(), 'Test section, Two lessons, Empty shells | Chapter exam', 'the parent sees the same');
select tests.authenticate_as(tests.uid('editor'));
select is(pg_temp.chapters(), 'Test section, Two lessons, Empty shells | Chapter exam, Exam of shells', 'an editor sees all');
select tests.authenticate_as(tests.uid('admin'));
select is(pg_temp.chapters(), 'Test section, Two lessons, Empty shells | Chapter exam, Exam of shells', 'so does an admin');
select tests.clear_authentication();
select is(array[pg_temp.exam_open('kid1', pg_temp.id(1)), pg_temp.exam_open('kid1', pg_temp.id(2)),
  pg_temp.exam_open('admin', pg_temp.id(2))], array[true, false, true], 'can_access_section agrees');

-- kid1 has begun the exam, handed in an earlier try, and has a quiz open; then a new lesson
-- without a lab joins the chapter and lesson A loses its lab.
insert into public.attempts (id, assessment_id, kid_id, status, started_at, submitted_at, score, max_score) values
  (pg_temp.id(41), pg_temp.id(31), tests.uid('kid1'), 'submitted', now() - interval '2 hours', now() - interval '1 hour', 6, 10),
  (pg_temp.id(42), pg_temp.id(31), tests.uid('kid1'), 'in_progress', now(), null, null, 10);
insert into public.attempts (id, assessment_id, kid_id, status, max_score)
select pg_temp.id(43), a.id, tests.uid('kid1'), 'in_progress', 1
from public.assessments a where a.lesson_id = pg_temp.id(11) and a.kind = 'quiz';
select is((select best_pct from public.chapter_exam_bests(array[tests.uid('kid1')])), 60.00, 'the chapter has a grade');
insert into public.lessons (id, section_id, title, status, position) values
  (pg_temp.id(13), pg_temp.id(1), 'B', 'published', 2);
select is(array[pg_temp.exam_open('kid1', pg_temp.id(1)), public.section_is_live(pg_temp.id(1))], array[false, true],
  'one incomplete lesson closes the exam; the chapter stays');
select is_empty($$ select 1 from public.chapter_exam_bests(array[tests.uid('kid1')]) $$, 'its grade waits with it');
select tests.authenticate_kid(tests.uid('kid1'));
select is(pg_temp.chapters(), 'Test section, Two lessons, Empty shells | Chapter exam',
  'the kid still sees the exam they have open (355)');
select tests.authenticate_as(tests.uid('parent1'));
select is(pg_temp.chapters(), 'Test section, Two lessons, Empty shells | no exam', 'the parent sees no exam then');
select tests.clear_authentication();
update public.lessons set lab_slug = null where id = pg_temp.id(11);

-- An open attempt may be finished; nothing else opens because of it ----------------------------------
create function pg_temp.finish(p_user text, n integer) returns boolean language sql as $$
  select public.can_finish_attempt(tests.uid(p_user), pg_temp.id(n)) $$;
select is(array[pg_temp.finish('kid1', 42), pg_temp.finish('kid1', 43)], array[true, true],
  'the exam and the quiz the kid had open may be finished');
select is(array[pg_temp.finish('kid2', 42), pg_temp.finish('kid3', 43), pg_temp.finish('parent1', 43),
  pg_temp.finish('admin', 43)], array[false, false, false, false], 'by nobody else: not a sibling, another family, a parent or an admin');
select is((public.score_attempt(pg_temp.id(42), 'submitted', now())).status, 'submitted'::public.attempt_status,
  'the exam is handed in');
update public.app_settings set value = 'false' where key = 'free_period';
select ok(not pg_temp.finish('kid1', 43), 'ended access still stops a quiz');
update public.app_settings set value = 'true' where key = 'free_period';
update public.lessons set status = 'draft' where id = pg_temp.id(11);
select ok(not pg_temp.finish('kid1', 43), 'and so does a lesson taken off');
update public.lessons set status = 'published' where id = pg_temp.id(11);

select tests.complete_lessons(array[pg_temp.id(11), pg_temp.id(13)]);
select is(pg_temp.exam_open('kid1', pg_temp.id(1)), true, 'with every lesson complete the exam is back');
select is((select count(*) from public.chapter_exam_bests(array[tests.uid('kid1')])), 1::bigint, 'and so is the grade');

-- Who may ask ---------------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('admin'));
select is((select array_agg(public.missing_parts(l) order by l.position) from public.lessons l where l.id = pg_temp.id(21)),
  array[array['notes', 'quiz', 'lab']], 'the panel reads why a lesson is hidden');
select tests.authenticate_as(tests.uid('parent2'));
select is((select count(*) from public.lessons l where public.missing_parts(l) is not null), 0::bigint, 'a parent gets no reasons');
select throws_ok(format($$ select * from public.kid_subject_progress(%L) $$, tests.uid('kid1')), '42501', null,
  'and nothing of another family''s kid');
select throws_ok(format($$ select public.can_finish_attempt(%L, %L) $$, tests.uid('kid1'), pg_temp.id(43)), '42501', null,
  'no signed-in user asks for somebody''s attempt');
select tests.authenticate_as(tests.uid('admin'), 'aal1');
select is((select count(*) from public.lessons), 0::bigint, 'a weak admin session reads no lesson');
select tests.clear_authentication();

-- Off: as before ------------------------------------------------------------------------------------
select tests.show_unfinished_lessons();
select is(array[pg_temp.open_to(pg_temp.id(21)), array[pg_temp.exam_open('kid1', pg_temp.id(2)), null, null, null]],
  array[array[true, true, true, true], array[true, null, null, null]], 'off: a shell and the exam of its chapter open again');

select * from finish();
rollback;
