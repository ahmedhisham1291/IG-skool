-- A-42: import_content_lesson makes a folder's lesson and its content_sources row in one
-- transaction, for the service role only.
begin;
create extension if not exists pgtap with schema extensions;

select plan(16);

select tests.make_world();
create temporary table saved (name text primary key, j jsonb) on commit drop;
grant all on saved to authenticated, anon, service_role;

insert into saved values ('pack', jsonb_build_object(
  'format', 'ig-skool/lesson-pack', 'version', 1,
  'lesson', jsonb_build_object('title', 'Folder lesson', 'notes_md', 'Notes'),
  'questions', jsonb_build_array(jsonb_build_object('ref', 'q', 'type', 'numeric',
    'stem_md', 'What is 1 + 1?', 'options', null, 'answer_key', jsonb_build_object('value', 2),
    'solution_md', 'Because.', 'marks', 1, 'calculator', true, 'tags', '[]'::jsonb)),
  'quiz', jsonb_build_object('title', 'Quiz', 'questions',
    jsonb_build_array(jsonb_build_object('ref', 'q')))));

insert into saved values ('section', to_jsonb(tests.uid('section')));

create function pg_temp.section() returns uuid language sql as $$
  select (j #>> '{}')::uuid from saved where name = 'section' $$;
create function pg_temp.call(p_key text) returns text language sql as $$
  select format('select public.import_content_lesson(%L, %L, %L)', p_key, pg_temp.section(),
    (select j from saved where name = 'pack')) $$;
create function pg_temp.lessons() returns bigint language sql security definer as $$
  select count(*) from public.lessons where title = 'Folder lesson' $$;
create function pg_temp.questions() returns bigint language sql security definer as $$
  select count(*) from public.questions where stem_md = 'What is 1 + 1?' $$;

-- The wrong roles ----------------------------------------------------------------------------------
select tests.authenticate_anon();
select throws_ok(pg_temp.call('year-8/01-integers/1-1-new'), '42501', null, 'an anonymous caller is refused');
select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok(pg_temp.call('year-8/01-integers/1-1-new'), '42501', null, 'a kid is refused');
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok(pg_temp.call('year-8/01-integers/1-1-new'), '42501', null, 'a parent is refused');
select tests.authenticate_as(tests.uid('editor'));
select throws_ok(pg_temp.call('year-8/01-integers/1-1-new'), '42501', null, 'an editor is refused');
select tests.authenticate_as(tests.uid('admin'));
select throws_ok(pg_temp.call('year-8/01-integers/1-1-new'), '42501', null, 'an admin is refused');
select tests.clear_authentication();
select is(pg_temp.lessons(), 0::bigint, 'a refused call makes no lesson');

-- The lesson and its row, together -----------------------------------------------------------------
set local role service_role;
insert into saved select 'made', public.import_content_lesson('year-8/01-integers/1-1-new',
  pg_temp.section(), (select j from saved where name = 'pack'));
select is((select lesson_id from public.content_sources where source_key = 'year-8/01-integers/1-1-new'),
  (select (j ->> 'lesson_id')::uuid from saved where name = 'made'), 'the row names the lesson that was made');
select is((select question_refs from public.content_sources where source_key = 'year-8/01-integers/1-1-new'),
  (select j -> 'refs' from saved where name = 'made'), 'and its questions, so the next run updates them');
select is((select pack_hash from public.content_sources where source_key = 'year-8/01-integers/1-1-new'),
  null, 'the import is recorded as not finished');
select is((select status::text from public.lessons where title = 'Folder lesson'), 'draft', 'the lesson is a draft');
select throws_ok(format('select public.publish_content_lesson(%L)',
  (select j ->> 'lesson_id' from saved where name = 'made')), '55000', null,
  'and cannot be published before the import has finished');

-- Neither without the other ------------------------------------------------------------------------
select throws_ok(pg_temp.call('year-8/01-integers/1-1-new'), '23505', null,
  'a folder that already has a lesson is refused');
select throws_ok(pg_temp.call('year-8/../1-1-new'), '23514', null, 'a wrong folder key is refused');
reset role;
select is(pg_temp.lessons(), 1::bigint, 'the refused calls left no lesson behind');
select is(pg_temp.questions(), 1::bigint, 'and no question');
select is((select count(*) from public.content_sources where source_key = 'year-8/01-integers/1-1-new'),
  1::bigint, 'one row for the folder');

select * from finish();
rollback;
