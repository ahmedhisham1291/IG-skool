# 0045 Caption list versions, no reuse of shown exam questions, and moving a kid between years

- Status: accepted
- Date: 2026-12-13
- Work item: W40

## Context

W35 left two races and W34 one open question:

- **Captions.** `mux-upload-url` (an editor adds or removes a caption track) and `mux-webhook` (Mux reports a track ready, errored or deleted) both read `lesson_videos.text_tracks`, changed the list and wrote the whole list back, matching only on `mux_upload_id`. When the two interleaved, the second write dropped the first one's change: a new track vanished from the list, or a ready track stayed "preparing".
- **Exam questions reused.** `get-attempt-review` withholds the key of a question that also sits in another published exam the kid has not finished. A draft exam was not counted (so a draft could not hold reviews back for good), but then a question in a draft that is published later, or added to an exam after a review, may already have been shown with its answer.
- **Year moves.** The progress views show a kid's lessons of their current year only. A parent who moves a child to the wrong year and back needs the child's work back.

## Decision

- **Captions:** `lesson_videos.tracks_version` counts the writes of `text_tracks`. Every writer goes through `changeTracks()` in `functions/_shared/video_tracks.ts`: it applies its change to the list it read and writes only while `tracks_version` (and `mux_upload_id`) still hold what it read; otherwise it reads the row again and applies the change to the new list, up to four times. When the video itself was replaced meanwhile, the writer stops (`conflict` for the editor, a retry for Mux), as before.
- **Exam questions:** the smallest rule that closes the gap without blocking work is to judge an exam when it goes live. A published exam cannot gain a question, and an exam cannot be published, while one of its questions is also in another exam with a closed attempt (submitted or expired), because that attempt's review may have shown the key. Drafts stay free to build. The check is a pair of deferred constraint triggers (`check_exam_key_revealed()`), so a save that drops the shown question and publishes in the same call is judged on the result, and the builder's upsert of rows the exam already had is not checked again. The panel shows "A question here is also in another exam that students have finished..." (SQLSTATE `IG001`). W35's review rule stays as it is for questions shared before any attempt.
- **Year moves:** nothing is deleted when the year changes, so moving back restores everything. pgTAP `179_year_round_trip` proves it.

## What a parent sees after moving a child to another year

- The child's lesson list, progress, completed lessons and the grade totals on the parent's home show the new year's lessons only. Work from the old year is not lost and comes back as it was when the child is moved back.
- The attempts list and "Time spent" keep showing everything the child did, whatever the year.
- Teachers see the same: their class pages count the child's current year.

## Options considered

- Count draft exams too in `get-attempt-review`: closes the draft case but not a question added to an exam after a review, and a forgotten draft would hold solutions back for good.
- Refuse any reuse of a question in two exams: simplest, but blocks shared section tests built before launch.
- A per-kid check (only kids who saw the key and can take the new exam): exact, but needs the review rule written again in SQL. The rule above is a superset of what was shown and stays in one place.
- For captions, an atomic SQL update of one entry: needs a function per change kind (add, replace by name, remove, set status); one version column covers all of them.

## Consequences

An editor who wants to reuse a question that students have seen in a finished exam writes a new one (or duplicates it). Existing published exams that already share questions are not touched. Mux track webhooks may now be retried a few times internally under heavy editing; the answer to Mux is unchanged.
