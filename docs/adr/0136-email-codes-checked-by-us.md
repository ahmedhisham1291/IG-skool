# 0136 Email codes are ours: 3 wrong ones void the code and lock it for 15 minutes

- Status: accepted
- Date: 2026-12-27
- Work item: W351
- Changes: 0132 (its open question on guessing the email code), 0059 (who sends the reset code)

## Context

The owner's decisions: the code by email stays 6 digits. "If someone is trying to guess the code not getting the email, we should not keeping him trying and then we have to block the account 15 minutes, and the old code should be invalid." "The honest parent mistyped 2 times, he still has third try, if typed correct then clear the block count for sure."

Until now Supabase Auth made and checked the code. Its verify endpoint takes calls from anyone with the public key, limits them per client address only (30 in 5 minutes) and counts nothing per code or per account. A lock in front of it, in the apps or in a function, is passed by calling Auth directly.

## Decision

- **Our function `email-code` makes, sends and checks the codes** of a sign-up and of a forgotten password. `start` sends one through the email port (Resend); `check` answers a session for the right one. Both ask for a Turnstile pass. The address and the code are stored as keyed hashes in `email_codes`; a code lives 10 minutes and works once.
- **The rule**, in `try_email_code()`, one statement under a row lock, so tries sent at once are counted one by one:
  - The 3rd wrong try voids the code for good and locks the account's email codes for 15 minutes. While it lasts no code is accepted, a right one included, and a request for a new one sends nothing and says how many minutes are left. Afterwards only a new code works.
  - The count is per account (the address), whatever the device, the network, the purpose or the code.
  - **What clears the count**: a right code, also after two wrong ones; the end of a lock; and 24 hours without a wrong try, so that a parent who gave up and comes back weeks later has three tries again. A new code, another device or an expired code does not. A try while no code is live is refused and not counted: there is nothing to guess.
- **Auth's own codes cannot be used instead.** No email of Auth carries a code or a link, the invitation aside: `supabase/templates/no_code.html` says so to whoever is sent one by a direct call. They have 10 digits, the most Auth allows, and are not shown to anyone.
- **The session after a right code** is made on the server, as for the kids: a link that is never sent is exchanged at once. For a sign-up the account is made only then, with a random password that `on_auth_user_confirmed` ends in the confirming statement, together with any password a stranger planted (0132). The apps then set the parent's password as before.
- **Nothing tells whether an address is registered.** An unknown address is counted, limited and locked like any other, its code can never be right, and `start` answers after the same time: the email leaves after the answer, so a slow provider does not hold up a registered address. At sign-up, a registered address is sent "You already have an account" while the page says what it says to everyone. Codes asked for too often may now be told, because the limit counts every address alike.
- **Sends**: one a minute, 3 in 15 minutes and 10 a day per address, as for the other codes, and 500 an hour to all addresses together, the ceiling Auth's emails had. It is counted before the account is looked up and told as "Too many tries" to everyone alike.
- `change-email` (off at launch) uses the same lock, per account. Kid codes, WhatsApp codes and the second step keep their rules.
- Each lock is written to `audit_log` (`email_code.locked`), without the code or the address.

## What a locked parent sees and can do

"Too many wrong codes. To keep the account safe, no code works for the next 12 minutes. Then ask for a new code. If you have a password, you can still sign in with it."

A stranger can cause this on purpose: ask for a code for the parent's address and type three wrong ones. That costs four Turnstile passes, sends the parent an email, and has to be repeated every 15 minutes, for at most 10 codes a day. It touches codes only: password sign-in, the session the parent has and the children's sign-in go on. **Accepted** as well: asking for the 10 codes of a day, which takes about 45 minutes and 10 Turnstile passes, leaves the parent without a sign-up or reset code until the day is over, and can be repeated every day. A parent who forgot the password then waits, or an admin helps. Counting per device instead would remove this and give a guesser with many devices as many tries as he likes.

## The total ceiling

It can be used up on purpose: 500 Turnstile passes stop every sign-up and reset code for an hour, as they could with Auth before. Without it the same passes would send thousands of emails to strangers and could cost us the sending domain. Password sign-in and the children go on.

What an admin sees: one row an hour in `audit_log`, `email_code.total_limit`, and the event `email-code.total_limit_reached` in the function log and, where it is set up, in Sentry. Many `email_code.locked` rows in a day are the sign of guessing. When an honest rush reaches the ceiling, raise `TOTAL_EMAIL_SENDS`, within the Resend plan.

