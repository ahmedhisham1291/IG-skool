# 0100 The exam clock asks the server when the phone's clocks part

- Status: accepted
- Date: 2026-12-16
- Work item: W171 (review item D-21)

## Context

The exam countdown adds the time passed on the phone to the server's `server_now`. Two phone clocks measure it: the monotonic clock (`performance.now()`), which nobody can move but which may stand still while the phone sleeps, and the wall clock (`Date.now()`), which runs through a sleep but can be moved by the kid or by the network. The countdown took the larger of the two, so the timer never shows more time than the server allows. Its price (D-21): a wall clock moved forward during an exam made the countdown reach zero and the exam handed itself in early. A wall clock set back together with a sleep could also show more time than the server gives, so answers sent after the deadline and its grace would be stored as expired.

## Decision

- The countdown still shows the larger of the two clocks: it never promises more time than the server allows.
- **The wall clock alone never ends an exam.** When the two clocks disagree by more than 5 seconds (`CLOCK_DRIFT_MS`) since the last sync, the app asks the server for its time again. The ask is `start-attempt` with `resume_only`, which never starts an attempt (adr 0054), with an 8-second limit. It is also made every time the kid comes back to the app. These asks are at least 15 seconds apart.
- **Before the exam hands itself in**, a clock the two phone clocks disagree on is checked with the server first. If the server says time is left, the exam goes on with the new clock. If the server says the time is up, or the attempt is already closed there, or it cannot be reached in time, the exam is handed in as before. The server's deadline and grace still decide what counts.
- The answers given while the server is asked are handed in too: the hand-in uses the newest answers, not the ones from when the countdown reached zero.
- The kid's own Submit is never held back by any of this.
- A sync is placed at the middle of the request (`syncAround`), so a slow answer does not move the clock by its whole length.

## Consequences

- A phone clock moved forward costs one short request and no exam time. A phone that slept, or a clock set back, is corrected from the server when the kid returns to the app.
- Without a connection the behaviour is the same as before the change: the countdown is conservative and the exam is handed in when it reaches zero.
- Each correction is one more `start-attempt` call. It is limited to one every 15 seconds and stays far under the function's limit of 30 a minute.
- Not covered: the exam start screen still uses the wall clock to choose between Resume and Start (`introAction`). Both buttons reach the open attempt (start-attempt returns it), so a moved clock only changes the button's label. The pruning of saved answers after a week (adr 0095) also reads the wall clock; a clock moved more than a week forward could prune the answers of an exam still open on the server. Exam answers are kept only on the phone until they are handed in, so this rare case can still lose them. It is left as it is.
- How `performance.now()` behaves during sleep is not documented for React Native. The tests cover both a clock that stops and one that runs on, but this needs a real phone to confirm.
