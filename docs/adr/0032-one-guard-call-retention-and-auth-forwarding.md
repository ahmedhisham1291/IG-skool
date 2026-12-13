# 0032 One database call for the function guard, retention, and the kid's address for Auth

- Status: accepted
- Date: 2026-12-13
- Work item: W36

## Context

A capacity review counted the database round trips of a function call before its own logic: the
profile, `session_strength()`, and `check_rate_limit()` once per window, so four for most
functions; `save-progress`, the most frequent call, then made four more. Some tables grew without
a clean-up, the weekly report read every progress row of a parent's kids through PostgREST, whose
row limit could cut the totals short, and every kid sign-in reached Auth's per-address limit on
`/verify` from the function's own address.

## Decision

- `guard_call()` in SQL runs the guard's checks in one call, in the same order and with the same
  outcomes (`unauthenticated`, `forbidden`, `weak_session`, `rate_limited`): an active profile, a
  live session and its strength through `session_strength()`, the role, a strong session unless
  the function allows a weak one, then each window through `check_rate_limit()`. A refused call
  stops at its first failed check, so it is not counted, as before. The token check and the
  mapping to errors stay in `guard.ts`. With `save_watch()` (docs/adr/0031), a `save-progress`
  takes 2 round trips instead of 8; other functions save 3 before their own logic.
- `prune_old_rows()` runs daily from pg_cron with periods in app_settings (`retention.*`), each
  kept within a floor. `audit_log` keeps two years by default and never less than one. An index
  on `rate_limits(window_start)` serves housekeeping's delete.
- `weekly_kid_summary()` aggregates the weekly numbers per kid in SQL. The report's batch is the
  app_settings key `weekly_report.batch_size` (default 100, at most 400), and pg_cron calls it
  every 5 minutes in its window (36 runs).
- Kid sign-in passes the kid's address to Auth in `sb-forwarded-for`, with a secret API key
  (`AUTH_FORWARDING_KEY`, or else the `default` key of the platform's `SUPABASE_SECRET_KEYS`;
  W39 renamed it from `SUPABASE_SECRET_KEY`, a name Supabase does not let an owner set), as
  Supabase documents for server-side clients. Without that key, or
  with IP forwarding off in the project, it works as before and the dashboard limit must be
  raised (docs/SETUP.md).

## Options considered

- Caching the profile and strength in the function between calls: a revoked session or a
  deactivated user would pass until the cache expires.
- Moving the rate limits to a separate store (Redis): a new paid service for what one SQL call
  now does.
- Minting kid sessions through the admin API without `/verify`: Auth has no supported admin call
  that returns a session for a user.

## Consequences

The guard's order of checks now lives in SQL; `guard.ts` keeps the token check and the error
mapping, and the Deno fakes repeat the order to test the functions. A change to the guard is a
new migration of `guard_call()`.
