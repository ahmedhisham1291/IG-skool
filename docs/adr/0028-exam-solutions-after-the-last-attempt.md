# 0028 Exam solutions after the last attempt

- Status: accepted
- Date: 2026-12-07
- Work item: W32
- Changed by: 0193 (only for an exam that may repeat a question)

## Context

An exam allows 2 attempts by default and the grade is the best one. The review showed every answer key and worked solution right after each submission, so a kid could hand in a blank first attempt, read the solutions and score full marks on the second (docs/SECURITY_REVIEW.md, A-01). The owner decided to hide exam solutions until the last attempt.

## Decision

- `get-attempt-review` decides, on every call, whether the solutions are open. For a kid or a parent they open when the exam is finished for that kid: every allowed attempt is closed (submitted or expired), or one closed attempt scored full marks. The rule is `examFinished()` in `packages/shared`; an attempt in progress does not count as used.
- Until then each question carries only the kid's answer, `is_correct`, `marks_awarded` and a plain feedback (`correct`, `incorrect` or `no_answer`). `correct_choice` and `solution_md` are left out of the JSON, not sent empty. The answer also says `solutions_open` and `attempts_left`.
- Once open, the solutions show for all of the kid's attempts at that exam. Teachers of the kid and admins always see them. Quizzes and single-attempt exams behave as before.
- The engine's detailed feedback codes (`precision`, `wrong_form`, `missing_unit`, `wrong_unit`) hint at the key, so clients lose read access to `attempt_answers.feedback`; the functions still store and read it.
- Raising `max_attempts` simply reopens the question: the solutions close again until the new attempts are used.

## Options considered

- Count the first attempt only: changes the grade rule the product already explains to parents.
- Open solutions after a date: needs a date per exam and still leaks between kids of the same class.
- Hide the fields in the apps only: the server would still send them, and every client is treated as hostile.

## Consequences

A kid who used one of two attempts learns which answers were wrong but not why; the phone review says so and offers "Try again". Per-question marks stay visible; the engine gives all or nothing, so they add nothing beyond right or wrong. Editors are not readers of attempts (`get-attempt-review` refuses them), as before.
