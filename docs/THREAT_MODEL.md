# Threat model

What is worth stealing or breaking in IG-Skool, who would try, and for each part of the system the
threats, the control that stops each one and the test that proves it. Written in the W20 security
pass; findings and accepted risks are in `docs/SECURITY_REVIEW.md`, personal data in
`docs/DATA_MAP.md`. Update a row when its control or test moves.

Test locations: pgTAP in `supabase/tests/`, Deno unit tests next to each function, end-to-end
tests on the local stack in `supabase/functions/e2e/` (CI job `e2e`), Playwright in
`apps/web/e2e/`, Jest in `apps/mobile`.

## What is worth stealing or breaking

1. **Children's data**: who a kid is (username, first name), their parent, their grades and
   their teachers' notes and files. A leak harms children and the owner's trust and licence.
2. **Accounts**: a parent's account controls the kids' accounts and can delete them; an admin
   or editor account controls people or content.
3. **Exam integrity**: answer keys and solutions before an exam, more attempts or time than
   allowed, someone else sitting the exam.
4. **Paid content**: lesson videos and question banks (downloads, sharing a kid's login).
5. **Availability and cost**: floods that send WhatsApp codes or emails (paid per message),
   storage filled with junk, or a function made to run for ever.

## Who would try

- **A kid** with their own account: wants answers before the exam, more attempts, a second
  phone without asking the parent, or to see classmates' grades.
- **A classmate or sibling** who sees a kid's sign-in code: wants to sign in as them (a kid has no password; each code works once, for 10 minutes).
- **A parent** with a valid account: curious about another family, or wants to change their
  own role.
- **A teacher** with a valid account: reads kids outside their classes.
- **A stranger on the internet**: credential stuffing, enumeration of emails and usernames,
  bots creating accounts, code guessing, forged webhooks, phishing links into the app.
- **Someone with a device or a token**: a lost or shared phone, a copied access token, a
  rooted phone.

## Database (Postgres with RLS)

| Threat | Control | Test |
| --- | --- | --- |
| Read or write another family's or class's rows by id | RLS on every table, deny by default; `can_see_kid()`, `teaches_kid()`, `is_parent_of()` | `020_kid`, `030_parent`, `040_teacher`, `130_security_pass`; e2e `abuse: another family is out of reach` |
| A new table without RLS or without the session check | Schema tests fail the build | `010_schema` (RLS on, restrictive `strong_session()` on every table and write) |
| Raise one's own role, adopt a kid, lift a deactivation | Column grants: clients may update `display_name` only; `set-role` is admin-only | `010_schema`, `130_security_pass`; e2e `abuse: nobody raises their own role` |
| A new callable function or a definer function without a fixed search path | Allowlist of functions `authenticated` may call; none for `anon`; every definer pins `search_path` | `130_security_pass` |
| A view that bypasses RLS | Every view is `security_invoker`; no view reads `question_keys` | `130_security_pass` |
| Weak session (staff without a `verified_sessions` row, a parent's session that is not the one of `parent_sessions` or whose email is not confirmed, a kid session that `kid-sign-in` did not register) reads data | `strong_session()` restrictive policy (the `aal` claim is not used); only the own profile row and public settings | `060_weak_sessions`, `130_security_pass`, `150_own_second_step`; e2e `abuse: signed-out, first-step, unregistered...` |
| A stolen or guessed password of a parent | At launch it is enough (accepted, docs/adr/0132). Password policy, leaked list, one live session, notices of a new device and of a changed password. Tries share Auth's 1800 in 5 minutes per address with token refreshes, and no account is locked on production (Supabase's Team plan): Turnstile is the brake, and production is not set up without it | `300_parent_one_session` pgTAP; `e2e/whatsapp_off.e2e.ts`; `e2e/captcha.e2e.ts`; `scripts/prod-env/configure.test.sh` |
| A password planted on an address before its owner signs up | The server ends every password of a sign-up in the statement that confirms the address (trigger `on_auth_user_confirmed`), on every path; the apps then set the parent's own and end every other session (docs/adr/0132) | `310_sign_up_password_ends` pgTAP; `e2e/whatsapp_off.e2e.ts`, `launch.live.spec.ts`; `sign-up.test.ts`, `resetPassword.test.ts` |
| Guessing the 6-digit code by email from many addresses | Owner decided: 6 digits, with the lock below (docs/adr/0136). Our function makes and checks the codes: 3 wrong tries per account, over all codes and devices, void the code and lock it for 15 minutes; Turnstile before the send and the check; 10 codes a day, so at most 30 guesses a day per account, 1 in 33,333 a day (accepted). Around it, Auth's own codes have 10 digits, no email carries them, and checks are 30 in 5 minutes per address (`rate_limit_verify`, set by our scripts). Remains: a thousand addresses trying Auth's codes round the clock, about 1 in 1,200 a day, with at least 144 emails to the parent. Open: whether Auth counts IPv6 by address or by network | `320_email_code_lock` pgTAP; `email-code` tests; `e2e/email_code.e2e.ts` (direct calls), `launch.live.spec.ts`; both `configure.test.sh` |
| Locking a parent's email codes on purpose | Accepted (docs/adr/0136): it costs Turnstile passes every 15 minutes and touches codes only; password sign-in and open sessions go on; the page says how long it lasts; `audit_log` has each lock. Also accepted: a stranger can use up the 10 codes a day of an address, every day | `e2e/email_code.e2e.ts` |
| Sending code emails to thousands of strangers from our domain, or stopping the codes of everyone | 500 an hour to all addresses together, a Turnstile pass each; using that up stops the codes for an hour (accepted); one `email_code.total_limit` row an hour in `audit_log` and a log event | `email-code` tests |
| Telling a registered address by the time "Forgot password?" takes | The email leaves after the answer, and both answers take the same least time | `email-code` tests; `e2e/no_enumeration.e2e.ts` |
| Turning the parents' second step on later while somebody holds a stolen password | They could enrol their own number first and lock the parent out until an admin resets it. Tell parents before the switch is turned on | None |
| Pestering an invited address | A stranger's sign-up on it sends the real person a sign-up code; reading it out to the stranger lets them in, as with any code. The invitation link lives 10 minutes, like every code; an admin can send it again | `e2e/admin_family.e2e.ts` (the stranger's password opens nothing) |
| A weak password set by calling Auth directly with the public key | Auth itself asks for 8 characters and refuses leaked ones; the rest of the policy is in the apps and our functions. It weakens the caller's own account only (docs/adr/0123) | None |
| A token kept after sign-out, password change or revocation | `strong_session()` requires the session in `auth.sessions` | `130_security_pass`; e2e same test |
| Server-only rows written by clients (attempts, progress, sessions, codes, audit) | No client grants; written by functions with the service role | `010_schema`, `080_attempts_progress` |

