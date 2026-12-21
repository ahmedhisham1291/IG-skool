-- An upload whose asset is known but whose ready event never arrived keeps housekeeping_if_due()
-- calling storage-cleanup, which asks Mux for the asset: video_upload_waits() is true while any
-- upload is still `uploading` 75 minutes after it started, with or without an asset.
begin;
create extension if not exists pgtap with schema extensions;

select plan(11);

select tests.make_world();

select is(public.video_upload_waits(), false, 'two ready videos: nothing waits');

-- A first upload of lesson2 that arrived: its asset was adopted, its ready event never came.
update public.lesson_videos
set status = 'uploading', mux_upload_id = 'up-first', mux_asset_id = 'asset-first', mux_playback_id = null,
    upload_started_at = now() - interval '76 minutes'
where lesson_id = tests.uid('lesson2');
select is(public.video_upload_waits(), true, 'a first upload with an asset, still uploading after 75 minutes, waits');

update public.lesson_videos set upload_started_at = now() - interval '74 minutes' where lesson_id = tests.uid('lesson2');
select is(public.video_upload_waits(), false, 'not before the margin has passed: the event has its time');

update public.lesson_videos set upload_started_at = now() - interval '2 days' where lesson_id = tests.uid('lesson2');
select is(public.video_upload_waits(), true, 'and for as long as it stays uploading, also after Mux stopped retrying');

update public.lesson_videos set status = 'ready', mux_playback_id = 'play-first' where lesson_id = tests.uid('lesson2');
select is(public.video_upload_waits(), false, 'once the video is ready nothing waits');

update public.lesson_videos set status = 'errored', mux_playback_id = null where lesson_id = tests.uid('lesson2');
select is(public.video_upload_waits(), false, 'a failed video does not wait');

update public.lesson_videos set status = 'uploading', mux_upload_id = null, mux_asset_id = null where lesson_id = tests.uid('lesson2');
select is(public.video_upload_waits(), false, 'a row without an upload has nothing to ask Mux about');
update public.lesson_videos set status = 'errored' where lesson_id = tests.uid('lesson2');

-- A replacement of lesson1 whose asset is known.
update public.lesson_videos
set next_upload_id = 'up-next', next_asset_id = 'asset-next', next_status = 'uploading',
    upload_started_at = now() - interval '3 hours'
where lesson_id = tests.uid('lesson1');
select is(public.video_upload_waits(), true, 'a replacement with an asset, still uploading, waits');

update public.lesson_videos set next_status = 'errored' where lesson_id = tests.uid('lesson1');
select is(public.video_upload_waits(), false, 'a failed replacement does not wait');

select ok(
  (select prosrc from pg_proc where oid = 'public.housekeeping_if_due()'::regprocedure) ~ 'video_upload_waits\(\)',
  'housekeeping_if_due() still calls storage-cleanup while an upload waits'
);
select ok(
  not has_function_privilege('anon', 'public.video_upload_waits()', 'execute')
    and not has_function_privilege('authenticated', 'public.video_upload_waits()', 'execute')
    and has_function_privilege('service_role', 'public.video_upload_waits()', 'execute'),
  'only the functions and the scheduler can ask'
);

select * from finish();
rollback;
