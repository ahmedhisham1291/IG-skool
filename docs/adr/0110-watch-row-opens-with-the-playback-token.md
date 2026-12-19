# 0110 The watch row opens with the playback token

- Status: accepted
- Date: 2026-12-19
- Work item: review of 19 December night (P-11)

## Context

`save_watch()` lets a save add at most `p_slack_s + (now() - lesson_progress.updated_at) * p_rate` seconds of new coverage: as much as the video can play since the row last changed, plus 75 seconds (docs/adr/0031). The row was made by the first save itself, so on a lesson's first save no time had passed and the allowance was the 75-second slack, whatever had been watched. When the saves of a new lesson failed for a few minutes (slow network to the functions, an outage, a refused token refresh) or the outbox delivered them hours later (docs/adr/0071), the first save that got through carried, say, 240 seconds; the server kept 75 and answered ok, and the phone forgot its copy. A kid who then left the lesson lost the rest and could stay under the 90% that completes it.

## Decision

- The allowance counts from the moment the kid could first play the video. `playback-token` is the only way to a playable video: for a caller with the role `kid`, after `can_access_lesson()` and the ready-video check pass, it opens the kid's `lesson_progress` row through the learning port (`openProgress`: insert, on conflict do nothing). An existing row and its `updated_at` are not touched.
- Parents, teachers, editors and admins who preview open no row.
- The write runs beside the signing, which is local, so the token answer now waits for one more database write. When it fails, the token is still returned and the function logs `playback-token.open_progress_failed` with the error's class and step only; the first save then behaves as before.
- `save_watch()` is unchanged; only its comment now says where the allowance counts from.
- A row opened this way holds nothing watched. `v_lesson_progress` already calls it `not_started` (it needs `watched_s > 0` or an attempt), and every reader built on it follows. `admin_section_usage()` counted any row as a started kid; it now counts a kid who watched something or completed the lesson. The phone asks for the token when a kid opens the lesson screen of a lesson whose video is ready and not locked, before play is pressed, so opening that screen counts as that moment's activity (`last_activity_at`, the admin's active kids).

## Options considered

- Cap the first save by the video's length: a forged client could then claim the whole video at once.
- Let the phone keep the outbox entry until the server's coverage reaches what it sent: the heartbeat would resend forever when a save is cut for a good reason (a forged or faulty range), and it does not help a kid who never opens the lesson again.
- A separate "opened at" column: one more column and migration for the same clock that `updated_at` already is.

## Consequences

One more database write per kid playback token (a token lasts 2 hours, and the player asks again when it expires). The allowance clock starts with the token. A forged client gains nothing it could not already claim: before, it could save once and wait; now it gets a token and waits, and in both cases the cap is the time the video could have played.
