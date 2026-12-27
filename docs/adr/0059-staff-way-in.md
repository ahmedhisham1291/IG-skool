# 0059 Staff can always get into the panel: a button on the emailed link, a reset code, invites from People

- Status: accepted
- Date: 2026-12-14
- Work item: review of 14 Dec (E-2, E-5)
- Changed by: [0136](0136-email-codes-checked-by-us.md) (our own function sends and checks the reset code)

## Context

The invite email links to `/auth/confirm`, and a GET of that address used to call `verifyOtp`: the one-time token was spent, and a session started, for whoever fetched it. School mail gateways fetch every link before the person sees the message, so the teacher's own click could answer "link invalid". A teacher whose link was spent, or who closed the tab before choosing a password, was a confirmed user with no password: "Resend invite" fails for a confirmed user, and the panel had no "Forgot password?". The first invitation itself needed the dashboard or a direct function call.

The reset email (`supabase/templates/recovery.html`) carries a 6-digit code, not a link: parents reset their password in the phone app with it.

## Decision

- **A GET of `/auth/confirm` spends nothing.** It is a page of the sign-in family with one button, "Choose a password". The button calls a server action (`confirmEmailLink`, zod-checked, Next.js's same-origin check on actions) that verifies the token once, checks that the user is active staff, and goes on to `/set-password`. A missing or malformed token goes to `/sign-in?reason=link_invalid` without calling Auth; a spent one ends there after the button. The page sends `Referrer-Policy: no-referrer` (next.config.ts) and a `<meta name="referrer">`, loads nothing from another origin, keeps the panel's headers, and nothing logs the token.
- **"Forgot password?" uses the code, not a link.** `/sign-in/reset` asks for the address (with the Turnstile pass while Turnstile is on), `resetPasswordForEmail` sends the same code email parents get, and the code is typed on the page (`verifyOtp` with `type: 'recovery'`). The first answer is the same for every address: only a failed robot check or a dropped connection is told; Auth's per-account "one email a minute" refusal and any other refusal read as "sent". The code page then leads to `/set-password`, which already signs out every other session; a staff member with a second step is asked for it first by the route guard.
- **Only staff get in.** After a link or a code, a parent, kid or deactivated account is signed out at once and lands on "This panel is for teachers and the content team". The route guard refuses them on every page as before (tested for `/set-password`, the set-up and the reset page).
- **Resend invite stays, with words that lead on.** When `invite-teacher` refuses because the address is already confirmed, the admin is told to point the teacher to "Forgot password?". The invite email says the same. We did not make resend work for confirmed users: that would need a new branch in `invite-teacher` and a link email the panel cannot send without a new template.
- **An invitation never changes an existing account's role.** Auth's invite refuses only a confirmed address; an unconfirmed one (a parent who has not typed the email code, a dashboard-made editor) would be invited again and made a teacher. `invite-teacher` now looks the address up first (`invite_target()`, service role only) and answers `conflict`, sending nothing, unless the account is a teacher who has not opened the invite yet.
- **Invite a teacher from People.** An admin-only dialog (email and name) calls `invite-teacher` through a server action; the function's codes become messages, and "the address already has an account" is said plainly (admins may know it). Only the teacher role is given; `set-role` has no screen (the owner's decision).

## Options considered

- Keep the GET and add a short-lived "already verified" cookie: a scanner still spends the token.
- A reset link in the recovery email: it would change the template parents rely on, or need a template that branches on the redirect address, and a link brings back the scanner problem the code avoids.
- Check the address against `profiles` before sending a reset code: the panel has no service-role access, and the answer would then differ between staff and other addresses.

## Consequences

- Auth's own limits on email sends and token checks count the panel's server as one address (review C-1); docs/SETUP.md says what to check, and that production needs custom SMTP.
- A parent who asks for a reset on the panel gets the same code email as in the app; using it on the panel gives nothing. Their password stays as it was.
- If Auth ever adds a lock on wrong recovery codes per account, this page needs no change; today the limit on token checks per address applies.

## Addendum (review of 20 December, morning): a kid's parent is a parent, in the database

`set-role` read the parent's kids and then wrote the role, and `create-kid` never asked whether its
caller was still a parent, so an admin and a parent acting in the same second could leave a kid
under a teacher. Both orders are now closed in SQL: `check_family_kid_limit()`, which already locks
the parent row, refuses a kid whose parent row is not a `parent`; the trigger
`profiles_parent_keeps_role` refuses to move a row with kids away from `parent` (SQLSTATE `IG003`).
The function store turns `IG003` into `conflict`, so `set-role` still answers "A parent with kids
stays a parent." when the kid arrived after its check.
