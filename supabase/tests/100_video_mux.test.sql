-- W07: the new lesson_videos columns and their checks, that only functions write video rows, and
-- that the private captions bucket is reached only by editors and admins on a strong session.
begin;
create extension if not exists pgtap with schema extensions;

select plan(27);

select tests.make_world();

-- Columns and checks (as postgres) ---------------------------------------------------------------
select has_column('public', 'lesson_videos', 'error_message', 'lesson_videos.error_message');
select has_column('public', 'lesson_videos', 'next_upload_id', 'lesson_videos.next_upload_id');
select has_column('public', 'lesson_videos', 'next_asset_id', 'lesson_videos.next_asset_id');
select has_column('public', 'lesson_videos', 'next_status', 'lesson_videos.next_status');
select has_column('public', 'lesson_videos', 'next_error_message', 'lesson_videos.next_error_message');
select is(
  (select column_default from information_schema.columns
   where table_schema = 'public' and table_name = 'lesson_videos' and column_name = 'text_tracks'),
  '''[]''::jsonb', 'text_tracks starts empty'
);

select throws_ok(
  $$ update public.lesson_videos set next_upload_id = 'up9', next_status = 'ready' where lesson_id = tests.uid('lesson1') $$,
  '23514', null, 'a replacement is never ready: it is swapped in instead'
);
select throws_ok(
  $$ update public.lesson_videos set next_upload_id = 'up9' where lesson_id = tests.uid('lesson1') $$,
  '23514', null, 'a replacement upload always has a status'
);
select throws_ok(
  $$ update public.lesson_videos set text_tracks = '{}'::jsonb where lesson_id = tests.uid('lesson1') $$,
  '23514', null, 'text_tracks is an array'
);
select lives_ok(
  $$ update public.lesson_videos
     set next_upload_id = 'up9', next_status = 'uploading',
         text_tracks = '[{"id": "tr1", "language_code": "en", "name": "English", "closed_captions": false, "status": "ready", "storage_path": null}]'
     where lesson_id = tests.uid('lesson1') $$,
  'the service role stores a replacement and a caption track'
);
select is(
  (select lesson_id from public.lesson_videos where text_tracks @> '[{"id": "tr1"}]'),
  tests.uid('lesson1'), 'a row is found by its track id'
);

-- Bucket ------------------------------------------------------------------------------------------
select results_eq(
  $$ select public, file_size_limit, allowed_mime_types from storage.buckets where id = 'captions' $$,
  $$ values (false, 1048576::bigint, array['text/vtt']) $$,
  'captions bucket: private, 1 MB, WebVTT only'
);
insert into storage.objects (bucket_id, name) values ('captions', tests.uid('lesson1') || '/english.vtt');

-- Video rows are written only by functions --------------------------------------------------------
select tests.authenticate_as(tests.uid('editor'));
select throws_ok(
  $$ update public.lesson_videos set status = 'errored' where lesson_id = tests.uid('lesson1') $$,
  '42501', null, 'an editor cannot write video rows'
);
select throws_ok(
  $$ insert into public.lesson_videos (lesson_id) values (tests.uid('lesson2')) $$,
  '42501', null, 'an editor cannot add video rows'
);
select is(
  (select next_status::text from public.lesson_videos where lesson_id = tests.uid('lesson1')),
  'uploading', 'an editor reads the replacement status'
);
select is(
  (select count(*)::integer from storage.objects where bucket_id = 'captions'), 1,
  'an editor reads caption files'
);
select lives_ok(
  $$ insert into storage.objects (bucket_id, name) values ('captions', tests.uid('lesson1') || '/arabic.vtt') $$,
  'an editor adds a caption file'
);
-- Storage refuses direct deletes from SQL (the Storage API deletes), so check the policy itself.
select ok(
  exists (select 1 from pg_policies where schemaname = 'storage' and tablename = 'objects'
          and policyname = 'captions: editors remove' and cmd = 'DELETE'),
  'editors may remove caption files through the Storage API'
);

select tests.authenticate_as(tests.uid('admin'));
select is(
  (select count(*)::integer from storage.objects where bucket_id = 'captions'), 2,
  'an admin reads caption files'
);

select tests.authenticate_as(tests.uid('editor'), 'aal1');
select is(
  (select count(*)::integer from storage.objects where bucket_id = 'captions'), 0,
  'an editor on a weak session reads no caption files'
);
select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('captions', tests.uid('lesson1') || '/weak.vtt') $$,
  '42501', null, 'an editor on a weak session adds no caption files'
);

select tests.authenticate_kid(tests.uid('kid1'));
select is(
  (select count(*)::integer from storage.objects where bucket_id = 'captions'), 0,
  'a kid reads no caption files'
);
select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('captions', tests.uid('lesson1') || '/kid.vtt') $$,
  '42501', null, 'a kid adds no caption files'
);
select throws_ok(
  $$ update public.lesson_videos set mux_playback_id = 'mine' where lesson_id = tests.uid('lesson1') $$,
  '42501', null, 'a kid cannot write video rows'
);

select tests.authenticate_as(tests.uid('parent1'));
select is(
  (select count(*)::integer from storage.objects where bucket_id = 'captions'), 0,
  'a parent reads no caption files'
);

select tests.authenticate_as(tests.uid('teacher1'));
select throws_ok(
  $$ insert into storage.objects (bucket_id, name) values ('captions', tests.uid('lesson1') || '/t.vtt') $$,
  '42501', null, 'a teacher adds no caption files'
);

select tests.authenticate_anon();
select is(
  (select count(*)::integer from storage.objects where bucket_id = 'captions'), 0,
  'anonymous callers read no caption files'
);

select * from finish();
rollback;
