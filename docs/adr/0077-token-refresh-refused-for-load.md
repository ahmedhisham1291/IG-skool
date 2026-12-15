# 0077 A token refresh refused for load keeps the phone's session

- Status: accepted
- Date: 2026-12-14
- Work item: review of 14 December night (performance and load, finding 1)

## Context

A kid's access token lasts one hour, so nearly every app start begins with a token refresh. Supabase Auth limits refreshes per client address (hosted default 150 per 5 minutes, bursts of 30), and the classes of one school often share one Wi-Fi address. Auth answers the surplus with HTTP 429.

auth-js 2.120 treats only 5xx answers and failed requests as passing (`NETWORK_ERROR_CODES` in `lib/fetch.js`). `_callRefreshToken` removes the session on any other refusal once the stored access token has expired, so a 429 signed the kid out, and the kid needed a new code from a parent in the middle of a lesson. Two paths of ours made it worse:

- At start, `getSession()` of auth-js answers "no session" while an expired token cannot be renewed, even when it keeps the session; `useSessionSync` showed the sign-in screen.
- While the token cannot be renewed, supabase-js sends the publishable key in its place. Postgres then answers as nobody: `strong_session()` returns false, which `useKidSessionWatch` reads as "replaced on another device" and signs the kid out.

## Decision

- `src/lib/authRefresh.ts` wraps the client's `fetch` (after the time limit of docs/adr/0055):
  - `refreshGate`: a 429 to the refresh grant (`POST /auth/v1/token?grant_type=refresh_token`) fails like a lost connection, which auth-js keeps the session for. The phone then pauses refreshes: a random time between half and all of min(10 minutes, 1 minute × 2^(refusals − 1)), never shorter than Retry-After (cut to 30 minutes); when Retry-After is the longer, the pause is Retry-After plus the same random spread, so phones behind one address do not return in the same second. During the pause a refresh fails on the phone without a request. A successful refresh clears the count. Any other answer (400 `invalid_grant`, `refresh_token_not_found`, `session_not_found`) passes through, and auth-js ends the session as before.
  - `signedInGuard`: while someone is signed in, a request to the database, the functions or Storage that carries no user token (missing, or the publishable key) is not sent and fails like a lost connection. Screens show their retry state. Addresses are compared by normalised origin (host in lower case), so the way the project address is written cannot switch the guard off.
- `getSession` of the auth feature: when auth-js answers with a passing error (`network`) and the session is still kept in storage (`keptSessionUserId` in `src/lib/supabase.ts`, which now names the storage key supabase-js would choose), the person stays signed in. `useSessionSync` ignores `INITIAL_SESSION`, which would answer "none" for that session, and refetches the queries in error after `TOKEN_REFRESHED`, so screens recover by themselves.

The request pattern after one refusal: auth-js retries inside one 30-second tick at 0.2, 0.6, 1.4, 3, 6.2, 12.6 and 25.4 seconds; all seven fail on the phone. It then holds the failure for 60 seconds (`REFRESH_FAILURE_COOLDOWN_MS`), so the next attempts start about 85 seconds after the refusal, and only the first attempt after the pause reaches Auth. Each phone sends at most one refresh per pause, and the jitter spreads the phones of one school.

A dead session still ends as today: a refresh token Auth refuses, a kid session replaced on another device (`strong_session()` answers false to the kid's own token), sign-out everywhere, a deactivated account. A kept session whose token has expired reaches nothing on the server.

## Options considered

- Answering a 429 as a 5xx: auth-js would retry seven times within 25 seconds against a limiter that refills slowly.
- Waiting inside the refresh request until the pause passes: every request of the app waits on the refresh, so screens would load for minutes instead of offering Retry.
- Only raising the hosted limit: done as well (scripts/*-env/configure.sh, 1800 per 5 minutes), but any limit can be reached.

## Consequences

The first start after a refusal waits about 25 seconds (auth-js's retries) before the retry state shows, as an offline start does. A request that should go out as nobody while someone is signed in is refused on the phone: a new feature that needs that must sign out first. The web panel refreshes staff sessions from its own server with `@supabase/ssr` and still loses a session on a 429; the raised limit covers it.
