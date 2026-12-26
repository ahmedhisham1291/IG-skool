-- Review 26 Dec night, B-23: the read policy of attempt_answers takes the caller's kids as a set
-- computed once per statement (visible_kid_ids()), as the policy of attempts does (pgTAP 221).
-- can_see_attempt() was called for every row of the table, so one unfiltered request kept a
-- database connection busy until the statement limit. Pinned here: the mechanism, and that each
-- role reads exactly the rows can_see_attempt() allows.
-- World: parent1 (kid1, kid2), parent2 (kid3); teacher1 teaches kid1, teacher2 kid3; kid2 is in no
-- class. Every kid has an answer, kid1 on two attempts.
begin;
create extension if not exists pgtap with schema extensions;

select plan(20);

select tests.make_world();

insert into public.attempts (id, assessment_id, kid_id, status, submitted_at, score, max_score) values
  ('25200000-0000-4000-8000-000000000001', tests.uid('quiz1'), tests.uid('kid1'), 'submitted', now(), 0, 8),
  ('25200000-0000-4000-8000-000000000002', tests.uid('quiz1'), tests.uid('kid2'), 'submitted', now(), 8, 8);
insert into public.attempt_answers (attempt_id, question_id, answer, is_correct, marks_awarded) values
  ('25200000-0000-4000-8000-000000000001', tests.uid('question1'), '"3"', false, 0),
  ('25200000-0000-4000-8000-000000000002', tests.uid('question1'), '"4"', true, 8);

-- Every answer with its kid, read as postgres: what the reads below are compared with.
create temp table all_answers as
  select aa.attempt_id, aa.question_id, a.kid_id
  from public.attempt_answers aa join public.attempts a on a.id = aa.attempt_id;
grant select on all_answers to authenticated;
-- The rows the caller reads, and the rows can_see_attempt() allows the caller.
create function pg_temp.reads() returns text[] language sql as $$
  select coalesce(array_agg(attempt_id || '/' || question_id order by attempt_id, question_id), '{}')
  from public.attempt_answers
$$;
create function pg_temp.allowed() returns text[] language sql as $$
  select coalesce(array_agg(attempt_id || '/' || question_id order by attempt_id, question_id), '{}')
  from all_answers where public.can_see_attempt(attempt_id)
$$;
create function pg_temp.of_kids(variadic p_kids text[]) returns text[] language sql as $$
  select coalesce(array_agg(attempt_id || '/' || question_id order by attempt_id, question_id), '{}')
  from all_answers where kid_id = any (select tests.uid(k) from unnest(p_kids) k)
$$;
grant execute on all functions in schema pg_temp to authenticated;

-- The mechanism -----------------------------------------------------------------------------------
select ok(
  (select count(*) from pg_policies p
   where p.schemaname = 'public' and p.tablename = 'attempt_answers' and p.cmd = 'SELECT'
     and p.permissive = 'PERMISSIVE' and p.qual like '%visible_kid_ids()%' and p.qual like '%is_admin()%'
     and p.qual not like '%can_see_attempt(%' and p.qual not like '%can_see_kid(%') = 1,
  'the read policy of attempt_answers tests the caller''s set of kids, once per statement');
select is(
  (select count(*)::integer from pg_policies p
   where p.schemaname = 'public' and p.tablename = 'attempt_answers' and p.permissive = 'PERMISSIVE'),
  1, 'it is the only policy that opens attempt_answers');

-- Each role reads what can_see_attempt() allows ----------------------------------------------------
select tests.authenticate_kid(tests.uid('kid1'));
select is(pg_temp.reads(), pg_temp.allowed(), 'a kid: the rows can_see_attempt() allows');
select is(pg_temp.reads(), pg_temp.of_kids('kid1'), 'a kid: their own answers only');
select tests.authenticate_as(tests.uid('parent1'));
select is(pg_temp.reads(), pg_temp.allowed(), 'a parent: the rows can_see_attempt() allows');
select is(pg_temp.reads(), pg_temp.of_kids('kid1', 'kid2'), 'a parent: the answers of their kids only');
select tests.authenticate_as(tests.uid('parent2'));
select is(pg_temp.reads(), pg_temp.allowed(), 'another parent: the rows can_see_attempt() allows');
select is(pg_temp.reads(), pg_temp.of_kids('kid3'), 'another parent: nothing of the first family');
select tests.authenticate_as(tests.uid('teacher1'));
select is(pg_temp.reads(), pg_temp.allowed(), 'a teacher: the rows can_see_attempt() allows');
select is(pg_temp.reads(), pg_temp.of_kids('kid1'), 'a teacher: the answers of their class only');
select tests.authenticate_as(tests.uid('admin'));
select is(pg_temp.reads(), pg_temp.allowed(), 'an admin: the rows can_see_attempt() allows');
select is(pg_temp.reads(), pg_temp.of_kids('kid1', 'kid2', 'kid3'), 'an admin: every answer');
select tests.authenticate_as(tests.uid('editor'));
select is(pg_temp.reads(), pg_temp.allowed(), 'an editor: the rows can_see_attempt() allows');
select is(pg_temp.reads(), '{}'::text[], 'an editor: none');

-- A session that is not strong reads nothing --------------------------------------------------------
select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select is(pg_temp.reads(), '{}'::text[], 'a weak parent session reads no answer');
select tests.authenticate_as(tests.uid('admin'), 'aal1');
select is(pg_temp.reads(), '{}'::text[], 'a weak admin session reads no answer');
select tests.authenticate_as(tests.uid('kid1'), 'aal1', gen_random_uuid());
select is(pg_temp.reads(), '{}'::text[], 'a kid session that is not the registered one reads no answer');
select tests.authenticate_anon();
select throws_ok('select attempt_id from public.attempt_answers', '42501', null, 'anon cannot read the table');

-- Someone who lost the teacher role but still stands on the class reads nothing ----------------------
select tests.clear_authentication();
update public.profiles set role = 'editor' where id = tests.uid('teacher2');
select tests.authenticate_as(tests.uid('teacher2'));
select is(pg_temp.reads(), pg_temp.allowed(), 'a former teacher: the rows can_see_attempt() allows');
select is(pg_temp.reads(), '{}'::text[], 'a former teacher: none');

select * from finish();
rollback;
