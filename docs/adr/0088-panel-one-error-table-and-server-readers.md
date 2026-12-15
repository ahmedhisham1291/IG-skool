# 0088 The panel has one table for database errors, and its server readers stay above components

- Status: accepted
- Date: 2026-12-15
- Work item: the standing review, 15 December morning (G-3, G-8)

## Context

The panel turned a database error (a SQLSTATE or a PostgREST code) into an `ErrorCode` in three tables: `src/lib/results.ts`, the question bank's `api/client.ts` and content's `model/result.ts`. They disagreed on nine codes, so one refusal read differently by feature: a foreign-key refusal (23503) was "could not find this" in most features and "this changed" in the question bank and content; a reorder of a changed list (PT409), a stale save (IG002), a rate limit (PT429), a missing row from a function (P0002), a not-null value (23502), a bad argument (22023) and an expired token (PGRST301, PGRST303) each fell to "something went wrong" in at least one feature.

The ESLint rule that keeps data access out of components did not know `src/lib/access/staff.ts`, `src/lib/access/guard.ts` and `src/lib/feature-switches.ts`. They read Supabase with their own client and hand back plain values, so a component could import them unnoticed. Classing them as data access would also refuse them to routes, which call them by design (docs/adr/0041: routes read on the server and pass results down as props).

## Decision

- One table, `dbErrorCode()` in `src/lib/results.ts`, used by `fromDbError()` and by every feature. A feature may give a code a narrower meaning where only one cause is possible, next to the call: content reads 23505 as "this web address is taken" (subjects.slug is the only unique column its actions write) and 23503 on a delete as "kids have worked on this". The question bank keeps its narrower words for 23505 and IG001 in `saveAssessment` and for a refused delete in its screens.
- Where the tables disagreed, the meaning kept: 23503 is `conflict` ("This changed while you were working. Refresh and try again."): it is either a parent removed meanwhile or a row others still depend on, and "could not find this" is wrong for the second. Every other code takes the one table that knew it: 23502 and 22023 `bad_request`, P0002 `not_found`, PT409 and IG002 `conflict`, PT429 `rate_limited`, PGRST301 and PGRST303 `unauthenticated`.
- The app-boundaries rule has a second list beside `dataModules`: `serverModules`, server readers named by exact path. Routes, entry files (the proxy), `src/lib` and a feature's `api/` may import them; components, screens, hooks, model and `src/ui` may not (`serverData`). The panel lists the access index (it re-exports the staff member; since the review of 15 December night the proxy imports `access/guard` directly), `access/staff`, `access/guard`, `access/require-role` and `feature-switches`. Plain modules beside them, such as `access/routes`, stay open to screens.

## Consequences

A new database code is added once, in `src/lib/results.ts`. A new module in `src/lib` that reads Supabase and returns plain values goes on the panel's `serverModules` list; one that hands out a client goes in `src/lib/data/` as before.
