# 0204 The answers of an open exam are saved on the server

- Status: accepted
- Date: 2027-01-02
- Work item: W575
- Changes: 0031 and 0054 (the answers of an exam were on the phone only until it was handed in)

## Context

An exam hands itself in when its time is over, but only while the app runs. With the phone put away, nothing ran; the kid came back later than the 75 seconds of grace, the exam was stored as expired, and it used one of the four attempts.

## Decision

- The phone sends every answer given so far to `save-exam-answers`: 4 seconds after a change, and at once when the app is left. Each save replaces the one before. They are kept in `exam_drafts`, which no client reads, and go when the attempt is closed. Nothing is marked, and the answer says only whether it was saved.
- The server takes them until the deadline and its grace, as it takes a hand-in.
- A hand-in in time counts as before, whatever was saved.
- After that, the first call about the attempt (the late hand-in, opening the exam, its review) hands in what was saved, as of the deadline. Answers that arrive later do not count. With no answer saved the exam expires as before.

## Options considered

- Counting a late hand-in by the time the phone says it was answered: the phone's clock is the kid's to change.
- A job that closes overdue exams every minute: the grade would appear without the kid coming back, but the first call already closes it, and nobody waits for it.

## Consequences

- An exam left after a few answers and never finished now counts with a low mark, where it expired before. The chapter grade is the best attempt, so it lowers nothing; the attempt was used in both cases. The kid and the parent are told the result, as of any exam handed in. The questions it never reached do not go to Master My Mistakes (`open_mistakes()` knows such an exam by its hand-in at the very deadline).
- A phone without a connection saves nothing: what was answered offline after the last save is lost when the kid comes back too late, as before.
- An app from before this change works as it did.
