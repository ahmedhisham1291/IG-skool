-- Review 20 Dec morning (docs/adr/0111, P-9): a teacher's class page reads every kid of the class
-- in one statement. The read policies of attempts and lesson_progress take the caller's kids as a
-- set computed once per statement (visible_kid_ids(), defined through can_see_kid()), and the two
-- class functions read the lesson side once through lesson_progress_of_kids(), which answers the
-- rows of v_lesson_progress. Pinned here: who may read what (the wrong role, another family,
-- another class, a weak session, a direct call through the API), that the set is exactly the one
-- can_see_kid() allows, and that the class functions still answer what v_lesson_progress says.
-- World: parent1 (kid1, kid2), parent2 (kid3); teacher1 teaches kid1 in class1, teacher2 kid3 in
-- class2; kid2 is in no class. Every kid has progress and attempts. A third published lesson with a
-- published quiz and an unpublished exam makes each counting rule of v_lesson_progress show in the
-- same_as_view cases: kid1 has two submitted quiz attempts with different scores and submission
-- times after their start, a quiz attempt at 0 of 0 and an expired exam attempt at full marks; kid2
-- has an attempt in progress on the unpublished exam and a submitted exam attempt at 0 of 0; kid3
-- has watched the third lesson and has no attempt on it.
begin;
create extension if not exists pgtap with schema extensions;

select plan(42);

select tests.make_world();

insert into public.lesson_progress (kid_id, lesson_id, watched_s, watched_pct) values
  (tests.uid('kid2'), tests.uid('lesson1'), 120, 20);
insert into public.attempts (id, assessment_id, kid_id, status, started_at, submitted_at, score, max_score) values
  ('22100000-0000-4000-8000-000000000001', tests.uid('quiz1'), tests.uid('kid1'), 'submitted', now(), now(), 10, 10),
  ('22100000-0000-4000-8000-000000000002', tests.uid('quiz1'), tests.uid('kid2'), 'in_progress', now(), null, null, null),
  ('22100000-0000-4000-8000-000000000003', tests.uid('exam1'), tests.uid('kid3'), 'expired', now(), now(), 2, 10);
insert into public.lessons (id, section_id, title, status) values
  ('22100000-0000-4000-8000-0000000000a3', tests.uid('section'), 'Third lesson', 'published');
insert into public.assessments (id, kind, lesson_id, title, published, max_attempts) values
  ('22100000-0000-4000-8000-0000000000b1', 'quiz', '22100000-0000-4000-8000-0000000000a3', 'Quiz 3', true, null),
  ('22100000-0000-4000-8000-0000000000b2', 'exam', '22100000-0000-4000-8000-0000000000a3', 'Exam 3', false, 5);
insert into public.attempts (id, assessment_id, kid_id, status, started_at, submitted_at, score, max_score) values
  ('22100000-0000-4000-8000-000000000011', '22100000-0000-4000-8000-0000000000b1', tests.uid('kid1'), 'submitted',
    now() - interval '3 days', now() - interval '2 days', 3, 10),
  ('22100000-0000-4000-8000-000000000012', '22100000-0000-4000-8000-0000000000b1', tests.uid('kid1'), 'submitted',
    now() - interval '5 days', now() - interval '4 days', 9, 10),
  ('22100000-0000-4000-8000-000000000013', '22100000-0000-4000-8000-0000000000b1', tests.uid('kid1'), 'submitted',
    now() - interval '6 days', now() - interval '6 days', 0, 0),
  ('22100000-0000-4000-8000-000000000014', tests.uid('exam1'), tests.uid('kid1'), 'expired',
    now() - interval '7 days', null, 10, 10),
  ('22100000-0000-4000-8000-000000000015', '22100000-0000-4000-8000-0000000000b2', tests.uid('kid2'), 'in_progress',
    now() - interval '1 day', null, null, null),
  ('22100000-0000-4000-8000-000000000016', tests.uid('exam1'), tests.uid('kid2'), 'submitted',
    now() - interval '8 days', now() - interval '8 days', 0, 0);
insert into public.lesson_progress (kid_id, lesson_id, watched_s, watched_pct, updated_at) values
  (tests.uid('kid3'), '22100000-0000-4000-8000-0000000000a3', 60, 10, now() - interval '9 days');

