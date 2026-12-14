# 0078 The unit test lock counts completable lessons; one published unit test per unit

- Status: accepted
- Date: 2026-12-14
- Review of 14 Dec night; follows 0029, 0067 and 0070

## Context

0070 locks a unit test until the kid has completed every published lesson of its section. A lesson
with no ready video and no published exam can never be completed (0029: `lesson_completable()`,
`completeIfDone`), and every other total leaves it out. One such lesson kept the test locked for
good while the section header read "4 of 4 lessons done". Separately, nothing in the database held
a unit to one test: the panel let staff publish a second section exam, which the phone then showed
in one place and hid in another.

## Decision

- **The lock counts what the rest of the app counts.** `v_unit_test_progress` counts only
  published lessons for which `lesson_completable()` is true, as `v_section_progress` does
  (migration `20261214210400_unit_test_lock_completable.sql`). The rule stays in the view; the
  phone, the panel and `start-attempt` read `locked`, `lessons_done` and `lessons_total` and never
  recount. A lesson that later gets a ready video or a published exam counts again and locks the
  test until it is done, as a newly published lesson does (0070).
- **One published unit test per section.** A partial unique index on `assessments (section_id)`
  where `kind = 'exam'` and `published`. Drafts may wait beside the live one, so staff can prepare
  a replacement; the lesson rule (one quiz and one exam per lesson, drafts included) is not
  changed. Before the index is built, the migration sets back to draft every published section
  exam but one per section (the one kept has the most attempts, then the oldest). Nothing is
  deleted, so attempts stay; the index build cannot fail on rows the panel allowed before.
- The panel answers a second published unit test with its own message (`unitTaken`), as it does
  for a lesson's second quiz or exam. The publishing pipeline creates unit tests as drafts; its
  `publish_unit_test` fails with the unique error if staff published another one by hand, and the
  run reports it.
- **The kid's row keeps the grade when the test locks again.** With lessons left and a best
  result, the row shows the grade arc and "Best x%, y of z lessons done", as the parent's screen
  keeps the grade beside the lock. The teacher's panel page shows "Locked, y of z lessons done"
  from the same columns, except while an attempt is in progress (it may finish, 0070).
- **An exam with no questions.** Checked and left as it is: the panel's builder refuses to publish
  a quiz or exam without questions (`assessmentInputSchema`, parsed again in the server action),
  the pipeline publishes a lesson's assessments only when they hold questions and its schemas
  need at least one, a question in an assessment cannot be deleted (`on delete restrict`), and the
  builder is the only panel path that changes `published` on an assessment. Only an editor's
  hand-made API call around the panel could do it; changing `lesson_completable()` to look at the
  questions would need it to read `assessment_questions`, which kids, parents and teachers cannot.

## Consequences

A unit with a notes-only lesson opens once the other lessons are done. A database that had two
published unit tests in a section keeps one live after the migration; the other is a draft that
staff can publish after unpublishing the first.
