# 0047 Marks after a changed exam, unmarkable keys, and shown keys from the answer history

- Status: accepted
- Date: 2026-12-13
- Work item: review of 13 Dec (A-1, A-4, B-1)

## Context

- **A-1.** `start-attempt` fixed `max_score` from the questions of the moment, and W35 (adr 0029) left answers to removed questions out of the score. A question removed during an open exam still counted in `max_score`: everything left answered right gave 50%, that became the lesson grade, and full marks could never open the solutions.
- **A-4.** One question whose key the marking engine refused (`MarkingError`, an `internal` AppError) failed the whole submission, and the handlers logged only errors that were not AppErrors, so nothing reached the log. An attempt retried after the grace closed as `expired`, which no grade counts.
- **B-1.** The checks that keep an exam's answers secret (`check_question_kind()`, W20, and `exam_key_revealed()`, W40) looked only at where a question sits now. A question taken out of a quiz whose kids had seen its worked solution, or out of an exam with closed attempts, could then go live in another exam.

## Decision

- **The questions an attempt started with.** `attempts.question_ids uuid[]`, written by `start-attempt` from the list it already loads, for quizzes and exams alike: a quiz's grade (`best_quiz_pct`) has the same denominator, and one rule for every attempt is simpler than a kind switch. The cost is one small array per attempt, less than the answer rows each attempt already writes. Existing rows stay null.
- **`score_attempt()` decides, under its row lock.** When the record exists, `max_score` is the sum of the current `assessment_questions.marks` of the questions still in the assessment that were in the start set or have a stored answer in this attempt, and `score` is the marks of stored answers whose question is still in the assessment, never above `max_score`. A question added during the attempt that the kid never saw costs nothing; one added and answered (a resumed attempt shows the current list) counts. An editor replacing a broken question (remove one, add one) is the two cases together. A null record keeps the old rule, so attempts open during the deploy behave as before. A closed attempt is returned unchanged. The rule is applied on every call, so an open quiz's `max_score` follows it too. `FakeLearning.scoreAttempt` mirrors it for the Deno tests.
- **Unmarkable questions are voided.** `score_attempt(..., p_void uuid[])`: `submit-attempt` leaves out the answer to a question whose key the engine refuses (or that has no key), passes its id in `p_void` so it counts in neither score nor `max_score`, and logs `submit-attempt.unmarkable_question` with the question id and `safeFailure()` only. The kid's other answers count. `answer-question` keeps failing for a broken quiz key (the kid can retry after a repair), now logged.
- **Internal AppErrors are logged.** `isUnexpected()` in `_shared/log_safe.ts` is the one test the three frames (`handler.ts`, `public_handler.ts`, `scheduled.ts`) use: anything that is not an AppError, and an AppError with code `internal`. The line carries the event name, the error class and the step, never the message.
- **Shown keys from the answer history.** `exam_key_revealed(p_exam, p_question)` is also true when the question has an answer in `attempt_answers` for an attempt of another assessment that is a quiz (any status: the quiz shows the solution after each answer) or a closed exam attempt (submitted or expired). An open exam attempt shows no key and does not count; the exam's own attempts do not count either. `attempt_answers_question_idx` serves the lookup. The deferred constraint triggers, IG001 and the panel's message (now also true for a quiz) are unchanged otherwise. `check_question_kind()` is left as it is: the history rule covers the quiz-then-exam case.

## Options considered

- Recomputing `max_score` from the exam's current questions alone: a question added during the attempt that the phone never showed would cost marks.
- Storing an unmarkable answer with 0 marks: simpler, but the kid loses marks for a fault in the content.
- An advisory lock per question in the key check, to close the race of two editors saving at the same instant: it risks deadlocks between saves. The race stays documented and accepted.
- Also counting closed exam attempts whose start set holds the question (a review shows the solution of an unanswered question too): needs a GIN index on a growing table. Not done; an unanswered question in another exam's closed attempt is caught only while it still sits in that exam (W40's rule).