## Edge Functions

| Threat | Control | Test |
| --- | --- | --- |
| A function that skips the guard, the rate limit or strict input | Shared frames (`createHandler`, `createScheduledHandler`, `createWebhookHandler`); coverage test reads every function | `functions/tests/guard_coverage_test.ts` |
| Wrong role, weak session, no or unknown token | Shared guard; same rule as `strong_session()`, plus a live session | `_shared/testing/abuse.ts` in every function's tests; `kid-sign-in` tests |
| Caller id from the body; ids of other families | Caller from the token only; `requireOwnKid()` and per-function ownership checks answer `not_found` | Each function's tests; e2e `abuse: another family...` |
| Oversized, malformed or extra input | 16 KiB body limit, zod strict objects | `abuse.ts`; e2e `abuse: oversized, malformed...` |
| Floods of messages, accounts or code checks | `check_rate_limit()` per caller; code sends limited per kid and per number; Turnstile on code requests and `kid-sign-in` | `guard_coverage_test.ts` (hourly limits), `device-code`, `kid-sign-in` tests |
| Internal details in answers or logs | One error shape; unknown errors become `internal`; logs carry the error class and step only | `storage-cleanup.test.ts`, handler tests |
| Scheduled functions called by users | Cron secret compared in constant time; users' tokens refused | `send-notification`, `weekly-report`, `storage-cleanup` tests |

