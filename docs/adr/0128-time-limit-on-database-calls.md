# 0128 A time limit on every call of the functions' service client

- Status: accepted
- Date: 2026-12-21
- Extends: the time limits of the outside services (`supabase/functions/_shared/time_limit.ts`)

## Context

Every outside service of the functions (Turnstile, Resend, Mux, Expo push, Twilio Verify) had a
time limit, but the service client that every function uses for the database, Storage and Auth
used the plain `fetch`. A stuck call held a function for minutes while the phone, which gives up
after 15 seconds (20 for deleting a family), sent the request again. Since #339 a repeat of any
call on the kid's path is safe, so a call that fails early is better than one that hangs.

## Decision

- `serviceClient()` gives supabase-js its own `global.fetch` (`serviceFetch`,
  `_shared/service_limit.ts`), so each request to PostgREST, Storage and Auth has a limit, and
  one that runs out is aborted (its connection is released) and fails as the shared `internal`
  error. The log line is the function's `<name>.failed` event with `where` (the step) and
  `type: time_limit`; nothing of the request is logged.
- The time-out rejects as an `AbortError`: supabase-js tries a failed GET again up to 3 times
  (1, 2 and 4 seconds apart) after a network error, but never after an abort, so one stuck read
  costs 10 seconds, not 47.
- Limits (`TIME_LIMIT_MS`): `database` 10 s for every call of a function a phone or the panel
  waits for, under the phone's 15; `databaseLong` 30 s for the calls that may rightly take
  longer, chosen by one typed option, `tier`, and one rule, `serviceCallLimitMs()`:
  - Auth's delete of a user (`DELETE /auth/v1/admin/users/<id>`, `delete-family` and
    `delete-kid`): it cascades through every table that holds the user's rows. Cut at 10 s, a
    large family could never be deleted, since each repeat would be cut again. The read of the
    user that supabase-js makes before it keeps the 10 s.
  - `tier: 'job'`, every call: `content-publish` (one RPC syncs a whole lesson pack; pictures
    are uploaded one by one), `storage-cleanup` (removes a batch of files in one call),
    `send-notification` and `weekly-report` (batch RPCs). Nobody waits for these; each run is
    repeated by its workflow or by pg_cron. Their video store (`liveVideoDeps`) keeps 10 s.
- There is no `billing-jobs` function yet; when it comes, it takes `tier: 'job'`.

## Consequences

- CI's e2e jobs run the real stack with these limits: they are the record that no ordinary call
  takes longer.
- A new long call is added to `serviceCallLimitMs()`, nowhere else.

## Addendum, 26 December 2026 (night): what a failed token check means (review A-37)

With the limit, a slow Auth made the token check fail, and every failed check answered
`unauthenticated`: "please sign in again", which costs a kid a new code from a parent, and which
the phone does not try again. Now `tokenVerifier()` (`_shared/token_verifier.ts`) refuses a token
only for what is wrong with the token:

- auth-js says so itself: `invalid_jwt` (not a token, expired, a signature that does not match),
  or the token's header or payload holds no JSON object;
- Auth says so when it is asked (`GET /user`, for a token its published keys do not cover):
  `bad_jwt`, `user_not_found`, `session_not_found`, `session_expired`;
- the token is valid but names no user.

Everything else throws and answers `internal`, logged as `<name>.failed` at `auth.getClaims` with
the status or `time_limit`: a network error, the time limit, 5xx, 429, a refusal of our own key by
the gateway, and any code not in the list. A new code of Auth therefore shows in the log instead of
signing families out; it is added to the list only when it speaks of the token. A signed-out or
revoked session is still refused by `guard_call()`, whatever Auth answered.
