-- Review 20 Dec morning (E-13): nothing cleared a video upload that was started and never sent.
-- Mux sends no event when a direct upload times out, so `next_status` (a replacement) or `status`
-- (a first upload) stayed `uploading`: the panel polled for ever, the lesson's captions waited and
-- the reconcile job skipped the row.
-- * lesson_videos.upload_started_at: when startUpload made the row's newest upload link. Rows with
--   an upload still waiting get their last change as a stand-in (never earlier than the real start).
-- * video_upload_waits(): true while some upload has no asset an upload link's life and a margin
--   after it started (UPLOAD_URL_TTL_S = 3600 s, plus 15 minutes: VIDEO_UPLOAD_SWEEP_AFTER_S).
-- * housekeeping_if_due() then calls storage-cleanup, which asks Mux for each such upload and
--   adopts an asset Mux created (as the webhook would have), or cancels and clears an upload Mux
--   says is dead. Mux decides; the time only says when to ask (docs/adr/0011, addendum).

alter table public.lesson_videos add column upload_started_at timestamptz;

comment on column public.lesson_videos.upload_started_at is
  'When the newest upload link of the row was made; storage-cleanup asks Mux about an upload still without an asset after the link''s life.';

update public.lesson_videos v set upload_started_at = v.updated_at
where (v.status = 'uploading' and v.mux_asset_id is null)
   or (v.next_status = 'uploading' and v.next_asset_id is null);

create function public.video_upload_waits()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.lesson_videos v
    where v.upload_started_at < now() - interval '75 minutes'
      and ((v.status = 'uploading' and v.mux_asset_id is null)
        or (v.next_status = 'uploading' and v.next_asset_id is null))
  )
$$;

revoke all on function public.video_upload_waits() from public, anon, authenticated;
grant execute on function public.video_upload_waits() to service_role;

-- housekeeping_if_due (20261215120100) with the waiting uploads as a second reason to call.
create or replace function public.housekeeping_if_due()
returns bigint
language plpgsql
volatile
security definer
set search_path = ''
as $$
begin
  delete from public.rate_limits r where r.window_start < now() - interval '2 days';
  if exists (select 1 from public.storage_deletions)
     or exists (
       select 1 from storage.objects o
       where o.bucket_id in ('attachments', 'question-images', 'captions', 'lesson-images')
         and o.created_at < now() - interval '1 day'
         and not public.storage_path_in_use(o.bucket_id, o.name))
     or public.video_upload_waits()
  then
    return public.invoke_scheduled_function('storage-cleanup');
  end if;
  return null;
end;
$$;
