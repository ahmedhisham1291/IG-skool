# 0142 The phone's clock decides nothing: the server's does, and the phone counts from arrival

- Status: accepted
- Date: 2026-12-27
- Work item: review of 27 December (D-32, D-33, D-40)

## Context

Egypt changes its clocks twice a year, and many phones are set by hand, so a phone that is an hour or two off for months is common. Three places compared a time from the server with the phone's date and time:

- the exam's start screen did not offer an open attempt whose deadline had passed by the phone's clock. On the last attempt it said that none was left, and the saved answers never went out (D-32);
- a kid's sign-in code, valid for 10 minutes, was over on arrival on a phone 10 minutes ahead: no parent could read it (D-33);
- a video's stream was asked for again every second from about 110 minutes ahead (D-40).

## Decision

- **Whether something is over is the server's word.** An open attempt is always resumed. The call carries `resume_only` ([0054](0054-exams-never-lost-on-the-phone.md)): for an attempt that is over, the server closes it and answers `conflict`, and the start screen is read again.
- **How long something still lives is counted from its arrival.** `device-code` answers `expires_in_s` beside `expires_at`; a client that does not know the field ignores it, and against a server that does not send it yet the phone falls back to `expires_at`. A stream lives `PLAYBACK_TOKEN_TTL_S` from its arrival.
- **The time passed is the larger of two clocks** (`src/lib/deviceTime.ts`, the rule of the exam timer, [0100](0100-exam-clock-asks-the-server.md)): the monotonic one cannot be moved but may stop while the phone sleeps, the date and time runs on but may be moved. So nothing is shown for longer than it lives.

## Consequences

- A code may show for the length of the answer's way to the phone after it is over: the server then says that it has expired.
- A clock set forward while a code is on the screen ends it early on the phone; a new one is one press away.
- Opening an exam that is over costs one call before the start screen shows.
- Not solved here: from an hour ahead, supabase-js takes every fresh access token for expired and renews it before each read.
