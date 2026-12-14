# 0079 The phone's class grid is read whole; pictures and screen protection stop looping or giving up

- Status: accepted
- Date: 2026-12-14
- Work item: review of 14 Dec night (phone hardening); follows docs/adr/0056 and 0076

## Context

- The teacher's class screen on the phone read `class_lesson_progress()` (one row per kid and
  lesson) in one request with no count. The Data API answers at most `max_rows` (1,000) rows with
  status 200, so a class of 30 kids and 40 lessons lost 200 cells and drew those kids as not
  started: finding E-1 of the panel, still open on the phone.
- A picture that downloads but cannot be decoded made `RemoteImage` ask for new signed links in a
  loop (each new link failed again) until the per-kid image-url limit refused every picture.
- Screen capture protection was switched on once at start; on iOS the module refuses while the
  app has no key window or its window is not attached yet, and on Android while there is no
  activity. A refusal was only logged, and the session stayed open to screenshots.

## Decision

- The phone reads `class_progress_by_kid()` (one row per kid) with `count: 'exact'` in one
  request, and fails as `internal` (the screen's error and retry) when fewer kids arrived than the
  server counted (`parseWholeList`, `src/lib/db.ts`) or when the grid is not whole.
- The grid rule `isCompleteGrid()` moves to `packages/shared` (`api/class-grid.ts`); the panel
  and the phone both call it.
- No fallback to the old function: by the release rule (docs/adr/0068) an app update only goes
  to a server that already carries the migration. Against a server without the function
  (`PGRST202`) the class screen shows its error state, never a partial grid.
- `RemoteImage` asks for one fresh link by itself until a load succeeds; after that it shows its
  failure with Retry, which the person may press as often as they like.
- Screen protection tries each refused step again after 250 ms, 0.5 s, 1 s, 2 s and 4 s, and
  again each time the app comes to the front, until it holds. Each failure is logged with an
  event name and the module's error code.

## Options considered

- Paging the old function on the phone as the panel did in 0056: several requests and as many
  computations of the class for a screen that one request can answer.
- Retrying screen protection forever on a timer: battery for a state that the next return to
  the front fixes as well.

## Consequences

- A class of more than 1,000 kids fails loudly on the phone; no real class is that size.
- After protection holds, the module's own tag keeps later calls from reaching native code, so a
  key window that changes later is not re-protected by this code (unchanged from before).
