# 0049 The panel's idle sign-out is kept on the server

- Status: accepted
- Date: 2026-12-13
- Work item: review of 13 Dec (C-3)

## Context

CLAUDE.md asks the web panel to sign out after 30 idle minutes. The route guard read the time of the last request from the httpOnly cookie `igs_seen`. Whoever sat at an unattended staff browser, or held a copy of its cookies, could set that cookie to "now" and keep the session; nothing on the server tracked inactivity, and the same tokens worked straight against the REST API and the functions.

## Decision

- **A row per panel session.** `panel_sessions(session_id pk references auth.sessions on delete cascade, user_id, seen_at)`. RLS on, every client privilege revoked, the restrictive `strong_session()` policy like every table. Only `panel_access()` writes it.
- **One call per request.** The route guard calls `panel_access(p_touch)` in place of `my_access()`: the same fields (it reads `my_access()`), plus `idle_expired` and `idle_limit_s`. The session id comes from the token, as in `strong_session()`. In one upsert: a session without a row gets one; a row seen within the limit is refreshed at most once a minute; a row past the limit is never written again and answers `idle_expired = true`. Two requests at once meet in the upsert's row lock and cannot revive anything. A prefetch passes `p_touch = false` (it reads but does not count as activity), as the cookie was not set on prefetches before.
- **The limit is SQL.** `panel_idle_limit()` returns 30 minutes; it is not an argument. `IDLE_TIMEOUT_MS` in apps/web stays for the page's own warning and timed sign-out, and a unit test reads the migrations to keep the two equal. Only the database clock (`now()`) is used.
- **The rule lives in `session_strength()`.** It answers null (no live session) for a session whose panel row is past the limit: one more primary-key probe. So `strong_session()` is false for it (REST sees nothing but its own profile row), and the functions' guard (`guard_call()`, the same `session_strength()`) answers `unauthenticated`, even for the functions that accept a weak session. Null rather than "weak", so an idle panel session cannot start a new second step either.
- **Sessions without a row are not touched.** The phone app never calls `panel_access()`, so parents, kids and teachers on the phone keep their sessions as before.
- **Life cycle.** The first request after sign-in (the sign-in action itself calls `panel_access()`) makes the row; the second-step pages are guarded like the rest, so a first-step session left at the code page times out too. A token refresh keeps the session id and the row. Sign-out, revocation and user deletion remove the Auth session and the row with it; there is no other pruning, so nothing can bring a row back with a fresh `seen_at`. An idle session the guard meets is signed out as before.
- **The cookie is gone.** `igs_seen` is no longer set or read; a cookie left in a browser from before is ignored and expires within a day. `keepAlive` (the page's ping, at most every 5 minutes while the user is active) calls `panel_access()`.

## Options considered

- Sign the cookie with a key: needs a new secret, and the tokens would still work through REST.
- Shorten the Auth session lifetime: the phone app would be affected, and a lifetime is not inactivity.
- A separate check in every policy: `session_strength()` is already the one rule that every policy and every function reaches.

## Consequences

- Every panel request writes at most once a minute; every adult request elsewhere costs one more primary-key probe in a table holding one row per open panel session.
- An old panel build calling `my_access()` keeps working (it stays), but sets no row, so the migration ships before or with the web build that calls `panel_access()`.
