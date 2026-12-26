-- Review of 21 December, night (test server; production started empty on 21 December):
-- 20261220110000 backfilled lesson_videos.upload_started_at only for rows without an asset. A row
-- already `uploading` with its asset adopted before 20 December kept a null start, so
-- video_upload_waits() (20261221180000) and the storage-cleanup sweep never looked at it again.
-- Such a row gets its last change as its start, as the first backfill did.

update public.lesson_videos
set upload_started_at = updated_at
where upload_started_at is null
  and ((status = 'uploading' and mux_upload_id is not null)
    or (next_status = 'uploading' and next_upload_id is not null));