## Sign-in and sessions

| Threat | Control | Test |
| --- | --- | --- |
| Finding out which emails are registered | The apps answer alike for every address; bot check and Auth limits on the endpoint. Open: Supabase's raw sign-up answer leaves two fields empty for a registered email (docs/adr/0123) | `e2e/no_enumeration.e2e.ts` |
| Taking an account through one recovery channel | Codes limited and locked per number, reset codes apart from sign-in codes and by their own Verify service; no reset message without Turnstile; secure email change on and phone provider off (`configure.test.sh`); every session signed out; notices by inbox, push and email; audit log. Accepted: the holder of a parent's WhatsApp, or of the mailbox, can take the account (docs/adr/0131) | `whatsapp-reset`, `two-step-whatsapp` and `change-email` tests; `e2e/recovery.e2e.ts` |
| Password guessing and stuffing | Turnstile, Auth rate limits, lock after 10 wrong passwords (Auth hook), leaked-password check, hard new passwords (docs/adr/0123) | `e2e/locks.e2e.ts`, `e2e/captcha.e2e.ts` |
| Learning whether an email, username or number exists | Identical answers | `e2e/no_enumeration.e2e.ts` |
| Second-step code guessing | Our functions count wrong codes per user and method: the 5th locks that method for 10 minutes and signs the session out (`second_step_try()`); Twilio's cap is a second line only | `two-step-verify`, `two-step-whatsapp` tests, `110_sign_in_locks`; `e2e/locks.e2e.ts` |
| A caller with only the password adds their own second step | A first-step session may set up a method only while the account has none (`confirm_second_step()` under a row lock); every other add, change or removal needs a strong session; Supabase MFA is off, so no Auth factor or `aal2` exists | `two-step-whatsapp`, `two-step-app` tests, `150_own_second_step`; e2e `sign-up and sign-in with the authenticator app` |
| A second-step code replayed, or used on another session or user | A session is recorded only for the caller's own token; authenticator steps are used once (`use_totp_step()`); Twilio codes work once | `two-step-verify` tests; e2e flows |
| WhatsApp send floods (paid per message) | Turnstile; 1 a minute, 3 in 15 minutes, 10 a day per number (keyed hash), plus per user and per client address; optional country allow-list; SMS channel off in Verify | `two-step-whatsapp` tests; e2e `captcha`, `locks` |
| The store-review fixed code used elsewhere | Only when both secrets are set, only for that email and the `parent` role; same lock; each use audited | `two-step-whatsapp` tests |
| Kid code guessing, also in parallel (the code is the only key) | 8 random digits, keyed HMAC looked up by the code, 10 minutes, one use, newest only; Turnstile; wrong-code slots claimed atomically before each lookup: 5 per 15 minutes per device id, 20 an hour and 60 calls an hour per client address; a global warning above 500 an hour; one `code_invalid` for every failure (ADR 0025) | `kid-sign-in.test.ts`, `device-code.test.ts`, `140_kid_sign_in`; e2e `abuse: kid codes sent at once...` |
| A code used twice, or by two devices at once | `complete_kid_sign_in()` uses the code and registers the session in one transaction; the losing session is signed out | `kid-sign-in.test.ts`, `140_kid_sign_in`; e2e `abuse: kid codes sent at once...` |
| A kid session without the parent, or a password way in | Kids have no password; a trigger keeps a kid's password empty and address fixed; every kid session comes from `kid-sign-in` with a parent's code; the older device is signed out; the parent is told and can sign a device out | `kid-sign-in`, `kid-sign-out` tests, `140_kid_sign_in`; e2e `kid: signs in with a code only...`, `kid accounts: the public Auth API...` |
| Session kept after password change or admin reset | `revoke_sessions()`; live-session check | `070_accounts_sessions`, `130_security_pass` |

