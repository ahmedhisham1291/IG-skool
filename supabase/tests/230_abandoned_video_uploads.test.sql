-- E-13: an upload nobody finished makes housekeeping_if_due() call storage-cleanup, which settles it
-- with Mux. video_upload_waits() says when: some upload without an asset 75 minutes (the upload
-- link's hour and a margin) after upload_started_at. Only the scheduler and the functions may ask.
begin;
create extension if not exists pgtap with schema extensions;

select plan(16);

select tests.make_world();

select has_column('public', 'lesson_videos', 'upload_started_at', 'lesson_videos.upload_started_at');
select col_type_is('public', 'lesson_videos', 'upload_started_at', 'timestamp with time zone', 'a time with zone');
select col_is_null('public', 'lesson_videos', 'upload_started_at', 'empty for rows without an upload link');

select is(public.video_upload_waits(), false, 'two ready videos: nothing waits');

-- A replacement of lesson1, started 76 minutes ago and never sent.
update public.lesson_videos
set next_upload_id = 'up-late', next_status = 'uploading', upload_started_at = now() - interval '76 minutes'
where lesson_id = tests.uid('lesson1');
select is(public.video_upload_waits(), true, 'a replacement without an asset after 75 minutes waits');

update public.lesson_videos set upload_started_at = now() - interval '61 minutes' where lesson_id = tests.uid('lesson1');
select is(public.video_upload_waits(), false, 'not before the link''s hour and the margin have passed');

update public.lesson_videos
set next_asset_id = 'asset-late', upload_started_at = now() - interval '3 hours'
where lesson_id = tests.uid('lesson1');
select is(public.video_upload_waits(), true, 'a replacement with an asset still uploading waits too (20261221180000)');

update public.lesson_videos
set next_upload_id = null, next_asset_id = null, next_status = null
where lesson_id = tests.uid('lesson1');
select is(public.video_upload_waits(), false, 'a ready video with an old start time does not wait');

-- A first upload of lesson2.
update public.lesson_videos
set status = 'uploading', mux_upload_id = 'up-first', mux_playback_id = null,
    upload_started_at = now() - interval '2 hours'
where lesson_id = tests.uid('lesson2');
select is(public.video_upload_waits(), true, 'a first upload without an asset after 75 minutes waits');

update public.lesson_videos set status = 'errored' where lesson_id = tests.uid('lesson2');
select is(public.video_upload_waits(), false, 'a failed first upload does not wait');

update public.lesson_videos set status = 'uploading', upload_started_at = null where lesson_id = tests.uid('lesson2');
select is(public.video_upload_waits(), false, 'a row with no start time is never asked about early');

select ok(
  (select prosrc from pg_proc where oid = 'public.housekeeping_if_due()'::regprocedure) ~ 'video_upload_waits\(\)',
  'housekeeping_if_due() calls storage-cleanup while an upload waits'
);

-- Who may ask -------------------------------------------------------------------------------------
select ok(not has_function_privilege('anon', 'public.video_upload_waits()', 'execute'), 'anon cannot ask');
select ok(
  not has_function_privilege('authenticated', 'public.video_upload_waits()', 'execute'),
  'signed-in users cannot ask'
);
select ok(has_function_privilege('service_role', 'public.video_upload_waits()', 'execute'), 'the functions can ask');

select tests.authenticate_as(tests.uid('editor'));
select throws_ok(
  $$ update public.lesson_videos set upload_started_at = now() where lesson_id = tests.uid('lesson1') $$,
  '42501', null, 'an editor cannot move an upload''s start time'
);

select * from finish();
rollback;
