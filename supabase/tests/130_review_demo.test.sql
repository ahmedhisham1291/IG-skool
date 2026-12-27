-- The store reviewer's path (docs/RELEASE.md, "Demo accounts") works on the demo data of
-- seed.sql: the parent sees their child after the second step, the child reaches the
-- published lessons with their quiz and exam, the teacher sees the child, and nothing leaks.
begin;
create extension if not exists pgtap with schema extensions;

select plan(10);

-- seed.sql ids
create temp table demo (name text primary key, id uuid) on commit drop;
insert into demo values
  ('teacher', '00000000-0000-4000-8000-000000000003'),
  ('parent',  '00000000-0000-4000-8000-000000000004'),
  ('kid',     '00000000-0000-4000-8000-000000000005'),
  ('lesson1', '00000000-0000-4000-8300-000000000001'),
  ('lesson2', '00000000-0000-4000-8300-000000000002'),
  ('lesson3', '00000000-0000-4000-8300-000000000003'),
  ('quiz',    '00000000-0000-4000-8500-000000000001'),
  ('exam',    '00000000-0000-4000-8500-000000000002'),
  ('quiz2',   '00000000-0000-4000-8500-000000000003');
grant select on demo to authenticated;

select ok(
  public.can_access_lesson((select id from demo where name = 'kid'), (select id from demo where name = 'lesson1')),
  'the free period opens the first lesson to the demo kid'
);
select ok(
  not public.can_access_lesson((select id from demo where name = 'kid'), (select id from demo where name = 'lesson3')),
  'the draft lesson stays closed'
);

-- Parent: only their own row before the second step, their child after it.
select tests.authenticate_as((select id from demo where name = 'parent'), 'aal1');
select results_eq(
  'select id from public.profiles',
  $$ select id from demo where name = 'parent' $$,
  'before the second step the demo parent reads only their own profile'
);
select tests.authenticate_as((select id from demo where name = 'parent'));
select set_eq(
  'select id from public.profiles',
  $$ select id from demo where name in ('parent', 'kid') $$,
  'after the second step the demo parent reads their profile and the demo kid'
);

-- Kid on their registered device.
select tests.authenticate_kid((select id from demo where name = 'kid'));
select set_eq(
  'select id from public.lessons',
  $$ select id from demo where name in ('lesson1', 'lesson2') $$,
  'the demo kid reads the two published lessons, not the draft'
);
select set_eq(
  'select id from public.assessments',
  $$ select id from demo where name in ('quiz', 'exam', 'quiz2') $$,
  'the demo kid reads the quiz and the exam of the first lesson and the quiz of the second'
);
select isnt_empty(
  $$ select 1 from public.lessons where notes_md like '%frac%' $$,
  'the first lesson has notes with maths'
);
select is_empty('select 1 from public.question_keys', 'the demo kid reads no answer keys');

-- Teacher: the demo kid through the demo class.
select tests.authenticate_as((select id from demo where name = 'teacher'));
select isnt_empty(
  $$ select 1 from public.profiles where id = (select id from demo where name = 'kid') $$,
  'the demo teacher reads the demo kid in their class'
);

-- A visitor without a session.
select tests.authenticate_anon();
select throws_ok('select 1 from public.lessons', '42501', null, 'a visitor without a session reads no lessons');

select * from finish();
rollback;
