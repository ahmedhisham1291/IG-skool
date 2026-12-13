# 0052 Publishing lessons from the repository

- Status: accepted
- Date: 2026-12-14
- Work item: W48

## Context

Lessons are written as folders under `content/`. Until now a person imported each pack in the
panel, recorded and uploaded the video by hand, and published. The owner wants this automated: a
merge to `main` should end with the lesson live on the test project, safely and repeatably. The
run holds powerful keys (the Supabase account token, the narration key) and the repository and its
run logs are public.

## Decision

- **One function, one key per run.** `content-publish` is the only server entry. It is not called
  with a user session (a bot would need an admin account with a second step) nor with the service
  role key in the runner. The workflow's first step, the only one that sees `SUPABASE_ACCESS_TOKEN`,
  makes 32 random bytes, stores their SHA-256 in `content_publish_tokens` (at most 3 hours by a
  check constraint; 150 minutes in practice) and hands the key to the next step, masked. The last
  step deletes it. The function refuses any other bearer before reading the body
  (`_shared/pipeline.ts`), rate limits per key, and refuses unknown fields. It can only touch
  content: subjects, sections, lessons, questions, assessments, lesson pictures, captions and the
  lesson's video. It cannot read or change people, attempts or settings.
- **The Mux keys stay on the server.** The function reuses the panel's upload rule
  (`_shared/video_uploads.ts`, lifted out of `mux-upload-url`), so the runner receives only a
  one-time direct upload address. The owner does not copy Mux keys into GitHub.
- **The same import as the panel.** `import_lesson_pack` now calls
  `import_lesson_pack_with_refs`, whose building blocks (`save_pack_questions`,
  `save_pack_assessments`) also make `sync_lesson_pack`. The rule of how a pack becomes questions
  and assessments lives once. Pictures are checked by `matchPackPictures`, lifted from the panel to
  `packages/shared`.
- **Updates in place, nothing destroyed.** `content_sources` maps a folder to its lesson with the
  pack's question refs and the hashes of the last pack, video and captions. A changed pack updates
  the same lesson, questions (by ref), quiz and exam; attempts and answers are never deleted. A
  deleted lesson takes its row with it, and the folder is imported anew.
- **Narration from the voice's own timings.** One synthesis per scene with character timestamps,
  cached by a hash of the text and the voice settings; scenes joined at -16 LUFS. A measured
  quality bar (1080p, audio and video length, captions against the narration, loudness) stops a
  bad video before upload.
- **Only main publishes.** The workflow runs on pushes to `main` and by hand on `main`; any other
  ref stops at once. Pull requests never start it, so forks never see secrets. Inputs reach the
  shell through the environment only and are checked against a pattern.

## Options considered

- The service role key fetched at run time in the runner: simpler, but every step after it could
  read and change every table, kids' data included.
- A dedicated Postgres role limited to content tables: PostgREST would need a JWT signed for that
  role, so the JWT secret in the runner, which is worse.
- Mux keys as GitHub secrets: a second copy of keys the server already has.

## Consequences

- The publish step holds a key that can change content for up to 150 minutes; content is reviewed
  in pull requests before it reaches `main`.
- Every run applies pending migrations and redeploys `content-publish` and `mux-upload-url` on the
  test project, so the server matches `main`.
- Published lessons are updated live when their folder changes; a bad change is rolled back by
  reverting it (docs/CONTENT_PIPELINE.md).
