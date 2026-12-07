# 0027 Pictures by reference, reorder in one call, functions deployed from one folder

- Status: accepted
- Date: 2026-12-07
- Work item: W23

## Context

Kids could not see question images: the `question-images` bucket is private and only editors read it. Lesson notes had no pictures at all, and notes are untrusted input. Reordering wrote one row per call, so a failure half way left a list half reordered. The Edge Functions imported `packages/shared` from outside `supabase/`, which the local edge runtime cannot see and which a deploy may not upload.

## Decision

- Question images: `start-attempt` and `get-attempt-review` hand out a signed link of 10 minutes per picture with each question (`image_url`, `image_expires_at`). A new function, `image-url`, gives fresh links for one attempt (to whoever may see the attempt; a question outside it is `not_found`) or for one lesson's notes (after `can_access_lesson()`). The phone renews links a minute before they expire while a screen shows them, and once more when a picture fails to load. Renewing goes through `image-url`, never `start-attempt`, which would open a new exam attempt once the old one closed.
- Pictures in notes: a private `lesson-images` bucket with files at `<lesson id>/<random>.<png|jpg|webp>`, checked by their bytes in the panel and by the bucket. Notes name a picture of their own lesson on a line of its own: `![description](lesson-image:<name>)`. Only such lines become pictures (`splitNotes` in `packages/shared`); any other address stays text, and HTML stays stripped. The phone draws pictures natively beside the MathView text, so the maths WebView still loads only bundled content. No table: a picture is in use while its lesson's notes name it, and `storage-cleanup` removes the rest (at once for a deleted lesson, after a day otherwise).
- Reorder: `reorder_content(kind, ids, parent)` in SQL, `security invoker`, editors and admins with a strong session only, every position or none, `PT409` when the list changed. Quiz and exam questions keep `save_assessment()`, which already writes the whole list in one call.
- Deploy: `pnpm functions:sync` copies `packages/shared/src` to `supabase/functions/_vendor/shared` (ignored by git); `deno.json` maps `@ig-skool/shared` there and `config.jsonc` names it as every function's import map. CI runs the sync, the Deno tests on the copy, and `functions:check`, which fails when a function imports a file outside `supabase/functions` or does not bundle.

## Options considered

- Markdown images with any address, filtered by host: easy to get wrong, and a signed address in the notes would expire. A name the server resolves never leaves our storage.
- A `lesson_images` table: clearer ownership, but one more table to keep in step with the notes; the notes are already the list.
- Committing the copy of `packages/shared` under `supabase/functions`: works without a step, but two copies of every rule in the repository, and a stale copy is easy to miss.
- `supabase functions deploy --use-api`, which uploads files outside the folder: does not help `functions serve`, and the CI e2e job needed the copy anyway.

## Consequences

- Run `pnpm functions:sync` before serving, testing or deploying the functions (docs/SETUP.md).
- Editors move a picture's line in the notes by hand; it is added at the end.
