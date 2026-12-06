# 0005 Sign-in codes: hashed device codes, and a Send SMS hook on the local stack

- Status: accepted
- Date: 2026-12-07
- Work item: W03

## Context

Kids on a new device need a one-time code from the parent (ADR 0002). Phone MFA codes for adults go out on WhatsApp through Twilio Verify. Tests and local runs have no Twilio account, and Supabase Auth's fixed `test_otp` numbers do not apply to phone MFA challenges: Auth always calls the SMS provider or the Send SMS hook.

## Decision

- Device codes shown in the parent's app are stored only as an HMAC-SHA-256 of the code, keyed by a server secret and bound to the kid. A plain hash of six digits could be reversed by trying a million codes.
- A WhatsApp device code is made, sent and checked by Twilio Verify; we store a row with `channel = 'whatsapp'` and no hash, so expiry, tries and reuse follow the same rules as app codes.
- Only the newest code of a kid works; a new one ends the older ones.
- On the local stack and in CI, the Send SMS hook `local_dev.send_sms` (in `supabase/seeds/local_auth_hooks.sql`, never a migration) keeps phone MFA codes for the test numbers +1 555 555 0100 to 0109 in `local_dev.sms_outbox`, and refuses other numbers. The hosted project uses Twilio Verify instead.
- Signing a user out of other sessions uses `public.revoke_sessions()`, a service-role-only SQL function that deletes rows of `auth.sessions`, because the Auth admin API cannot sign out a user by id.

## Options considered

- Fixed test codes: not supported for phone MFA by Supabase Auth.
- An HTTP Send SMS hook in an Edge Function: would need Twilio Programmable Messaging and approved WhatsApp templates instead of Verify.

## Consequences

- End-to-end tests read the code with `local_dev.latest_code(phone)` as the service role.
- Changing the service role key ends any device code in flight (they last 10 minutes).
