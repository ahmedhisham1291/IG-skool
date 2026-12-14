-- Review 14 Dec (A-10): publish_content_lesson publishes a pipeline lesson in one transaction (the
-- lesson, its quiz and exam that have questions, its section and its subject) and records what it
-- published; a lesson that staff set back to draft stays hidden until its pack or video changes.
-- record_published_content_sources is the migration's backfill. Service role only.
begin;
create extension if not exists pgtap with schema extensions;

select plan(37);

select tests.make_world();
create temporary table saved (name text primary key, j jsonb) on commit drop;
grant all on saved to authenticated, anon, service_role;

create function pg_temp.question(p_ref text, p_value numeric)
returns jsonb language sql as $$
  select jsonb_build_object('ref', p_ref, 'type', 'numeric', 'stem_md', 'What is the value?',
    'options', null, 'answer_key', jsonb_build_object('value', p_value), 'solution_md', 'Because.',
    'marks', 1, 'calculator', true, 'tags', '[]'::jsonb)
$$;

insert into saved values ('pack', jsonb_build_object(
  'format', 'ig-skool/lesson-pack', 'version', 1,
  'lesson', jsonb_build_object('title', 'Hidden lesson', 'notes_md', 'Notes'),
  'questions', jsonb_build_array(pg_temp.question('q', 4), pg_temp.question('qz', 5)),
  'quiz', jsonb_build_object('title', 'Quiz', 'questions', jsonb_build_array(jsonb_build_object('ref', 'qz'))),
  'exam', jsonb_build_object('title', 'Exam', 'questions', jsonb_build_array(jsonb_build_object('ref', 'q')))));

select tests.authenticate_as(tests.uid('editor'));
insert into saved select 'import', public.import_lesson_pack_with_refs(tests.uid('section'), (select j from saved where name = 'pack'));
select tests.clear_authentication();

create function pg_temp.lesson() returns uuid language sql as $$
  select (j ->> 'lesson_id')::uuid from saved where name = 'import' $$;
create function pg_temp.assessment(p_kind text) returns uuid language sql as $$
  select id from public.assessments where lesson_id = pg_temp.lesson() and kind = p_kind::public.assessment_kind $$;
create function pg_temp.status() returns text language sql as $$
  select status::text from public.lessons where id = pg_temp.lesson() $$;
create function pg_temp.live(p_kind text) returns boolean language sql as $$
  select published from public.assessments where id = pg_temp.assessment(p_kind) $$;
create function pg_temp.parents_live() returns text language sql as $$
  select s.published::text || '/' || su.published::text from public.sections s
  join public.subjects su on su.id = s.subject_id where s.id = tests.uid('section') $$;
create function pg_temp.source() returns public.content_sources language sql as $$
  select * from public.content_sources where lesson_id = pg_temp.lesson() $$;

-- The quiz has no question left: it must stay unpublished. Section and subject start hidden.
delete from public.assessment_questions where assessment_id = pg_temp.assessment('quiz');
-- They start as ensureSection and ensureSubject make them: never published (adr 0074; a section or
-- subject that staff hid stays hidden, 198_publishing_keeps_hidden).
alter table public.sections disable trigger sections_ever_published;
alter table public.subjects disable trigger subjects_ever_published;
update public.sections set published = false, ever_published = false where id = tests.uid('section');
update public.subjects set published = false, ever_published = false where id = tests.uid('subject');
alter table public.sections enable trigger sections_ever_published;
alter table public.subjects enable trigger subjects_ever_published;
insert into public.content_sources (source_key, lesson_id, pack_hash, video_hash)
values ('year-8/01-integers/1-9-hidden', pg_temp.lesson(), repeat('a', 64), repeat('b', 64));

-- Only the service role ---------------------------------------------------------------------------
select tests.authenticate_as(tests.uid('editor'));
select throws_ok(format($$ select public.publish_content_lesson(%L) $$, pg_temp.lesson()), '42501', null,
  'an editor cannot call publish_content_lesson');
select tests.authenticate_as(tests.uid('admin'));
select throws_ok(format($$ select public.publish_content_lesson(%L) $$, pg_temp.lesson()), '42501', null,
  'an admin cannot call publish_content_lesson');
select throws_ok($$ select public.record_published_content_sources() $$, '42501', null,
  'an admin cannot call the backfill');
select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok(format($$ select public.publish_content_lesson(%L) $$, pg_temp.lesson()), '42501', null,
  'a kid cannot call publish_content_lesson');
select tests.authenticate_anon();
select throws_ok(format($$ select public.publish_content_lesson(%L) $$, pg_temp.lesson()), '42501', null,
  'an anonymous caller cannot call publish_content_lesson');
select tests.clear_authentication();
select is(pg_temp.status(), 'draft', 'the refused callers changed nothing');

-- A failure in the middle leaves everything as it was ------------------------------------------------
create function tests.refuse_subject_update() returns trigger language plpgsql as $$
begin
  raise exception 'refused for the test';
end;
$$;
create trigger refuse_for_test before update on public.subjects
  for each row execute function tests.refuse_subject_update();
set local role service_role;
select throws_ok(format($$ select public.publish_content_lesson(%L) $$, pg_temp.lesson()), 'P0001',
  'refused for the test', 'a write refused at the end fails the publish');
