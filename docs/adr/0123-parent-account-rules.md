# 0123 Hard passwords typed twice, and one WhatsApp number per account

- Status: accepted
- Date: 2026-12-26
- Work item: W235

## Context

The owner set the rules for parent accounts, the same in the phone app and on the website: email and WhatsApp number both verified, nobody uses an email or number that is already used, and a hard password that is not leaked and is typed twice.

## Decision

- **Typed twice.** `refineNewPassword()` in packages/shared is the one refinement: the policy under `password`, a difference under `confirm`. The phone app's sign-up, reset and change forms use it, and so do the panel's forms and, again, its server actions.
- **Hard to guess.** The policy gains `too_easy`: a score under 3 of 4 from a small estimator of our own (`strength.ts`, no dependency). In the manner of zxcvbn it looks for the cheapest way to build a password from common words and names (also with look-alike digits), years, keyboard and number runs, repeats and single characters. zxcvbn itself brings large dictionaries into the phone bundle for what Supabase's leak check already covers. No symbols or capitals are forced: three plain words pass, `Password123!` does not. The meter turns green exactly when a password is accepted.
- **New passwords only.** The policy runs where a password is chosen. Sign-in never checks it, so every current password keeps working until its owner changes it.
- **Leaked passwords.** Supabase Auth checks them (`password_hibp_enabled`). The production script stops red without it; the test script asks for it and goes on when the plan has none. Auth's `weak_password` with the reason `pwned` becomes `password_leaked`, with its own words. On the phone the reset runs on a client of its own (`oneTimeClient`), so that after such a refusal the same code serves for the next password.
- **One number per account.** A unique index on `whatsapp_steps.phone_e164`, which holds verified numbers only. Pending numbers are not unique, so starting a verification and leaving it blocks nobody: the first to prove a number gets it. The refusal is `phone_taken`.
- **The store-review account** passes with a fixed code that proves nothing, so the number typed there is not kept: a stand-in under the unassigned country code +999 is.

- **Auth settings are named, not assumed.** Both hosted projects get one list from `scripts/lib/hosted.sh` (`AUTH_SETTINGS`), also where Supabase's default is the same today. The one that matters most here is `sms_autoconfirm: false` with the phone provider off: with it on, Auth answers a sign-up with a registered email with "User already registered". A run prints which values were different before.

## Where strength is enforced

The phone app talks to Supabase Auth directly for passwords, and no Auth hook receives a new password in the clear. So:

- Supabase Auth itself refuses fewer than 10 characters and leaked passwords, whoever calls it.
- The panel's server actions refuse an easy password, a personal one and a mismatch.
- In the phone app those three are checked by the app only. Someone who calls the Auth API by hand can give **their own** account a password that is easy to guess but not leaked. They cannot weaken anybody else's, and the second step still stands in front of the data. Closing this would mean forced character kinds in Auth (which `Password123!` satisfies) or sending every password through a function of ours while Auth's public endpoints stay open next to it; neither is worth it.

## What a refusal tells

| Refusal                             | Who sees it                                        | What it tells                                       |
| ----------------------------------- | -------------------------------------------------- | --------------------------------------------------- |
| Too short, easy, personal, mismatch | The person typing                                  | Nothing about any account                           |
| Leaked password                     | The person typing                                  | The password is on a public list                    |
| Email in use at sign-up             | Nobody                                             | Auth answers as for a new email; no code arrives    |
| `phone_taken`                       | Only a caller who entered the code of that number  | A number in their own hands is on another account   |

Asking for a code answers the same for a free and a taken number.

**Open gap, Supabase's own:** the raw answer of Auth's public sign-up endpoint leaves `identities` and `user_metadata` empty when the address is already registered and confirmed. Our screens never show or use that, but someone who calls the endpoint by hand can tell a registered email, one request at a time behind the bot check (once it is on) and Auth's limits. No setting changes it. Closing it means switching public sign-up off and creating accounts through a function of ours, Apple and Google sign-up included. `e2e/no_enumeration.e2e.ts` pins the two fields, so a change at Supabase shows up.

## Consequences

- A person who gets a recycled number that still sits on an old account cannot use it until an admin resets that account's second step (`reset-two-step`) or the account is deleted.
- The estimator is a guide, not a proof: an unusual single word with a few digits and signs can pass.
