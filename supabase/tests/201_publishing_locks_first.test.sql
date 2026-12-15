-- Review 15 Dec morning (A-21): the publishing functions lock the row a hide in the panel locks
-- first, and only then read. A hide of a unit test locks the assessment, then (by its trigger) the
-- content_unit_tests row; a hide of a lesson locks the lesson, then its content_sources row.
-- publish_unit_test and publish_content_lesson take the same order (the lesson or assessment row
-- first; migration 20261215090300), so a hide that lands while they run is waited for and read,
-- not overwritten. sync_unit_test() still takes the other order (review finding B-10).
-- The race itself needs two sessions and is not shown here: the lock order is checked in the
-- functions' source, and their answers are pinned (the same before and after the change).
begin;
create extension if not exists pgtap with schema extensions;

select plan(10);

select tests.make_world();

create function pg_temp.src(p_name text) returns text language sql as $$
  select p.prosrc from pg_proc p join pg_namespace n on n.oid = p.pronamespace
  where n.nspname = 'public' and p.proname = p_name $$;

-- The lock order -----------------------------------------------------------------------------------
select ok(split_part(pg_temp.src('publish_unit_test'), 'for update', 1)
    ~ 'from public\.assessments a\s+where[^;]*$',
  'publish_unit_test locks the assessment before anything else, in the statement that reads it');
select ok(split_part(pg_temp.src('publish_unit_test'), 'for update', 1)
    !~ 'from public\.content_unit_tests',
  'and reads content_unit_tests only after that lock');
select ok(split_part(pg_temp.src('publish_content_lesson'), 'for update', 1)
    ~ 'from public\.lessons l where l\.id = p_lesson_id\s*$',
  'publish_content_lesson locks the lesson before anything else');
select ok(split_part(pg_temp.src('publish_content_lesson'), 'for update', 1)
    !~ 'from public\.content_sources',
  'and reads content_sources only after that lock');

-- Their answers ------------------------------------------------------------------------------------
set local role service_role;
-- The service role cannot call tests.uid(): exam1 and lesson2 of tests.make_world() are written out.
select throws_ok($$ select public.publish_unit_test('20000000-0000-4000-8000-000000000006') $$, 'P0002',
  'not a unit test', 'a lesson exam is not a unit test');
select throws_ok($$ select public.publish_unit_test('20150000-0000-4000-8000-000000000001') $$, 'P0002',
  'not a unit test', 'an unknown id is not a unit test');
select throws_ok($$ select public.publish_content_lesson('20150000-0000-4000-8000-000000000002') $$,
  'P0002', 'content source not found', 'an unknown lesson has no content source');
reset role;

insert into public.content_sources (source_key, lesson_id, pack_hash, video_hash)
values ('year-8/01-integers/1-2-locks', tests.uid('lesson2'), repeat('d', 64), null);
update public.lessons set status = 'published' where id = tests.uid('lesson2');
update public.lessons set status = 'draft' where id = tests.uid('lesson2');
set local role service_role;
select is(public.publish_content_lesson('20000000-0000-4000-8000-000000000004'), 'kept_hidden',
  'a lesson hidden by staff stays hidden');
reset role;
update public.content_sources set pack_hash = repeat('e', 64) where lesson_id = tests.uid('lesson2');
set local role service_role;
select is(public.publish_content_lesson('20000000-0000-4000-8000-000000000004'), 'published',
  'and is published once its pack changes');
reset role;
select is((select status::text from public.lessons where id = tests.uid('lesson2')), 'published',
  'the lesson is live');

select * from finish();
rollback;
