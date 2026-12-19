# 0071 Video progress kept on the phone until the server took it

- Status: accepted
- Date: 2026-12-14
- Work item: review of 14 December night (what was left of D-3)

## Context

Since docs/adr/0055 the heartbeat sends a failed save again on its next flush. The watched parts lived only in the lesson's memory, though, so the last save had no next flush: when the kid left the lesson (back, sign-out) while that save was on its way, or put the app away and the system closed it, and the save then failed, the parts it carried were lost. On a weak connection a kid who watched to the end could stay under the 90% that completes a lesson.

## Decision

- Before each send the heartbeat keeps the body in the keychain or keystore (`src/lib/secureStorage`) under `video-progress.<kid id>`: one entry per lesson, joined with what is already kept for it (union of the ranges, newest position), at most 5 lessons, oldest dropped first. A body has at most 500 ranges, as the request allows.
- An entry leaves the list when a save that covers it is confirmed, or when the server refuses it for good (`forbidden`, `conflict`, `not_found`, `bad_request`). Other failures (`network`, `internal`, `rate_limited`, `unauthenticated`, `weak_session`) keep it.
- It is sent again by `ProgressOutboxHost` in the kid's area: when the area mounts (app start, kid sign-in) and each time the app comes back to the foreground, oldest first, stopping at the first failure that may pass. Before a sign-out the list gets one try; what is left stays for that kid's next sign-in on this phone. A lesson that opens again takes its kept ranges back into its own heartbeat, so its next save carries them.
- Nothing is sent unless the kid the entry belongs to is the one signed in at that moment; the heartbeat keeps without sending when the session changed. Another kid never reads the list, and nothing of it is held in memory or shown.
- The keychain survives the app being closed, as the exam outbox does (docs/adr/0031, 0054). It holds lesson ids and seconds, no video and no questions, so it is not the offline cache CLAUDE.md forbids.

The server needs no change: `save_watch()` unions the ranges, `watched_s` and `watched_pct` only grow (`greatest`), and the growth cap counts from the last stored save, so a late catch-up adds nothing twice and has at least the time since that save as room.

Update (19 December, docs/adr/0110): a lesson's first save had no stored save to count from, so it kept at most the 75-second slack and the outbox then forgot the rest. A kid's playback token now opens the row, so the first save counts from the token too.

## Options considered

- Memory only, sent again when the app returns: lost when the system closes the app in the background, which is common on Android.
- A retry loop inside the closing lesson: still lost on a kill, and keeps work running after the screen is gone.

## Consequences

One keychain write per save (every 30 seconds while playing, and on pause and exit). A late save can set `last_position_s` back to where the kid was then; it is only the resume point. An entry of a kid who never signs in on this phone again stays there; it is at most 5 small entries per kid.
