-- Production, 21 December: 48 videos were uploaded while Mux had no webhook to call. The sweep of
-- 20261220110000 adopted their assets (mux_asset_id set), and then nothing looked at the rows
-- again: video_upload_waits() was true only for an upload WITHOUT an asset, and only
-- `video.asset.ready`, which Mux does not send twice, made a video ready. The rows stayed
-- `uploading` with no playback id.
-- * video_upload_waits(): true while some upload is still `uploading` an upload link's life and a
--   margin after it started, with or without its asset. housekeeping_if_due() (unchanged) then
--   calls storage-cleanup, which now also asks Mux about an adopted asset and applies what the
--   webhook would have applied: ready, errored or deleted (_shared/video_leftovers.ts,
--   docs/adr/0011, addendum of 21 December).

create or replace function public.video_upload_waits()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.lesson_videos v
    where v.upload_started_at < now() - interval '75 minutes'
      and ((v.status = 'uploading' and v.mux_upload_id is not null)
        or (v.next_status = 'uploading' and v.next_upload_id is not null))
  )
$$;

revoke all on function public.video_upload_waits() from public, anon, authenticated;
grant execute on function public.video_upload_waits() to service_role;
