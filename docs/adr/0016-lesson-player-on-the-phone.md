# 0016 Lesson player: our own full screen, progress counted on the phone, locks from the server

- Status: accepted; the progress counting is replaced by [0031](0031-submissions-under-load-and-video-coverage.md)
- Date: 2026-12-07
- Work item: W08

## Context

The phone plays a lesson's signed Mux stream with expo-video. The kid's username must float over the video at all times, tokens last two hours, `save-progress` keeps the highest watched time and lets it grow at most about twice real time (docs/adr/0007), and the app is portrait only. Lessons can be locked only by the server (`can_access_lesson()`: the free period, plans later).

## Decision

- Full screen is our own modal, not the native one: the native full screen is a separate system view that would cover the username. On a portrait window the stage is turned a quarter, so the video fills the screen in landscape without unlocking the app's orientation. Picture-in-picture and AirPlay are off for the same reason.
- Native controls give play, pause and seeking. Speed (1, 1.25, 1.5, 2, 0.75) and captions sit in a small bar under the video, the same on both phones. 2× is the fastest, matching the server's cap.
- The phone counts watched time: a forward step between two time updates counts when it is no larger than twice the wall time plus one second, so seeks never count. The count starts from the saved `lesson_progress.watched_s`, because the server keeps the highest total. A save goes out every 10 seconds while playing, on pause, when the app leaves the foreground and when the lesson closes, only when something changed. A failed save is not retried: the next one carries the whole total.
- New tokens are fetched 10 minutes before `expires_at`, and at once when the app returns after that point. A renewed stream continues from the current position, playing if it was. The first stream resumes 3 seconds before the saved position, or from the start near either end.
- A lesson shows as locked only when the public `free_period` setting is off, which is exactly when `can_access_lesson()` refuses a kid. No lock is invented on the phone (such as lessons opening in order), because the server would not enforce it.
- Lesson completion is shown, not decided: the steps card explains the rule with `COMPLETION_WATCHED_PCT` from `packages/shared`, and the state comes from `completed_at`.

## Options considered

- Native full screen: rotates by itself and looks native, but hides the username.
- Unlocking landscape for the whole app: every screen would have to be designed for it.
- Counting watched time from position differences between saves: a seek would count as watching.

## Consequences

The rotated full screen and its touch handling must be checked on real phones (docs/SETUP.md). If plans arrive, the lock needs a per-lesson access answer from the server instead of the single switch.
