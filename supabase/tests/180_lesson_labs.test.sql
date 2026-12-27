-- W41 Lesson labs (adr 0034): lessons.lab_slug names a lab bundled with the apps. Access is as
-- before: editors and admins with a strong session write it, readers read it with the lesson
-- (live lessons only), and nobody else changes it. import_lesson_pack carries it from a pack.
begin;
create extension if not exists pgtap with schema extensions;

select plan(18);

select tests.make_world();
create temporary table saved (name text primary key, id uuid) on commit drop;
grant all on saved to authenticated;

-- The column. ------------------------------------------------------------------------------------
select has_column('public', 'lessons', 'lab_slug', 'lessons.lab_slug exists');
select col_is_null('public', 'lessons', 'lab_slug', 'a lesson needs no lab');
insert into public.lessons (id, section_id, title) values
  ('18000000-0000-4000-8000-000000000001', tests.uid('section'), 'No lab');
select is((select lab_slug from public.lessons where id = '18000000-0000-4000-8000-000000000001'), null, 'no lab unless set');

-- Editors write it. --------------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('editor'));
select lives_ok(
  format($$ update public.lessons set lab_slug = 'y8-1-3-square-cube-roots' where id = %L $$, tests.uid('lesson1')),
  'an editor sets a lesson''s lab');
select is((select lab_slug from public.lessons where id = tests.uid('lesson1')), 'y8-1-3-square-cube-roots',
  'the lab is saved');
select throws_ok(
  format($$ update public.lessons set lab_slug = 'https://example.com/lab' where id = %L $$, tests.uid('lesson1')),
  '23514', null, 'a lab slug that is not y<year>-<lesson> is refused');
select throws_ok(
  format($$ update public.lessons set lab_slug = 'y8-%s' where id = %L $$, repeat('a', 80), tests.uid('lesson1')),
  '23514', null, 'a lab slug over 80 characters is refused');
select lives_ok(
  format($$ update public.lessons set lab_slug = 'y8-draft-lab' where id = %L $$, tests.uid('lesson2')),
  'an editor sets a draft lesson''s lab');

-- Readers read it with a live lesson, and nobody else writes it. ----------------------------------
select tests.authenticate_kid(tests.uid('kid1'));
select is((select lab_slug from public.lessons where id = tests.uid('lesson1')), 'y8-1-3-square-cube-roots',
  'a kid reads the lab of a live lesson');
select is((select count(*) from public.lessons where id = tests.uid('lesson2')), 0::bigint,
  'a kid does not read a draft lesson or its lab');
update public.lessons set lab_slug = null where id = tests.uid('lesson1');

select tests.authenticate_as(tests.uid('parent1'));
update public.lessons set lab_slug = null where id = tests.uid('lesson1');
select tests.authenticate_as(tests.uid('teacher1'));
update public.lessons set lab_slug = null where id = tests.uid('lesson1');
select tests.authenticate_as(tests.uid('editor'), 'aal1');
update public.lessons set lab_slug = null where id = tests.uid('lesson1');
select is((select count(*) from public.lessons), 0::bigint, 'a weak editor session reads no lessons');

select tests.authenticate_as(tests.uid('editor'));
select is((select lab_slug from public.lessons where id = tests.uid('lesson1')), 'y8-1-3-square-cube-roots',
  'a kid, a parent, a teacher and a weak editor session cannot change a lab');

select tests.authenticate_as(tests.uid('teacher1'));
select is((select lab_slug from public.lessons where id = tests.uid('lesson1')), 'y8-1-3-square-cube-roots',
  'a teacher reads the lab of a live lesson');
select tests.authenticate_anon();
select throws_ok(
  format($$ select lab_slug from public.lessons where id = %L $$, tests.uid('lesson1')),
  '42501', null, 'an anonymous caller reads nothing');

-- import_lesson_pack carries the lab. ----------------------------------------------------------------
select tests.authenticate_as(tests.uid('editor'));
insert into saved values ('with', public.import_lesson_pack(tests.uid('section'), $json$
  { "format": "ig-skool/lesson-pack", "version": 1,
    "lesson": { "title": "With a lab", "lab_slug": "y8-1-3-square-cube-roots" },
    "questions": [{ "ref": "a", "type": "numeric", "stem_md": "Value", "options": null,
      "answer_key": {"value": 2}, "marks": 1, "calculator": true, "tags": [] }] }
$json$::jsonb));
insert into saved values ('without', public.import_lesson_pack(tests.uid('section'), $json$
  { "format": "ig-skool/lesson-pack", "version": 1,
    "lesson": { "title": "Without a lab" },
    "questions": [{ "ref": "a", "type": "numeric", "stem_md": "Value", "options": null,
      "answer_key": {"value": 2}, "marks": 1, "calculator": true, "tags": [] }] }
$json$::jsonb));
select is((select lab_slug from public.lessons where id = (select id from saved where name = 'with')),
  'y8-1-3-square-cube-roots', 'an imported pack keeps its lab');
select is((select lab_slug from public.lessons where id = (select id from saved where name = 'without')),
  null, 'a pack without a lab imports a lesson without one');
select throws_ok(
  format($$ select public.import_lesson_pack(%L, '{"lesson": {"title": "Bad", "lab_slug": "../x"}, "questions": []}') $$,
    tests.uid('section')),
  '23514', null, 'import refuses a bad lab slug');

select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok(
  format($$ select public.import_lesson_pack(%L, '{"lesson": {"title": "Kid", "lab_slug": "y8-a"}, "questions": []}') $$,
    tests.uid('section')),
  '42501', null, 'a kid cannot import a pack');

select * from finish();
rollback;
