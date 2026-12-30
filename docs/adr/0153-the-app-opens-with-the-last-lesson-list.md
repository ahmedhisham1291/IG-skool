# 0153 The app opens with the last lesson list, and reads the fresh one in one request

- Status: accepted
- Date: 2026-12-30
- Work item: W434
- Changes: 0079 (the phone read the kid's outline as seven paged lists)

## Context

The owner finds the app slow to open. For a kid it read the session, then the profile, then checked the kid's session, and only then asked for the lesson list: four waits in a row before the first lesson showed, with grey shapes meanwhile. The list itself was eight requests, each list worked out twice for its exact count, and the page waited for the slowest.

## Decision

- `kid_outline(p_kid)` answers the whole list as one JSON value. It adds no rule: it runs as the caller over the functions and tables read before, so the policies and `assert_can_see_kid()` decide as they did. One value is never cut at `max_rows`, so nothing is paged.
- A session with the internal address of kid accounts is taken as a hint that it is a kid's. The check of the kid's session and the lesson list then start beside the profile, not after it. The gate still waits for the profile and for the check: the hint opens nothing.
- The kid's last list is kept in one file of the app's cache directory and shown at the next start while the fresh one is on its way. It holds titles, grades and progress of that kid, no video, question or answer. It is read for that kid only, for 14 days at most, and deleted at sign-out. An empty answer is not kept.

- An adult's second-step state is asked for beside the profile in the same way, and is not asked a second time after `parent-session` has made the session the parent's one. `kid-sign-in` runs its three closing steps together.

## Numbers

On a local PostgreSQL 16 with 338 live lessons, as a kid: the seven lists one by one, each with its count, 154 ms of database work, the slowest 72 ms; `kid_outline` 77 ms. Nothing was measured on a real phone.

## Options considered

- Keeping every answer of the server on the phone: more personal data on the device than the start needs.
- The kept list in the keychain, as the session: made for small secrets; the list is about 240 KB.
- Opening the kid's area before the server confirmed the session: a replaced phone would show it for a moment.

## Consequences

For a moment after opening, the list can be as old as the last visit. Without a connection the list shows, where there was an error page; a lesson still needs the connection.
