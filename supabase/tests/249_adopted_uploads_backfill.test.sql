-- Review of 21 December, night (migration 20261226220300): an upload already `uploading` with its
-- asset adopted before upload_started_at existed kept a null start, so video_upload_waits() never
-- saw it. The migration's statement, repeated here on fixture rows, gives it its last change as
-- its start; rows that do not wait keep a null start.
begin;
create extension if not exists pgtap with schema extensions;

select plan(5);

select tests.make_world();

-- lesson2: a first upload whose asset was adopted on 18 December; lesson1: a ready video.
alter table public.lesson_videos disable trigger lesson_videos_updated_at;
update public.lesson_videos
set status = 'uploading', mux_upload_id = 'up old', mux_asset_id = 'asset old', mux_playback_id = null,
    upload_started_at = null, updated_at = '2026-12-18 10:00:00+00'
where lesson_id = tests.uid('lesson2');
update public.lesson_videos set upload_started_at = null where lesson_id = tests.uid('lesson1');
alter table public.lesson_videos enable trigger lesson_videos_updated_at;

select is(public.video_upload_waits(), false, 'before: the adopted upload with no start is never seen');

update public.lesson_videos
set upload_started_at = updated_at
where upload_started_at is null
  and ((status = 'uploading' and mux_upload_id is not null)
    or (next_status = 'uploading' and next_upload_id is not null));

select is(public.video_upload_waits(), true, 'after: it waits, so the sweep asks Mux about it');
select is((select upload_started_at from public.lesson_videos where lesson_id = tests.uid('lesson2')),
  '2026-12-18 10:00:00+00'::timestamptz, 'its start is its last change');
select is((select upload_started_at from public.lesson_videos where lesson_id = tests.uid('lesson1')),
  null::timestamptz, 'a ready video keeps a null start');
select ok(
  (select prosrc from pg_proc where oid = 'public.video_upload_waits()'::regprocedure) ~ 'upload_started_at <',
  'video_upload_waits() still reads the start');

select * from finish();
rollback;
