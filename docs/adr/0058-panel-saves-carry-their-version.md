# 0058 Panel saves carry the version they were loaded with; new-item pages start empty

- Status: accepted
- Date: 2026-12-14
- Work item: review of 14 Dec (E-3, E-4, E-7)

## Context

- **E-3.** The lesson editor, the quiz and exam builder and the question editor saved over whatever the row held: `saveLesson` updated by id only, and `save_assessment` and `save_question` replaced the settings, the question list, the key and the solution. An editor working on an old copy (a tab left open, or a state of the route that the client cache of `cacheComponents` brings back) silently undid another editor's change or the publishing pipeline's: notes, a lesson set back to draft, marks, a corrected answer key.
- **E-4.** With `cacheComponents`, Next.js keeps a page it leaves in a hidden `<Activity>` and shows it again on the next visit. After a create, the editors move to `/<id>` with `router.replace`, so "New question" and "New quiz or exam" came back with what was just saved; a second save made a duplicate. The live spec `e2e/new-forms.live.spec.ts` showed it in CI.
- **E-7.** The builder showed a quiz's empty limits as "20" and "2" (`toDetail`), so turning a quiz into an exam saved those numbers and the admin's defaults (`set_exam_defaults`) never applied: the defaults were written twice.

## Decision

- **The version is `updated_at`.** Every write that matters moves it: the `set_updated_at` triggers of `lessons`, `assessments` and `questions` fire on each update; `save_assessment` updates the assessment row whenever it changes the question list, and `save_question` the question row whenever it changes the key; the pipeline (`sync_lesson_pack`, `publish_content_lesson`, `save_pack_*`) writes through the same rows.
- **Lessons: in the action.** `saveLesson` requires `expectedUpdatedAt` and updates with `id` and `updated_at` equal to it, in one statement. No row then means changed (the lesson still exists: `conflict`) or gone (`not_found`). The answer carries the new `updated_at`, which the editor keeps for its next save.
- **Quizzes, exams and questions: in SQL.** A forward-only migration drops `save_assessment(jsonb, jsonb, uuid)` and `save_question(jsonb, jsonb, text, uuid)` and creates them with `p_expected_updated_at timestamptz default null`, granted as before (authenticated only). With a version, the update matches it under the row lock; a row that exists but changed raises `IG002`, which the panel maps to `conflict`, and nothing is written. Both now answer `{id, updated_at}`, so the editor learns its new version from the write itself, not from a later read that another save could slip in front of. `save_pack_questions` reads the id from that answer.
- **A call without a version is the pipeline's.** The repository's copy is the source for a pipeline lesson and it writes as it is; requiring a version there would only make it read the row it is about to overwrite. The panel's actions always send one to update: `saveAssessment` and `saveQuestion` answer `bad_request` without it.
- **The form keeps what was typed.** A conflict shows the existing "This changed while you were working" message (`strings.errors.conflict`); nothing is reset, so the editor can copy their text before reloading.
- **E-4.** The editor of a new question or quiz is keyed by a round (`useNewItemRound`). After a successful create, the round moves when the page is hidden (the effect cleanup that `<Activity>` runs), so the page opens empty on the next visit. A page left before saving keeps what was typed, as before.
- **E-7.** `toDetail` shows a null limit as an empty field, like the new-assessment page. An empty limit is sent as null and `set_exam_defaults` fills it: the defaults live only in the admin's settings.

## Options considered

- A version column or counter per table: one more column and trigger on three tables for what `updated_at` already gives, at microsecond precision, inside the rows the pipeline already writes.
- Checking the version in the actions with a read before the write: two calls, and a save can land between them.
- Requiring a version on every call of the SQL functions: the pipeline would read and pass back the version of the row it overwrites anyway, and every existing caller and test would change for no protection.
- E-4: resetting the form right after the create: the form empties on screen before the navigation ends. Keeping the `/new` pages out of the client cache: it would depend on framework settings that move between versions, and the editor would still hold state across a hide and show.
- Comparing only the fields of the form (lessons): a reorder of the section also moves a lesson's `updated_at`, so a save after one is refused although the form's fields did not change. Rare, harmless (reload and save again), and simpler than per-field comparison.

## Consequences

- A stale form can no longer overwrite a newer lesson, quiz, exam, question or answer key from the panel; the editor is told and keeps their text.
- An editor who calls the SQL functions directly without a version still writes over the row, as the pipeline does. That is not a security boundary: an editor may change content anyway.
- A lesson reordered in its section, or a question changed by the pipeline, refuses a save from a form opened before; the editor reloads and saves again.
