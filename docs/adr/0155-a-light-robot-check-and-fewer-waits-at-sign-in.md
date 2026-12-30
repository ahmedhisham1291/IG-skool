# 0155 A light robot check page, and fewer waits at sign-in

- Status: accepted
- Date: 2026-12-30
- Work item: W436
- Changes: 0150 (the page behind `/captcha`, when the early pass is kept), 0132 (when the phone claims the session)

## Context

The owner tested 1.1.0 on an iPhone: sign-in works and still loads for a long time. Read in the code and measured from outside:

- The sign-in screen opens on "Student" and fetches the first pass early (0150). Turning to "Parent" threw that pass away and fetched no other, so every parent waited for a whole check after the press.
- `/captcha` was a React page: 16 scripts, about 430 KB compressed, before Cloudflare's own script could run.
- After a failed round the app waited 3, 6 and 12 seconds, and a press in that time waited too.
- After the password, the phone asked `two-step-state` and only then called `parent-session`.
- The website's server ran in Washington (Vercel's default, `iad1`). The database is in Frankfurt and the users are in Egypt.

## Decision

- Turning between student and parent keeps the pass, or the check on its way. Only the request that waited is forgotten.
- After a refused sign-in the next pass is fetched while the person types again.
- The pauses are 1, 2 and 4 seconds, and a press never waits for one.
- `/captcha` is a route that answers a small page written by hand, with the same messages to the app and the same policy and nonce. Every app version gets it.
- Right after a password the phone sends `parent-session` beside `two-step-state`. The server decides by the same rule; staff, and a parent who owes a second step, are refused and go on as before.
- The website's server runs in Frankfurt (`regions` in `apps/web/vercel.json`).

## Consequences

- A sign-in of staff in the app costs one refused call.
- Cloudflare's own check still takes the time it takes, and may still refuse (0150).
- Not measured on a real phone.
