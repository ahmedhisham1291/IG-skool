# 0026 Second step on our own functions

- Status: accepted
- Date: 2026-12-07
- Work item: W28
- Replaces: the second-step parts of 0002, 0005 and 0021

## Context

The owner decided: "WhatsApp must go through Twilio, without monthly fees." The adults' WhatsApp code was Supabase phone MFA, a paid monthly add-on, and the locks of W24 on wrong second-step codes needed Supabase's Team plan (the MFA verification hook). Twilio Verify is paid per verification only.

## Decision

- **First step unchanged**: Supabase Auth (password, Apple, Google, email code). **Second step ours**, for `parent`, `teacher`, `editor` and `admin`, in four functions: `two-step-state` (what the gates read), `two-step-whatsapp` (start, confirm, send, remove), `two-step-app` (start, confirm, remove) and `two-step-verify` (the code at sign-in). `reset-two-step` deletes both methods and the verified sessions, then signs the user out everywhere.
- **Strength is a row**: `verified_sessions(session_id pk, user_id, method, verified_at)`, written only by the functions after a code was checked, for the session id of the caller's own token. `session_strength(user, session)` is the one rule: the session is live in `auth.sessions`, the profile active, and then a kid's session is the one in `kid_sessions` or an adult's has a `verified_sessions` row. `strong_session()` calls it with the token's claims (policies call `(select public.strong_session())`, one init plan per statement; every lookup is a primary-key probe), and the functions' guard calls it by RPC. The `aal` claim is not consulted anywhere. `revoke_sessions()` and `end_session()` delete the rows with the Auth sessions; a daily pg_cron job (`prune_second_steps()`) removes rows whose Auth session is gone and abandoned set-ups.
- **Supabase MFA is off** (config.jsonc and the hosted dashboard), so no Auth factor and no `aal2` exist. Keeping Supabase TOTP would let a caller with only the password of a WhatsApp-only user enrol an authenticator through the public Auth API, and Auth's own code check has no per-account lock below the Team plan.
- **Who may set up**: a first-step session may set up a method only while the account has none (`confirm_second_step()` checks it under a row lock on the profile, so two parallel set-ups cannot both pass); then the session becomes strong. Every other add, change or removal needs a strong session, and `remove_second_step()` never removes the last method.
- **Locks are ours**: `second_step_try()` counts wrong codes per user and method in `rate_limits` (on `auth_lock_check()` of W24); the 5th locks the method for 10 minutes and the function signs that session out. Twilio's own cap of checks per code is a second line only.
- **WhatsApp**: one `CodeSender` port reshaped to Verify's two calls (`start`, `check`), with Twilio and mock implementations; channel `whatsapp` only. Verify's documentation says a WhatsApp verification falls back to SMS while the service's SMS channel is enabled, so the service runs with SMS off (docs/SETUP.md). Error handling: 404 (no pending verification: expired, used or out of tries) and 60202 count as expired, 429 and 60203 as rate limited. Numbers are E.164 by `e164Schema` in packages/shared, optionally limited by `WHATSAPP_COUNTRY_CODES`; the number is confirmed from the pending one stored on the server, never from the request. Sends need Turnstile while it is set up, and are limited to 1 a minute, 3 in 15 minutes and 10 a day per number (the rate-limit key is a keyed hash of the number), 5 in 15 minutes and 15 a day per user, 10 in 15 minutes and 40 a day per client address (read as ADR 0025 settled). The same number may serve several accounts (changed by 0123: a verified number belongs to one account); no answer tells whether a number is registered.
- **Authenticator app**: RFC 6238 with WebCrypto (HMAC-SHA-1, 6 digits, 30 seconds, one step either way, constant-time comparison), tested with the RFC's vectors. A step is accepted once (`use_totp_step()`, also the step of the set-up). The 160-bit secret is stored with AES-256-GCM under `SECOND_STEP_KEY`, a fresh nonce per record and the user id as additional data. The QR code is made in the function by a small encoder of our own (byte mode, level M) and returned as SVG, checked against OpenCV's decoder while it was written.
- **Availability**: WhatsApp is offered while a sender exists (Twilio, or the local mock) and `feature.whatsapp_codes` is on; the app while `SECOND_STEP_KEY` is set. `env.ts` logs `env.no_second_step_available` at start-up when neither can work. The local stack and CI use the mock sender with a fixed code (`WHATSAPP_MOCK_CODE`, refused unless Supabase is reached over a local address) and a key generated per run.
- **Store review switch**: `REVIEW_ACCOUNT_EMAIL` and `REVIEW_ACCOUNT_CODE` (6 digits). Only when both are set and only for that account while it is a `parent`, the WhatsApp path sends nothing and accepts the fixed code (constant time, same lock, each use in `audit_log`). For that account WhatsApp is offered even without Twilio.
- **Clients**: both gates read the state function (the web route guard reads `my_access()` in its one database call per request instead of the profile row, so no round trip is added). The phone and the panel keep their screens; set-up, change, removal, locked and unavailable states got the new plumbing and messages.

## Options considered

- Keep Supabase MFA and add only an SMS hook for WhatsApp: still the paid phone add-on, and the per-factor lock still needs the Team plan.
- Keep Supabase TOTP beside our WhatsApp: the password-only enrolment hole above.
- A QR library from npm: a small encoder of our own is about 300 lines and adds no supply-chain risk.
- Twilio Programmable Messaging with our own codes: needs approved templates and code storage; Verify keeps the code out of our systems.

## Consequences

- Second-step locks no longer need the Team plan; the password lock still does (docs/SETUP.md).
- Losing or changing `SECOND_STEP_KEY` ends every authenticator app; an admin reset brings users back.
- Every adult request still costs one primary-key lookup in `auth.sessions`, now plus one in `verified_sessions`.
- Existing Supabase MFA factors are no longer read: adults who had them set up their second step again at their next sign-in (the app is not live yet).

## Addendum, 26 December 2026 (night): the same authenticator code again on one session (review A-40)

A step still opens one session only. When the calling session has already passed, a right code whose
step is used answers ok and counts no wrong try: it is a repeat after a lost answer, and five of
them signed out a session that had passed. The code is still checked, so a wrong code on a strong
session is counted and refused as before.

## Addendum, 27 December 2026: a reset is one transaction with its audit row (review A-47)

`reset-two-step` removed the methods, ended the sessions, sent the email and wrote the audit row one after the other. When a step after the first failed, the methods were gone with no row, and the admin's second try recorded `removed_methods: []`. `reset_second_step()` now does all but the email in one transaction. One function in SQL was chosen over a safer order of the same calls, because no order covers a call that commits and loses its answer; here the first row is already right, and the repeat signs the person out once more and records an empty list.

The email leaves after the commit, so the audit row no longer says whether it did: a failed one is in the log as `reset-two-step.email_failed`, and a repeat of the reset sends it again.
