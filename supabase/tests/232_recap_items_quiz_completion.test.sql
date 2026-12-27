-- W192 (adr 0112): recap items and the lessons they cover, common mistakes, completion by the
-- quiz, and chapter exam grades. Abuse: a kid or a parent cannot write covers, a weak session reads
-- none, a cover never crosses subjects, a recap never counts.
begin;
create extension if not exists pgtap with schema extensions;

select plan(26);

select tests.make_world();
-- The rules below are about lessons with parts missing: kids see those while the switch of
-- docs/adr/0137 is off (353 tests it on).
select tests.show_unfinished_lessons();

-- lesson1 (world) is a one-topic lesson; a recap item and a second lesson in the same unit; a
-- lesson of another subject.
insert into public.lessons (id, section_id, title, status, position, kind) values
  ('23200000-0000-4000-8000-000000000001', tests.uid('section'), 'Recap: factors', 'published', 9, 'recap'),
  ('23200000-0000-4000-8000-000000000002', tests.uid('section'), 'Multiples', 'published', 2, 'lesson'),
  ('23200000-0000-4000-8000-000000000003', tests.uid('section'), 'Primes', 'published', 3, 'lesson');
insert into public.lesson_videos (lesson_id, mux_playback_id, duration_s, status)
values ('23200000-0000-4000-8000-000000000001', 'w192 recap', 300, 'ready');
insert into public.subjects (id, slug, title, published, school_year)
values ('23200000-0000-4000-8000-000000000011', 'w192-other', 'Other', true, 8);
insert into public.sections (id, subject_id, title, published)
values ('23200000-0000-4000-8000-000000000012', '23200000-0000-4000-8000-000000000011', 'Other unit', true);
insert into public.lessons (id, section_id, title, status)
values ('23200000-0000-4000-8000-000000000013', '23200000-0000-4000-8000-000000000012', 'Elsewhere', 'published');

-- Columns ----------------------------------------------------------------------------------------
select is((select kind from public.lessons where id = tests.uid('lesson1')), 'lesson', 'a lesson is a one-topic lesson unless set');
select throws_ok(format($$ update public.lessons set kind = 'review' where id = %L $$, tests.uid('lesson1')),
  '23514', null, 'kind is lesson or recap');
select is((select mistakes from public.lessons where id = tests.uid('lesson1')), '[]'::jsonb, 'no common mistakes unless written');
select lives_ok(format($$ update public.lessons set mistakes = %L where id = %L $$,
  '[{"wrong_md": "$2 + 3 \\times 4 = 20$", "why_md": "Multiply first.", "right_md": "$2 + 12 = 14$"}]', tests.uid('lesson1')),
  'a list of wrong, why and right is taken');
select throws_ok(format($$ update public.lessons set mistakes = %L where id = %L $$,
  '[{"wrong_md": "a", "why_md": "b"}]', tests.uid('lesson1')), '23514', null, 'an item needs all three parts');
select throws_ok(format($$ update public.lessons set mistakes = %L where id = %L $$,
  '[{"wrong_md": "a", "why_md": "b", "right_md": "c", "note": "d"}]', tests.uid('lesson1')), '23514', null, 'and nothing else');
select throws_ok(format($$ update public.lessons set mistakes = %L where id = %L $$,
  (select jsonb_agg(jsonb_build_object('wrong_md', 'a', 'why_md', 'b', 'right_md', 'c')) from generate_series(1, 5)),
  tests.uid('lesson1')), '23514', null, 'at most four items');
select throws_ok(format($$ update public.lessons set mistakes = %L where id = %L $$,
  jsonb_build_array(jsonb_build_object('wrong_md', repeat('x', 2001), 'why_md', 'b', 'right_md', 'c')), tests.uid('lesson1')),
  '23514', null, 'an oversized part is refused');

-- Covers -----------------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('editor'));
select lives_ok($$ insert into public.lesson_recap_covers (recap_id, lesson_id) values
  ('23200000-0000-4000-8000-000000000001', '20000000-0000-4000-8000-000000000003'),
  ('23200000-0000-4000-8000-000000000001', '23200000-0000-4000-8000-000000000002') $$,
  'an editor links a recap item to the lessons it covers');
select throws_ok($$ insert into public.lesson_recap_covers (recap_id, lesson_id) values
  ('23200000-0000-4000-8000-000000000002', '20000000-0000-4000-8000-000000000003') $$,
  '23514', null, 'a one-topic lesson is not a recap');
select throws_ok($$ insert into public.lesson_recap_covers (recap_id, lesson_id) values
  ('23200000-0000-4000-8000-000000000001', '23200000-0000-4000-8000-000000000001') $$,
  '23514', null, 'a recap does not cover a recap');
