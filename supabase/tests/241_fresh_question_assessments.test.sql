-- D-25 (adr 0115, addendum of 21 December 2026): fresh_question_assessments() names the
-- assessments whose every question sits in a slot of two or more, so that each try draws new
-- questions and the phone may say so. It answers only for published assessments of live content,
-- ids only, to a strong session; anon may not call it, and a weak session gets nothing.
begin;
create extension if not exists pgtap with schema extensions;

select plan(15);

select tests.make_world();
-- The rules below are about lessons with parts missing: kids see those while the switch of
-- docs/adr/0137 is off (353 tests it on).
select tests.show_unfinished_lessons();

create function pg_temp.q(n integer) returns uuid language sql immutable
  as $$ select ('25000000-0000-4000-8000-' || lpad(n::text, 12, '0'))::uuid $$;
create function pg_temp.a(n integer) returns uuid language sql immutable
  as $$ select ('25000000-0000-4000-8000-0000000a' || lpad(n::text, 4, '0'))::uuid $$;

insert into public.questions (id, type, stem_md, marks)
  select pg_temp.q(n), 'numeric', 'Question ' || n, 1 from generate_series(1, 25) n;
insert into public.question_keys (question_id, answer_key, solution_md)
  select pg_temp.q(n), jsonb_build_object('value', n), 'worked' from generate_series(1, 25) n;

-- A hidden unit of the world's subject, and a published unit of a hidden subject.
insert into public.subjects (id, slug, title, published) values
  ('25000000-0000-4000-8000-000000000501', 'hidden-subject', 'Hidden subject', false);
insert into public.sections (id, subject_id, title, published, position) values
  ('25000000-0000-4000-8000-000000000601', tests.uid('subject'), 'Hidden unit', false, 2),
  ('25000000-0000-4000-8000-000000000602', '25000000-0000-4000-8000-000000000501', 'Unit of a hidden subject', true, 1);
insert into public.lessons (id, section_id, title, status, position) values
  ('25000000-0000-4000-8000-000000000701', tests.uid('section'), 'Every slot two', 'published', 3),
  ('25000000-0000-4000-8000-000000000702', tests.uid('section'), 'A slot of one', 'published', 4),
  ('25000000-0000-4000-8000-000000000703', tests.uid('section'), 'A question alone', 'published', 5),
  ('25000000-0000-4000-8000-000000000704', tests.uid('section'), 'Unpublished quiz', 'published', 6),
  ('25000000-0000-4000-8000-000000000705', '25000000-0000-4000-8000-000000000601', 'In a hidden unit', 'published', 1),
  ('25000000-0000-4000-8000-000000000706', '25000000-0000-4000-8000-000000000602', 'In a hidden subject', 'published', 1),
  ('25000000-0000-4000-8000-000000000707', tests.uid('section'), 'Quiz with no questions', 'published', 7);

insert into public.assessments (id, kind, lesson_id, section_id, title, published) values
  (pg_temp.a(1), 'quiz', '25000000-0000-4000-8000-000000000701', null, 'Every slot two', true),
  (pg_temp.a(2), 'quiz', '25000000-0000-4000-8000-000000000702', null, 'A slot of one', true),
  (pg_temp.a(3), 'quiz', '25000000-0000-4000-8000-000000000703', null, 'A question alone', true),
  (pg_temp.a(4), 'exam', null, tests.uid('section'), 'Unit test, every slot two', true),
  (pg_temp.a(5), 'quiz', '25000000-0000-4000-8000-000000000704', null, 'Unpublished', false),
  (pg_temp.a(6), 'quiz', tests.uid('lesson2'), null, 'Of a draft lesson', true),
  (pg_temp.a(7), 'quiz', '25000000-0000-4000-8000-000000000705', null, 'Of a hidden unit', true),
  (pg_temp.a(8), 'quiz', '25000000-0000-4000-8000-000000000706', null, 'Of a hidden subject', true),
  (pg_temp.a(9), 'exam', null, '25000000-0000-4000-8000-000000000601', 'Unit test of a hidden unit', true),
  (pg_temp.a(10), 'quiz', '25000000-0000-4000-8000-000000000707', null, 'No questions', true);

insert into public.assessment_questions (assessment_id, question_id, position, marks, slot)
  select pg_temp.a(x.a), pg_temp.q(x.q), x.q, 1, x.slot
  from (values
    (1, 1, 1), (1, 2, 1), (1, 3, 2), (1, 4, 2),
    (2, 5, 1), (2, 6, 1), (2, 7, 2),
    (3, 8, 1), (3, 9, 1), (3, 10, null),
    (4, 11, 1), (4, 12, 1), (4, 13, 2), (4, 14, 2),
    (5, 15, 1), (5, 16, 1),
    (6, 17, 1), (6, 18, 1),
    (7, 19, 1), (7, 20, 1),
    (8, 21, 1), (8, 22, 1),
    (9, 23, 1), (9, 24, 1)
  ) as x(a, q, slot);

