# 0002 Two-step sign-in for adults, parent-approved devices for kids

- Status: accepted
- Date: 2026-12-06
- Work item: W03, W04, W05, W24

## Context

Parents see their children's data; teachers see their classes; editors change content that every child sees; admins see everything. A stolen password must not be enough for any of them. Kids are 13 to 16, have no email or phone number in our system, and sign in with a username and a password, which they may share or reuse.

## Decision

- `parent`, `teacher`, `editor` and `admin` need a second step: a 6-digit code on WhatsApp (Supabase phone MFA on the `whatsapp` channel, through Twilio Verify) or an authenticator app (TOTP). Until the session is `aal2`, the server gives them only their own profile row.
- WhatsApp rather than SMS, as `CLAUDE.md` sets out: parents already use it, and it is less exposed to SIM-swap and SMS interception.
- A kid's sign-in on a new device needs a one-time code from the parent (on WhatsApp or shown in the parent's app). `register-session` records the device and signs out the older one, so one device per kid is signed in.
- `strong_session()` is the one SQL check for both rules, used as a restrictive policy on every table and by the functions' shared guard.
- While Twilio is not configured, WhatsApp is not offered and the authenticator app and the in-app code keep every flow working.

## Options considered

- Password only: not enough for adults who can see children's data.
- SMS codes: SIM-swap risk and per-message cost.
- Email codes as the second step: email is often the same account that a stolen password unlocks.
- Passkeys only: not yet supported well enough across Supabase Auth and both apps; may be added later.

## Consequences

- Sign-up takes one more step for parents, and staff enrol at their first sign-in.
- Lost second steps need an admin reset (`reset-two-step`) with an identity check, written to `audit_log`.
- We depend on Meta approving a WhatsApp Business sender; until then TOTP and the in-app code carry the load.