| Rotating through the /64s of an IPv6 /48 (or the addresses of an IPv4 /24) to multiply per-address budgets | A second limit per network: IPv6 /48, IPv4 /24 (W29) | `client_address.test.ts`, `kid-sign-in.test.ts` |
| A forged client address | `cf-connecting-ip`, written by Cloudflare; `x-forwarded-for` only by its last entry, only without Cloudflare | `client_address.test.ts`, `kid-sign-in.test.ts` |
| Auth's `/otp`, `/recover`, `/verify` aimed at a kid by username; squatting a kid's address | Kid addresses are random and read only by the functions; the kid domain is closed to other addresses (W29) | `150_security_follow_up`; e2e `kid accounts: the public Auth API...` |
| Second-step codes sent at once to beat the lock | A check slot is claimed before each check, 5 per 10 minutes (W29) | `two-step-verify.test.ts` |
| A pending number or secret swapped while its code is checked | `confirm_second_step()` confirms only the value whose code was checked (W33, F-17) | `two-step-whatsapp.test.ts`, `150_own_second_step` |
| Supabase MFA used to reach `aal2` | MFA is off in Auth, and `aal` is never read | e2e `abuse: Supabase MFA is off...` |

The kids' sign-in was rebuilt in W27, the adults' second step in W28 (ADR 0026), and attacked in W29; all are in the rows above.

## Exams and answer keys

| Threat | Control | Test |
| --- | --- | --- |
| Read keys or solutions before submitting | `question_keys` for editors only; start-attempt sends questions without keys; reviews only of closed attempts | `130_security_pass`; e2e `abuse: no key or solution...` |
| Learn an exam's answers from the quiz | A question is in quizzes or in exams, never both (trigger, pack schema) | `130_security_pass`, `pack.test.ts` |
| More time: changed phone clock, late submission | Deadline set and checked on the server, 75 s grace (docs/adr/0031); late answers stored as expired, or replaced by the ones saved in time (docs/adr/0204) | `submit-attempt` tests; e2e `abuse: the exam clock...` |
| More attempts: parallel starts, replays | One open attempt per kid and exam (unique index); count checked on start; closed attempts answer their stored result | `start-attempt`, `submit-attempt` tests; e2e same test |
| Marks forged by the client | Marking only in functions with the shared engine | `answer-question`, `submit-attempt` tests |

## Video and files

| Threat | Control | Test |
| --- | --- | --- |
| Video without access, or shared links | `playback-token` checks `can_access_lesson()`; signed Mux tokens for 2 hours; username drawn over the video | `playback-token` tests |
| Forged Mux webhook | HMAC signature and 5-minute timestamp check before reading | `_shared/mux.test.ts`, `mux-webhook` tests; e2e `abuse: a forged Mux webhook` |
| Files read outside their scope | Private buckets; `attachment-url` with the scope rules and 10-minute signed links | `110_attachments`, `attachment-url` tests |
| Upload of a wrong type, name or size | Bucket type and size limits, name rule for question images, first bytes checked by `attachment-url`; no direct uploads to attachments | `attachment-url` tests; e2e `abuse: storage refuses...` |
| Files left behind after their row, kid or family is deleted | Deletion queue, `storage-cleanup`, daily sweep of never-attached uploads | `130_security_pass`, `storage-cleanup.test.ts`; e2e `abuse: delete-family...` |

## Web panel

| Threat | Control | Test |
| --- | --- | --- |
| Script injection | Nonce CSP with `strict-dynamic`, no inline scripts; Markdown and KaTeX as untrusted input | `apps/web/e2e/smoke.spec.ts` (headers on every route) |
| Framing, sniffing, indexing | `frame-ancestors 'none'`, X-Frame-Options, nosniff, noindex, HSTS | `smoke.spec.ts` |
| Open redirect after sign-in | `safeNextPath()` accepts same-site paths only | `next-path.test.ts` |
| CSRF on server actions | Next.js checks Origin against Host; cookies `sameSite=lax` | `smoke.spec.ts` (CSRF test) |
| Forged session cookie, idle session | Server-side session check; sign-out after 30 idle minutes | `smoke.spec.ts`, `idle.test.ts` |
| Service role key in the browser | Never read by the web app; build output scanned with canary values | CI `web-build`: `tooling/scan-secrets` |

