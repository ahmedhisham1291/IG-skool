# 0007 Attempts: server deadlines, exam answers in one submission, first answer stands

- Status: accepted
- Date: 2026-12-07
- Work item: W11

## Context

Quizzes give feedback and the worked solution after each answer and allow unlimited tries. Exams have a time limit and a maximum number of attempts, and show solutions only after submission. Clients are hostile, networks on phones are unreliable, and every call must be safe to repeat.

## Decision

- `start-attempt` sets an exam's `deadline_at` from the server clock and returns `server_now`, so the app counts down without trusting the device clock. An open attempt is returned again (`resumed: true`); the one-open-attempt index makes two calls at once open one attempt.
- Exam answers come all at once in `submit-attempt` and are marked there. A submission up to `EXAM_GRACE_S` (15 seconds; 75 since [0031](0031-submissions-under-load-and-video-coverage.md)) after the deadline is `submitted`; a later one is stored as `expired`: marked, so it can be reviewed, but it counts for neither the grade nor completion. An open exam found past its deadline and grace by any call is closed as `expired` with what it has. Every attempt that was started counts against `max_attempts`.
- In a quiz the first answer to a question stands. Sending it again returns the same result; a different answer changes nothing, because the solution has already been shown, and returns the stored result too (refused with `conflict` until 27 December 2026, see [0050](0050-answers-under-lock-and-reset-unlock.md)). A new try is a new attempt. The answer to the last question closes the attempt; `submit-attempt` closes it earlier.
- Scores are written by `score_attempt()` in SQL, which sums the stored answers under a row lock and never changes a closed attempt. Progress is written by `record_lesson_progress()`, which keeps the highest watched time and percentage and sets completion once. Both are callable by the service role only.
- `attempt_answers.feedback` stores the engine's feedback code, so a review does not depend on keys edited later.
- `save-progress` lets the watched time grow at most twice the elapsed time since the last save plus 30 seconds, and never past the video's length.
- Completion: at least 90% of the video watched and the exam submitted once. A lesson without a ready video or without a published exam skips that part.

## Options considered

- Saving exam answers one by one as they are given: survives an app restart on the server, but doubles the calls and leaves partial state to reconcile; the app keeps the answers locally and resumes with the same attempt instead.
- Letting a quiz answer be changed: the worked solution has already been shown, so a changed answer would only inflate the score.
- Marking late exams zero: loses a review a kid can learn from, with no gain, since a late attempt counts for nothing anyway.

## Consequences

The app must keep exam answers locally until submission and submit before the deadline (W12). New error codes were avoided: each function uses `conflict` for one state only (see the pull request of W11). Revisit if exams get long enough that one submission nears the 16 KB body limit, or if section-level assessments need an access rule (they answer `not_found` for now).
