# 0082 Feature switches are set in the panel, and notifications and the weekly email have one

- Status: accepted
- Date: 2026-12-15

## Context

Feature switches are `app_settings` rows named `feature.<name>` (`FEATURE_DEFAULTS` in
`packages/shared/src/features.ts`). No migration created the rows and the panel had no control
for them, so turning a feature off needed the SQL editor, which the owner cannot use. Pushes and
the weekly email had no switch at all: stopping them meant removing a function secret or pausing
a cron job.

## Decision

- Two new switches, both on by default so nothing changes until an admin acts: `notifications`
  and `weekly_email`.
- The panel's Settings page has a Features section with one tick per switch in
  `FEATURE_DEFAULTS`, each with a one-line explanation, saved with the other settings by the
  existing `saveSettings` action (admins only in the action and in RLS; `check_app_setting()` checks
  each value, not who writes it).
  `adminSettingsSchema` carries the switches as a strict object built from the registry, so an
  unknown switch is refused. A changed switch is written with `is_public` true, so the apps can
  read it, and the existing `app_settings` trigger audits it. No migration: the policies, the
  check (`feature.%` must be a boolean) and the audit trigger already cover these rows.
- `send-notification` reads `notifications` before it claims events. While it is off, the claimed
  events are closed as processed with no inbox row and no push. They are dropped, not held: holding
  them would send old news in a burst when the switch comes back, and the inbox is a feed of
  recent events, not a record. Reading the receipts of pushes already sent continues.
- `weekly-report` reads `weekly_email` after its email check and stops with `switched_off` before
  it claims any parent, so nothing is marked sent and turning it back on within the window still
  sends the week.
- The phone hides every entry point while `notifications` is off: the Inbox tab (`href: null`,
  and the unread count is not read), the push offer and the whole push host (no token
  registration, no handling of taps; the host starts only after the switches have been read, and
  a token registered before the switch went off is removed when the host stops, and the phone
  asks the server to remove it before every sign-out, which works while the session is still
  valid; a release made when no session is kept on the phone any more, which is the host
  stopping after a sign-out whose own release already ran, asks nothing, so it logs no refusal.
  A release still waits for a registration in flight with no bound of its own (sign-out as a
  whole is cut off at 3 seconds): a bound inside the phone opens orders of events in which a
  registration reaches the server after the removal, so the token stays under someone who has
  signed out (two readings of the review of 15 December found four), and it needs another
  approach, for example on the server; it stays open), and the push row of the notification
  settings. While
  `weekly_email` is off the parents' weekly email row is hidden. A section with no row left is not
  shown. Each person's own `notification_prefs` are kept as they are.

## Options considered

- A separate action per switch that saves on tick: a misclick on `whatsapp_codes` could lock out
  adults at once. One save with the rest of the page, as for the free period, gives a moment to
  look again; the panel warns next to that switch.
- Leaving events queued while notifications are off: a burst of stale pushes on turning back on.
- A migration that creates the rows or forces `is_public` for `feature.%` keys: not needed, since a
  missing row reads as its default and the panel writes the rows public.

## Consequences

- An admin turns a feature off and on from the panel; docs/OPERATIONS.md, "Turn a feature off",
  and docs/SETUP.md point there instead of the SQL editor.
- A row written public by hand earlier with `is_public` false stays unreadable by the apps until an
  admin changes it in the panel once.
