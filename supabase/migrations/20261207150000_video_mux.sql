-- W07: video with Mux. lesson_videos gains the state of a replacement upload, the Mux error
-- messages and the caption tracks; a private bucket holds the caption files that Mux fetches
-- through a short signed URL. Rows are still written only by mux-upload-url and mux-webhook.

alter table public.lesson_videos
  add column error_message text check (char_length(error_message) <= 500),
  -- A replacement upload: the current video keeps playing until this one is ready.
  add column next_upload_id text unique,
  add column next_asset_id text unique,
  add column next_status public.video_status check (next_status is distinct from 'ready'),
  add column next_error_message text check (char_length(next_error_message) <= 500),
  -- [{ id, language_code, name, closed_captions, status, storage_path }]
  add column text_tracks jsonb not null default '[]'::jsonb check (jsonb_typeof(text_tracks) = 'array'),
  add constraint lesson_videos_next_consistent check ((next_upload_id is null) = (next_status is null));

comment on column public.lesson_videos.next_upload_id is
  'Mux upload that will replace the current video once its asset is ready.';
comment on column public.lesson_videos.text_tracks is
  'Caption tracks of the current Mux asset, kept in step by mux-upload-url and mux-webhook.';

-- The webhook finds a row by an upload, an asset or a track id.
create index lesson_videos_text_tracks_idx on public.lesson_videos using gin (text_tracks jsonb_path_ops);

-- Caption files: private, WebVTT only, 1 MB at most. Editors and admins on a strong session
-- manage them; nobody else reads them (players get the captions inside the signed stream).
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('captions', 'captions', false, 1048576, array['text/vtt'])
on conflict (id) do nothing;

create policy "captions: editors read" on storage.objects for select to authenticated
  using (bucket_id = 'captions' and (select public.is_editor()) and (select public.strong_session()));
create policy "captions: editors add" on storage.objects for insert to authenticated
  with check (bucket_id = 'captions' and (select public.is_editor()) and (select public.strong_session()));
create policy "captions: editors change" on storage.objects for update to authenticated
  using (bucket_id = 'captions' and (select public.is_editor()) and (select public.strong_session()))
  with check (bucket_id = 'captions' and (select public.is_editor()) and (select public.strong_session()));
create policy "captions: editors remove" on storage.objects for delete to authenticated
  using (bucket_id = 'captions' and (select public.is_editor()) and (select public.strong_session()));
