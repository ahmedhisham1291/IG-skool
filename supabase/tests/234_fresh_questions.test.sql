-- W198 (adr 0115): slots on assessment_questions. Packs and unit tests set them, the panel's save
-- keeps them, a slot's alternatives carry equal marks, and only editors read them. A kid reads the
-- questions drawn for their own attempts (attempts.question_ids) and nobody else's, and writes none.
begin;
create extension if not exists pgtap with schema extensions;

select plan(16);

select tests.make_world();

insert into public.questions (id, type, stem_md, marks) values
  ('71000000-0000-4000-8000-000000000001'::uuid, 'numeric', 'Pool A', 2),
  ('71000000-0000-4000-8000-000000000002'::uuid, 'numeric', 'Pool B', 2),
  ('71000000-0000-4000-8000-000000000003'::uuid, 'numeric', 'Pool C', 3);
insert into public.question_keys (question_id, answer_key, solution_md) values
  ('71000000-0000-4000-8000-000000000001'::uuid, '{"value": 1}', 'one'),
  ('71000000-0000-4000-8000-000000000002'::uuid, '{"value": 2}', 'two'),
  ('71000000-0000-4000-8000-000000000003'::uuid, '{"value": 3}', 'three');
create temp table pool_exam (id uuid);
grant all on pool_exam to authenticated;

select has_column('public', 'assessment_questions', 'slot', 'assessment_questions has a slot');

select is(
  public.pack_assessment_items(
    '{"questions": [{"ref": "a", "marks": 2}, {"ref": "b", "marks": 2}],
      "exam": {"questions": [{"ref": "a", "slot": 3}, {"ref": "b"}]}}'::jsonb,
    'exam', jsonb_build_object('a', '71000000-0000-4000-8000-000000000001'::uuid, 'b', '71000000-0000-4000-8000-000000000002'::uuid)),
  jsonb_build_array(
    jsonb_build_object('question_id', '71000000-0000-4000-8000-000000000001'::uuid, 'marks', 2, 'slot', 3),
    jsonb_build_object('question_id', '71000000-0000-4000-8000-000000000002'::uuid, 'marks', 2, 'slot', null)),
  'a pack item carries its slot, and JSON null without one');

select tests.authenticate_as(tests.uid('editor'));
insert into pool_exam values ((public.save_assessment(
  jsonb_build_object('kind', 'exam', 'title', 'Pool test', 'section_id', tests.uid('section')),
  jsonb_build_array(
    jsonb_build_object('question_id', '71000000-0000-4000-8000-000000000001'::uuid, 'marks', 2, 'slot', 1),
    jsonb_build_object('question_id', '71000000-0000-4000-8000-000000000002'::uuid, 'marks', 2, 'slot', 1),
    jsonb_build_object('question_id', '71000000-0000-4000-8000-000000000003'::uuid, 'marks', 3)
  )) ->> 'id')::uuid);
select results_eq(
  $$ select question_id, slot from public.assessment_questions
     where assessment_id = (select id from pool_exam) order by position $$,
  $$ values ('71000000-0000-4000-8000-000000000001'::uuid, 1), ('71000000-0000-4000-8000-000000000002'::uuid, 1), ('71000000-0000-4000-8000-000000000003'::uuid, null::integer) $$,
  'save_assessment stores the slots it is given');

select lives_ok(
  $$ select public.save_assessment(
       jsonb_build_object('kind', 'exam', 'title', 'Pool test', 'section_id', tests.uid('section')),
       jsonb_build_array(
         jsonb_build_object('question_id', '71000000-0000-4000-8000-000000000003'::uuid, 'marks', 3),
         jsonb_build_object('question_id', '71000000-0000-4000-8000-000000000001'::uuid, 'marks', 2),
         jsonb_build_object('question_id', '71000000-0000-4000-8000-000000000002'::uuid, 'marks', 2)),
       (select id from pool_exam)) $$,
  'the panel saves the exam without slots');
select results_eq(
  $$ select question_id, slot from public.assessment_questions
     where assessment_id = (select id from pool_exam) order by position $$,
  $$ values ('71000000-0000-4000-8000-000000000003'::uuid, null::integer), ('71000000-0000-4000-8000-000000000001'::uuid, 1), ('71000000-0000-4000-8000-000000000002'::uuid, 1) $$,
  'and each question keeps its slot');

select throws_ok(
  $$ select public.save_assessment(
       jsonb_build_object('kind', 'exam', 'title', 'Pool test', 'section_id', tests.uid('section')),
       jsonb_build_array(
         jsonb_build_object('question_id', '71000000-0000-4000-8000-000000000001'::uuid, 'marks', 2),
         jsonb_build_object('question_id', '71000000-0000-4000-8000-000000000002'::uuid, 'marks', 5)),
       (select id from pool_exam)) $$,
  '23514', 'the alternatives of a slot carry different marks',
  'a slot whose alternatives carry different marks is refused');

