# 0021 Sign-in hardening: Turnstile through a panel page, locks in Auth hooks

- Status: accepted
- Date: 2026-12-07
- Work item: W24

## Context

Sign-up, sign-in, password reset and code requests need a bot check and limits, codes lock after 5 wrong tries, and no answer may reveal whether an account exists (CLAUDE.md). Supabase Auth checks a Turnstile pass on sign-up, password sign-in, `/recover` and `/resend`, but not on MFA challenges. The phone app has no browser, and its WebViews load bundled content only. Auth's own limits are per IP and only apply on the hosted project.

## Decision

- Turnstile: the web panel renders the widget (`ui/turnstile.tsx`, added by our own script so the nonce CSP's `strict-dynamic` covers it, with `frame-src` opened for Cloudflare only while a site key exists). The phone app shows the panel's `/captcha` page in a WebView: the one WebView with a remote page, allowed to open only that page and Cloudflare's frame, and reading only the shared `captchaMessage` (packages/shared). Its cookies and storage are kept as in a browser (not incognito) and `about:blank` and `about:srcdoc` may open, because Cloudflare asks for both in a WebView (W422). When Cloudflare asks for a tap, the page says so (`interactive`) and the app waits up to 5 minutes instead of 25 seconds before it offers Retry; a tap that never comes is reported like an expiry. Once the tap is done the page says so too (`tapped`) and 25 seconds count again; while a tap is still awaited, a fresh widget is offered beside the old one after 25 seconds, because a widget can hang there (incident of 29 December 2026). Each pass is used once, the widget renews after every try, and the phone throws away a pass older than 4.5 minutes. The keyboard's Go key sends nothing without a pass, like the button. Off while the keys are missing, in both apps and in `register-session`.
- Code requests: email codes go through Auth (`/resend`, `/recover`) with the pass. The kid's WhatsApp code request goes through `register-session`, which checks the pass with Cloudflare (`CaptchaVerifier`, real and mock). An adult's WhatsApp MFA challenge has no pass: it needs a password session that already passed Turnstile, and Auth allows one code a minute per number.
- Locks: Postgres hooks `password_verification_attempt` (10 wrong passwords lock the account for 15 minutes, answered with the exact wrong-password words) and `mfa_verification_attempt` (5 wrong codes lock the factor for 10 minutes; Auth then signs the user out). Counters live in `rate_limits`.
- Security screens: a password change asks for the current password (`require_current_password`) and ends other sessions; changing the WhatsApp number verifies the new number first, then removes the old; the last second step cannot be removed; "sign out everywhere" uses the global scope. Supabase refuses every one of these without an aal2 session.
- The flows are proven against the real stack in the CI `e2e` job, twice: Turnstile off, and on with Cloudflare's always-pass test keys.

## Options considered

- A native Turnstile SDK in the phone app: none exists for React Native; a bundled HTML page cannot pass Turnstile's hostname check.
- Locks in our own Edge Function in front of Auth: clients can still call Auth directly, so the lock must live in Auth.
- An HTTP Send SMS hook to count WhatsApp sends per number: would replace Twilio Verify (ADR 0005).

## Consequences

- The password and MFA hooks need the Team plan on the hosted project; on Pro only Auth's per-IP limits and Turnstile apply.
- Auth's sign-up answer for a registered email carries an empty `identities` list, which a direct API caller can read; the apps show the same "check your email" either way. Closing it needs sign-up through an Edge Function.
- `/recover` and `/resend` answer "wait a minute" for a registered email asked twice within a minute; a first request answers the same for every email.
- The 3-in-15-minutes and 10-a-day send limits are ours for kid device codes; adult WhatsApp codes rely on Auth's one a minute and Twilio Verify's own per-number limits.

## Addendum (review of 20 December, morning): the lock counts the last 15 or 10 minutes

`auth_lock_check()` counted wrong passwords and wrong second-step codes in fixed windows and
dropped the earlier window's count, so 9 wrong passwords at the end of one quarter hour and 9 at the
start of the next never locked. It now keeps one `rate_limits` row per failure moment (tries in one
transaction share it and add to its count), drops the rows older than `p_lock_s` seconds and locks
once the rest reach `p_max`: 10 in any 15 minutes, 5 in any 10 minutes. Exact counting was chosen
over weighting two windows: it is simpler, it is the rule as written, and a subject holds fewer
than `p_max` rows. A subject's tries wait for each other (an advisory lock on the key), so two wrong
tries at once both count. Keys, the lock row and the reset on a right try are unchanged. A daily cap
on wrong codes is a new rule and waits for the owner.

## Addendum (review of 20 December, morning): a password change from a weak session

The decision above ends its list of security screens with "Supabase refuses every one of these
without an aal2 session". That stopped being true when Supabase's own MFA was switched off
(ADR 0026): our second step is recorded in `verified_sessions`, which Auth does not read. With
`secure_password_change` on, Auth asks for a fresh sign-in only when the session is older than 24
hours (Supabase's documentation, "Password security"), so someone who has an adult's password and
has not passed the second step can change that password through Auth itself and end the adult's
other sessions. It is a lock-out and not a way in: the second step still stands, so such a session
reads nothing but its own profile row, and the adult gets the account back with a password reset
by email, which ends the other person's session too. No setting of Auth closes it. Whether to
accept it, and whether Auth should send its "password changed" notice, waits for the owner
(docs/REVIEW_LOG.md, O-30). Read in the code and in the documentation; not run against Auth.
