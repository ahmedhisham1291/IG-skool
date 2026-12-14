# 0056 Panel lists are read whole, or the page fails

- Status: accepted
- Date: 2026-12-14
- Work item: Review 14 Dec (E-1, E-9)

## Context

The Data API answers at most `max_rows` rows per request (1,000 in `supabase/config.jsonc` and
on hosted projects) and cuts the rest with status 200 and no error. The class grid read
`class_lesson_progress` (one row per kid and live lesson) in one request, so a class of 30 kids
and 40 lessons lost 200 cells, and the grid drew them as "Not started". The admins' attachments
page built its kid filter from a capped list of attachment rows and read every name in one GET.

## Decision

- A list that a real school can push past 1,000 rows is read with `readAllRows()`
  (`apps/web/src/lib/data/all-rows.ts`): the first page asks for `count: 'exact'`, the others
  follow in parallel, four at a time, each in a stable order (a unique column last).
- When the rows that arrived are not the total the database counted (a lower `max_rows`, or rows
  that changed between two pages) the read throws `internal` and logs `incomplete_read`: the
  page shows its error state instead of a list with holes in it.
- The class grid also checks its own shape (`isCompleteGrid()`): one cell for every kid and live
  lesson, no pair twice, and rows for every kid the summary counts lessons for.
- Option lists that need a distinct or joined answer get a small SQL function with its access
  rule in SQL (`admin_attachment_kids()`, admins with a strong session); names of the rows on a
  page come embedded with the rows, not as a list of ids in an address.

## Options considered

- One row per kid with its lessons as JSON from a new SQL function: one round trip, but a second
  shape of the same progress rows to keep in step with `v_lesson_progress`, its types and its
  tests. Paging keeps the function and its access rule exactly as they are.
- Raising `max_rows`: a setting of each project, invisible in the code, and it only moves the
  edge.
- Paging until a short page: a project with a lower `max_rows` gives short pages from the start,
  and a cut on a kid boundary looks whole. The counted total catches both.

## Consequences

A class of 40 kids and 100 lessons is four requests in two waves. Each page runs the progress
function again; if that grows slow for large classes, revisit the one-row-per-kid function. A
list that changes while it is read fails once and works on a refresh.
