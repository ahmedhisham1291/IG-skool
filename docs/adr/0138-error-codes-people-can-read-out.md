# 0138 Every error has a code people can read out, and says whose fault it is

- Status: accepted
- Date: 2026-12-27
- Work item: W355

## Context

On 27 December the owner met two errors on the website. "Something went wrong on our side" stood for a function that the server did not have yet (HTTP 404). "We could not check that you are not a robot. Try again" stood for a wrong Turnstile secret on our server (`invalid-input-secret`), which no new try can cure. His words: "you have to have different error message with code to understand what is the issue".

## Decision

- **One table from error to code**, `DISPLAY_CODES` in `packages/shared`, for both apps: two letters for the area and a number, stable for ever. 1xx is for the person to put right, 2xx is our fault. `docs/ERROR_CODES.md` explains each to support, and a test keeps the two equal.
- **A fault on our side carries a random reference** of six letters after the code. The logger gets one line, `error.shown`, with the error code, the shown code and the reference, never the answer or its message. On the website it is made in the server action, so it is in the server's log. Letters only, without vowels: easy to read out, and the monitoring scrubber cannot take them for a number.
- **New error codes** `unavailable` (a function that is missing or down: the gateway's 404 or 5xx without a body of ours), `captcha_unavailable` (the robot check cannot run) and `email_failed`. An older phone app reads them as `internal`, as every unknown code.
- **Auth's message is read, in one shared function** (`authServiceError`), because Auth gives one code to a bad pass and to a wrong secret of ours. It is never shown, kept or logged. Our own functions tell the two apart from Turnstile's `error-codes`.
- **Each app maps answers to failures in one file** of its auth feature: `api/failure-from.ts` on the website, `api/authErrors.ts` on the phone.
- **"No connection" is only said when it is true.** The website's server calls Supabase, so a call it cannot make is `unavailable`. In the browser, only a `TypeError` of `fetch` means no connection. A database error without a code (the gateway's page, or no answer at all) or with a connection code of the Data API (`PGRST000` to `PGRST003`) is `unavailable` too, by one rule in `packages/shared` (`isDbUnreached`); on the phone a request that never left it is still `network`.
- **The support address** stands under a fault on our side on the sign-in screens, as plain text.
- Nothing new tells whether an address is registered: codes follow the messages, which were already alike.

## Consequences

- An email that Resend refuses is not told on the page, because `email-code` answers before it sends (0136). `email_failed` is seen where no email service is set up and where a signed-in parent changes the email.
- On the phone, a fault on the sign-in screens reaches no log of ours: without an adult signed in nothing is sent (0105). The code still names the cause.
- A new error needs a code, words in both `strings.ts` and a row in the table; the type check and the test ask for each.

## Addendum, 28 December 2026: a role that cannot be read is not a refusal

Every way in on the website reads the profile after the password, code or link is accepted (`webRole()`). It dropped the read's error, so an outage was told as "This account cannot sign in here", the person was signed out, and a one-time code or link was gone.

- `webRole()` answers a failure (`unavailable`, with its reference) apart from "no role". Nobody is signed out for it. A kid's and a deactivated account are refused and signed out as before.
- That failure carries `goOn`, the page to go on to, because a second try of a spent code or link could only fail: `/set-password` after a code or link by email, the sign-in page otherwise. `FailureNotice` shows the link under the message. It is a full page load, so the route guard decides afresh.
- This opens nothing. The guard asks `panel_access()` for the role on every page: it refuses a kid as soon as it can read the role, and the database gives a weak session nothing but its own profile row.
