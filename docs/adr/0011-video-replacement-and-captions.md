# 0011 Video: replacement beside the live video, captions through the bucket

- Status: accepted
- Date: 2026-12-07
- Work item: W07

## Context

A lesson has one Mux video, played only with signed tokens. Editors must be able to replace a video and add `.vtt` captions. Mux needs time to process an upload, its webhooks may arrive late, twice or out of order, and Mux adds a text track only from a URL it downloads. The Mux credentials must stay in the functions.

## Decision

- `lesson_videos` keeps the current video in its fixed columns and a replacement in new `next_upload_id`, `next_asset_id`, `next_status` and `next_error_message` columns. The current video keeps playing until `video.asset.ready` arrives for the replacement; `mux-webhook` then swaps it in and deletes the old asset. Captions belong to an asset, so they are cleared by the swap and are added again by the editor.
- Every webhook update is conditional on the row still holding the upload it was read with; when it no longer does, the event fails with 500 and Mux retries it.
- `mux-upload-url` takes a `kind`: `video`, `captions` or `remove_captions`, so the three editor actions on Mux share one guarded function instead of adding functions to the fixed list.
- Caption files are uploaded by the editor to the private `captions` bucket (WebVTT only, 1 MB); the function gives Mux a 10-minute signed URL. Tracks are kept in `lesson_videos.text_tracks`.
- Assets carry the passthrough `igskool:lesson:<lesson id>`. An asset of this app that no row points at (an upload replaced before it finished) is deleted when it becomes ready.

## Options considered

- Replace in place (the lesson has no video until the new one is ready): simpler, but kids lose the video for minutes.
- A separate `lesson_video_uploads` table: cleaner history, but more joins and RLS for a state that has at most one pending upload.
- Sending the caption text in the request body: no bucket, but the function body limit is 16 KB and Mux still needs a URL.

## Consequences

Each Mux environment must serve one Supabase project, or the orphan clean-up of one could delete assets of the other. Captions of a replaced video must be uploaded again. Concurrent caption edits by two editors can lose one track record (Mux keeps the track); acceptable with few editors.
