-- W40: the caption list of a video is written by mux-upload-url (an editor adds or removes a
-- track) and by mux-webhook (Mux reports a track ready, errored or deleted). Both read the row,
-- change the list and wrote the whole list back, so when the two interleaved one change was lost.
-- tracks_version is bumped on every write of text_tracks; a writer applies its list only to the
-- version it read and otherwise reads again (functions/_shared/video_tracks.ts, adr 0045).

alter table public.lesson_videos
  add column tracks_version integer not null default 0 check (tracks_version >= 0);

comment on column public.lesson_videos.tracks_version is
  'Bumped on every write of text_tracks; writers compare and set on it (adr 0045).';