## Phone app

| Threat | Control | Test |
| --- | --- | --- |
| Session stolen from storage | Keychain and keystore; Android backup off | `secureStorage.test.ts`; `app.json` |
| Screenshots and recordings of lessons | Screen capture blocked on every screen (`src/lib/screenProtection.ts`, root layout) | Checked by hand on a real phone (docs/SETUP.md, W08) |
| Malicious links into the app | Every incoming path opens home; OAuth redirect checked exactly | `deepLinks.test.ts`, `features/auth/__tests__/api.test.ts` |
| Script injection in maths WebViews | Bundled page only, navigation blocked, messages checked | `math.test.tsx` |
| Rooted or jailbroken phone | Warning once per install (heuristic); attestation planned (ADR 0023) | `deviceIntegrity.test.ts` |
| Secrets in the bundle | Only publishable keys; export scanned with canary values | CI `mobile-bundle`: `tooling/scan-secrets` |
| Someone who can run a workflow in the repository, or who holds `EXPO_TOKEN`, publishes an app update to the production channel | Only people with write access push branches and run workflows; a pull request from a fork gets no secrets. "App update" publishes to the channel `production` only from `main`, with `production` typed by the person who starts it, or started by "Production follows test" once automatic deploys are on (the repository variable `PRODUCTION_PANEL_URL`, docs/adr/0121), in the GitHub environment `production`, which asks for approval only while it has a required reviewer (the one-time steps for automatic deploys remove it). `EXPO_TOKEN` is a repository secret, so a workflow on any branch can read it, and whoever holds it can publish without the workflow. An update changes only the JavaScript and assets of builds with the same fingerprint: not native code, permissions or the server, so RLS and the functions still limit what each session reads and writes; it can change what the app shows and does for the signed-in person. Updates are not code-signed (`app.config.ts` `updates` has no `codeSigningCertificate`). Open, not decided (docs/SECURITY_REVIEW.md, "Before launch"): protect the channel on expo.dev (`eas channel:protect production`), a separate production token kept as a secret of the environment `production` only, code signing of updates | None: settings on GitHub and expo.dev |

## Supply chain

| Threat | Control | Test |
| --- | --- | --- |
| A compromised or vulnerable dependency | Frozen lockfile, one-day release age, reviewed build scripts, `pnpm audit` high | CI `supply-chain` |
| A changed package under the Expo release tool takes `EXPO_TOKEN` and sends JavaScript to every phone | `eas-cli` and everything under it come from a lockfile of their own, under the same rules and the same audit; no install script of it runs; it is installed in a step without the token, and `release.sh` never downloads it (14-C1, docs/adr/0146). Left: the installed tool itself runs with the token, and updates are not signed (docs/SECURITY_REVIEW.md) | `release-tool.test.mjs`, `release.test.mjs`; CI `supply-chain` |
| A run by hand sends an untested commit to production | Every job in the environment `production` first needs a green CI of its commit; only the undo and the token check of app updates do not (14-C2, docs/adr/0091) | `production-needs-ci.test.mjs` |
| A changed GitHub Action | Actions pinned to commit SHAs, least permissions | CI `supply-chain` |
| A committed secret | gitleaks on every commit | CI `secrets` |
| Vulnerable code patterns | Semgrep on every pull request, and CodeQL while the repository is public | `code scan` and CodeQL checks |
| A committed lesson page or a changed Chrome download reads the publishing job's secrets (the narration key and the publishing key), which a rich video's page runs beside | Chrome for Testing pinned by version and sha256 (`tooling/rich-video/chromium.json`, `chromium-sha256.json`), refused before it is unzipped; no symbolic link under `content/` or the shared cast, refused by the job before it reads content and by CI on every push (#309, #311). The renderer's own hardening is open (C-13, docs/adr/0116) | `tooling/rich-video/test/chrome-checksum.test.mjs`; `tooling/content-check/links.test.mjs`, CI `checks` |