-- Answers that do not abort the file when a function is missing: rows as sorted text, or null.
create function pg_temp.rows_of(p_q text)
returns text[]
language plpgsql
as $$
declare
  v text[];
begin
  execute 'select coalesce(array_agg(x::text order by x::text), ''{}'') from (' || p_q || ') x' into v;
  return v;
exception when others then
  return null;
end;
$$;
create function pg_temp.vals_of(p_q text)
returns text[]
language plpgsql
as $$
declare
  v text[];
begin
  execute 'select coalesce(array_agg(x.v::text order by x.v::text), ''{}'') from (' || p_q || ') x (v)' into v;
  return v;
exception when others then
  return null;
end;
$$;
-- The kids a caller may see by can_see_kid(), as that caller.
create function pg_temp.can_see()
returns text[]
language sql
as $$
  select coalesce(array_agg(p.id::text order by p.id::text), '{}')
  from (select id from public.profiles) p
  where public.can_see_kid(p.id)
$$;
create function pg_temp.visible()
returns text[]
language sql
as $$ select pg_temp.vals_of('select unnest(public.visible_kid_ids())') $$;
create function pg_temp.kids_of(p_table text)
returns text[]
language sql
as $$ select pg_temp.vals_of(format('select distinct kid_id from public.%I', p_table)) $$;
create temp table ids as select n as name, tests.uid(n)::text as id
  from unnest(array['kid1', 'kid2', 'kid3']) n;
grant select on ids to authenticated, anon;
grant execute on all functions in schema pg_temp to authenticated, anon;

-- The helper: owner rights, pinned search path, not for anon ------------------------------------
select ok(
  exists (select 1 from pg_proc p
          where p.oid = to_regprocedure('public.visible_kid_ids()')
            and p.prosecdef and p.provolatile = 's' and p.proconfig = array['search_path=""']),
  'visible_kid_ids() is stable, security definer, with an empty search path');
select ok(
  coalesce(has_function_privilege('anon', to_regprocedure('public.visible_kid_ids()'), 'execute'), true) is false
  and coalesce(has_function_privilege('public', to_regprocedure('public.visible_kid_ids()'), 'execute'), true) is false,
  'anon and public cannot call visible_kid_ids()');
select ok(
  exists (select 1 from pg_proc p
          where p.oid = to_regprocedure('public.lesson_progress_of_kids(uuid[], uuid)')
            and not p.prosecdef and p.provolatile = 's')
  and coalesce(has_function_privilege('anon', to_regprocedure('public.lesson_progress_of_kids(uuid[], uuid)'), 'execute'), true) is false,
  'lesson_progress_of_kids() runs with the caller''s rights and is not for anon');

-- The mechanism: set policies, class functions through lesson_progress_of_kids() ----------------
select ok(
  (select count(*) from pg_policies p
   where p.schemaname = 'public' and p.tablename in ('attempts', 'lesson_progress') and p.cmd = 'SELECT'
     and p.permissive = 'PERMISSIVE' and p.qual like '%visible_kid_ids()%' and p.qual like '%is_admin()%'
     and p.qual not like '%can_see_kid(%') = 2,
  'the read policies of attempts and lesson_progress test the caller''s set of kids, once per statement');
select ok(
  (select count(*) from pg_proc p
   where p.oid in (to_regprocedure('public.class_progress_by_kid(uuid)'),
                   to_regprocedure('public.kids_progress_summary(uuid, uuid)'))
     and p.prosrc like '%lesson_progress_of_kids(%' and p.prosrc not like '%v_lesson_progress%') = 2,
  'both class functions read the lesson side once, through lesson_progress_of_kids()');

-- The set is exactly what can_see_kid() allows ---------------------------------------------------
select tests.authenticate_kid(tests.uid('kid1'));
select is(pg_temp.visible(), pg_temp.can_see(), 'a kid: the set is what can_see_kid() allows');
select is(pg_temp.visible(), array[tests.uid('kid1')::text], 'a kid: only themself');
select tests.authenticate_as(tests.uid('parent1'));
select is(pg_temp.visible(), pg_temp.can_see(), 'a parent: the set is what can_see_kid() allows');
select is(pg_temp.visible(), (select array_agg(id order by id) from ids where name in ('kid1', 'kid2')),
  'a parent: their own kids, with or without a class');