## The numbers

- Through our function: 3 tries for each code and 10 codes a day, so at most 30 guesses a day for one account, from any number of devices and addresses: 1 in 33,333 a day. That is about 1 in 1,100 over a month and 1 in 90 over a year of attacking the same account every day, with 10 emails a day to that parent. **Accepted**: it is the price of 6 digits with 3 tries.
- Around it, at Auth: 10 digits and 30 tries in 5 minutes per address. One address has a chance of about 1 in 1.2 million a day. A thousand rented addresses trying round the clock have about 1 in 1,200 a day, and must keep a code of Auth alive meanwhile: at least 144 Turnstile passes and 144 emails to the parent a day. **This is what remains**, and it cannot be hidden from the parent. The chance grows in step with the addresses: ten thousand have about 1 in 116 a day. Our scripts set the limit of 30 (`rate_limit_verify`), so a value typed in the dashboard does not last.
- **Open question**: how Auth counts IPv6 addresses. Supabase's page on rate limits does not say. Our own functions count a whole /64 as one, because one subscriber holds all of it; if Auth counts single addresses, one IPv6 line is worth far more than a thousand. To be asked of Supabase support.

## Considered

- A lock in a function in front of Auth's own check: passed by a direct call.
- Database triggers that make every code of Auth dead on arrival unless one of our functions asked for it. It would close the rest, but it rests on the inner tables of Auth and stands in the way of the kids' sign-in and the invitations. The next step if the remaining risk is not accepted.
- Turning sign-ups by the public key off at Auth: they open nothing now, and Apple and Google sign-up need them later.
- Codes of 8 digits: refused by the owner.

## Addendum, 27 December 2026: a right code is given back when Auth makes no session (review A-46)

`check` used the code up and then asked Auth for the session. When Auth refused (429), failed or timed out there, the parent read an internal error, the same code answered "expired", and a new one could be refused by the limit on sends. Now the code is live again, as a kid's code is (`restore_kid_code()`).

- **What comes back is what was there.** A right code moves to `email_codes.spent_hash` and the row keeps its expiry and its count of wrong tries until the next code is saved; `restore_email_code()` moves it back. So the code still ends 10 minutes after it was sent, and two wrong tries before it stay two: the next wrong one locks. The count a right code clears is cleared with the next code, which nobody can tell from outside, because a try without a live code is refused and never counted.
- **It does not come back** when a newer code was saved, when the account is locked, when its time is over, or when the session was made. Only the call that used the code may give it back, and a code is used by one call at a time.
- **A guesser gains nothing**: a wrong code never reaches Auth, and a right one is the end of guessing with or without this.
- **What remains**: when Auth confirmed a new account and only its answer was lost, the code comes back, but Auth makes no second sign-up for a confirmed account, so the repeat answers "expired". The account exists and has no password: asking for a sign-up code sends "You already have an account", and "Forgot password?" is the way in, as before.

## Addendum, 28 December 2026: two answers that were lost (review 14-A3)

**The answer of `try_email_code()` is lost.** The right code was used up and the function saw only an error, so the same code then answered "expired". Now a try that ends in an error gives the code back, in the shared helper, so `change-email` has it too. The function cannot know what its try did, so each try brings an id: `email_codes.spent_by` keeps the id of the try that used the code, and `restore_email_code()` asks for the same one.

- A wrong try is counted and a lock lasts whether its answer arrives or not: neither leaves anything to give back.
- A repeat of a code that has already opened a session does not bring it back, even when the repeat ends in an error.

**Auth confirmed a new account and its answer was lost** (what the addendum above left open). The repeat with the right sign-up code met an account that exists. It now gets the session a reset code gives: the same call to Auth (`fromEmail(email, 'reset')`), after the same check of a live code.

- **It opens nothing that was closed.** The code went to the mailbox a reset code goes to, with the same count, lock and 10 minutes. `start` never sends a sign-up code to a confirmed address, so this is reached only when the address was confirmed after the code left.
- **What follows is the same**: both apps set the password and sign every other session out after either code, the notice of a changed password comes from the database, staff still need their second step, and a disabled account's session reaches nothing. `e2e/email_code.e2e.ts` compares the two against real Auth.
