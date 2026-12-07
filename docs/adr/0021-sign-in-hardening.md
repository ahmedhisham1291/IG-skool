# 0021 Sign-in hardening: Turnstile through a panel page, locks in Auth hooks

- Status: accepted
- Date: 2026-12-07
- Work item: W24

## Context

Sign-up, sign-in, password reset and code requests need a bot check and limits, codes lock after 5 wrong tries, and no answer may reveal whether an account exists (CLAUDE.md). Supabase Auth checks a Turnstile pass on sign-up, password sign-in, `/recover` and `/resend`, but not on MFA challenges. The phone app has no browser, and its WebViews load bundled content only. Auth's own limits are per IP and only apply on the hosted project.

## Decision

- Turnstile: the web panel renders the widget (`ui/turnstile.tsx`, added by our own script so the nonce CSP's `strict-dynamic` covers it, with `frame-src` opened for Cloudflare only while a site key exists). The phone app shows the panel's `/captcha` page in a WebView: the one WebView with a remote page, allowed to open only that page and Cloudflare's frame, and reading only the shared `captchaMessage` (packages/shared). Each pass is used once and the widget renews after every try. Off while the keys are missing, in both apps and in `register-session`.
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
