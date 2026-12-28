# 0025 Kid sign-in by a one-time code from the parent

- Status: accepted
- Date: 2026-12-07
- Work item: W27

## Context

The owner decided: "No need for user and password for the kid sign-in, only the random number." Kids are 13 to 16, forget passwords, and share phones and tablets. Until now a kid signed in with a username and a password, and a new device then needed a 6-digit code from the parent (`register-session`, ADR 0005). The parent's code already proved that the parent let this device in; the password added a secret the kid had to keep and the parent had to reset.

## Decision

- **Code only.** A kid signs in by typing one code that a parent made for that child (`device-code`). There is no username, no password and no password reset for a kid. The kid's auth user has no password: `create-kid` makes none, `update-kid` sets none, and a database trigger on `auth.users` keeps a kid's password empty and refuses a change of a kid's address or phone, so no password, email code or SMS code can ever open a kid account. `register-session` is removed; `kid-sign-in` replaces it.
- **8 digits.** The code is the only key, so it must survive guessing by anyone, not only by someone who already knows a username. 8 digits give 10^8 codes and still read aloud as two groups of four ("1234 5678"). They come from the platform's CSPRNG with rejection sampling (no modulo bias).
- **Guessing arithmetic.** With L live codes in the whole system, one wrong guess hits some live code with probability L / 10^8. The limits are: 20 wrong codes an hour per client address, 60 calls an hour per client address, 5 wrong codes in 15 minutes per device id (the caller picks the device id, so this only slows honest mistakes), and Turnstile on every call. At 1,000 live codes (a busy hour for a large school base) one address gets 480 tries a day: a 0.5% chance a day of landing on some child's code, and 3 tries against any one code in its 10 minutes (3 × 10^-8). An attacker needs fresh addresses and a solved Turnstile challenge for every 20 tries; a botnet scales linearly, so there is a global count of wrong codes that logs `kid-sign-in.wrong_codes_high` once above 500 an hour. There is no global lock: it would let anyone lock every family out. A hit gives a session for one unknown child, which the parent sees at once ("signed in on a new device") and ends with "Sign out this device".
- **Lookup by code alone.** `device_codes.code_hash` is HMAC-SHA-256 of the code under a key derived (HMAC with a fixed label) from `SUPABASE_SERVICE_ROLE_KEY`, which the functions already hold and the database never stores. A leaked table cannot be brute-forced without the key. The hash is unique among unused codes (a partial unique index); `issue_device_code()` deletes the child's older unused codes and old rows, and on a clash the function draws again. When the service role key rotates, live codes stop working (10 minutes at most) and parents make new ones. The WhatsApp channel for kid codes is removed: the app no longer knows who the kid is before the code, so a kid cannot ask for one; `device_codes.channel` and the per-code `attempts` go (wrong guesses do not name a code).
- **How the session is created.** Supabase has no API that hands a server a session for a user. The supported building blocks are `auth.admin.generateLink({ type: 'magiclink' })` with the service role, which returns the hashed token without sending any email, and `auth.verifyOtp({ token_hash, type })`, which exchanges it for a session. `kid-sign-in` does both inside the function, the second on a client with the publishable key and no stored session, and reads the session id from the new access token. Before Auth is asked, `use_kid_code()` marks the code used only if it is still unused, unexpired and that kid's, with the kid and the parent active: of two calls with one code only one goes on (the end-to-end suite found that two magic-link tokens of one user made at once replace each other, so the loser got a 500). If Auth then fails, `restore_kid_code()` gives the code back. `complete_kid_sign_in()` (service role, `security definer`, fixed `search_path`) then upserts `kid_sessions` and raises the parent's notification in one transaction; if the family changed meanwhile it reports false, the new session is signed out and the answer is `code_invalid`. Then every other session of the kid is revoked. Invariants: no kid session is strong without a valid unused code; a code works once, also under parallel calls (row lock in the update); the service role key never leaves the function; codes and tokens are never logged.
- **One answer.** Wrong, expired, used, replaced codes and codes of a deactivated kid, a deactivated parent or a deleted family all answer `code_invalid` with the same status and words.
- **Client address.** Hosted Supabase receives every request through Cloudflare, which sets `cf-connecting-ip` to the connecting address and overwrites any value a client sends; the function uses it. Without it (the local stack), the function takes the last entry of `x-forwarded-for`, the one the platform's proxy appended; earlier entries are the client's own and are ignored. IPv6 addresses count by their /64 prefix. Supabase does not document these headers for Edge Functions (the discussions show `cf-connecting-ip` present); if a deploy lacks both, every caller counts as `unknown`, which makes the per-address limits shared: check the first production logs.
- **Auth rate limits.** Every exchange is a token verification from the functions' address, so Auth's per-address limit for verifications (default 30 per 5 minutes) was raised in the dashboard; since [0136](0136-email-codes-checked-by-us.md) it stays at 30 and each sign-in counts under the kid's own forwarded address (docs/SETUP.md). Auth's CAPTCHA does not cover `/verify`; the end-to-end job with Turnstile on proves the flow. Turnstile is checked by `kid-sign-in` itself.
- **Parent tools.** "Code for a new device" shows the code with the arc countdown, "Share code" (React Native `Share`) and "Use on this phone", which signs the parent out and signs the child in with the code (the common case of setting up the child's own phone). The child's page shows whether a device is signed in and since when, and "Sign out this device" (`kid-sign-out`), which replaces the password reset as the answer to a lost tablet.
- **The phone app** checks `strong_session()` for a kid every two minutes and on focus; a session that is no longer the registered one is signed out locally with "This account was opened on another device".

## Options considered

- Keep the username with the code: the username is no secret, adds typing and does not raise the guessing cost the way two more digits do.
- 6 digits: 10^6 codes would fall to a few thousand addresses in an hour.
- A longer letter code: harder to read aloud and type for the gain over 8 digits with the limits above.
- Signing our own JWTs for kids: would bypass Supabase Auth sessions, refresh tokens and revocation.
- A global lock on wrong codes: a denial of service for every family.

## Consequences

- Removed: `register-session`, the kid's WhatsApp code request, kid passwords in `create-kid` and `update-kid`, the parent's and the admin's kid password reset (phone and web), the kid username and password fields.
- Auth's `/otp` and `/recover` still attempt an email to a kid's `.invalid` address when someone asks (it gives no session and is never delivered); a Send Email hook that drops that domain is recommended (docs/SETUP.md).
- Kid sign-ins depend on the Auth verification limit and on the platform's client address headers; both are in docs/SETUP.md.

## Addendum (review of 20 December, morning): one live code per child, held by the table

Two `device-code` calls at once each deleted the older codes before either inserted, and both new
codes worked. Now `issue_device_code()` and `restore_kid_code()` lock the child's `profiles` row
(`for no key update`) first, a unique index `device_codes_one_unused_per_kid` holds the rule (the
migration first keeps each child's newest unused code), and `restore_kid_code()` leaves a code used
when the child has a newer unused one: the code the parent made last is the one that works.

## Addendum, 21 December 2026 (night): a registration that fails

- When `complete_kid_sign_in()` throws (a database error or a timeout), `kid-sign-in` ends the
  session it just made (best effort: a failure is logged as `kid-sign-in.end_session_failed` with
  the error's class and step, never the token), gives the code back with `restore_kid_code()` and
  answers `internal`, as after an Auth failure. The same code then works on the next try within its
  10 minutes. As in that branch, the wrong-code slots claimed for the call are not given back: they
  are released only when a sign-in succeeds.
- If the registration committed and only its answer was lost, `restore_kid_code()` leaves the code
  used: the `kid_signed_in` event of that code exists (it is written in the same transaction and
  kept at least 7 days, far longer than a code lives). It also never hands back a code the parent
  replaced (a newer unused code exists). A code the parent cancelled while the call was in flight
  is given back only when the registration did not commit, exactly as after an Auth failure;
  `kid_sessions` then names no session of this call, and the ended session reaches nothing.

## Addendum, 26 December 2026 (night): using the code fails (review A-41)

When `use_kid_code()` throws, it may have committed with only its answer lost, so `kid-sign-in`
gives the code back with `restore_kid_code()` and answers `internal`, as for the two steps after it.
An answer of false (another call used the code, or it ran out) stays `code_invalid` and gives
nothing back.

## Addendum, 28 December 2026: a failure of ours is no wrong guess (review 14-A1)

This replaces "the wrong-code slots are not given back" of 21 December. A child who pressed "Sign in" five times with the right code while Auth was down was locked out for the rest of the 15 minutes, and 20 such tries behind one address locked everyone there for the rest of the hour.

- Once the code has matched, an unexpected failure gives back the slots this call claimed (best effort, logged as `after_step_failed`). No match, a code already used and a family that changed keep theirs.
- A call gives back one slot per limit, its own. The code can be sent again after a failure, so a slot whose window has ended is not given back: it would free a guess of the next window.
- The limits on all calls (60 an hour per address, 300 per network) count these tries as before.
