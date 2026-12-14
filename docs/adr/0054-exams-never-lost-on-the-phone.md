# 0054 Exams are never lost on the phone: resume only, a delivery budget, a queue that outlives sign-out

- Status: accepted
- Date: 2026-12-14
- Work item: review of 14 Dec (D-1, D-2, D-6, D-7, D-11)

## Context

The owner's first rule is that a kid who presses submit never loses an exam. A review of the phone's exam path found five ways it could still happen or come close.

- **D-1.** The exam screen resumed an open attempt by itself when the cached intro said so. That answer was worked out from the device clock when it was read. Back on the screen after the deadline and its grace, the cached `resume` called `start-attempt` at once. The server settled the overdue attempt and opened a new one, so the kid used an attempt without seeing the intro. A slow device clock did the same without the cache.
- **D-2.** Before a sign-out the queue of exam submissions got one try and was then emptied, whatever the try answered. A forced sign-out sends that try on a session the server no longer accepts, and an offline sign-out can fail after the queue is gone.
- **D-6.** Every function read at most 16 KB, but the submit schema allows 100 answers of 1,000 characters. A long exam was refused with `bad_request`, which the phone treats as final and drops.
- **D-7.** Six tries with a 20-second limit each, plus backoff, kept the kid on "Submitting" for about 150 seconds, past the 75-second grace.
- **D-11.** The keychain store removed a value before it wrote the new one, and two saves of one key could interleave. A kill in between left nothing, and mixed parts read as null.

## Decision

This replaces three rules of [0031](0031-submissions-under-load-and-video-coverage.md): the retries of the exam screen, the sign-out rule and the submission size. The rest of 0031 stands.

- **Resume only.** `start-attempt` takes an optional `resume_only`. With it the function never creates an attempt: if no attempt is open after an overdue one is settled, it answers `conflict`. The rule is on the server, so no clock or cache on the phone can open an attempt. Old builds that leave the field out behave as before. The phone sends `resume_only: true` on every exam call except a press of Start. It resumes by itself only from an intro read after the screen opened (`isFetchedAfterMount`). On the `conflict` it reads the intro again and shows Start, or that no attempts are left, never an error. Quizzes are unchanged.
- **A delivery budget.** `withRetry` takes an optional `totalMs`. No wait or try starts once the budget is used up, and each try gets the time left as its own time limit. The exam screen's `SUBMIT_RETRY` has 60 seconds. With the auto-submit spread of up to 10 seconds, a send that starts at the deadline therefore ends inside the 75-second grace. The kid then sees the failure with Retry, and the submission stays queued.
- **The queue outlives a sign-out.** Before a sign-out the queue still gets one last try. An entry leaves the queue only when it was delivered (or answered `conflict`) or failed as final (`not_found`, `forbidden`, `bad_request`). Everything else stays in the keychain, and `SubmitOutboxHost` sends it at the next kid sign-in on that phone. If another kid signs in, `submit-attempt` answers `not_found` for an attempt that is not theirs, which drops the entry as final. The queue is read only in the kid's area, and its results open only after the server confirms the submission, so no other user sees it.
- **The submission size follows the schema.** A function spec may set `maxBodyBytes`. `submit-attempt` uses `SUBMIT_ATTEMPT_MAX_BODY_BYTES` from `packages/shared`, derived from `MAX_ANSWERS_PER_SUBMIT` and `MAX_ANSWER_INPUT_LENGTH` at 6 bytes per character, the widest a character gets in a JSON body (about 600 KB). The guard and the rate limit still run before the body is read. A choice is now limited to 20 characters before it is trimmed as well as after, so padding cannot grow a valid body without bound.
- **One key, one operation at a time.** The keychain store runs the operations on one key one after another. A save writes the new parts and the count first, and only then removes the parts past the new count. The stored format is unchanged, so sessions saved before still read (adr 0010).

## Options considered

- Dropping the cached intro or resuming only after a fresh read, without a server rule: the device clock can still be wrong, and old builds would keep the gap.
- Keeping the queue's one-try-then-clear and warning the kid before a sign-out: a forced sign-out gives no chance to warn.
- Raising the 16 KB limit for every function: the larger body is needed by one function only.
- Atomic writes through a second key and a swap: a new stored format for the session, for a gain that ordering and serial writes already give.

## Consequences

A kid who signs out with an undelivered exam gets it delivered at their next sign-in on that phone. A late delivery can still be stored as `expired`, but it can be reviewed, as before. A queued entry may stay in the keychain until any kid signs in on that phone again (up to 50 entries, as before). A kid may now wait up to about 60 seconds, not 150, before seeing Retry. Revisit the budget together with `EXAM_GRACE_S` and `AUTO_SUBMIT_SPREAD_MS`.