select lives_ok(
  $$ select public.save_assessment(
       jsonb_build_object('kind', 'exam', 'title', 'Pool test', 'section_id', tests.uid('section')),
       jsonb_build_array(
         jsonb_build_object('question_id', '71000000-0000-4000-8000-000000000001'::uuid, 'marks', 2, 'slot', null),
         jsonb_build_object('question_id', '71000000-0000-4000-8000-000000000002'::uuid, 'marks', 5, 'slot', null)),
       (select id from pool_exam)) $$,
  'a slot given as null is taken away');
select is(
  (select count(*)::int from public.assessment_questions
   where assessment_id = (select id from pool_exam) and slot is not null), 0,
  'and the questions are slots of their own again');

select throws_ok(
  $$ insert into public.assessment_questions (assessment_id, question_id, position, marks, slot)
     values ((select id from pool_exam), '71000000-0000-4000-8000-000000000003'::uuid, 9, 3, 101) $$,
  '23514', null, 'a slot is between 1 and 100');

-- sync_unit_test() carries each item's slot, and an item sent with slot null loses it (review 20 Dec
-- night, S-3).
select tests.clear_authentication();
create temp table synced (n integer primary key, j jsonb);
grant all on synced to service_role;
create function pg_temp.slots() returns setof record language sql as $$
  select aq.question_id, aq.slot from public.assessment_questions aq
  where aq.assessment_id = (select (j ->> 'assessment_id')::uuid from synced where n = 1)
  order by aq.position
$$;
set local role service_role;
insert into synced select 1, public.sync_unit_test('year-8/234-slots', '20000000-0000-4000-8000-000000000002',
  '{"title": "Slots test", "time_limit_s": 1800, "max_attempts": 2}'::jsonb,
  '[{"question_id": "71000000-0000-4000-8000-000000000001", "slot": 4},
    {"question_id": "71000000-0000-4000-8000-000000000002", "slot": 4},
    {"question_id": "71000000-0000-4000-8000-000000000003"}]'::jsonb,
  repeat('d', 64));
reset role;
select results_eq(
  $$ select * from pg_temp.slots() as s(question_id uuid, slot integer) $$,
  $$ values ('71000000-0000-4000-8000-000000000001'::uuid, 4), ('71000000-0000-4000-8000-000000000002'::uuid, 4),
            ('71000000-0000-4000-8000-000000000003'::uuid, null::integer) $$,
  'a unit test synced with slots keeps them');
set local role service_role;
insert into synced select 2, public.sync_unit_test('year-8/234-slots', '20000000-0000-4000-8000-000000000002',
  '{"title": "Slots test", "time_limit_s": 1800, "max_attempts": 2}'::jsonb,
  '[{"question_id": "71000000-0000-4000-8000-000000000001", "slot": 4},
    {"question_id": "71000000-0000-4000-8000-000000000002", "slot": null},
    {"question_id": "71000000-0000-4000-8000-000000000003"}]'::jsonb,
  repeat('e', 64));
reset role;
select results_eq(
  $$ select * from pg_temp.slots() as s(question_id uuid, slot integer) $$,
  $$ values ('71000000-0000-4000-8000-000000000001'::uuid, 4), ('71000000-0000-4000-8000-000000000002'::uuid, null::integer),
            ('71000000-0000-4000-8000-000000000003'::uuid, null::integer) $$,
  'an item sent with slot null loses its slot');

-- The draw of an attempt is on the attempt row: the kid's own, never another family's.
select tests.clear_authentication();
update public.attempts set question_ids = array[tests.uid('question1')] where id = tests.uid('attempt1');
update public.attempts set question_ids = array[tests.uid('question1')] where id = tests.uid('attempt3');

select tests.authenticate_kid(tests.uid('kid1'));
select results_eq(
  $$ select id, question_ids from public.attempts where question_ids is not null $$,
  $$ values (tests.uid('attempt1'), array[tests.uid('question1')]) $$,
  'a kid reads the questions drawn for their own attempt only');
select is_empty(
  $$ select 1 from public.assessment_questions $$,
  'a kid reads no pool: no assessment_questions rows, no slots');
select is_empty($$ select 1 from public.question_keys $$, 'and no keys');
select throws_ok(
  $$ update public.attempts set question_ids = '{}' where id = tests.uid('attempt1') $$,
  '42501', null, 'a kid cannot change the draw of an attempt');

select tests.authenticate_as(tests.uid('parent2'));
select is_empty(
  $$ select 1 from public.attempts where id = tests.uid('attempt1') $$,
  'another family''s parent does not see the draw');

select * from finish();
rollback;
