-- Review 14 Dec night (adr 0074): what staff hide stays hidden through publishing runs until its
-- content changes. Unit tests: a test staff hid is not published again while its file is the one
-- last live. Lessons: a lesson published by hand and hidden before any run saw it live stays
-- hidden. Sections and subjects: the pipeline publishes one only when it has never been
-- published. And score_attempt counts score and max_score with the same (current) marks.
-- The checks of new columns come last, so that the behaviour checks run on an older database.
begin;
create extension if not exists pgtap with schema extensions;

select plan(26);

select tests.make_world();
create temporary table saved (name text primary key, j jsonb) on commit drop;
grant all on saved to authenticated, anon, service_role;

-- Marks changed while a quiz attempt is open --------------------------------------------------------
-- kid2 starts the quiz (question2, 10 marks) and answers right, kid1 wrong; then a pack sync makes
-- the question 15 marks.
insert into public.attempts (id, assessment_id, kid_id, max_score, question_ids) values
  ('19800000-0000-4000-8000-0000000000a1', tests.uid('quiz1'), tests.uid('kid2'), 10, array[tests.uid('question2')]),
  ('19800000-0000-4000-8000-0000000000a2', tests.uid('quiz1'), tests.uid('kid1'), 10, array[tests.uid('question2')]);
insert into public.attempt_answers (attempt_id, question_id, answer, is_correct, marks_awarded) values
  ('19800000-0000-4000-8000-0000000000a1', tests.uid('question2'), '{"text": "6"}', true, 10),
  ('19800000-0000-4000-8000-0000000000a2', tests.uid('question2'), '{"text": "7"}', false, 0);
update public.assessment_questions set marks = 15
where assessment_id = tests.uid('quiz1') and question_id = tests.uid('question2');
select is(
  (select (r.score, r.max_score)::text
   from public.score_attempt('19800000-0000-4000-8000-0000000000a1', 'submitted', now()) r),
  '(15.00,15.00)', 'every answer right is 100% after the marks went up');
select is(
  (select (r.score, r.max_score)::text
   from public.score_attempt('19800000-0000-4000-8000-0000000000a2', 'submitted', now()) r),
  '(0.00,15.00)', 'a wrong answer still earns nothing');
-- And down to 4 marks.
insert into public.attempts (id, assessment_id, kid_id, max_score, question_ids) values
  ('19800000-0000-4000-8000-0000000000a3', tests.uid('quiz1'), tests.uid('kid2'), 15, array[tests.uid('question2')]);
insert into public.attempt_answers (attempt_id, question_id, answer, is_correct, marks_awarded) values
  ('19800000-0000-4000-8000-0000000000a3', tests.uid('question2'), '{"text": "6"}', true, 15);
update public.assessment_questions set marks = 4
where assessment_id = tests.uid('quiz1') and question_id = tests.uid('question2');
select is(
  (select (r.score, r.max_score)::text
   from public.score_attempt('19800000-0000-4000-8000-0000000000a3', 'submitted', now()) r),
  '(4.00,4.00)', 'and 100% after the marks went down');

-- A lesson published by hand, hidden before any run saw it live ------------------------------------
insert into public.content_sources (source_key, lesson_id, pack_hash, video_hash)
values ('year-8/01-integers/1-2-by-hand', tests.uid('lesson2'), repeat('e', 64), null);
update public.lessons set status = 'published' where id = tests.uid('lesson2');
update public.lessons set status = 'draft' where id = tests.uid('lesson2');
select is(
  (select (published_pack_hash, published_video_hash)::text from public.content_sources
   where lesson_id = tests.uid('lesson2')),
  '(' || repeat('e', 64) || ',)', 'hiding a lesson records its pack and video as the published ones');
