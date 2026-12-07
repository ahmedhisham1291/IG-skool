# 0013 Question bank: writes through invoker functions, images through signed links

- Status: accepted
- Date: 2026-12-07
- Work item: W10

## Context

A question and its answer key live in two tables, a quiz or exam and its ordered questions in two more, and a lesson pack touches five. The web panel holds no service role key (0009), so its writes run under the editor's RLS policies, and PostgREST runs each call in its own transaction. Question images must stay private, be checked on the server, and be read through links that last 10 minutes at most.

## Decision

- Three `security invoker` SQL functions write each whole: `save_question`, `save_assessment` and `import_lesson_pack`. They run under the caller's RLS, so the access rules stay in the policies, and a failure leaves nothing half written. The shape of a question, its key and a pack is checked before the call with the shared schemas (`authoredQuestionSchema`, `lessonPackSchema`); SQL only stores.
- Images go to the private bucket `question-images`: PNG, JPEG or WebP up to 2 MiB, enforced by the bucket, by the server action (by the file's bytes) and by a name pattern in the insert policy and a check on `questions.image_path`. Only editors and admins with a strong session can read, write or delete them. The panel shows them through signed links of 10 minutes, so the CSP's `img-src` allows the Supabase origin.
- The try-it preview marks in the editor's browser with `mark()`: the key is the editor's own form, which the editor may see.

## Options considered

- Several PostgREST calls from a server action: simpler SQL, but a failed second call leaves a question without a key or a pack half imported.
- Streaming images through a panel route instead of signed links: no CSP change, but every image passes through the panel server and the links outlive nothing useful.
- Marking the try-it on the server: a round trip for nothing; the engine is the same code.

## Consequences

- Kids and parents never read the bucket. Edge Functions that serve questions to the app (W11, W12) sign image links with the service role when a question has an image.
- A lesson pack carries no images; editors add them after the import.
