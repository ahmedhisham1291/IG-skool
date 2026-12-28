# 0089 Notifications survive a push outage: inbox first, a run budget, no blind resend

- Status: accepted
- Date: 2026-12-15
- Work item: the standing review, 15 December morning (A-22, A-23, A-24)

## Context

`send-notification` claimed up to 50 events and handled them one after another: inbox rows, close the event, then the pushes. A push send was tried up to 4 times with a 10-second limit each, so a hanging or overloaded Expo cost about 43 seconds per event, and the platform ended the run after about three events. The other claimed events had no inbox row, were claimed again only after 5 minutes with another try spent, and with a backlog could reach the 5th try without ever being handled: from then on no claim took them and no pruning removed them (pruning takes processed rows only).

## Decision

- Inbox first. A run stores the inbox rows of every claimed event and closes it before the first push. An event whose rows are stored is finished whether or not its push goes out; the inbox is the record, the push a courtesy.
- A run budget of 100 seconds (`PUSH_BUDGET_MS`), as weekly-report has one: no event is taken, no push is sent and no receipt is read after it. Pushes left are counted in `pushes_skipped` and not sent later. An event the run did not reach is handed back (`releaseEvent`: unclaimed, its try taken back, matched on the try count it was claimed with), counted in `events_released`.
- No blind resend. A push send without an answer (network error, time limit) is not tried again: Expo may have taken it, and a second try would push the notice twice. 429 and 5xx are retried with backoff only while the retry can end before the run's deadline. A receipt lookup only reads, so it is still retried after a network error, within the same deadline.
- A way out for stuck events. An open event at its 5th try whose last claim is more than an hour old has no run left to finish it: the run closes it with `last_error = 'abandoned'`, counts it in `events_abandoned` and logs `send-notification.events_abandoned` with that code and the count. Closing marks it processed, so the existing pruning removes it after the retention time. This is done from the function with the service role; no SQL change.
- Unchanged: with `feature.notifications` off, claimed events are closed unsent (pull request #174), and the dedupe key still keeps one event from writing a second inbox row.
- Follow-up (review of 15 December night): past the budget, `deliver` reads no push preference or token only to count what it skips: each inbox row left counts once in `pushes_skipped`. A `releaseEvent` that fails is logged (`send-notification.release_failed`) and the other events are still released; the failed one stays claimed and is taken again after 5 minutes. `MAX_EVENT_CLAIMS` repeats the try limit of `claim_notification_events()`: a unit test reads that function in `supabase/schema/public.sql` and fails when the two differ, and the e2e job runs the real store's release and close queries against the local database (`e2e/notify_store.e2e.ts`).

Two test-only matters of the same review:

- The guard coverage test (A-23) walks each function's zod input and fails on any object that is not strict, through unions, discriminated unions, arrays, records, tuples, intersections, pipes, lazy schemas and wrappers (`tests/strict_schema.ts`). A body made of one unknown field is refused by any schema with a required field, strict or not, so it proved nothing.
- `MUX_WEBHOOK_SECRET` is read on its own (A-24): `mux-webhook` checks signatures with it even while the Mux API keys are missing. The e2e job sets only an invented secret, so the forged-webhook test reaches the signature check (forged and stale signatures refused, a signed call accepted) while uploads, playback and the publishing state still see video as not set up and nothing calls Mux. In production all five Mux variables are set together, as before.

## Consequences

During an Expo outage parents and kids keep every inbox notice, including "signed in on a new device", and lose only the pushes of that run. A run ends within about 110 seconds plus the cleanup, inside the platform's 150. The answer of `send-notification` has three more counts. A new function input that accepts unknown keys fails CI.

## Addendum, 28 December 2026: tickets that cannot be kept (review 14-A5)

A failed write of push tickets ended the pushes of its event, and nothing sends those later: the event is closed and its inbox rows are deduplicated. Now the run logs `send-notification.tickets_failed`, counts the tickets in `tickets_lost` and goes on. A lost ticket costs its receipt only, so a token Expo reports gone there is found at a later push.
