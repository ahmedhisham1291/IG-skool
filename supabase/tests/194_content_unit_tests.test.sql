-- W66c (adr 0067): end-of-unit tests from content/. sync_unit_test makes or updates the unit's
-- exam in place (section_id set, no lesson) and records it in content_unit_tests in the same
-- transaction; publish_unit_test publishes it once every lesson of the section is published.
-- Both are for the service role only; content_unit_tests is reached by the service role only.
begin;
create extension if not exists pgtap with schema extensions;

select plan(20);

select tests.make_world();
create temporary table saved (name text primary key, j jsonb) on commit drop;
grant all on saved to authenticated, anon, service_role;

insert into saved values ('test1', jsonb_build_object(
  'format', 'ig-skool/unit-test', 'version', 1, 'title', 'Unit test',
  'questions', jsonb_build_array(jsonb_build_object('ref', 'own1', 'type', 'numeric',
    'stem_md', 'Own question', 'options', null, 'answer_key', jsonb_build_object('value', 7),
    'solution_md', 'Seven.', 'marks', 2, 'calculator', false, 'tags', '[]'::jsonb)),
  'items', '[]'::jsonb));
insert into saved values ('items1', jsonb_build_array(
  jsonb_build_object('question_id', tests.uid('question1')),
  jsonb_build_object('own_ref', 'own1', 'marks', 3)));

-- Who may call ------------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('editor'));
select throws_ok(format($$ select public.sync_unit_test('year-8/01-x', %L, %L, %L, %L) $$,
  tests.uid('section'), (select j from saved where name = 'test1'), (select j from saved where name = 'items1'),
  repeat('a', 64)), '42501', null, 'an editor cannot call sync_unit_test');
select throws_ok($$ select * from public.content_unit_tests $$, '42501', null,
  'an editor cannot read content_unit_tests');
select tests.authenticate_as(tests.uid('admin'));
select throws_ok(format($$ select public.publish_unit_test(%L) $$, tests.uid('exam1')), '42501', null,
  'an admin cannot call publish_unit_test');
select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok($$ select * from public.content_unit_tests $$, '42501', null,
  'a kid cannot read content_unit_tests');
select tests.clear_authentication();

-- First import -------------------------------------------------------------------------------------
set local role service_role;
insert into saved select 'first', public.sync_unit_test('year-8/01-x', '20000000-0000-4000-8000-000000000002',
  (select j from saved where name = 'test1'), (select j from saved where name = 'items1'), repeat('a', 64));
reset role;

create function pg_temp.exam() returns uuid language sql as $$
  select (j ->> 'assessment_id')::uuid from saved where name = 'first' $$;
create function pg_temp.own() returns uuid language sql as $$
  select (question_refs ->> 'own1')::uuid from public.content_unit_tests where unit_key = 'year-8/01-x' $$;

select is((select j ->> 'created' from saved where name = 'first'), 'true', 'the first import makes the exam');
select results_eq(
  $$ select kind::text, lesson_id, section_id, published, time_limit_s, max_attempts
     from public.assessments where id = pg_temp.exam() $$,
  $$ values ('exam', null::uuid, tests.uid('section'), false, 1800, 2) $$,
  'a draft section exam with the admin''s default limits');
select results_eq(
  $$ select question_id, position, marks from public.assessment_questions
     where assessment_id = pg_temp.exam() order by position $$,
  $$ values (tests.uid('question1'), 0, (select marks from public.questions where id = tests.uid('question1'))),
            (pg_temp.own(), 1, 3) $$,
  'a lesson question (same question, its own marks) and an own question, in order');
select is((select answer_key from public.question_keys where question_id = pg_temp.own()),
  '{"value": 7}'::jsonb, 'the own question''s key is in question_keys');
select is((select test_hash from public.content_unit_tests where unit_key = 'year-8/01-x'), repeat('a', 64),
  'the unit folder is recorded with its hash');

-- Publish waits for the lessons ---------------------------------------------------------------------
set local role service_role;
select is(public.publish_unit_test(pg_temp.exam()), 1, 'one lesson of the section is a draft');
reset role;
select is((select published from public.assessments where id = pg_temp.exam()), false,
  'the test waits for the draft lesson');
update public.lessons set status = 'published' where section_id = tests.uid('section');
set local role service_role;
select is(public.publish_unit_test(pg_temp.exam()), 0, 'no lesson waiting');
reset role;
select is((select published from public.assessments where id = pg_temp.exam()), true,
  'published once every lesson of the unit is');

-- An attempt, then a changed file --------------------------------------------------------------------
insert into public.attempts (id, assessment_id, kid_id, status, started_at, deadline_at, submitted_at, score, max_score)
values ('21300000-0000-4000-8000-0000000066c1', pg_temp.exam(), tests.uid('kid1'), 'submitted',
  now() - interval '1 hour', now() - interval '30 minutes', now() - interval '40 minutes', 3, 5);

update saved set j = j || '{"time_limit_s": 2400}'::jsonb where name = 'test1';
set local role service_role;
insert into saved select 'second', public.sync_unit_test('year-8/01-x', '20000000-0000-4000-8000-000000000002',
  (select j from saved where name = 'test1'),
  jsonb_build_array(jsonb_build_object('own_ref', 'own1')), repeat('b', 64));
reset role;
select is((select (j ->> 'assessment_id')::uuid from saved where name = 'second'), pg_temp.exam(),
  'a changed file updates the same exam');
select is((select j ->> 'created' from saved where name = 'second'), 'false', 'nothing new is made');
select results_eq(
  $$ select question_id, marks from public.assessment_questions where assessment_id = pg_temp.exam() $$,
  $$ values (pg_temp.own(), 2) $$,
  'the question taken out leaves the exam; the own question keeps its id, with its own marks');
select results_eq(
  $$ select published, time_limit_s from public.assessments where id = pg_temp.exam() $$,
  $$ values (true, 2400) $$, 'it stays published and takes the new time limit');
select is((select count(*) from public.attempts where id = '21300000-0000-4000-8000-0000000066c1'), 1::bigint,
  'the attempt is not touched');

-- Refusals -------------------------------------------------------------------------------------------
set local role service_role;
select throws_ok(format($$ select public.sync_unit_test('year-8/01-x', %L, %L, %L, %L) $$,
  '20000000-0000-4000-8000-000000000002', (select j from saved where name = 'test1'),
  jsonb_build_array(jsonb_build_object('own_ref', 'nope')), repeat('c', 64)),
  '22023', null, 'an item that names no question is refused');
select throws_ok(format($$ select public.sync_unit_test('year-8/01-x', %L, %L, %L, %L) $$,
  '20000000-0000-4000-8000-0000000000ff', (select j from saved where name = 'test1'),
  jsonb_build_array(jsonb_build_object('own_ref', 'own1')), repeat('c', 64)),
  '23514', null, 'the recorded exam is not moved to another section');
reset role;

select * from finish();
rollback;