insert into saved values ('lesson2', to_jsonb(tests.uid('lesson2')));
set local role service_role;
select is(public.publish_content_lesson((select (j #>> '{}')::uuid from saved where name = 'lesson2')),
  'kept_hidden', 'a lesson published by hand and hidden stays hidden');
reset role;
select is((select status::text from public.lessons where id = tests.uid('lesson2')), 'draft',
  'it is still a draft');
update public.content_sources set pack_hash = repeat('f', 64) where lesson_id = tests.uid('lesson2');
set local role service_role;
select is(public.publish_content_lesson((select (j #>> '{}')::uuid from saved where name = 'lesson2')),
  'published', 'once its pack changes it is published');
reset role;

-- Sections and subjects --------------------------------------------------------------------------------
-- Staff hide the unit and its subject; a content merge adds a lesson to the unit.
update public.sections set published = false where id = tests.uid('section');
update public.subjects set published = false where id = tests.uid('subject');
insert into public.lessons (id, section_id, title, status, position) values
  ('19800000-0000-4000-8000-000000000003', tests.uid('section'), 'New lesson', 'draft', 9);
insert into public.content_sources (source_key, lesson_id, pack_hash, video_hash)
values ('year-8/01-integers/1-9-new', '19800000-0000-4000-8000-000000000003', repeat('1', 64), null);
set local role service_role;
select is(public.publish_content_lesson('19800000-0000-4000-8000-000000000003'), 'published',
  'the new lesson of a hidden unit is published');
reset role;
select is((select status::text from public.lessons where id = '19800000-0000-4000-8000-000000000003'),
  'published', 'inside its unit');
select is(
  (select s.published::text || '/' || su.published::text from public.sections s
   join public.subjects su on su.id = s.subject_id where s.id = tests.uid('section')),
  'false/false', 'the unit and the subject staff hid stay hidden');

-- A unit and a subject that were never published are published with their first lesson.
insert into public.subjects (id, slug, title, published) values
  ('19800000-0000-4000-8000-000000000011', 'never-live', 'Never live', false);
insert into public.sections (id, subject_id, title, published) values
  ('19800000-0000-4000-8000-000000000012', '19800000-0000-4000-8000-000000000011', 'Never live unit', false);
insert into public.lessons (id, section_id, title, status) values
  ('19800000-0000-4000-8000-000000000013', '19800000-0000-4000-8000-000000000012', 'First lesson', 'draft');
insert into public.content_sources (source_key, lesson_id, pack_hash, video_hash)
values ('year-8/02-never-live/1-1-first', '19800000-0000-4000-8000-000000000013', repeat('2', 64), null);
set local role service_role;
select is(public.publish_content_lesson('19800000-0000-4000-8000-000000000013'), 'published',
  'the first lesson of a new unit is published');
reset role;
select is(
  (select s.published::text || '/' || su.published::text from public.sections s
   join public.subjects su on su.id = s.subject_id where s.id = '19800000-0000-4000-8000-000000000012'),
  'true/true', 'with its unit and subject, which were never published');

-- Unit tests ---------------------------------------------------------------------------------------
-- A unit of its own: one published lesson, and a unit test with one own question.
insert into public.sections (id, subject_id, title, published) values
  ('19800000-0000-4000-8000-000000000001', '19800000-0000-4000-8000-000000000011', 'Unit for tests', true);
insert into public.lessons (id, section_id, title, status) values
  ('19800000-0000-4000-8000-000000000002', '19800000-0000-4000-8000-000000000001', 'Unit lesson', 'published');
create function pg_temp.sync(p_hash text) returns void language sql as $$
  insert into saved values ('sync-' || p_hash, public.sync_unit_test('year-8/09-hide',
    '19800000-0000-4000-8000-000000000001',
    jsonb_build_object('format', 'ig-skool/unit-test', 'version', 1, 'title', 'Unit test',
      'questions', jsonb_build_array(jsonb_build_object('ref', 'own1', 'type', 'numeric',
        'stem_md', 'Own question', 'options', null, 'answer_key', jsonb_build_object('value', 7),
        'solution_md', 'Seven.', 'marks', 2, 'calculator', false, 'tags', '[]'::jsonb)),
      'items', '[]'::jsonb),
    '[{"own_ref": "own1"}]'::jsonb, p_hash)) $$;
create function pg_temp.exam() returns uuid language sql as $$
  select (j ->> 'assessment_id')::uuid from saved where name = 'sync-' || repeat('a', 64) $$;
create function pg_temp.live() returns boolean language sql as $$
  select published from public.assessments where id = pg_temp.exam() $$;

set local role service_role;
select pg_temp.sync(repeat('a', 64));
select is(public.publish_unit_test(pg_temp.exam()), 0, 'no lesson of the unit waits');
reset role;
select ok(pg_temp.live(), 'a test never published is published');

update public.assessments set published = false where id = pg_temp.exam();
set local role service_role;
select is(public.publish_unit_test(pg_temp.exam()), 0, 'a hidden test: no lesson waits');
select is(public.publish_unit_test(pg_temp.exam()), 0, 'on a later run too');
reset role;
select ok(not pg_temp.live(), 'a test staff hid with an unchanged file stays hidden');

set local role service_role;
select pg_temp.sync(repeat('b', 64));
select is(public.publish_unit_test(pg_temp.exam()), 0, 'a changed file: no lesson waits');
reset role;
select ok(pg_temp.live(), 'a hidden test whose file changed is published');

-- Updated while live by a run that did not publish, then hidden.
set local role service_role;
select pg_temp.sync(repeat('c', 64));
reset role;
update public.assessments set published = false where id = pg_temp.exam();
set local role service_role;
select is(public.publish_unit_test(pg_temp.exam()), 0, 'updated while live, then hidden: no lesson waits');
reset role;
select ok(not pg_temp.live(), 'a test updated while live and then hidden stays hidden');

-- The new columns ----------------------------------------------------------------------------------
select is((select published_test_hash from public.content_unit_tests where unit_key = 'year-8/09-hide'),
  repeat('c', 64), 'hiding a unit test recorded its current hash');
select ok((select ever_published from public.sections where id = tests.uid('section')),
  'a section that staff hid has been published');
select ok((select ever_published from public.sections where id = '19800000-0000-4000-8000-000000000012'),
  'a section published by the pipeline has been published');

-- Kept by the database: an editor can neither clear nor claim it.
select tests.authenticate_as(tests.uid('editor'));
update public.sections set ever_published = false where id = tests.uid('section');
update public.subjects set ever_published = false where id = tests.uid('subject');
insert into public.sections (id, subject_id, title, published, ever_published) values
  ('19800000-0000-4000-8000-000000000021', tests.uid('subject'), 'Claimed', false, true);
select tests.clear_authentication();
select is(
  (select array_agg(ever_published order by id)::text from public.sections
   where id in (tests.uid('section'), '19800000-0000-4000-8000-000000000021')),
  '{f,t}', 'an editor cannot claim or clear a section''s past');
select ok((select ever_published from public.subjects where id = tests.uid('subject')),
  'an editor cannot clear a subject''s past');

select * from finish();
rollback;
