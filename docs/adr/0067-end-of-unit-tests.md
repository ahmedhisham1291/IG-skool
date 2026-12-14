# 0067 End-of-unit tests

- Status: accepted; "When it opens" for kids replaced by 0070
- Date: 2026-12-14
- Work item: W66c

## Context

The data model has `assessments(kind, lesson_id null, section_id null, ...)`, so an exam can belong
to a section (a unit), but the publishing pipeline made only lesson exams, and `start-attempt`
refused any assessment without a lesson ("section-level ones have no access rule yet"). The owner
wants a test at the end of each unit. Each lesson pack holds spare questions that are in neither
its quiz nor its exam.

## Decision

**Format.** `content/year-<n>/<unit>/unit-test.json` (docs/LESSON_PACK.md, "Unit tests"): a title,
optional time limit and attempts, optional own questions written like a pack's, and an ordered
list of items. An item is a lesson question (`lesson` folder + `ref`) or an own question (`ref`).
The schema, `checkUnitTestRefs` and the key check are in packages/shared.

**Which lesson questions.** Only spares by default. A question in the lesson's quiz or exam needs
`"reuse": true` on its item: the quiz shows its worked solution after each try, and the exam
reveals it once finished, so a seen question measures memory rather than skill. With `reuse`,
the existing rule for questions shared by exams (W35) keeps a reused exam question's key hidden
in the unit test's review while the lesson exam is not finished for the kid.
Corrected by docs/adr/0074: `reuse` cannot work for a quiz question (the database keeps a question
in quizzes or in exams, never both), so the check refuses it; for an exam question the database
refuses the publish once any kid has finished that lesson exam.

**Defaults.** Left out, the time limit and attempts are the admin's exam defaults (30 minutes and
2 attempts), like a lesson exam. A unit test is usually longer: authors set `time_limit_s`.

**Identity and publishing.** The unit folder (`year-8/01-integers`) names the test. A new table
`content_unit_tests(unit_key, assessment_id, test_hash, question_refs)` (service role only, like
`content_sources`) records it. `sync_unit_test` saves the own questions by ref, resolves the items
(lesson questions by the lesson folders' recorded refs: the same questions, never copies), updates
the same exam in place (published state kept; limits kept when the file leaves them out; a
question taken out leaves it; attempts untouched) and records the row, all in one transaction.
The tool runs unit tests after the unit's lessons and skips an unchanged file by its hash.

**When it opens.** The pipeline publishes the test once every lesson of the unit is published
(`publish_unit_test`), and never unpublishes it; staff can still hide it in the panel. It is not
locked behind the kid's own progress: a kid who has not finished the unit's lessons sees a gentle
note above the Start button and may still take it. (Owner question: should it instead stay locked
until the kid has completed every lesson of the unit?)

**Access.** A section exam follows the section: published, its section and subject published, the
kid's year allows the section (`year_allows_section`) and the free period is on
(`can_access_section`, the section form of `can_access_lesson`). Solutions follow the lesson exam
rule: after the last attempt or a full-marks attempt. A unit test does not change lesson
completion; its grade is the best percentage, shown beside the lesson grades.

## Consequences

- The four Year 8 lessons are untouched: a unit without `unit-test.json` sends nothing new.
- Moving a lesson question between a pack's spares and its quiz or exam can make the unit test
  fail its check: the run says which item, and nothing is sent for that test.
- A unit test's own questions cannot have pictures yet.
