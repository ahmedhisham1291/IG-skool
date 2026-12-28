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

## Addendum (review of 20 December, night): a queued exam waits for its own kid

The drop on `not_found` kept a queued exam from showing to another kid, but cost its owner the
attempt (D-29): kid A hands in offline, signs out with the last try failing, kid B signs in on the
same tablet before A's deadline, B's session sends A's entry, the server answers `not_found`, and
the entry and A's saved answers are deleted. A's attempt then runs out empty.

- The phone keeps the kid who queued each submission (the signed-in user at that moment) in one
  more keychain entry, `exam-submit.owners` (attempt id to kid id, `keptKeys.examSubmitOwners`),
  written before the submission and removed with it. The outbox sends, and may drop as final, only
  the entries of the kid who is signed in. Another kid's entry is neither sent, removed nor shown;
  it waits for its owner's next sign-in, like unsent video progress (docs/adr/0071).
- The owner is checked again before every try, not only when an entry is picked: a kid can sign
  out and a sibling sign in while the tries of one delivery run. A try whose owner is no longer
  signed in is not sent (it stops as `unauthenticated`, neither retried nor final), an entry is
  dropped as final only while its owner is still signed in, and the outbox opens the results only
  when the kid it started with is still the one signed in.
- An entry with no owner (queued by an older build) is treated as before: sent with whoever signs in.
- A waiting entry leaves, with its saved answers and its owner, once it was queued more than a week
  ago (`EXAM_KEEP_MS`). That is the same bound as the prune of saved answers (docs/adr/0095), now
  one constant in `model/submit.ts`. A day would also be far past the longest attempt, but the
  queue time is the phone's clock, so the week leaves room for a clock that was wrong, and the
  entry and its answers then leave on the same rule.
- **A rollback of the app update.** The submission itself keeps the exact shape older builds read
  (`v: 1`), so a build rolled back to before this change still sends it as it always did (and, while it runs, its old rule applies again: a sibling's
  sign-in can drop it). Such a
  build does not know the owners entry and leaves it when it removes a submission; the next build
  that knows it drops the owners of submissions that are no longer in the index. One entry for all
  owners, not one per attempt, so that nothing an older build leaves behind is out of reach: the
  first-run check of a new install (`src/lib/firstRun.ts`) removes it by its fixed name. A
  version 2 submission carrying the owner inside it was refused: an older build reads it as damaged,
  takes its id out of the index and leaves the entry in the keychain, never sent and out of reach
  of the first-run check.

## Addendum (review of 28 December, night): the results open once

The outbox pushed the results and the exam screen replaced itself by them, each on its own, so an
exam delivered by the outbox left its exam screen underneath, saying that the answers were still to
be sent (15-D1). One file now decides (`hooks/useResultsNavigation.ts`).

- An open exam screen registers for its attempt beside `deliverSubmit()`, which tells it when the
  server has the answers, whoever sent them. The screen then gives way to the results with one
  `replace`. With another screen on top (a notification that was opened), it does so when it shows again.
- The outbox, and an exam screen that was left while it sent, open the results on top (`push`) only
  when no exam screen was told. Several exams delivered in one go still open one screen of results.
- As before, only the kid the send started with sees the results.
