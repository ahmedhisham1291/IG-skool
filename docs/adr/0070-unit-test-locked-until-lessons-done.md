# 0070 A unit test stays locked until the kid has completed every lesson of the unit

- Status: accepted
- Date: 2026-12-14
- Work item: W81

## Context

W66c (0067) let a kid start an end-of-unit test at any time, with a gentle note above Start while
lessons of the unit were unfinished. The owner answered the open question of
docs/CONTENT_AGENT_BRIEF.md: the test should stay locked until the kid has completed every lesson.

## Decision

- "Completed" is the existing rule: `lesson_progress.completed_at` is set (90% of the video watched
  and the exam submitted once). Only **published** lessons of the section count; a section with no
  published lesson is not locked. A lesson published later locks the test again until it is done.
- The rule lives once, in SQL: `v_unit_test_progress` gains `lessons_done`, `lessons_total` and
  `locked` (appended columns, migration `20261214180000_unit_test_lock.sql`). The view keeps
  `security_invoker`, so the kid, the parent and the kid's teachers read the counts through
  `kid_unit_test_progress()` under the same RLS as before; no answer data is involved.
- The real gate is `start-attempt`: for a section exam it reads `locked` with the service role and
  refuses a new attempt with the error code `unit_test_locked` (409). A missing row counts as
  locked. Parents, teachers, editors and admins do not take tests; the function's guard already
  refuses them.
- **An attempt already open may finish.** The check runs only when a new attempt would start, after
  an open attempt is resumed, so a kid who started before the rule (or before a new lesson was
  published) does not lose the attempt; answer-question and submit-attempt are unchanged.
- The phone shows the test row shut with "x of y lessons done" as the brass arc and the line
  "Finish all the lessons in this unit to open the test"; the parent's section screen says
  "Unit test locked until all lessons are done". The gentle note is removed.

## Consequences

A kid cannot use a unit test as a pre-test. An attempt in progress shows "in progress" on both
apps even while the unit is locked again.

## Addendum (review of 27 December, B-24): the database holds the number of attempts

`start-attempt` counted a kid's attempts at an exam and then inserted, so a start, a hand-in and
another start timed against each other could open one attempt more than `max_attempts`, after the
solutions were shown. The trigger `attempts_exam_limit` (`check_exam_attempt_limit()`) now counts at
the insert, under the kid's row lock, after waiting for a hand-in of the open attempt that is under
way. Beside an attempt that is still open it leaves the refusal to `attempts_one_open_idx`, so two
starts at once still get the same attempt. Its error `IG005` reaches the caller as `conflict`. The
limit holds for every writer, the service role included; lowering `max_attempts` closes no attempt.
`start-attempt` keeps its check for the early answer, from the list it reads for the draw, and counts
apart only when it resumes (P-18).
