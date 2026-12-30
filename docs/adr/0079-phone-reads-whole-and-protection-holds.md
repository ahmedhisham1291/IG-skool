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

## Addendum, 21 December 2026: the kid's outline is read in pages

- Context: since docs/adr/0112 every kid sees every published year, and the lesson map plans
  about 280 lessons and 36 recap items for Years 7 to 9 alone, with Years 10 to 12 to follow. The
  outline's lists (#301: `lessons`, `lesson_recap_covers` and the five progress functions) were
  each one counted request, so the day one passed 1,000 rows every kid's Learn and Progress pages
  would show the error and Retry for ever.
- Decision: the panel's paged reader moves to `packages/shared` (`api/all-rows.ts`,
  `readAllRows`), and both apps read through it: the panel through its thin wrapper in
  `apps/web/src/lib/data/all-rows.ts` (its logger), the phone through `readWholeList` in
  `src/lib/db.ts`. The first page is the one request of before (`.range(0, 999)`); only a list
  past 1,000 rows asks for more pages, four at a time. When the count and the rows disagree the
  whole list is read once more, and if they still disagree the read fails as `internal`.
- Each paged read names a total order that is the same on every request, because PostgREST
  applies `offset` and `limit` (what `.range()` sends, on a table and on a function call alike)
  to the outer query: the progress functions keep their own order (subject, section and lesson
  positions, titles, then the id), `kid_unit_test_progress` adds `assessment_id`, and
  `kid_lesson_placements`, whose own order uses a unit position it does not answer, is ordered by
  `section_id, position, lesson_id` (unique by `lesson_placements_once`; the outline sorts a
  unit's lessons itself). `lessons` orders by `id`, `lesson_recap_covers` by its key.
- The e2e suite (`supabase/functions/e2e/flows.e2e.ts`) proves on the local stack that each of
  these reads, asked as a kid with a strong session, answers a count equal to its rows, and that
  a function read ranged to one row by `offset` and `limit` (what `.range()` sends) keeps the full
  count. A `Range: 0-0` header is honoured on a GET call of a function only: on a POST, which
  supabase-js sends for `rpc()`, the stack answered every row (seen in CI), so the reader never
  relies on that header.
- Option not taken: one request with a larger `max_rows`. It moves the cliff instead of removing
  it, and the hosted project's limit is not ours to rely on.

## Addendum, 21 December 2026: the server's own reads follow the same rule

- The Edge Functions read through the same `readAllRows` (the vendored copy of
  `packages/shared`) wherever a list has no bound below 1,000 rows: the audience of a
  notification event (`notification_audience()`, every kid for a new lesson, ordered by
  `user_id, recipient, kid_id`), the push tokens of a batch of users (`user_id, token`), a kid's
  tries at one assessment (`started_at, id`; a quiz has no limit) and the exams that share an
  attempt's questions (`question_id, assessment_id`). Finding F-4.
- An incomplete read throws before anything is written: `send-notification` records the event as
  failed and tries it again, as for any other failure, and the inbox write
  (`on conflict (user_id, dedupe_key) do nothing`) gives nobody a second row or a second push.
- A list with a bound (`limit`, a request schema's maximum, the family's kid limit, one
  assessment's questions) keeps its single request. `supabase/functions/_shared/testing/data_api.ts`
  is a fake Data API that cuts every answer at 1,000 rows, for the stores' tests; the e2e suite
  reads the audience of a new lesson with 1,001 kids on the local stack.

## Addendum, 28 December 2026: the audience of an event is one answer

- `send-notification` no longer reads the audience in pages. PostgREST applies the offset to the
  outer query, so every page ran `notification_audience()` whole again, and each run asked
  `can_access_lesson()` for every kid. `notification_audience_list()` answers one JSON array in the
  order `user_id, recipient, kid_id`: a value is not cut at `max_rows`, and one statement sees one
  moment, so nobody is missed or read twice when a kid comes or goes meanwhile. Any answer that is
  not a list leaves the event open for the next try. Finding B-27.
- `kids_who_can_open()` is the set form of `can_access_lesson()` for kids: what depends on the
  lesson only is asked once. pgTAP 362 keeps the two forms equal and counts the calls.
- Option not taken: a keyset page inside the function. It is many statements at many moments, and
  the caller holds the whole list in either case. It is the way to go when the list itself is too
  large for one answer (about 150 bytes a kid).

## Addendum, 30 December 2026

The kid's outline is no longer read in pages: `kid_outline()` answers it as one value (docs/adr/0153).
