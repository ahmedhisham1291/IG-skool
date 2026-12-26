# 0123 The owner's password policy, typed twice, and one WhatsApp number per account

- Status: accepted
- Date: 2026-12-26
- Work item: W235

## Context

The owner set the rules for parent accounts, the same in the phone app and on the website: email and WhatsApp number both verified, nobody uses an email or number that is already used, and a hard password that is not leaked and is typed twice.

## Decision

- **Typed twice.** `refineNewPassword()` in packages/shared is the one refinement: the policy under `password`, a difference under `confirm`. The phone app's sign-up, reset and change forms use it, and so do the panel's forms and, again, its server actions.
- **The policy is the owner's.** On 26 December he replaced "10 characters, no forced symbols" with: at least 8 characters, a capital letter, a special character, and only good or very good passwords. A capital is A to Z. A special character is a sign of an English keyboard, the 32 of `PASSWORD_SPECIAL_CHARACTERS`; a space or a digit is not one.
- **Good and very good** are scores 3 and 4 of a small estimator of our own (`strength.ts`, no dependency), named so in the meter; anything lower is refused as `too_easy`. In the manner of zxcvbn it looks for the cheapest way to build a password from common words and names (also with look-alike digits), years, keyboard and number runs, repeats and single characters. zxcvbn itself brings large dictionaries into the phone bundle for what Supabase's leak check already covers. The meter turns green exactly when a password is accepted.
- **The trade-off.** Eight characters with a capital and a sign are weaker against guessing than a longer phrase without them, and people meet such rules in ways guessers know: `Password123!` satisfies all of them. So the composition rules are not what protects the account. The strength threshold and the leak check carry that load: an 8-character password passes only when it is close to random (`k7Q!2mVp`), and one built on a word has to be longer.
- **New passwords only.** The policy runs where a password is chosen. Sign-in never checks it, so every current password keeps working until its owner changes it.
- **Leaked passwords.** Supabase Auth checks them (`password_hibp_enabled`). The production script stops red without it; the test script asks for it and goes on when the plan has none. Auth's `weak_password` with the reason `pwned` becomes `password_leaked`, with its own words. On the phone the reset runs on a client of its own (`oneTimeClient`), so that after such a refusal the same code serves for the next password.
- **One number per account.** A unique index on `whatsapp_steps.phone_e164`, which holds verified numbers only. Pending numbers are not unique, so starting a verification and leaving it blocks nobody: the first to prove a number gets it. The refusal is `phone_taken`.
- **The store-review account** passes with a fixed code that proves nothing, so the number typed there is not kept: a stand-in under the unassigned country code +999 is.

- **Auth settings are named, not assumed.** Both hosted projects get one list from `scripts/lib/hosted.sh` (`AUTH_SETTINGS`), also where Supabase's default is the same today. The one that matters most here is `sms_autoconfirm: false` with the phone provider off: with it on, Auth answers a sign-up with a registered email with "User already registered". A run prints which values were different before.

## Where strength is enforced

| Rule                                | Supabase Auth, whoever calls it | Panel's server actions | Phone app |
| ----------------------------------- | ------------------------------- | ---------------------- | --------- |
| At least 8 characters               | yes                             | yes                    | yes       |
| Not leaked                          | yes, on a paid plan             | through Auth           | through Auth |
| Capital letter, special character   | no                              | yes                    | yes       |
| Good or very good, no name in it    | no                              | yes                    | yes       |

The phone app gives passwords to Supabase Auth directly, and no Auth hook receives a new password in the clear, so the strength rule cannot run there. The capital and the sign almost could: Supabase's `password_required_characters` accepts only fixed values, and every one with a separate capital letter also forces a digit. The owner did not ask for a digit, and forcing it on the server alone would refuse passwords our screens accept. The setting is therefore empty, on purpose, in both scripts. If the owner accepts "and a number" as one more rule, Auth can enforce the composition for every caller.

What the gap amounts to: someone who calls the Auth API by hand can give **their own** account a weaker password of 8 characters that is not leaked. They cannot weaken anybody else's, and the second step still stands in front of the data.

## What a refusal tells

| Refusal                             | Who sees it                                        | What it tells                                       |
| ----------------------------------- | -------------------------------------------------- | --------------------------------------------------- |
| Any rule of the policy, mismatch | The person typing                                  | Nothing about any account                           |
| Leaked password                     | The person typing                                  | The password is on a public list                    |
| Email in use at sign-up             | Nobody                                             | Auth answers as for a new email; no code arrives    |
| `phone_taken`                       | Only a caller who entered the code of that number  | A number in their own hands is on another account   |

Asking for a code answers the same for a free and a taken number.

**Open gap, Supabase's own:** the raw answer of Auth's public sign-up endpoint leaves `identities` and `user_metadata` empty when the address is already registered and confirmed. Our screens never show or use that, but someone who calls the endpoint by hand can tell a registered email, one request at a time behind the bot check (once it is on) and Auth's limits. No setting changes it. Closing it means switching public sign-up off and creating accounts through a function of ours, Apple and Google sign-up included. `e2e/no_enumeration.e2e.ts` pins the two fields, so a change at Supabase shows up.

## Consequences

- A person who gets a recycled number that still sits on an old account cannot use it until an admin resets that account's second step (`reset-two-step`) or the account is deleted.
- The estimator is a guide, not a proof: an unusual long word with a few digits and signs can pass.