reset role;
drop trigger refuse_for_test on public.subjects;
select is(pg_temp.status(), 'draft', 'after the failure the lesson is still a draft');
select ok(not pg_temp.live('exam'), 'and its exam is not published');
select is(pg_temp.parents_live(), 'false/false', 'and its section and subject are not published');
select is((pg_temp.source()).published_pack_hash, null, 'and nothing is recorded as published');

-- The first publish: everything in one call -----------------------------------------------------
set local role service_role;
select is(public.publish_content_lesson(pg_temp.lesson()), 'published', 'the first publish answers published');
reset role;
select is(pg_temp.status(), 'published', 'the lesson is published');
select ok(pg_temp.live('exam'), 'its exam with questions is published');
select ok(not pg_temp.live('quiz'), 'its quiz without questions is not');
select is(pg_temp.parents_live(), 'true/true', 'its section and subject are published');
select is((pg_temp.source()).published_pack_hash, repeat('a', 64), 'the published pack is recorded');
select is((pg_temp.source()).published_video_hash, repeat('b', 64), 'the published video is recorded');

-- Already published and updated: the new hashes are recorded, and the exam an editor unpublished
-- stays unpublished ------------------------------------------------------------------------------
update public.assessments set published = false where id = pg_temp.assessment('exam');
update public.content_sources set pack_hash = repeat('9', 64) where lesson_id = pg_temp.lesson();
set local role service_role;
select is(public.publish_content_lesson(pg_temp.lesson()), 'published', 'publishing a live lesson again answers published');
reset role;
select ok(not pg_temp.live('exam'), 'and leaves the exam an editor unpublished alone');
select is((pg_temp.source()).published_pack_hash, repeat('9', 64), 'and records the pack that is live now');
update public.assessments set published = true where id = pg_temp.assessment('exam');

-- Hidden by staff, nothing changed: it stays hidden ------------------------------------------------
update public.lessons set status = 'draft' where id = pg_temp.lesson();
set local role service_role;
select is(public.publish_content_lesson(pg_temp.lesson()), 'kept_hidden', 'a hidden, unchanged lesson is kept hidden');
select is(public.publish_content_lesson(pg_temp.lesson()), 'kept_hidden', 'on every later run too');
reset role;
select is(pg_temp.status(), 'draft', 'the hidden lesson stays a draft');

-- Hidden, then the pack changes: it is published again ---------------------------------------------
update public.content_sources set pack_hash = repeat('c', 64) where lesson_id = pg_temp.lesson();
set local role service_role;
select is(public.publish_content_lesson(pg_temp.lesson()), 'published', 'a hidden lesson whose pack changed is published');
reset role;
select is(pg_temp.status(), 'published', 'the lesson is live again');
select is((pg_temp.source()).published_pack_hash, repeat('c', 64), 'the new pack is recorded');

-- Hidden, then the video changes: it is published again --------------------------------------------
update public.lessons set status = 'draft' where id = pg_temp.lesson();
update public.content_sources set video_hash = repeat('d', 64) where lesson_id = pg_temp.lesson();
set local role service_role;
select is(public.publish_content_lesson(pg_temp.lesson()), 'published', 'a hidden lesson whose video changed is published');
reset role;
select is(pg_temp.status(), 'published', 'the lesson is live again after a new video');
select is((pg_temp.source()).published_video_hash, repeat('d', 64), 'the new video is recorded');

-- Refused inputs ---------------------------------------------------------------------------------
set local role service_role;
select throws_ok($$ select public.publish_content_lesson('20000000-0000-4000-8000-000000000005') $$, 'P0002', null,
  'a lesson without a source is refused');
update public.content_sources set pack_hash = null where lesson_id = pg_temp.lesson();
select throws_ok(format($$ select public.publish_content_lesson(%L) $$, pg_temp.lesson()), '55000', null,
  'a lesson whose import has not finished is refused');
reset role;

-- The backfill: a source whose lesson is live today gets its current hashes --------------------------
insert into public.content_sources (source_key, lesson_id, pack_hash, video_hash) values
  ('year-8/01-integers/1-1-live', tests.uid('lesson1'), repeat('e', 64), null),
  ('year-8/01-integers/1-2-draft', tests.uid('lesson2'), repeat('f', 64), repeat('f', 64));
set local role service_role;
select is(public.record_published_content_sources(), 1, 'the backfill records one live source');
reset role;
select is((select published_pack_hash from public.content_sources where lesson_id = tests.uid('lesson1')),
  repeat('e', 64), 'the live lesson gets its pack hash');
select is((select published_pack_hash from public.content_sources where lesson_id = tests.uid('lesson2')),
  null, 'the draft lesson gets none');
update public.lessons set status = 'draft' where id = tests.uid('lesson1');
insert into saved values ('lesson1', to_jsonb(tests.uid('lesson1'))), ('lesson2', to_jsonb(tests.uid('lesson2')));
set local role service_role;
select is(public.publish_content_lesson((select (j #>> '{}')::uuid from saved where name = 'lesson1')),
  'kept_hidden', 'a lesson live before the migration and hidden after it stays hidden');
select is(public.publish_content_lesson((select (j #>> '{}')::uuid from saved where name = 'lesson2')),
  'published', 'a draft lesson the pipeline never published is published as before');
reset role;

select * from finish();
rollback;