select tests.authenticate_as(tests.uid('parent2'));
select is(pg_temp.visible(), array[tests.uid('kid3')::text], 'another family: only its own kid');
select tests.authenticate_as(tests.uid('teacher1'));
select is(pg_temp.visible(), pg_temp.can_see(), 'a teacher: the set is what can_see_kid() allows');
select is(pg_temp.visible(), array[tests.uid('kid1')::text],
  'a teacher: the kids of their classes, not a kid of no class nor of another class');
select tests.authenticate_as(tests.uid('teacher2'));
select is(pg_temp.visible(), pg_temp.can_see(), 'another teacher: the set is what can_see_kid() allows');
select tests.authenticate_as(tests.uid('editor'));
select is(pg_temp.visible(), '{}'::text[], 'an editor sees no kid');
select is(pg_temp.can_see(), '{}'::text[], 'an editor sees no kid by can_see_kid() either');
select tests.authenticate_as(tests.uid('admin'));
select is(pg_temp.visible(), '{}'::text[], 'an admin gets an empty set: the policies test is_admin() first');
select is(pg_temp.kids_of('attempts'), (select array_agg(id order by id) from ids),
  'an admin still reads the attempts of every kid');

-- A weak session and a direct call get nothing ---------------------------------------------------
select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select is(pg_temp.visible(), '{}'::text[], 'a weak parent session: the helper answers no kid');
select is(pg_temp.kids_of('attempts'), '{}'::text[], 'a weak parent session reads no attempt');
select tests.authenticate_as(tests.uid('kid1'), 'aal1', gen_random_uuid());
select is(pg_temp.visible(), '{}'::text[], 'an unregistered kid session: the helper answers no kid');
select tests.authenticate_as(tests.uid('teacher1'), 'aal1');
select is(pg_temp.kids_of('lesson_progress'), '{}'::text[], 'a weak teacher session reads no progress');
select throws_ok($$ select * from public.class_progress_by_kid(tests.uid('class1')) $$, '42501', null,
  'a weak teacher session cannot read the class grid');
select tests.authenticate_anon();
select is(pg_temp.visible(), null, 'anon cannot call the helper');

-- Rows of attempts and lesson_progress by caller -------------------------------------------------
select tests.authenticate_as(tests.uid('teacher1'));
select is(pg_temp.kids_of('attempts'), array[tests.uid('kid1')::text], 'a teacher reads the attempts of their class only');
select is(pg_temp.kids_of('lesson_progress'), array[tests.uid('kid1')::text], 'a teacher reads the progress of their class only');
select tests.authenticate_as(tests.uid('parent2'));
select is(pg_temp.kids_of('attempts'), array[tests.uid('kid3')::text], 'another family reads its own kid''s attempts only');
select is(pg_temp.kids_of('lesson_progress'), array[tests.uid('kid3')::text], 'another family reads its own kid''s progress only');

-- lesson_progress_of_kids() answers the rows of v_lesson_progress --------------------------------
create function pg_temp.same_as_view(p_subject uuid)
returns boolean
language sql
as $$
  select pg_temp.rows_of(format(
      'select * from public.lesson_progress_of_kids(%L::uuid[], %L)',
      (select array_agg(id) from ids), p_subject))
    is not distinct from pg_temp.rows_of(format(
      'select * from public.v_lesson_progress where kid_id = any (%L::uuid[]) and (%L::uuid is null or subject_id = %L)',
      (select array_agg(id) from ids), p_subject, p_subject))
    and pg_temp.rows_of('select 1 from public.v_lesson_progress') <> '{}'
$$;
select tests.authenticate_as(tests.uid('teacher1'));
select ok(pg_temp.same_as_view(tests.uid('subject')), 'a teacher: the rows of v_lesson_progress, for their kids only');
select tests.authenticate_as(tests.uid('parent1'));
select ok(pg_temp.same_as_view(null), 'a parent: the rows of v_lesson_progress, every subject');
select tests.authenticate_kid(tests.uid('kid3'));
select ok(pg_temp.same_as_view(null), 'a kid: the rows of v_lesson_progress, their own');
select tests.authenticate_as(tests.uid('admin'));
select ok(pg_temp.same_as_view(tests.uid('subject')), 'an admin: the rows of v_lesson_progress');
select tests.authenticate_as(tests.uid('parent2'));
select is(
  pg_temp.vals_of(format('select kid_id from public.lesson_progress_of_kids(%L::uuid[])',
    (select array_agg(id) from ids where name in ('kid1', 'kid2')))),
  '{}'::text[], 'another family''s kid ids answer nothing');
