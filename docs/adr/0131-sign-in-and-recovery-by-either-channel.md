# 0131 Sign in by email or WhatsApp number, and recover the account by either

- Status: accepted
- Date: 2026-12-26
- Work item: W236
- Changes: 0026 (who may set up a second step), 0059 (reset by email only)

## Context

The owner's rules for parents, the same in the phone app and on the website: register with email and WhatsApp number, sign in with either and one password, and choose where the reset code goes. "Some parents forget the email or the email pass": a parent who lost the mailbox must come back with WhatsApp alone, and one who lost the phone with the email alone.

## Decision

- **All of it stands behind WhatsApp.** While the Twilio secrets or the "WhatsApp codes" switch are missing, `whatsapp-reset` answers `offered: false`, the screens are those of before (email only, no number field) and the functions refuse with `not_configured`.
- **Sign-in by number** (`phone-sign-in`): the verified number of an active parent stands for the account's email on the server, then Supabase Auth checks the password with its own locks. The answer is a first-step session; the second step follows. An unknown number goes the same way with an address nobody has. Auth asks a service-role call for no CAPTCHA pass, so the function uses that role only after it has checked the Turnstile pass itself; while its own Turnstile secret is missing it calls Auth as a signed-out client and hands the pass on, and Auth's CAPTCHA decides. Staff sign in by email only.
- **Reset by WhatsApp** (`whatsapp-reset`): the code sent to the number gives a ticket (32 random bytes, only its hash kept, 10 minutes) for one new password, checked by the policy and by Auth. The ticket exists because a code is spent when it is checked, and a refused password must not cost the parent another code. Every session ends; the parent signs in with the number and the new password, and a WhatsApp code as second step.
- **Reset by email** stays with Supabase Auth. A parent whose only second step is the lost number may then prove a **new number** from that session: `session_proved_email()` asks Auth's own record that the session began, within the hour, with a code sent by email. A password alone does not open this, nor does it apply to staff or to an account with an authenticator app, which uses the app (or an admin's `reset-two-step`). The new number is still one per account (0123).
- **A new email** (`change-email`) from a strong session of a parent, proven by a 6-digit code sent to it. Supabase's own change asks both mailboxes, which a parent who lost the old one cannot answer. The old address is told, and other sessions end.
- **Notices.** A new password (whatever the way), number or email writes `audit_log` and raises a notification: inbox, push while it is on, and email. The email goes out even while notifications are switched off. No notice carries a code or a link. The password notice comes from the trigger on `auth.users`, so no client can leave it out. The first password of an account that has a second step (a parent who signed up with Apple or Google) is told too; the first one of an account still being set up is not.
- **Limits per number**, known or not: reset codes 1 a minute, 3 in 15 minutes, 5 a day, counted apart from the sign-in codes (10 a day), so that a stranger's resets cannot use those up; 5 wrong reset codes in 10 minutes; 5 wrong passwords in 15 minutes, below the 10 at which Auth's hook locks the account, so that tries by number never lock the sign-in by email. 10 passwords per ticket.
- **Limits per client address** are wide (300 calls an hour for each step), because the website calls from its own server and its visitors share that address. Where a Turnstile pass is asked for (sign-in, the send of a reset code) the call is counted after the pass is verified, so made-up passes use up nothing.
- **Reset codes have their own Twilio Verify service** (`TWILIO_VERIFY_RESET_SERVICE_SID`): wrong codes typed into a reset then cannot spend the code a parent is signing in with, and neither code works in place of the other. The variable is optional; without it resets share the sign-in service, the functions log `env.whatsapp_reset_shares_verify_service` and the production run lists it as open. Set it before the switch is turned on.
- **No robot check, no reset message**: with Twilio set and `TURNSTILE_SECRET_KEY` missing, `whatsapp-reset` refuses with `not_configured`. Auth's own CAPTCHA cannot stand in, because Auth takes no part in the send.

- **On the website** the same ways stand on the sign-in, sign-up and reset pages while `PARENT_WEB` is on too. The browser reads the one field and calls one of two server actions, `signIn` (email) or `signInByNumber`; each takes only its own kind, refuses anything else and runs every check itself, so nothing a caller sends chooses which checks apply. The tokens of a sign-in by number stay in the server's cookies. The number typed at sign-up waits in a cookie the browser cannot read, for 15 minutes at most (it goes when the second step is set up, at the next sign-in or at sign-out), and fills the field of the next step; the parent presses "Send code" there. The website has no account page for parents yet, so the email is changed in the phone app only.

## What a refusal tells

| Answer                                                   | Tells                                                                  |
| -------------------------------------------------------- | ---------------------------------------------------------------------- |
| `credentials_wrong` (sign-in by number)                  | Nothing: an unknown number, a wrong password and a locked account match |
| ok to every reset request, then `code_invalid`           | Nothing: an unknown number is counted and refused alike                |
| `password_weak`, `password_leaked` at the end of a reset | Only to a caller who entered the code                                  |
| `email_taken`                                            | Only to a caller who entered the code of that mailbox                  |

Answers for known and unknown numbers take at least the same fixed time (1 s for sign-in, 2 s for a reset). When Auth or Twilio is slower than that, the difference shows again; the limits keep it from being measured often.

An outage of Twilio during a reset is told to nobody: a send that fails answers ok, a check that fails answers `code_invalid`, and both are logged.

## What this rests on

Two Auth settings, sent to both hosted projects by `scripts/lib/hosted.sh` and checked by `scripts/test-env/configure.test.sh`: **secure email change on** and the **phone provider off**. With secure email change off, a password alone would do: change the email to one's own, confirm it, and that session counts as begun with an emailed code.

## Considered: the other channel after a reset

After a reset by WhatsApp the next second step could have been forced onto email or the authenticator app, and the reverse. It closes the risk below, and it locks out exactly the parents this is for. Not done, by the owner's decision.

## The risk that remains

**Whoever holds a parent's WhatsApp can take the account**: reset the password and pass the second step with the same phone. That includes a stolen unlocked phone, a stolen SIM on which WhatsApp is set up again, and a recycled number. In the same way, whoever holds the mailbox of a parent without an authenticator app can take it.

What limits the damage: the account holds no payment card data, children appear by first name, username, school year and progress only, every other session ends so the parent notices at once, and the notices go to the email, the inbox and the phone's push. A parent who wants more adds an authenticator app: the email way then no longer replaces the number. The WhatsApp way still works for such an account.

Anyone who knows a number can also use up its reset codes for a day, and its password tries by number for 15 minutes at a time. Signing in and resetting by email stay open meanwhile, and so do the sign-in codes while the reset service of its own is set.

**The WhatsApp message does not say what its code is for.** Twilio takes custom templates for SMS and voice only; on WhatsApp the text is Meta's fixed one. A parent talked into reading out a reset code loses the password. The separate service keeps a sign-in code from being used for a reset.

## Addendum, 27 December 2026: a reset ticket ends with the number and with the password (review B-31)

A ticket lived its 10 minutes even when the parent replaced a stolen number in between, so the thief could still set the password (not pass a second step). Two triggers end it now: one on `whatsapp_steps`, for every way a number ends (another one confirmed, removed, an admin's reset), and the one that already runs at every change of a password. A password that Auth refuses changes nothing and keeps the ticket, as before. If a new password is stored and only the answer is lost, the ticket is used: the parent signs in with that password.
