# 0074 Hiding is remembered: unit tests, lessons published by hand, sections and subjects

- Status: accepted
- Date: 2026-12-14
- Work item: review of 14 Dec, night

## Context

docs/CONTENT_PIPELINE.md ("Hide it now") and docs/adr/0057 promise that what staff hide in the
panel stays hidden until its content changes. The review found three places where a publishing
run still put hidden content back live:

1. A unit test (docs/adr/0067). `publish_unit_test()` published any unpublished unit test once the
   unit's lessons were published, and the tool sent an unchanged, unpublished test on every run.
2. A lesson imported by the pipeline, published by hand in the panel and hidden again before any
   run saw it live. It had no published hashes, so `publish_content_lesson()` published it (0057
   recorded this gap under Consequences).
3. A section or a subject. `publish_content_lesson()` set both to published with every draft
   lesson it published, so a unit that staff hid came back with the first new lesson merged into
   it.

The same review found that `"reuse": true` in a unit test promised more than the database allows,
and that `score_attempt()` counted the score and the maximum with different marks when marks
changed during a quiz attempt.

## Decision

- **Unit tests.** `content_unit_tests.published_test_hash` is the `test_hash` that was last live.
  `publish_unit_test()` records it when it publishes, and leaves an unpublished test whose hash is
  that one as it is. It still answers the lessons waiting (an integer, so a function deployed
  before this migration keeps working): 0 while the test stays unpublished means staff hid it. The
  function answers `kept_hidden`, the tool notes `test=kept_hidden` and the run summary says why.
  The migration fills the column for every unit test that is live today.
- **Hiding records what was live.** One trigger function, `remember_hidden_content()`, runs when a
  lesson goes from published to draft and when a unit test (a section exam) is unpublished. It
  records the current hashes (`content_sources.published_pack_hash` and `published_video_hash`
  where a pack hash exists; `content_unit_tests.published_test_hash`). Hiding then always means
  "keep this content hidden", whoever published it and whatever a run updated while it was live.
  `publish_content_lesson()` and its kept-hidden test are unchanged.
- **Sections and subjects.** `ever_published` on both tables is true once the row has been
  published. A trigger keeps it (`published or` its old value), so no client can set or clear it.
  The migration sets it for the rows published today, with the audit and `updated_at` triggers
  off for that one update (it is not a content change, and `updated_at` is the panel's save
  version). `publish_content_lesson()` publishes a section or a subject only when it is unpublished
  and was never published. The lesson itself is published as before; the function answers
  `unit_hidden` when its section or subject is unpublished, the tool notes `unit=kept_hidden` and
  the summary says the lesson shows when staff publish the unit again.
- **Reuse.** `checkUnitTestRefs` refuses a lesson's quiz question even with `reuse` (the trigger
  `check_question_kind` never lets a quiz question into an exam). An exam question with `reuse` is
  still accepted at check time, and the docs say plainly that the publish fails once any kid has
  finished that lesson exam (`exam_key_revealed()`), which the check cannot know.
- **Scores.** Marking is all or nothing (packages/shared/src/marking/mark.ts), so in
  `score_attempt()` an answer that earned marks counts its question's current marks, the marks
  `max_score` counts. Attempts from before the question snapshot (docs/adr/0047) keep their stored
  marks. The question snapshot, the questions left out (`p_void`) and the row lock (docs/adr/0050)
  are unchanged.

## Options considered

- A memory per lesson of who hid it (refused in 0057 for the same reason): the hashes already say
  whether the content is the one hidden; recording them at hide time closes the gap with no new
  state.
- A timestamp for sections and subjects (`first_published_at`): the backfill could not know the
  real time, and only the yes or no is needed.
- Compute `ever_published` from `audit_log`: the audit is a record for people, not a rule, and
  editors' SQL changes and seed data do not always pass through it.
- Change the answer of `publish_unit_test()` or `publish_content_lesson()`: a function deployed
  before the migration would then misread it, and the two deploy separately.
- For scores, store the marks of each answer and scale: needed only for partial marks, which the
  engine does not give.

## Consequences

- A unit or a subject that staff unpublish is never published again by a run. New lessons are
  published inside it; staff show the unit in the panel when it is ready.
- A section or subject that was unpublished before this migration counts as never published (the
  database cannot tell), and is published with its next lesson as before.
- A unit test that staff hid before this migration has no recorded hash and is published by the
  next run, as before; one hidden after it stays hidden.
- A quiz attempt open when marks change is scored with the new marks. A kid with every answer right
  gets 100%.
