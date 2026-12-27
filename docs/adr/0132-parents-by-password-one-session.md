# 0132 At launch parents sign in with email and password, on one live session in total

- Status: accepted, until WhatsApp codes are set up
- Date: 2026-12-26
- Work item: W236 (pull request 389)
- Changes: 0026 (parents have no second step for now), 0025's one-device rule now has a parent's counterpart

## Context

The owner's decisions for the launch, in his words: "Keep parents register using email only, till setup the twilio", "The email code should sent only in sign up, for sign in the parent can sign in using email and password only", and one sign-in in total: "want one sign-in in total across app and website". Without Twilio the only second step left was an authenticator app, which parents did not want.

## Decision

- **One switch**, `feature.parent_second_step` (`FEATURE_DEFAULTS`, `parent_second_step()` in SQL), off at launch. Off: a parent's session is proven by the password (or a code by email) of an account whose **email is confirmed**. Nothing asks for or offers a second step, `two-step-app` and `two-step-whatsapp` refuse a parent, and the parents' ways by WhatsApp of ADR 0131 are off too. A missing row reads as **on**, so losing it never opens an account. Staff are not touched by it: without a second step they get their own profile row and nothing else.
- **One live session per parent, app and website together**, whatever the switch says. After sign-in the app or the website calls `parent-session`; `claim_parent_session()` makes that session the one in `parent_sessions` and deletes the older ones, so their tokens stop working at once and cannot be renewed. Until it is claimed a session is weak.
- **`session_strength()` stays the one check** for RLS and for the functions' guard: a parent is strong when the session is live, is the one of `parent_sessions`, and is proven.
- **Two sign-ins at once**: the claims take the parent's profile row in turn, and the newer session wins whichever claims first. An older one that comes later is ended and refused. Exactly one is left.
- **What the older device sees**: "You were signed out because this account was opened on another device." It asks `my_session_replaced()`, the one question an ended session's token still answers. The server refuses at once; the phone's screen follows within a minute or when the app comes back to the front, the website at the next page. When the token had already run out, the phone says that the account may have been opened elsewhere or its password changed, and the website shows the plain sign-in page.
- **The parent is told** by inbox and email of a sign-in on a device not seen before (`new_device`). The app sends its install id and the website a random id from an httpOnly cookie; the server keeps the hash of the last one of each. The older phone's push tokens are deleted with its session.
- **The password is that of whoever has the code.** Anybody can sign up with somebody else's address, and Supabase Auth keeps the first password through every later sign-up until the address is confirmed. The **server** closes this: the trigger `on_auth_user_confirmed` on `auth.users` empties the password in the very statement that confirms the address, so no password typed at sign-up survives on any path (the apps, a direct call with the public key, a reset, Apple or Google). It acts only where Auth had sent a code or a link (`confirmation_sent_at`), because Auth makes an administrator's confirmed account in two statements, an insert and then the confirmation. Right after the code both apps give the account the password the parent has just typed and end every other session; only then is the parent let in. The password stays in the memory of the app or the page and is never stored or logged. Where it is no longer held (the page was left), or could not be set, the website asks for one before going on. If that step never finishes, the account has no password and "Forgot password" is the way in. `e2e/whatsapp_off.e2e.ts` shows the server alone and then the apps' step.
- **A changed password is always told** to its owner by inbox and email, whatever the WhatsApp switch says. The first password a new parent sets right after the code is no news.
- **Those signed in today** stay in: the migration makes each parent's newest verified session the one session.
- The website keeps its 30 idle minutes and its cookies as they were.

## The trade-off

**A stolen or guessed password is enough to read a family's data** (children's first names, usernames, school years and progress), to change what a parent can change, and to delete the family account. This is the owner's decision for the launch. What stands in front: the password policy and the list of leaked passwords (0123), Turnstile, the notice of a new device and of a changed password, the one session (the parent is signed out, so a stranger's sign-in does not go unseen), and the end of every other session when the password changes. **The lock of an account after 10 wrong passwords is not among them on production**: it needs an Auth hook of Supabase's Team plan, and production refuses it today. 
**The real numbers.** Auth has no limit of its own for wrong passwords: they share one limit per address with the token refreshes, and both hosted projects set it to **1800 in 5 minutes** (`rate_limit_token_refresh`, ADR 0077, for a school behind one address). One address may therefore try about half a million passwords a day, against one account too, and no account is locked on production. **Turnstile is the brake**: every try needs a fresh pass. `scripts/prod-env/configure.sh` refuses to set production up without its secret (`prod-env.turnstile_secret_missing`). A pass can be bought cheaply, so a password reused from another site's leak that is not on the leaked list stays the realistic way in.

## Guessing the email code

Owner decided (27 December 2026): 6 digits, with the lock of [0136](0136-email-codes-checked-by-us.md). A session that began with a code by email counts as proven too, so a guessed code opens the account without the password. Our own function now makes and checks the codes: the 3rd wrong try voids the code and locks the account's email codes for 15 minutes, and a direct call to Supabase Auth cannot go around it.

The second step comes back with WhatsApp: set up Twilio (docs/SETUP.md, "Sign-in hardening"), then turn on `whatsapp_codes` and `parent_second_step` together. Parents without a number are then asked for one in the session they have, and lose nothing. A parent who still has an authenticator app from before is asked for that.

## Considered

- A code by email at every sign-in: first asked for, then replaced by the owner. It would add little against someone who holds the mailbox, which already resets the password.
- Ending the older session at the password itself, by a trigger on Auth's tables: it would also end a session for a sign-in that never passed the rest, and could not say why.
- One session on the app and one on the website: built that way first, changed by the owner.

## Addendum, 27 December 2026: a name given at sign-up ends with the confirmation too (review B-30)

A direct sign-up at Auth also takes a `display_name` of up to 80 characters, which became the parent's name on the People page and part of the password check. `end_sign_up_name()` clears it, and the names in the user metadata, at the confirmation that ends the password. Neither app asks a parent for a name at any point, so the parent loses nothing. A name from an administrator stays: an invited account is left alone, and so is a name in `app_metadata`, which only the server writes. The trigger runs at the end of the transaction, because Auth writes the user metadata once more after confirming. The access token of that first session may still carry the old words for an hour; nothing reads them.
