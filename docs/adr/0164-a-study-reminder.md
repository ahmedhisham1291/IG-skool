# 0164 A study reminder the parent chooses

- Status: accepted
- Date: 2026-12-30
- Work item: W444

## Decision

- On a child's page the parent chooses days and a time, on a half hour from 7:00 to 21:00. It is off until a parent turns it on; a kid cannot turn it on or move it.
- The choice is kept in `study_plans` and written by `set_study_reminder()`, for the parent's own kid only.
- The kid's phone shows the reminder itself: one weekly local notification per chosen day. It needs no push token and no connection, and it follows the clock of the phone. A tap opens the kid's home.
- The phone reads the choice when the app opens or comes to the front, and takes its reminders away when the kid is signed out.

## Options considered

- A push from the server at the chosen time: a change would reach the phone at once. It needs a job every half hour over every family, time zones per kid, and a connection at that moment.

## Consequences

- A change by the parent reaches the phone the next time the app is opened there; the parent's sheet says so.
- With notifications not allowed on the kid's phone nothing shows. The app offers to allow them as before.
- The words are the same each time and name nobody: a lock screen may be read by others.
