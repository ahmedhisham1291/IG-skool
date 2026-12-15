# 0086 A token refresh refused for load keeps the panel's session

- Status: accepted
- Date: 2026-12-15
- Work item: review of 15 December morning (finding P-1, the panel side; see docs/adr/0077)

## Context

The panel renews every staff session on its own server with `@supabase/ssr`, so all staff reach Supabase Auth from one address, and Auth limits token refreshes per address. With the real clients over a mocked network, a refresh grant answered 429 (with or without Retry-After) after the access token had expired made the proxy answer 307 to `/sign-in?next=…` with `sb-…-auth-token=; Max-Age=0`: auth-js 2.120 treats a 429 like a refused refresh token and removes the session, and `@supabase/ssr` writes that removal to the cookies. The staff member had to pass both sign-in steps again.

What auth-js does for the other faults: a 5xx answer or a request that gets no answer (a network fault or a time-out) is "retryable". It keeps the session, but retries with sleeps (0.2 s doubling) for up to about 25 seconds inside the request, and auth-js has no time limit of its own. The request then has no user, and the guard sent the person to the sign-in page with the cookies still set.

## Decision

`src/lib/supabase/client.ts` (`createPanelClient`) is the one client factory of the panel's server; the proxy client and `createSupabaseServerClient` (server components, server actions, route handlers) both use it.

- Each client sends the refresh grant (`POST /auth/v1/token?grant_type=refresh_token`) at most once. A 429, a 5xx or no answer becomes one refusal: auth-js gets a 429 of ours, which it does not retry or wait on. The client notes the refusal and Auth's Retry-After in seconds (`refreshRefusal(client)`), and the log line carries the event and `status_429`, `status_503` or `no_answer`. Every other call to Auth (password sign-in, the emailed code, the user lookup) keeps its real answer.
- Only the cookie removal that auth-js makes right after the refusal is dropped; any request in between ends that window. For that request the client has no user, so nothing is read with a stale token.
- An explicit sign-out (`local` or `global`) still removes the cookies; `others` does not touch this browser's.
- In the 90 seconds before the access token expires, auth-js keeps the session after a refusal and the page renders. The proxy then sets the request header `x-igs-refresh-refused: 1` for the page, and the page's clients send no refresh of their own. The proxy removes that header from every incoming request, so a browser cannot set it.
- The route guard answers a request that has no user because of a refusal with a short 503 page ("Busy right now", `strings.pages.busy`) that has no script and a "Try again" link. It reloads itself after a delay, and `Retry-After` carries the same delay: Auth's Retry-After, cut to 5 minutes, plus a random 30 to 90 seconds (`busyDelayS`). It never redirects, so there is no loop with the sign-in page. The cookies are unchanged, and a later request refreshes with them.
- `getCurrentStaff` throws `AppError('internal')` in the same state, so a page shows its error state and an action its error, never the sign-in page.

A refresh token that Auth refuses as invalid (400: revoked, reused, expired) passes through and ends the session as before. The idle rule (docs/adr/0049) and the second step (`panel_access()`, `strong_session()`) are unchanged: they need a user token, and a refused request does not get that far.

## Options considered

- Answering a 429 like a 5xx: the session would be kept, but the request would sleep for up to 25 seconds and repeat the refusal seven times.
- Waiting for Retry-After inside the request: the page would hang for minutes.
- A fixed, short reload: each reload is a new refresh, so a few waiting tabs would use the whole per-address budget (150 in 5 minutes until the raised limit is set, O-9) and nobody would get through. The random 30 to 90 seconds on top of Retry-After keeps each waiting tab to one or two refreshes a minute, and the tabs do not come back together.
- Remembering pauses between requests, as the phone does: the panel may run on several instances. The delay lives in the busy page instead.

## Consequences

During an overload, a staff member sees the busy page for 30 seconds to a few minutes instead of being signed out. Background tabs reload as well, but only at that pace. Some things are left as they are:

- The busy page is plain HTML from the proxy, not a screen of the gallery.

## Later changes (review of 15 December night)

- **Signing out works on the busy page.** The page has a plain form that posts to `/sign-out`, which the proxy answers itself before it reads any session (`src/lib/access/sign-out.ts`): it tries Auth's own sign-out once (while Auth refuses, auth-js removes the session without a call), waits for it at most 3 seconds, then removes every session cookie this browser sent and answers 303 to `/sign-in?reason=signed_out`. Only a POST signs out, so a link or a prefetch cannot; the cookies are `sameSite=lax`, so another site's form reaches no session. The panel holds no service key and the access token has expired by the time the busy page shows, so nothing else on the server can be told without Auth; the panel session row (docs/adr/0049) is no longer touched and ends the session for REST and the functions 30 minutes later, and a later sign-in starts a new one. The panel's own sign-out buttons stay server actions: while Auth refuses, every page shows the busy page, which offers this sign-out.
- **A refresh has a time limit of its own, just under the platform's**: 285 seconds (`REFRESH_TIME_LIMIT_MS`), for the answer and its body. Vercel runs the Next.js proxy as a Node.js function on Fluid compute, whose longest run is 300 seconds (the default on every plan and the most on Hobby; the project sets no other), so 15 seconds are left to write the busy page in place of a request the platform cuts. After the limit the request is aborted and counts as a refusal (`time_limit`): the busy page shows and the cookies stay. That does not save the session when Auth did the refresh after all: a refresh that Auth completes after the limit has used the refresh token up, the browser still holds the old one, and the session ends at the next request after Auth's reuse interval (10 seconds by default), as it did before when the platform cut the request. Aborting does not promise that Auth stops. This is why the limit is not shorter: every slow refresh that succeeds before it keeps its new token. If the panel moves to a host or plan with another limit, the constant follows it.
- **A sign-out while Auth refuses reaches Auth with no logout**, so the refresh token stays valid there. A copy of the old cookies that is used at least every 30 minutes keeps the panel session row fresh and the session alive; the sign-out ends this browser's session, not every copy of it. Once Auth answers again, signing in and using "Sign out everywhere" on the security page (`scope: 'others'`) ends such a copy.
- **On a lab path** (`/admin/content/labs/*`) the proxy answers with the lab's own policy (`form-action 'none'`), so the busy page's sign-out form cannot post there, and with `X-Frame-Options: DENY` the busy page is refused inside the lab's frame. It is left so: the editor page around the frame gets the busy page at the same time, with its sign-out.
- **Retry-After is read in both forms**, seconds or an HTTP date (IMF-fixdate); a date in the past counts as 0, anything else as missing.
- **The busy page says the wait can take up to seven minutes** (5 minutes of Retry-After at most, plus 90 seconds), and carries the panel's security headers of every page (`STATIC_SECURITY_HEADERS`, the list next.config uses), as the proxy answers it itself.