select throws_ok($$ insert into public.lesson_recap_covers (recap_id, lesson_id) values
  ('23200000-0000-4000-8000-000000000001', '23200000-0000-4000-8000-000000000013') $$,
  '23514', null, 'nor a lesson of another subject');

select tests.authenticate_kid(tests.uid('kid1'));
select is((select count(*)::integer from public.lesson_recap_covers), 2, 'a kid reads the covers of live lessons');
select throws_ok($$ insert into public.lesson_recap_covers (recap_id, lesson_id) values
  ('23200000-0000-4000-8000-000000000001', '23200000-0000-4000-8000-000000000003') $$,
  '42501', null, 'a kid cannot write one');
select tests.authenticate_as(tests.uid('parent1'));
select is((select count(*)::integer from public.lesson_recap_covers), 2, 'a parent reads them');
delete from public.lesson_recap_covers;
select is((select count(*)::integer from public.lesson_recap_covers), 2, 'but cannot delete them');
select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select is((select count(*)::integer from public.lesson_recap_covers), 0, 'a weak session reads none');
select tests.clear_authentication();
update public.lessons set status = 'draft' where id = '23200000-0000-4000-8000-000000000002';
select tests.authenticate_kid(tests.uid('kid1'));
select is((select count(*)::integer from public.lesson_recap_covers), 1, 'a cover to a draft lesson is hidden from a kid');

-- Completion and grades -------------------------------------------------------------------------
select tests.clear_authentication();
select ok(not public.lesson_completable('23200000-0000-4000-8000-000000000001'),
  'a recap item with a ready video never completes');
update public.lessons set status = 'published' where id = '23200000-0000-4000-8000-000000000002';
insert into public.assessments (id, kind, lesson_id, title, published) values
  ('23200000-0000-4000-8000-000000000021', 'exam', '23200000-0000-4000-8000-000000000002', 'Old exam', true);
select ok(not public.lesson_completable('23200000-0000-4000-8000-000000000002'),
  'a lesson exam alone no longer makes a lesson completable');
insert into public.assessments (id, kind, lesson_id, title, published) values
  ('23200000-0000-4000-8000-000000000022', 'quiz', '23200000-0000-4000-8000-000000000002', 'Quiz', true);
select ok(public.lesson_completable('23200000-0000-4000-8000-000000000002'), 'a published quiz does');

insert into public.assessments (id, kind, section_id, title, published, max_attempts) values
  ('23200000-0000-4000-8000-000000000031', 'exam', tests.uid('section'), 'Chapter exam', true, 2);
insert into public.attempts (assessment_id, kid_id, status, started_at, submitted_at, score, max_score) values
  ('23200000-0000-4000-8000-000000000031', tests.uid('kid1'), 'submitted', now() - interval '2 hours', now() - interval '1 hour', 24, 40),
  ('23200000-0000-4000-8000-000000000031', tests.uid('kid1'), 'submitted', now() - interval '30 minutes', now(), 34, 40);
select tests.authenticate_kid(tests.uid('kid1'));
select is((select avg_best_exam_pct from public.kid_section_progress(tests.uid('kid1'))
   where section_id = tests.uid('section')), 85.00::numeric, 'a unit shows the best chapter exam percentage');
select is((select avg_best_exam_pct from public.kid_subject_progress(tests.uid('kid1'))
   where subject_id = tests.uid('subject')), 85.00::numeric, 'a subject averages its chapters');
select is((select count(*)::integer from public.kid_section_progress(tests.uid('kid1'))
   where section_id = tests.uid('section') and lessons_total = 2), 1,
  'the unit counts its two one-topic lessons and not the recap');

-- Only a submitted chapter exam sets the chapter grade: not an expired attempt at full marks, not
-- an old lesson exam at full marks (review 20 Dec night, S-3).
select tests.clear_authentication();
insert into public.attempts (assessment_id, kid_id, status, started_at, deadline_at, score, max_score) values
  ('23200000-0000-4000-8000-000000000031', tests.uid('kid1'), 'expired', now() - interval '3 hours', now() - interval '2 hours', 40, 40);
select tests.authenticate_kid(tests.uid('kid1'));
select is((select avg_best_exam_pct from public.kid_section_progress(tests.uid('kid1'))
   where section_id = tests.uid('section')), 85.00::numeric, 'an expired chapter exam attempt sets no grade');
select tests.clear_authentication();
insert into public.attempts (assessment_id, kid_id, status, started_at, submitted_at, score, max_score) values
  ('23200000-0000-4000-8000-000000000021', tests.uid('kid1'), 'submitted', now() - interval '1 hour', now(), 10, 10);
select tests.authenticate_kid(tests.uid('kid1'));
select is((select avg_best_exam_pct from public.kid_subject_progress(tests.uid('kid1'))
   where subject_id = tests.uid('subject')), 85.00::numeric, 'nor does an old lesson exam at full marks');

select * from finish();
rollback;