create temporary table d25_expected (id uuid) on commit drop;
insert into d25_expected values (pg_temp.a(1)), (pg_temp.a(4));
grant select on d25_expected to authenticated;

select is(
  pg_get_function_result('public.fresh_question_assessments()'::regprocedure),
  'TABLE(assessment_id uuid)',
  'it answers assessment ids only: no question, no slot, no count');

select tests.authenticate_anon();
select throws_ok(
  $$ select * from public.fresh_question_assessments() $$,
  '42501', null, 'anon may not call it');
select tests.clear_authentication();

select tests.authenticate_kid(tests.uid('kid1'));
select set_eq(
  $$ select assessment_id from public.fresh_question_assessments() $$,
  $$ select id from d25_expected $$,
  'a kid gets the published quiz and unit test whose every slot holds two questions, and no other');
select is(
  (select count(*)::integer from public.assessments where id = pg_temp.a(2)),
  1, 'a quiz left out is still readable: the list says nothing about access');
select tests.clear_authentication();

select tests.authenticate_kid(tests.uid('kid3'));
select set_eq(
  $$ select assessment_id from public.fresh_question_assessments() $$,
  $$ select id from d25_expected $$,
  'a kid of another family gets the same ids');
select tests.clear_authentication();

select tests.authenticate_as(tests.uid('parent1'));
select set_eq(
  $$ select assessment_id from public.fresh_question_assessments() $$,
  $$ select id from d25_expected $$,
  'a parent gets the same ids');
select tests.clear_authentication();

select tests.authenticate_as(tests.uid('teacher1'));
select set_eq(
  $$ select assessment_id from public.fresh_question_assessments() $$,
  $$ select id from d25_expected $$,
  'a teacher gets the same ids');
select tests.clear_authentication();

select tests.authenticate_as(tests.uid('editor'));
select set_eq(
  $$ select assessment_id from public.fresh_question_assessments() $$,
  $$ select id from d25_expected $$,
  'an editor, who reads drafts, still gets published assessments of live content only');
select tests.clear_authentication();

select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select is_empty(
  $$ select assessment_id from public.fresh_question_assessments() $$,
  'a weak adult session gets nothing');
select tests.clear_authentication();

select tests.authenticate_as(tests.uid('kid1'), 'aal1', gen_random_uuid());
select is_empty(
  $$ select assessment_id from public.fresh_question_assessments() $$,
  'a kid session that is not the registered one gets nothing');
select tests.clear_authentication();

-- The answer follows the content: a second alternative for the slot of one adds the quiz;
-- drafting the lesson of a listed quiz takes it away; hiding the unit takes the unit test away.
insert into public.assessment_questions (assessment_id, question_id, position, marks, slot)
  values (pg_temp.a(2), pg_temp.q(25), 25, 1, 2);
update public.lessons set status = 'draft' where id = '25000000-0000-4000-8000-000000000701';
select tests.authenticate_kid(tests.uid('kid1'));
select ok(
  exists (select 1 from public.fresh_question_assessments() where assessment_id = pg_temp.a(2)),
  'a quiz is listed once its last slot of one gets a second alternative');
select ok(
  not exists (select 1 from public.fresh_question_assessments() where assessment_id = pg_temp.a(1)),
  'a quiz is no longer listed once its lesson is a draft');
select tests.clear_authentication();

-- A third attempt needs a third question in every slot (docs/adr/0193).
update public.assessments set max_attempts = 3 where id = pg_temp.a(4);
select tests.authenticate_kid(tests.uid('kid1'));
select ok(
  not exists (select 1 from public.fresh_question_assessments() where assessment_id = pg_temp.a(4)),
  'a unit test is not listed when it allows more attempts than a slot has questions');
select tests.clear_authentication();
update public.assessments set max_attempts = 2 where id = pg_temp.a(4);

update public.sections set published = false where id = tests.uid('section');
select tests.authenticate_kid(tests.uid('kid1'));
select ok(
  not exists (select 1 from public.fresh_question_assessments() where assessment_id = pg_temp.a(4)),
  'a unit test is no longer listed once its unit is hidden');
select tests.clear_authentication();

select ok(
  (select prosecdef and proconfig @> array['search_path=""'] from pg_proc
   where oid = 'public.fresh_question_assessments()'::regprocedure),
  'it runs with raised rights and a pinned, empty search_path');

select * from finish();
rollback;
