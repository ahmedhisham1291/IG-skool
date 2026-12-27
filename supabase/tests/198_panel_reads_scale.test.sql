-- Review of 14 Dec, night: the class grid in one row per kid (item 2), and the storage
-- clean-up's "in use" check through indexes (item 3).
begin;
create extension if not exists pgtap with schema extensions;

select plan(27);

select tests.make_world();

-- Class 1 gets a second kid and the subject a second live lesson: 2 kids times 2 lessons.
insert into public.class_members (class_id, kid_id) values (tests.uid('class1'), tests.uid('kid2'));
insert into public.lessons (id, section_id, title, status, position)
values ('30000000-0000-4000-8000-000000001981', tests.uid('section'), 'Second live lesson', 'published', 5);

-- Item 3 ---------------------------------------------------------------------------------------
insert into public.attachments (lesson_id, created_by, kind, storage_path, file_name, content_type, size_bytes)
values (tests.uid('lesson1'), tests.uid('editor'), 'file', tests.uid('lesson1') || '/used.pdf', 'used.pdf', 'application/pdf', 10);
update public.questions set image_path = '30000000-0000-4000-8000-000000001991.png' where id = tests.uid('question1');
update public.lesson_videos set text_tracks = '[{"storage_path": "c/used.vtt"}]' where lesson_id = tests.uid('lesson1');
update public.lessons set notes_md = 'See ![](lesson-image:pic.png).' where id = tests.uid('lesson1');
-- A lesson whose id has letters, to see that an upper-case id in a path is not that lesson's.
insert into public.lessons (id, section_id, title, status, notes_md)
values ('30000000-0000-4000-8000-0000000019ab', tests.uid('section'), 'Lettered id', 'draft', 'lesson-image:pic.png');

-- Kids and parents see complete lessons only (docs/adr/0137).
select tests.complete_lessons(array(select id from public.lessons));
select is(
  array[
    public.storage_path_in_use('attachments', tests.uid('lesson1') || '/used.pdf'),
    public.storage_path_in_use('attachments', tests.uid('lesson1') || '/unused.pdf'),
    public.storage_path_in_use('attachments', '//')
  ], array[true, false, false], 'attachments: used, unused, malformed'
);
select is(
  array[
    public.storage_path_in_use('question-images', '30000000-0000-4000-8000-000000001991.png'),
    public.storage_path_in_use('question-images', '30000000-0000-4000-8000-000000001992.png'),
    public.storage_path_in_use('question-images', '')
  ], array[true, false, false], 'question pictures: used, unused, malformed'
);
select is(
  array[
    public.storage_path_in_use('captions', 'c/used.vtt'),
    public.storage_path_in_use('captions', 'c/unused.vtt'),
    public.storage_path_in_use('captions', '"')
  ], array[true, false, false], 'captions: used, unused, malformed'
);
select is(
  array[
    public.storage_path_in_use('lesson-images', tests.uid('lesson1') || '/pic.png'),
    public.storage_path_in_use('lesson-images', tests.uid('lesson1') || '/other.png'),
    public.storage_path_in_use('lesson-images', tests.uid('lesson2') || '/pic.png'),
    public.storage_path_in_use('lesson-images', 'not-a-uuid/pic.png'),
    public.storage_path_in_use('lesson-images', '30000000-0000-4000-8000-0000000019ab/pic.png'),
    public.storage_path_in_use('lesson-images', '30000000-0000-4000-8000-0000000019AB/pic.png'),
    public.storage_path_in_use('lesson-images', 'zzzzzzzz-zzzz-zzzz-zzzz-zzzzzzzzzzzz/pic.png'),
    public.storage_path_in_use('lesson-images', '')
  ], array[true, false, false, false, true, false, false, false],
  'lesson pictures: used, unused, another lesson, and malformed ids answer false without an error'
);
select is(public.storage_path_in_use('unknown-bucket', 'x'), true, 'an unknown bucket is kept');

-- Each check reads a handful of rows, not the table (a path not in use, so that no early match
-- ends a scan). enable_seqscan is off because this world is
-- small: without a usable index the scan stays sequential and reads every row.
insert into public.lessons (section_id, title, status, position)
select tests.uid('section'), 'Draft ' || g, 'draft', 100 + g from generate_series(1, 2000) g;
insert into public.questions (type, stem_md, marks, image_path)
select 'numeric', 'Stem ' || g, 1, gen_random_uuid()::text || '.png' from generate_series(1, 2000) g;
analyze public.lessons;
analyze public.questions;
set local enable_seqscan = off;

create function pg_temp.reads(p_table regclass) returns bigint language sql as $$
  select coalesce(seq_tup_read, 0) + coalesce(idx_tup_fetch, 0)
  from pg_stat_xact_user_tables where relid = p_table
$$;
create temp table reads (label text primary key, n bigint);
insert into reads values ('lessons before', pg_temp.reads('public.lessons'));
select public.storage_path_in_use('lesson-images', tests.uid('lesson1') || '/other.png');
insert into reads values ('lessons after', pg_temp.reads('public.lessons'));
insert into reads values ('questions before', pg_temp.reads('public.questions'));
select public.storage_path_in_use('question-images', '30000000-0000-4000-8000-000000001992.png');
insert into reads values ('questions after', pg_temp.reads('public.questions'));
set local enable_seqscan = on;

