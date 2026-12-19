# 0031 Exam submissions under load, and video progress as coverage

- Status: accepted; the retry budget, the sign-out rule and the submission size are replaced by [0054](0054-exams-never-lost-on-the-phone.md)
- Date: 2026-12-13
- Work item: W36

## Context

A capacity review found two correctness problems that load makes worse.

Exams: the server judges lateness when it processes `submit-attempt`, with 15 seconds of grace (docs/adr/0007). When a whole class reaches the same deadline, every phone auto-submits on the same second; a queued or slow request lands after 15 seconds, is stored as `expired`, and the kid loses the grade and an attempt. A send that timed out or a phone closed mid-send could also lose the answers or leave the kid on a frozen screen.

Video: the phone added every forward step to `watched_s`, even over a part already watched, and the server only capped the growth rate, so watching the first 2 minutes of a 20-minute video nine times completed it. The product rule is that at least 90% of the video has been watched. The heartbeat every 10 seconds was also the main load on the backend.

## Decision

Exam submissions:

- `EXAM_GRACE_S` is 75 seconds. It must cover: the phone's random spread of auto-submits (up to 10 s), a first send that times out (20 s), a few retries with backoff (about 1 + 2 + 4 s of waits plus their round trips), and the queueing of the burst on the server. 60 seconds is tight for a timeout plus retries; 90 gives more than a kid could use to keep working, since the phone stops input at the deadline. 75 sits between.
- The server keeps its own deadline. A client timestamp ("captured at") cannot be trusted alone, since the phone's clock and requests are the kid's to change, so it is not sent. The larger grace stands in for it: a submission captured at the deadline and delivered within the grace counts.
- The phone stores the submission (the answers in submission form) in the keychain or keystore before the first send, and removes it only when the server confirms it, answers `conflict` (already closed), or refuses it for good (`not_found`, `forbidden`, `bad_request`). Each send times out after 20 seconds; `network`, `internal` and `rate_limited` failures are retried with exponential backoff and full jitter (6 tries in all on the exam screen). The screen shows the saving state at once, input stops, and a second press does nothing.
- An exam that submits itself at the deadline first waits a random 0 to 10 seconds, so phones do not all land on the same second.
- A submission left queued (app closed, no connection) is sent again when the exam opens, and by `SubmitOutboxHost` in the kid's area when the app opens or returns to the foreground; the kid then lands on the results. Before a sign-out the queue gets one last try and is emptied.
- Retries are safe: `submit-attempt` answers a closed attempt with its stored result, answers are stored once per question, and `score_attempt()` closes an attempt once under a row lock.
- Quiz answers (`answer-question`, already safe to repeat) time out after 15 seconds and are retried twice with backoff before the kid sees the error.

Video progress (this replaces the progress part of docs/adr/0016):

- The phone keeps the parts it has watched since the lesson opened as merged ranges of seconds and sends them with `save-progress` (`ranges`, at most 500). It no longer sends `watched_s`.
- `lesson_progress.watched_ranges` (an `int4multirange`) stores the union. `save_watch()` in SQL does the whole save in one call: access, the ready video, the union, the cap, the position. `watched_s` is the covered seconds and `watched_pct` follows from it, so the 90% rule counts coverage. Rows saved before keep their `watched_s` as the range from 0.
- The rate cap stays: new coverage may grow at most twice the elapsed time since the last save, plus 75 seconds of slack (one 30-second heartbeat at double speed, plus jitter). A hostile client can still claim parts it did not watch at that rate (no DRM, docs/adr/0003).
- The heartbeat runs every 30 seconds while playing, and still on pause, at the end, on leaving and when the app goes to the background. The rate limit of `save-progress` is 12 a minute and 400 an hour.

## Options considered

- Trusting a client "captured at" time inside a window: the kid controls it; refused.
- A server-side queue of submissions: more moving parts than a larger grace plus idempotent retries.
- A bitmap of watched seconds: larger than a few ranges for the usual case and needs its own union code; Postgres multiranges union natively.
- Keeping a heartbeat of 10 seconds: three times the load for little gain, since a save also happens on pause and exit.

## Consequences

A kid gets 75 seconds after the deadline in which a delivered submission counts; the timer still ends the exam at the deadline on the phone. Old app builds that send `watched_s` get `bad_request` from `save-progress` until they update (no store release had shipped). If load tests show submissions still landing after the grace, revisit the spread and the grace together.

The watch allowance is written once, in `packages/shared/src/api/coverage.ts`: the speeds the player offers (`PLAYBACK_SPEEDS`), the heartbeat (`HEARTBEAT_S`), the rate `save-progress` passes to `save_watch()` (`MAX_PLAYBACK_RATE`, the fastest speed offered) and the slack (`HEARTBEAT_SLACK_S`, one heartbeat at that speed plus 15 seconds of jitter). The phone's player and heartbeat and the function read them from there, so a faster speed or a longer heartbeat moves the server's cap with it, and a shared test checks that the cap covers an honest save at every offered speed.
