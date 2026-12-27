# 0050 Answers stored under the attempt's lock, and a password reset lifts the password lock

- Status: accepted
- Date: 2026-12-13
- Work item: review of 13 Dec (A-7, C-2)

## Context

- **A-7.** `submit-attempt` read the attempt as open, stored the answers (an upsert that keeps existing rows) and then called `score_attempt()`, which locks the row and returns a closed attempt unchanged. Two submissions of one exam at the same moment with different answers: the second could store answers after the first closed the attempt. They were not in the score but showed in the review and in `question_misses`. `answer-question` had the same gap: an answer read against an open quiz could be stored after `submit-attempt` (or an overdue settle) closed it.
- **C-2.** Ten wrong passwords in 15 minutes lock an adult's password for 15 minutes (adr 0021, W24), per account, since the Auth hook carries no client address. Anyone who knows a teacher's or parent's email could keep the password locked, and a reset did not lift the lock. The owner chose to fix it.

## Decision

- **`record_answers(p_attempt, p_answers jsonb, p_close, p_at, p_void)`.** One call locks the attempt row (`for update`), inserts the marked rows only while the attempt is `in_progress` (an answer already stored for a question is kept), then returns `score_attempt(p_attempt, p_close, p_at, p_void)`. The scoring rule stays in `score_attempt()` alone; a second lock by the same transaction is free. The rows name the question only: an `attempt_id` inside a row is ignored. Service role only, `search_path` pinned. `submit-attempt` makes one round trip fewer. `answer-question` stores through it without a close, refuses with `conflict` when its answer was not stored because the quiz closed, and closes with `score_attempt()` when every question is answered, as before. The port's `insertAnswers` is gone; `FakeLearning.recordAnswers` mirrors the SQL and has a one-shot `beforeStore` hook for the race tests.
- **A new password clears the lock.** The trigger `on_auth_user_password_changed` runs `clear_password_lock()` after an update of `auth.users.encrypted_password` that changes it, and deletes the user's `auth-lock:password:` and `auth-fail:password:` rows. Auth writes that column when the account's owner sets a password: after the emailed reset code (the mailbox proves control), from a signed-in session (secure password change is on, so a stale session must reauthenticate), or through the admin API (service role, used for adults only by staff tools). So the owner of the mailbox can always sign in right after a reset, while someone who knows only the address gains nothing: they cannot set a password, the reset request answers the same for any email (adr 0021), and the trigger says nothing to anyone. The trigger is in the database, so neither app can skip it, and no new endpoint, key or setting is needed. Triggers on `auth.users` are already used here (`on_auth_user_created`, `on_auth_user_app_metadata`, `on_auth_user_kid_guard`).

## Options considered

- Clearing the lock in the apps' reset flows (web and phone) through a new function: two places to keep right, and skipped by any other client of the Auth API.
- Locking per client address: the password hook has no address.
- Dropping the hard lock and relying on Turnstile and Auth's limits: weaker against a slow guess at one account.
- A trigger on the recovery itself (`recovery_sent_at`, or the one-time token being used): a used code without a new password proves the mailbox too, but our apps always set a new password in the same flow, and a password write is the one signal that every path shares.

## Addendum, 20 December 2026: how a quiz closes (review S-2)

- **A quiz closes by its answers.** Since adr 0112 a submitted quiz completes its lesson, and a
  completed chapter opens its exam. `submit-attempt` closed an open quiz "with the answers it
  has", even none: two calls per lesson (`start-attempt`, then `submit-attempt` with no answers)
  completed every lesson and opened every chapter exam. Now `submit-attempt` closes an open quiz
  only when every question of its draw (adr 0115) that still exists has a stored answer, the way
  out when an editor removed the last unanswered one; otherwise it refuses with `bad_request` and
  changes nothing. A closed attempt still answers with its stored result. The one rule, "every
  drawn question is answered", is `everyAnswered()` in `functions/_shared/attempt_questions.ts`,
  used by both functions.
- **The answer that closes a quiz completes the lesson.** `answer-question` closed the quiz but
  never ran the completion rule, so on the phone (which never hands a quiz in) a lesson completed
  only through a later `save-progress` call, and a lesson without a video never did. It now runs
  `completeByQuiz()` (`_shared/attempts.ts`, moved from `submit-attempt`) whenever it sees the quiz
  submitted, a repeated call too.
- **A hidden quiz takes no more answers.** `answer-question` refuses an answer when the quiz is no
  longer published, with the `forbidden` code it gives for a lesson the kid can no longer reach;
  nothing is stored and no worked solution is sent. An open exam can still be handed in.
- Considered: refusing every quiz hand-in in `submit-attempt`. Kept the narrow way out so that a
  quiz whose unanswered question was removed after the draw can still be closed.

## Addendum, 21 December 2026: a quiz with every answer in closes wherever it is met (review F-2)