select has_index('public', 'questions', 'questions_image_path_idx', array['image_path'],
  'questions.image_path has an index');
select cmp_ok(
  (select n from reads where label = 'lessons after') - (select n from reads where label = 'lessons before'),
  '<', 100::bigint, 'a lesson picture check reads the lesson by its key, not every lesson'
);
select cmp_ok(
  (select n from reads where label = 'questions after') - (select n from reads where label = 'questions before'),
  '<', 100::bigint, 'a question picture check reads through the index, not every question'
);

-- Item 2 ---------------------------------------------------------------------------------------
select has_function('public', 'class_progress_by_kid', array['uuid'], 'class_progress_by_kid(uuid) exists');

select tests.authenticate_as(tests.uid('teacher1'));
create temp table by_kid as select * from public.class_progress_by_kid(tests.uid('class1'));
create temp table by_row as select * from public.class_lesson_progress(tests.uid('class1'));
select tests.clear_authentication();

select set_eq(
  $$ select k.kid_id, e.value from by_kid k cross join jsonb_array_elements(k.lessons) e $$,
  $$ select v.kid_id, to_jsonb(v) from by_row v $$,
  'the rows per kid are exactly the rows of class_lesson_progress'
);
select is(
  (select array_agg(kid_id order by kid_id) from by_kid),
  array[tests.uid('kid1'), tests.uid('kid2')],
  'one row per kid of the class'
);
select is(
  (select array_agg(jsonb_array_length(lessons) order by kid_id) from by_kid),
  array[2, 2], 'each kid carries every live lesson of the class''s subject'
);
select is(
  (select array_agg(e.value ->> 'lesson_id' order by e.n) from by_kid k
   cross join jsonb_array_elements(k.lessons) with ordinality e(value, n) where k.kid_id = tests.uid('kid1')),
  array[tests.uid('lesson1')::text, '30000000-0000-4000-8000-000000001981'],
  'a kid''s lessons come in section and lesson order'
);
select is(
  (select e.value ->> 'status' from by_kid k cross join jsonb_array_elements(k.lessons) e
   where k.kid_id = tests.uid('kid1') and e.value ->> 'lesson_id' = tests.uid('lesson1')::text),
  'completed', 'the figures are the kid''s own'
);
select is_empty(
  $$ select 1 from by_kid where kid_id = tests.uid('kid3') $$,
  'a kid of another family in another class is not in the answer'
);

select tests.authenticate_as(tests.uid('teacher1'));
select set_eq(
  $$ select kid_id, lessons from public.class_progress_by_kid(tests.uid('class1')) $$,
  $$ select kid_id, lessons from by_kid $$,
  'a repeated call answers the same'
);
select throws_ok(
  $$ select * from public.class_progress_by_kid(tests.uid('class2')) $$,
  '42501', null, 'a teacher cannot read another teacher''s class'
);
select throws_ok(
  $$ select * from public.class_progress_by_kid(null) $$,
  '42501', null, 'a missing class is refused'
);
select throws_ok(
  $$ select * from public.class_progress_by_kid('not a class') $$,
  '22P02', null, 'a malformed id is refused'
);
select tests.authenticate_as(tests.uid('teacher1'), 'aal1');
select throws_ok(
  $$ select * from public.class_progress_by_kid(tests.uid('class1')) $$,
  '42501', null, 'a weak session is refused'
);
select tests.authenticate_as(tests.uid('teacher2'));
select throws_ok(
  $$ select * from public.class_progress_by_kid(tests.uid('class1')) $$,
  '42501', null, 'the other teacher cannot read class 1'
);
select tests.authenticate_as(tests.uid('parent1'));
select throws_ok(
  $$ select * from public.class_progress_by_kid(tests.uid('class1')) $$,
  '42501', null, 'a parent cannot read the class of their own kid'
);
select tests.authenticate_as(tests.uid('parent2'));
select throws_ok(
  $$ select * from public.class_progress_by_kid(tests.uid('class1')) $$,
  '42501', null, 'another family''s parent cannot read the class'
);
select tests.authenticate_as(tests.uid('editor'));
select throws_ok(
  $$ select * from public.class_progress_by_kid(tests.uid('class1')) $$,
  '42501', null, 'an editor cannot read a class'
);
select tests.authenticate_kid(tests.uid('kid1'));
select throws_ok(
  $$ select * from public.class_progress_by_kid(tests.uid('class1')) $$,
  '42501', null, 'a kid cannot read their class'
);
select tests.authenticate_anon();
select throws_ok(
  $$ select * from public.class_progress_by_kid(tests.uid('class1')) $$,
  '42501', null, 'a signed-out caller cannot call it'
);
select tests.authenticate_as(tests.uid('admin'));
select is(
  (select count(*)::integer from public.class_progress_by_kid(tests.uid('class1'))), 2,
  'an admin reads any class'
);
select tests.clear_authentication();

select * from finish();
rollback;
