# 0076 The class grid is one row per kid; panel reads filter before they page

- Status: accepted
- Date: 2026-12-14
- Work item: review of 14 Dec night (panel reads); revisits docs/adr/0056

## Context

- ADR 0056 read `class_lesson_progress()` (one row per kid and live lesson) in pages of 1,000
  rows with an exact count. PostgREST runs the function again for every page and for the count,
  and the function builds the whole class each time: 40 kids and 100 lessons were 4 full
  computations, 200 kids and 150 lessons 30. 0056 named the way out: one row per kid.
- `admin_section_usage()` ran three correlated subqueries per section over every progress row
  and every graded exam, so the Reports page cost sections times all rows.
- `storage_path_in_use()` runs for every stored object older than a day, every ten minutes.
  `questions.image_path` had no index, and lessons were matched on `l.id::text`, which cannot use
  the primary key.
- The teacher's kid page read the newest 100 attempts of every subject and kept the class's
  subject afterwards; the assessments page stopped at the newest 500. Neither said so.

## Decision

- New `class_progress_by_kid(p_class)`: one row per kid of the class with that kid's rows of
  `v_lesson_progress` as a JSON array (`to_jsonb` of the view's row, so the shape is the view's
  and is parsed with the same `lessonProgressRow`). Same access rule as `class_lesson_progress()`
  (a strong session, and the class's teacher or an admin; it runs with the caller's rights). The
  panel reads it through `readAllRows()`, so a class is one request up to 1,000 kids, each kid is
  computed once per request, and a cut list still fails loudly. `isCompleteGrid()` still checks
  the flattened rows.
- `class_lesson_progress()` stays unchanged: the phone's teacher mode calls it, and the panel
  falls back to it (in pages, as before) when the server answers `PGRST202` (the function does not
  exist). Vercel deploys the panel at the merge, before the owner runs the production migration;
  the fallback can go once production has `20261214210100`.
- `admin_section_usage()` reads each table once: progress and best exam grades are grouped by
  section and joined to the list of sections. The figures are unchanged (pinned in pgTAP 197).
- `storage_path_in_use()` compares the lesson id as a uuid, behind a pattern that only matches
  what `uuid::text` writes (so a malformed or upper-case id answers false, as before, and never
  raises); `questions.image_path` gets a partial index.
- The kid page reads `v_attempt_history` (caller's rights, as `kid_attempt_history()` had) with
  the kid and the subject in the query, through `readAllRows()`, newest first. The assessments
  page reads every assessment through `readAllRows()`. No list on these pages is partial, so no
  "showing some" text is needed.

## Options considered

- A keyset by kid on the old function: still one round trip per 1,000 rows, and each page would
  still have to count the class.
- A `p_subject` argument on `kid_attempt_history()`: a new signature next to the old one for the
  phone, while the view already answers the same rows with the same row policies.

## Consequences

- The grid's JSON answer is the same size as before, in one response instead of several.
- A second shape of the progress rows exists (one row per kid); it is built from the view, so a
  new column of `v_lesson_progress` reaches it without a change.
