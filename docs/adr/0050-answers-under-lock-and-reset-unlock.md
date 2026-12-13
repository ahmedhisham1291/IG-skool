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