- **The gap.** `answer-question` stores the last answer of a quiz (`record_answers()`, one
  transaction), reads the answers back, and then closes the quiz (`score_attempt()`, a second
  transaction). The close ran only in the branch for an answer not stored yet. When the function
  was cut between the two writes (a lost connection, a killed worker, a redeploy), the quiz stayed
  `in_progress` with every question answered: the phone's repeat of the same answer found it
  stored and skipped the close, `start-attempt` resumed the attempt for ever, and the phone never
  hands a quiz in. The lesson never completed by that quiz and the chapter exam stayed locked.
- **The rule.** An open quiz whose every drawn question that still exists has an answer
  (`everyAnswered()`, the rule of the addendum of 20 December) is closed as submitted wherever a
  kid's function meets it: `closeAnsweredQuiz()` in `functions/_shared/attempts.ts`. Then the
  completion rule runs (`completeByQuiz()`).
  - `answer-question` runs it after every answer, new or repeated, so the phone's retry of the
    last answer mends the cut and answers the marked result.
  - `start-attempt` runs it on the open quiz before deciding: a normal start then opens a new
    attempt with its own draw; with `resume_only` the quiz is closed and the answer is `conflict`
    as for any closed attempt (the phone sends `resume_only` for exams only). This also heals
    attempts that were stuck before this change, and the kid who never repeats the last answer.
- **Safe twice and at once.** Answers are still stored only under the attempt's lock by
  `record_answers()`. The close is `score_attempt()`, which takes the same lock (`for update`) and
  returns an attempt that is no longer `in_progress` unchanged: two calls at once, or a second
  run, close it once with one score and one `submitted_at`. A repeat while a question is still
  unanswered closes nothing. No migration was needed.
- **Not changed.** `get-attempt-review` still answers `conflict` for an open attempt: it is read by
  parents and teachers too, and the phone reaches it for a quiz only after the closing answer
  succeeded. `submit-attempt` already closed such a quiz by the same rule.
- Considered: one SQL function that stores the last answer and closes the quiz in one transaction.
  It would close the gap at its source, but needs a migration and moves the rule
  "every drawn question that still exists" into SQL beside its copy in TypeScript; closing on
  every meeting keeps the rule in one place and also mends attempts already stuck.

## Addendum, 21 December 2026 (night): a quiz with nothing left in it

- **The gap.** `everyAnswered()` is true for an empty list. Publishing a pack again removes quiz
  rows whose question is not in the new pack (`save_pack_assessments()`), so when every drawn
  question of a kid's open quiz is replaced, `closeAnsweredQuiz()` closed it as `submitted` with no
  answer that counts: a 0% try the kid never took, which `completeByQuiz()` then let complete the
  lesson (and count towards opening the chapter exam).
- **The rule.** An open quiz of whose draw no question exists any more closes as `expired`, still
  through `score_attempt()` (which takes `expired` for any attempt and stores a 0 of 0 here). A
  draw with at least one question left keeps the rule above. `start-attempt` then opens a new
  attempt with a fresh draw in the same call.
- **Why expired.** It is the status that counts for nothing: `v_lesson_grades` and the grade and
  try columns of `v_lesson_progress` (`quiz_attempts_submitted`, `best_quiz_pct`) read `submitted`
  attempts only, `v_attempt_history.counts_for_grade` is false for it, and `completeByQuiz()`
  completes only on `submitted`. It still appears in the attempt history with its number, and it
  sets `last_activity_at` to the close time. `supabase/tests/250_quiz_with_no_draw_left.test.sql`
  pins this. No migration was needed.
- Not covered here: `submit-attempt` applies `everyAnswered()` on its own and would still close
  such a quiz as `submitted` when the phone sends it; the phone sends it for exams only.

## Addendum, 27 December 2026: another answer to an answered question returns the stored result (review F-2)

- **The gap.** On a weak network the server stored and marked answer A, but the reply never reached
  the phone. The choices opened again with a network error, the kid picked B, and `answer-question`
  refused it with `conflict` ("already answered", adr 0007). The phone had no result to show and so
  no Next button: only choosing A again or leaving the quiz helped. On the last question the quiz
  was already closed and graded, and the kid never saw the result.
- **The rule.** The first answer still stands. A later call for the same question, with the same
  answer or another, stores and marks nothing and returns the stored result: the first answer, its
  marking and the worked solution. The phone draws the answer in the result, not the kid's draft.
  Such a call also closes a quiz whose close was cut short, as in the addendum of 21 December.
- **It tells the kid nothing new.** `start-attempt` already returns, for a quiz in progress, every
  answered question with the stored answer, its marking, the right choice and the worked solution
  (`toMarkedAnswer()`, the same function). The checks before it are unchanged: the kid's own
  attempt, a published quiz and a lesson the kid may finish.
- **Still `conflict`.** An answer to a question without a stored answer, once the attempt is closed.
