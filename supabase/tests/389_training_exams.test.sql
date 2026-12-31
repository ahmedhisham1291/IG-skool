-- W510 (docs/adr/0183): a unit that holds an exam only is shown with its exam open, without any
-- lesson done, and counts in no chapter grade; each question leads to a lesson kids can see.
begin;
create extension if not exists pgtap with schema extensions;

select plan(22);

select tests.make_world();

create function pg_temp.id(n integer) returns uuid language sql immutable
  as $$ select ('38700000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid $$;
insert into public.sections (id, subject_id, title, published, position, book, exams_only)
values (pg_temp.id(1), tests.uid('subject'), 'Training 1', false, 201, 'Training', true),
  (pg_temp.id(2), tests.uid('subject'), 'Lessons', true, 7, 'Book', false);
insert into public.lessons (id, section_id, title, status, position)
values (pg_temp.id(11), pg_temp.id(2), 'Live lesson', 'published', 1),
  (pg_temp.id(12), pg_temp.id(2), 'Hidden lesson', 'published', 2);
select tests.complete_lessons(array[pg_temp.id(11)]);
insert into public.questions (id, type, stem_md) values
  (pg_temp.id(21), 'numeric', 'One'), (pg_temp.id(22), 'numeric', 'Two');
insert into public.assessments (id, kind, section_id, title, time_limit_s, max_attempts, published)
values (pg_temp.id(31), 'exam', pg_temp.id(1), 'Training 1', 2700, 2, false);
insert into public.content_unit_tests (unit_key, assessment_id, test_hash, question_refs)
values ('year-9/387-training', pg_temp.id(31), repeat('a', 64),
  jsonb_build_object('one', pg_temp.id(21), 'two', pg_temp.id(22)));

create function pg_temp.kid_sees() returns text language plpgsql as $$
declare v text;
begin
  perform tests.authenticate_kid(tests.uid('kid1'));
  select concat_ws(' | ',
    exists (select 1 from public.kid_section_progress(tests.uid('kid1')) s where s.section_id = pg_temp.id(1)),
    exists (select 1 from public.assessments a where a.id = pg_temp.id(31)),
    (select u.locked from public.kid_unit_test_progress(tests.uid('kid1')) u where u.assessment_id = pg_temp.id(31)))
  into v;
  perform tests.clear_authentication();
  return v;
end $$;

-- Publishing
select is(pg_temp.kid_sees(), 'f | f', 'a draft training exam is not shown');
select is(public.publish_unit_test(pg_temp.id(31)), 0, 'no lesson to wait for: it is published');
select ok((select a.published from public.assessments a where a.id = pg_temp.id(31)), 'the exam is published');
select ok((select s.published from public.sections s where s.id = pg_temp.id(1)), 'and its unit with it');
select ok(pg_temp.id(1) = any (public.exam_only_section_ids()), 'the unit is one of the exam units');
select ok(not pg_temp.id(2) = any (public.exam_only_section_ids()), 'a chapter with lessons is not');
select ok(public.section_is_live(pg_temp.id(1)), 'the unit is live');
select ok(public.section_exam_is_live(pg_temp.id(1)), 'and so is its exam');
select ok(pg_temp.id(1) = any (public.live_section_ids()), 'in the set form too');
select ok(pg_temp.id(1) = any (public.live_exam_section_ids()), 'and that of its exam');
select ok(not public.section_exam_is_live(pg_temp.id(2)), 'a chapter with an incomplete lesson still hides its exam');
select is(pg_temp.kid_sees(), 't | t | f', 'the kid sees the unit and the exam, not locked');

-- Staff hid the unit: publishing the same exam again leaves it hidden
update public.sections set published = false where id = pg_temp.id(1);
update public.content_unit_tests set test_hash = repeat('b', 64) where unit_key = 'year-9/387-training';
select is(public.publish_unit_test(pg_temp.id(31)), 0, 'published again after a change');
select ok(not (select s.published from public.sections s where s.id = pg_temp.id(1)), 'a unit staff hid stays hidden');
update public.sections set published = true where id = pg_temp.id(1);

-- Grades
insert into public.attempts (id, assessment_id, kid_id, status, started_at, submitted_at, score, max_score)
values (pg_temp.id(41), pg_temp.id(31), tests.uid('kid1'), 'submitted', now() - interval '1 hour', now(), 5, 10);
select is((select count(*) from public.chapter_exam_bests(array[tests.uid('kid1')]) b where b.section_id = pg_temp.id(1)),
  0::bigint, 'a training exam is in no chapter grade');

-- The lesson of each question
select lives_ok($$ select public.set_unit_test_lessons('year-9/387-training',
  jsonb_build_object('one', pg_temp.id(11), 'two', pg_temp.id(12), 'gone', pg_temp.id(11))) $$, 'the lessons are recorded');
select results_eq($$ select question_id, title from public.lessons_of_questions(array[pg_temp.id(21), pg_temp.id(22)]) $$,
  $$ values (pg_temp.id(21), 'Live lesson') $$, 'only a lesson kids can see is told');
select public.set_unit_test_lessons('year-9/387-training', '{}');
select is_empty('select 1 from public.question_lessons', 'an empty list takes them away');
select throws_ok($$ select public.set_unit_test_lessons('year-9/none', '{}') $$, 'P0002', null, 'an unknown unit test is refused');

-- Who may
select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok('select * from public.question_lessons', '42501', null, 'a kid cannot read the table');
select throws_ok($$ select public.set_unit_test_lessons('year-9/387-training', '{}') $$, '42501', null, 'nor write it');
select throws_ok($$ select * from public.lessons_of_questions(array[pg_temp.id(21)]) $$, '42501', null, 'nor ask for the lessons');
select tests.clear_authentication();

select * from finish();
rollback;