select tests.authenticate_as(tests.uid('teacher1'));
select is(
  pg_temp.vals_of('select distinct kid_id from public.lesson_progress_of_kids(
    array(select gen_random_uuid() from generate_series(1, 5000)) || ' || quote_literal((select array_agg(id) from ids)) || '::uuid[])'),
  array[tests.uid('kid1')::text], 'five thousand unknown ids beside the world''s: the teacher''s own kid only');

-- The class functions answer what v_lesson_progress says ------------------------------------------
select tests.authenticate_as(tests.uid('teacher1'));
select is(
  pg_temp.rows_of($$ select * from public.class_progress_by_kid(tests.uid('class1')) $$),
  pg_temp.rows_of($$
    select cm.kid_id, jsonb_agg(to_jsonb(lp) order by lp.section_position, lp.lesson_position, lp.lesson_title, lp.lesson_id)
    from public.class_members cm
    join public.v_lesson_progress lp on lp.kid_id = cm.kid_id and lp.subject_id = tests.uid('subject')
    where cm.class_id = tests.uid('class1') group by cm.kid_id $$),
  'the class grid: each kid''s rows of v_lesson_progress');
select is(
  pg_temp.rows_of($$ select * from public.kids_progress_summary(tests.uid('class1')) $$),
  pg_temp.rows_of($$
    select k.id, k.username, k.display_name, count(lp.lesson_id)::integer, count(lp.completed_at)::integer,
      case when count(lp.lesson_id) = 0 then 0::numeric
           else round(100.0 * count(lp.completed_at) / count(lp.lesson_id), 2) end,
      (select sp.avg_best_exam_pct from public.v_subject_progress sp
        where sp.kid_id = k.id and sp.subject_id = tests.uid('subject')),
      max(lp.last_activity_at)
    from public.class_members cm
    join public.profiles k on k.id = cm.kid_id
    left join public.v_lesson_progress lp on lp.kid_id = k.id and lp.subject_id = tests.uid('subject')
      and public.lesson_completable(lp.lesson_id)
    where cm.class_id = tests.uid('class1') group by k.id, k.username, k.display_name $$),
  'the class summary: the numbers of v_lesson_progress, the grade of v_subject_progress');
select throws_ok($$ select * from public.class_progress_by_kid(tests.uid('class2')) $$, '42501', null,
  'a teacher cannot read another class''s grid');
select throws_ok($$ select * from public.kids_progress_summary(tests.uid('class2')) $$, '42501', null,
  'a teacher cannot read another class''s summary');
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok($$ select * from public.class_progress_by_kid(tests.uid('class1')) $$, '42501', null,
  'a parent cannot read a class grid, even with their own kid in it');

-- A weak session calling lesson_progress_of_kids() directly, and a kid calling the class functions
select tests.authenticate_as(tests.uid('parent1'), 'aal1');
select is(
  pg_temp.vals_of(format('select kid_id from public.lesson_progress_of_kids(%L::uuid[])', (select array_agg(id) from ids))),
  '{}'::text[], 'a weak parent session calling lesson_progress_of_kids() gets no row');
select tests.authenticate_as(tests.uid('teacher1'), 'aal1');
select is(
  pg_temp.vals_of(format('select kid_id from public.lesson_progress_of_kids(%L::uuid[])', (select array_agg(id) from ids))),
  '{}'::text[], 'a weak teacher session calling lesson_progress_of_kids() gets no row');
select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok($$ select * from public.class_progress_by_kid(tests.uid('class1')) $$, '42501', null,
  'a kid cannot read the grid of their own class');
select throws_ok($$ select * from public.kids_progress_summary(tests.uid('class1')) $$, '42501', null,
  'a kid cannot read the summary of their own class');

select * from finish();
rollback;
