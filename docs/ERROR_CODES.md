# Error codes

Under every error message the website and the phone app show a short code, for example `Code: SI-101`. A person reads it out or copies it to support (support@ig-skool.com), and this table says what it means. Why it is built this way: [`adr/0138`](adr/0138-error-codes-people-can-read-out.md).

- **The first two letters** are the area.
- **1xx**: the person can put it right, or the answer is a plain "no".
- **2xx**: the fault is on our side. Six letters follow, for example `RC-201-KTRWMX`. They are random, belong to this one failure and stand in the log line `error.shown` as `ref`.
- A code never changes its meaning. A retired number is not used again. The one list is `packages/shared/src/error-codes.ts`; a test keeps this table equal to it.
- Words under a single form field ("Enter your email.") carry no code.

## Finding the log line

- **Website**: Vercel, the project, Logs, search for the six letters. The line is `error.shown` with `reason` (the error), `shown` (the code) and `ref`. With `SENTRY_DSN` set, Sentry has the same as tags. When a whole page failed, the part after `SV-203-` is Next.js's own `digest`: digits, printed next to the error in the same log.
- **Phone app**: the line goes to Sentry, only with `EXPO_PUBLIC_SENTRY_DSN` set and only while an adult is signed in (ADR 0105). From the sign-in screens and from a child's phone nothing is sent: use the code and the time, and look in the Supabase logs.
- **The cause**: Supabase, Logs, Edge Functions (`<function>.failed`) or Auth, at the same minute.
- A code without letters in the 2xx range was made in the browser (`SV-201`: the website itself did not answer).

## The table

| Code | What it means | What support should check |
| --- | --- | --- |
| GE-101 | Something typed in the form was refused | Ask what was typed; the form's own hints say more |
| GE-102 | What was asked for does not exist or was removed | Whether the item was deleted or unpublished |
| GE-103 | Someone else changed it meanwhile, it is still in use, or the family is full (adding a child) | Refresh the page and try again. Family full: the number of children, and the setting `family.max_kids` |
| GE-104 | This account may not do this | The role of the account; the class or family it belongs to |
| GE-105 | The feature is switched off | Admin, Settings, the feature switches |
| GE-106 | Too many tries in a short time | Wait. Many people at once: the limits in the function named in the logs |
| SI-101 | Email and password do not match (said alike for an unknown email) | Offer "Forgot password?"; never say whether the email has an account |
| SI-102 | WhatsApp number and password do not match (alike for an unknown number) | As SI-101 |
| SI-103 | The email was never confirmed | Send the person to "confirm your email" on the sign-in page |
| SI-104 | The sign-in has expired | Sign in again |
| SI-105 | The second step of signing in is not done | Finish the second step |
| SI-106 | Signed out because the account was opened on another device | Normal: one device at a time. Not them? Change the password |
| SI-107 | This kind of account does not use the website | A child signs in on the phone app |
| SI-108 | Changing the password needs a fresh sign-in | Sign out, sign in, change it |
| SI-109 | The last second step cannot be removed | Add another one first |
| SI-201 | WhatsApp codes or the authenticator app are not available on the server | Function secrets `TWILIO_*` and `SECOND_STEP_KEY`; the switch for WhatsApp codes |
| SU-101 | The email belongs to another account (said only after a code sent to it) | Which of their accounts holds it |
| SU-102 | The WhatsApp number belongs to another account | Which of their accounts holds it |
| SU-103 | We send no WhatsApp codes to this country | `WHATSAPP_COUNTRY_CODES` |
| SU-104 | The username is taken | Choose another one |
| SU-105 | The guardian consent was not accepted | Accept it, then add the child |
| SU-106 | The guardian consent has a newer text | Read and accept it again |
| SU-201 | The sign-up function is missing on the server or down | Supabase, Edge Functions: is `email-code` there? The last "Production environment" run; was the website newer than the server? |
| PW-101 | The password does not meet the rules | The hint under the field |
| PW-102 | The password is in a list of leaked ones | Choose a different one |
| PW-103 | The new password is the old one | Choose a different one |
| PW-104 | The current password is wrong | Offer "Forgot password?" |
| CD-101 | The code is wrong | The newest email or message counts |
| CD-102 | The code is older than 10 minutes or was used | Ask for a new one |
| CD-103 | Too many wrong codes for a second step or a message | Wait 10 minutes, ask for a new code |
| CD-104 | 3 wrong email codes: locked for 15 minutes | Wait; `audit_log`, `email_code.locked`. Often without mistakes of theirs: someone else is guessing |
| RC-101 | The robot check was not passed or its pass is too old. In the phone app with "Cloudflare" and a number under it: Cloudflare refused the check on that phone; the number is in its list of client-side error codes | Tick it again; another browser, no blocker |
| RC-201 | The robot check cannot work: our secret is wrong or missing, or Cloudflare is down. Also, without letters on the website: the check gave no answer within 25 seconds | Turnstile secret in Supabase Auth (Attack protection) **and** in the function secret `TURNSTILE_SECRET_KEY`: both must belong to the site key of the website; then cloudflarestatus.com |
| EM-201 | An email could not be sent | `RESEND_API_KEY`, `EMAIL_FROM`, the domain and the daily limit at Resend |
| NT-101 | The device has no connection | Their internet; another network |
| SV-201 | Our server, the database or one function did not answer | Is a release running? Supabase status; the function named in the logs, or `A database call failed` with the reason `no_code` or `PGRST000` to `PGRST003` |
| SV-202 | A service is not set up on this server | The environment variables of the feature (`docs/SETUP.md`) |
| SV-203 | Something we did not foresee | The log line with the six letters; then a work item |
| LS-101 | The chapter's lessons are not finished yet | Which lessons are open |
| LS-102 | The web address of the subject is taken (panel) | Choose another one |
| LS-103 | Cannot be deleted: children have worked on it (panel) | Set it to draft instead |
| LS-104 | Withdrawn content cannot be published (panel) | The marker in the content file (ADR 0129) |
| LS-105 | Another answer for a question that has a figure (panel) | Change the answer and the figure together in the lesson pack (ADR 0135) |
| FL-101 | A file did not reach the storage (panel) | Their connection, the size; then the storage logs |
| PL-101 | The plan level does not cover the children | The plan of the family |
| PL-102 | More children than the plan covers | The seats of the plan |
| PL-103 | The plan is paid through Apple | Change it on the iPhone |
| PL-104 | The time for a refund is over | The date of the payment |

## What support never says

Not whether an email or a number has an account, not even when asked: the messages of SI-101, SI-102 and of every request for a code are the same either way.

`email-code` answers "sent" also when the email service then fails, because anything else would tell strangers that the address has an account (ADR 0136). "No email came" with no code on the page is therefore checked like EM-201: the log line `email-code.send_failed`.
