# Security review (W20)

The security pass of December 2026. Method: read every migration, policy and Edge Function as an
attacker holding a valid account of each role (kid, parent, teacher, editor, admin) and as a
stranger; for each hole, write a failing test, fix the cause, keep the test. The threats and
their tests are in `docs/THREAT_MODEL.md`, personal data in `docs/DATA_MAP.md`, the design
choices in `docs/adr/0023-security-pass.md`.

Out of scope for now, by the owner's decision: the adults' WhatsApp second step (moving from
Supabase phone MFA to Twilio Verify called by our own functions) and kid sign-in (moving to a
parent's one-time code only). Kid sign-in was rebuilt in W27 (ADR 0025), the second step in
W28 (ADR 0026: our own functions, `verified_sessions`, Supabase MFA off); each gets its own
attack pass.

W33 was an independent pass over the whole repository after W32 (F-17, F-18). W38 fixed F-18 and
two low findings of that pass (F-19, F-20).

Since 13 December 2026 the standing morning and night reviews add their security findings here
once they are fixed (F-21 to F-26 and F-29 to F-36 so far). Their full record, with the findings that wait for the
owner or for a later run, is `docs/REVIEW_LOG.md`.

## Findings and fixes

Severity: High (a real attacker gains access or data), Medium (integrity or privacy harm under
some conditions), Low (defence in depth, hygiene).

| ID | Severity | Finding | Fix | Test |
| --- | --- | --- | --- | --- |
| F-01 | High | An adult's access token kept after sign-out, a password change or reset, or "sign out everywhere" still had full access until it expired (up to an hour): `strong_session()` and the functions' guard read only the token's claims. | Both now require the token's session to be live in `auth.sessions` (migration `..._session_checks.sql`, `_shared/guard.ts`). | `130_security_pass.test.sql`; `kid-sign-in` tests; e2e `abuse: signed-out, aal1, unregistered and replaced sessions` |
| F-02 | Medium | The kid device code lock could be passed by sending guesses in parallel: each request read the try count before any of them counted a try, so up to 30 guesses per code instead of 5. | A try is taken atomically before the check, so the sixth guess is refused even when all arrive at once. W27 replaced the per-code tries with wrong-code slots of `kid-sign-in` claimed through `check_rate_limit()` before the lookup, with the same property. | `kid-sign-in.test.ts`; `140_kid_sign_in`; e2e `abuse: kid codes sent at once` |
| F-03 | Medium | An exam's answers could be learnt before the exam: a question could be in the lesson's quiz and its exam, and the quiz shows the worked solution after each answer with unlimited tries (the seed data did exactly this). | A question is in quizzes or in exams, never both: a trigger refuses the mix, the lesson pack schema reports it, the docs and seed follow. | `130_security_pass`; `105_question_bank`; `pack.test.ts` |
| F-04 | Medium | Stored files were never deleted: files of a deleted attachment, lesson, class, kid or family, removed caption tracks, replaced question images, and uploads that were never attached all stayed in the buckets, including teachers' files about a deleted child. | Deletion queue filled by triggers (cascades included), `storage-cleanup` function removing files through the Storage API, and a 10-minute schedule that also sweeps unreferenced files older than a day. | `130_security_pass`; `storage-cleanup.test.ts`; e2e `abuse: delete-family leaves no row...` |
| F-05 | Medium | After account deletion, Auth's own audit trail (`auth.audit_log_entries`) still held the parent's email and the family's ids. | `delete-kid` and `delete-family` purge the deleted users' entries; the schedule prunes entries older than 90 days. | `130_security_pass`; `delete-family`, `delete-kid` tests; e2e delete-family test |
| F-06 | Low | Function logs carried raw error messages; database and Auth messages can contain names, emails or values (for example a duplicate key). | Logs carry the error class and the failing step only (`_shared/log_safe.ts`) in every frame and in the webhook and weekly report. | `storage-cleanup.test.ts` (failure logged without details); existing handler tests |
| F-07 | Low | `kid_sessions.device_id` held the app's raw install id, which works as the secret for "the registered device" (a new session on that device needs no code). The kid, the parent and admins could read it. | Only its SHA-256 is stored (also by `kid-sign-in`, W27). | `kid-sign-in.test.ts` |
| F-08 | Low | `rate_limits` rows were deleted only when the same key was used again, so counters named by user ids (and sign-in lock keys) stayed for ever. | Windows older than 2 days are pruned by the schedule. | `130_security_pass` |
| F-09 | Low | Any `igskool://` link opened the screen it named, with its parameters. | `+native-intent` sends every incoming link to the home screen; the OAuth redirect is checked by the sign-in session. | `deepLinks.test.ts` |
| F-10 | Low | No warning on rooted or jailbroken phones. | A one-time warning (expo-device heuristic); it does not block. | `deviceIntegrity.test.ts` |
| F-11 | Low | Nothing checked that build output is free of secrets. | `tooling/scan-secrets` scans the web build and the phone export in CI, with canary values in the server-only variables and patterns for service-role JWTs, private keys and service tokens. | `scan.test.mjs`; CI `web-build`, `mobile-bundle` |
| F-12 | Low | Missing proofs: headers on every route, CSRF on server actions, the exam clock under races, cross-family access through functions, forged webhooks, disallowed uploads. | Tests added; no code change needed. | `apps/web/e2e/smoke.spec.ts`; `functions/e2e/abuse.e2e.ts`; `functions/tests/guard_coverage_test.ts` |
| F-13 | High | The per-address limits of `kid-sign-in` (and of WhatsApp sends) counted an IPv6 /64. A free tunnel broker or a cheap server hands one person a /48, that is 65,536 /64s: 20 wrong kid codes an hour each, about 1.3 million guesses an hour from one network. At 1,000 live codes in the 10^8 space that is about 13 child accounts an hour (Turnstile then costs a solver service only a few dollars per thousand). | A second, looser limit per network (IPv6 /48, IPv4 /24): 100 wrong codes and 300 calls an hour for `kid-sign-in`, 30 WhatsApp sends in 15 minutes and 120 a day. The client address itself is sound: `cf-connecting-ip` is written by Cloudflare in front of the hosted project, and Cloudflare sets it to its own Workers address for requests from Workers on other zones, so a caller cannot choose it; `x-forwarded-for` is read only as its last entry, and only where Cloudflare is absent (the local stack). | `client_address.test.ts`, `kid-sign-in.test.ts` (IPv6 rotation) |
| F-14 | Medium | A kid's Auth address was `<username>@kids.igskool.invalid` and usernames are not secret. Auth's public `/otp` and `/recover` then stored a 6-digit email code for the kid (Auth keeps the code once its mailer accepts the message, `.invalid` or not), and `/verify` with a guessed code gave a session for the kid; the Auth verification limit per address is raised for `kid-sign-in` (ADR 0025), which made guessing cheaper. `/otp` also told which usernames exist (200 against 422), and a self sign-up could squat a kid's future address so `create-kid` failed. The session was weak (only the kid's own profile row), so the harm was the kid's name and an Auth sign-in in their history. | `create-kid` gives every kid `kid-<32 random hex>@kids.igskool.invalid`, read only by the functions; existing kids are moved by migration; `guard_kid_auth_user()` refuses any other address in the kid domain and any move into or out of it. | `150_security_follow_up`; `create-kid` tests; e2e `kid accounts: the public Auth API...` |
| F-15 | Medium | The second-step lock counted a wrong code after checking it, so codes sent at once were all checked before the 5th locked the method: 10 checks per lock period (the function's 10-a-minute limit) instead of 5. | A check slot is taken before every code check (`claimCheck()`, 5 per 10 minutes per user and method); a right code gives it back. | `two-step-verify.test.ts` (codes sent at once) |
| F-16 | Low | The frame of `kid-sign-in` (W27) logged raw error messages again. | It logs the error class and step only, like the other frames. | `kid-sign-in.test.ts` (Auth failure) |
| F-17 | Low | Confirming a second step (W33) moved whatever number or authenticator secret was pending when the row was written, not the one whose code had just been checked. A `start` sent while Twilio checked the code (a slow call) replaced the pending number, so an unproven number, for example a stranger's, became the account's WhatsApp step and received its sign-in codes. | `two-step-whatsapp` and `two-step-app` pass the pending value they checked; `confirm_second_step()` confirms only that value (migration `..._second_step_confirm_pending.sql`). | `two-step-whatsapp.test.ts` (start during the check); `150_own_second_step` |
| F-18 | Medium | The guardian consent a parent accepts was not the one the server knows (W33). The phone app showed its own consent words and sent the fixed version `2026-12-v1`; the admin settings kept another text (`consent.guardian`, version `2026-12-08`) that no parent saw; and `create-kid` stored any version string a client sent, so a stored acceptance did not prove which words were accepted. | Fixed in W38 (ADR 0033): the app shows `consent.guardian` (a public setting) with loading, error and offline states and no built-in words; `create-kid` accepts only the current version read on the server and refuses any other with `consent_outdated`, after which the app reloads the words. Every published version is kept with its words and their SHA-256 in `consent_texts` (append-only, written by a trigger when the setting is saved; a version cannot come back with other words); `consents.text_version` is a foreign key to it and each consent keeps the hash; clients can no longer insert into `consents`. | `create-kid.test.ts` (forged, stale and replaced versions); `170_consent_texts_kid_rules`; `030_parent`; phone `addKid.test.tsx`, `screens.test.tsx`; web `settings-screen.test.tsx` |
| F-19 | Low | A kid with a registered session could change their own `display_name` through the REST API, though the first name is the parent's to set (`update-kid`). `display_name` is the only profile column clients may update. | Fixed in W38: the update policy on `profiles` is for adults only (`role <> 'kid'`), so a kid can change nothing on their row. Other client writes a kid has (`notifications.read_at`, `push_tokens`, `notification_prefs`) are their own and harmless. | `020_kid`, `170_consent_texts_kid_rules` |
| F-20 | Low | Two `create-kid` calls at the same moment could both pass the family's kid limit (the count was read before either kid existed). | Fixed in W38: a trigger on `profiles` locks the parent's row and counts the kids in the same transaction, so the second insert waits and is refused (`23514`); `create-kid` answers `conflict`. A `create-kid` test checks that the SQL limit equals `MAX_KIDS_PER_FAMILY`. | `create-kid.test.ts` (two calls at once); `170_consent_texts_kid_rules`; e2e `abuse: two create-kid calls at once at the family limit make one kid` |
| F-21 | Medium | An exam's answers could still be learnt before the exam after a question was moved (review of 13 December). The checks of F-03 and of W40 looked only at where a question sits now: a question taken out of a quiz that kids had answered (they saw its worked solution), or out of an exam with finished attempts, could go live in another exam. | `exam_key_revealed()` also reads the answer history (#60, ADR 0047): a question answered in a quiz, or in a closed attempt of another exam, cannot go live in an exam, wherever it sits now. Left as documented: a question nobody answered in a finished exam, once removed from that exam, is not seen. | `181_exam_marks_keys` |
| F-22 | Low | `attachment-url` gave a kid a file link for a lesson of another school year: `attachment_may_read()` was not updated with school years (W34), and the function reads the row with the service role, which skips the restrictive year policy. The kid needed the attachment's random id. | The kid branch of `attachment_may_read()` requires `year_allows_lesson()` (#61). | `182_sql_access_scale` |
| F-23 | Low | `year_allows_subject()`, `year_allows_section()` and `year_allows_lesson()` answered any signed-in caller, even with a weak session, about any user id: whether it is a kid, and of which year. | A signed-in caller gets an answer about themselves only; calls without a user in the request (the functions' service role, jobs) are unchanged (#61). | `182_sql_access_scale` |
| F-24 | Low | Raw error messages again in logs and in a table: `send-notification` (also into `notification_events.last_error`), `mux-webhook` and `mux-upload-url`. And an `internal` error, such as a broken answer key, reached no log at all. | The error class and the failing step only (`safeFailure`, #59); the three frames log `internal` errors the same way (#60). | `send-notification`, `mux-webhook`, `mux-upload-url` and `answer-question` tests |
| F-25 | Low | A parent's "sign this device out" left the child's unused sign-in code valid for the rest of its 10 minutes, so whoever held the code could sign straight back in. | `kid-sign-out` cancels the child's unused codes before it forgets the session (#59). A sign-in already in flight at that instant still completes, and the parent is told. | `kid-sign-out.test.ts` |
| F-26 | Low | A `create-kid` from the parent's second device that landed while `delete-family` ran left that kid's Auth user, with the username and first name in its metadata, after the family was deleted. | `delete-family` lists the kids again until none is left before the parent goes, and purges the Auth audit trail of every deleted user (#59). The last milliseconds before the parent's deletion stay as an accepted window. | `delete-family.test.ts` |
| F-27 | Medium (CodeQL, open on purpose) | W48 publishing tool: "Network data written to file" (`tooling/content-publish/src/provided.mjs`, `recordings.mjs`). The tool downloads a narration recording handed over in `content_narration_sources`, or a kept one from the project's own Storage. | Intended flow, guarded: https only, the host allow-listed (`elevenlabsusercontent.com`, or exactly the project's host for kept files), no redirect followed, a 30 MB cap enforced while the bytes stream in, the type and the MP3 header checked before writing, written only under a folder made by `mkdtemp` with names the tool makes, and the address never logged. Nothing downloaded is executed or parsed as code; ffmpeg reads it as audio. | `tooling/content-publish/test/provided.test.mjs`; `publish.test.mjs` |
| F-28 | Medium (CodeQL, open on purpose) | W48 publishing tool: "File data in outbound network request" (`recordings.mjs`, `project.mjs`): a kept recording is uploaded to the project's Storage, and a rendered video to Mux. | Uploads go only to addresses that content-publish signed for this run, with the host checked: exactly the project's host for Storage, a `mux.com` host for Mux. No redirect is followed, and no host comes from file contents or a table row. | `provided.test.mjs` ("uploads go only to the host the server issued") |
| F-29 | Medium | An emailed invite or reset link was verified on a plain GET of `/auth/confirm` (review of 14 December, E-2). A mail gateway that opens links spent the one-time token before the teacher saw the message, and a cross-site GET could start a first-step session for the link's owner in a visitor's browser. | A GET shows a page with one button; a server action, Origin-checked like the panel's other actions, verifies once; anyone who is not active staff is signed out and refused; the page sends `Referrer-Policy: no-referrer` (ADR 0059, staff way in). Staff who lose the link reset the password from the sign-in page with the emailed code. | `features/auth/api/confirm.test.ts`, `reset.test.ts`, `e2e/staff-way-in.live.spec.ts` |
| F-30 | Low | `invite-teacher` changed the role of an existing account whose email was not confirmed yet (review of 14 December, A-14). Auth invites such an address again, and the function then set the role to teacher: an invitation typed with the address of a parent who had not typed the email code made that account a teacher, and a pending editor or admin was demoted. | The function looks the address up first (`invite_target()`, service role only) and answers `conflict`, sending and changing nothing, unless the account is a teacher who has not confirmed yet. | `invite-teacher.test.ts`, `191_invite_target.test.sql` |
| F-31 | Low | On the phone, memory that belongs to one person outlived a change of user (review of 14 December, D-8): a kid's lab progress and a parent's push prompt, which holds a child's name, stayed for the next person who signed in during the same run of the app. | `onUserChange()` in `src/lib/session.ts` empties such stores whenever the signed-in user changes. | `labs/__tests__/progressReset.test.ts`, `lib/__tests__/pushPrompt.test.ts` |
| F-32 | Low | CI never type-checked the functions' entry points and their real adapters (review of 14 December, A-13): the tests import the pure logic and the fakes, so a wrong call in an `index.ts` or in `_shared/supabase_ports.ts` would have deployed unnoticed, and one type error was on `main`. | The `functions` job runs `deno check` over every `*/index.ts`; the error is fixed. | CI step "Type-check every function's entry point" |
| F-33 | Medium | A token refresh that Auth refused for load signed the kid out (review of 14 December night, P-1). Auth limits refreshes per client address, auth-js removes the session on a 429 once the access token has expired, and two paths of ours did the same (`getSession` answering "none" for a kept session; `strong_session()` asked with the publishable key). A whole school behind one address could be signed out at the start of a lesson, by load or by anyone on that network who spends the address's budget on purpose, and each kid then needs a new code from a parent. | On the phone a 429 on the refresh grant fails like a lost connection and refreshes pause; while someone is signed in no request goes out without the user's token; a kept session waits for its renewal; a refresh token Auth refuses as invalid still ends the session (ADR 0077). The hosted limit is raised by the configure scripts. Open: the web panel has the same fault for staff (docs/REVIEW_LOG.md). | `lib/__tests__/tokenRefresh.test.ts`, `lib/__tests__/authRefresh.test.ts`, `auth/__tests__/keptSession.test.ts` (the real auth-js client with a mocked network) |
| F-34 | Medium | Content that staff had hidden went live again without anyone asking (review of 14 December night, A-15 to A-17): a hidden unit test, a lesson published by hand and hidden again, and a hidden section or subject were published by the next publishing run. A test with a wrong answer key, or a unit taken down on purpose, came back for kids. | Hiding is remembered: `content_unit_tests.published_test_hash`, a trigger that records a hidden lesson's or unit test's content as the published one, and `ever_published` on sections and subjects, which only a trigger writes; `publish_unit_test()` and `publish_content_lesson()` keep hidden content hidden until it changes (ADR 0074). | `supabase/tests/199_publishing_keeps_hidden.test.sql`, `tooling/content-publish/test/publish.test.mjs`, `test/unit-tests.test.mjs` |
| F-35 | Low | Server code could reach a project outside the recorded release order (review of 14 December night, C-6 to C-8): "Publish lessons" applied migrations and deployed three functions from its own commit, a re-run of an old deploy run put older code back, and the check that guards app updates counted deploy runs that had deployed nothing. On production, publishing lessons before deploying the server would have left most functions old against a new database. | One route for server code: a publish run asks `server-check` and refuses on production while the server is behind; a deploy refuses when the server already runs newer server code; only runs whose deploy step ran count, compared by commit ancestry (ADR 0075). | `scripts/app-update/server-check.test.mjs`, `scripts/content/publish-run.test.sh`, `scripts/test-env/deploy.test.sh`, `scripts/prod-env/configure.test.sh` |
| F-36 | Low | Hardening (review of 14 December night, D-15): screenshot and recording protection was switched on once at start, and a refusal by the module (no window attached yet on iOS, no activity on Android) was only logged, which would leave the whole session unprotected. The refusal was read in the module's code, not seen on a device. | `startScreenProtection()` tries a refused step again after short, growing waits and each time the app comes to the front, until it holds (ADR 0079). | `lib/__tests__/screenProtection.test.ts` |

## Checked and found sound

- RLS on every table with the restrictive `strong_session()` policy, column grants, function
  privileges (`anon` can call nothing; signed-in users an allowlist), invoker views, private
  buckets whose policies all need a strong session.
- Every function goes through a shared frame with role, session, rate limit and strict input; the
  callers' ids come from tokens; other families' ids answer `not_found`.
- Exam deadlines are the server's; one open attempt per exam; repeated submits answer the stored
  result; marking only in functions.
- Mux webhooks are verified by signature and timestamp before reading; playback tokens last 2
  hours; attachment links 10 minutes; kid codes are keyed HMACs, found by the code alone and used once; codes and
  passwords are never logged or returned.
- Web panel: nonce CSP with `strict-dynamic`, HSTS, no framing, noindex, safe `next` paths,
  server-only sessions with idle sign-out; no service key in the bundle.
- Phone app: sessions in the keychain, Android backup off, WebViews limited to the bundled page,
  screen capture blocked.

## Accepted risks

| ID | Severity | Risk | Why it is accepted |
| --- | --- | --- | --- |
| A-01 | Medium | With 2 exam attempts and solutions shown after submission, a kid can hand in a blank first attempt, read the solutions and score full marks on the second (the grade is the best attempt). | **Closed (W32, ADR 0028).** Owner decision: `get-attempt-review` gives a kid or parent an exam's keys and solutions only after the last allowed attempt or a full-marks attempt; before that only the score and which answers were right. The `attempt_answers.feedback` hint codes are no longer readable by clients. |
| A-02 | Low | Supabase's signed upload links last 2 hours, though `attachment-url` reports 10 minutes. | Fixed by the platform. The path is fixed by the function, the upload cannot overwrite, and an upload that is never attached is removed after a day. |
| A-03 | Low | The functions answer CORS with `*`. | They take bearer tokens, never cookies, so a foreign page gains nothing; the web panel calls them from its server. |
| A-04 | Low | `register_push_token` moves a token to whoever registers it, so someone who knows another person's Expo push token could take their pushes. | Tokens are not exposed to other users; it is needed for shared phones. |
| A-05 | Low | Device-code hashes are keyed with the service role key; rotating the key ends the codes in flight. | Codes last 10 minutes; acceptable. |
| A-06 | Low | No app attestation (App Attest, Play Integrity). | Not stable enough to rely on yet and needs the owner's store set-up (ADR 0023). |
| A-07 | Low | Root and jailbreak detection is a heuristic that can be hidden. | It warns; the server never trusts the phone anyway. |
| A-08 | Low | `pnpm audit` lists moderate advisories in `glob` and `minimatch` inside Jest's tooling. | Development only, not shipped; high and critical are clean. Dependabot will update them. |
| A-09 | Low | `audit_log` keeps entries for a long time. | Closed by W36: the daily `prune_old_rows()` job (migration `20261213110200_retention_and_weekly.sql`) deletes entries older than `retention.audit_log_days` (default 730 days, never under 365). It holds ids only. |
| A-10 | Low | Auth's direct `/signup` answer for a registered email differs from a new one (an empty `identities` list, no `role`), so a direct API caller can tell an email is registered. | No setting changes it (GoTrue's `obfuscatedSignupUser`; with auto-confirm it is an explicit error). Closing it means switching public sign-up off and signing up through our own function and mailer, which also stops Apple and Google sign-up for new users. The apps show the same words either way; Turnstile and Auth's limits slow a sweep. Revisit if Supabase adds an option. |
| A-11 | Low | Kid sign-in guessing by a botnet: each address and network adds its own budget. | ADR 0025's arithmetic with F-13's network limits: about 0.5% a day of finding some child per address at 1,000 live codes. A global lock would lock every family out; the global warning stays. |
| A-12 | Low | Whoever has an adult's password before the first second step is set up can set up their own. | First enrolment is trust on first use; parents enrol right after sign-up, invited staff at their first sign-in. |
| A-13 | Low | The store-review code is fixed and does not expire. | Needs the review account's password first; the same lock (5 tries, 10 minutes) applies; unset both variables after review. |
| A-14 | Low | `health` has one global limit (300 a minute); anyone can use it up and make the uptime monitor see 429. | It stores no address; a false alarm only. |
| A-15 | Low | No Send Email hook for kid addresses. | Available on our plan, but a hook that drops the mail answers success, and Auth then keeps the code (the guessable case of F-14); a hook that refuses takes over every Auth email (we would render and send them ourselves). With F-14 no one can name a kid's address, so Auth never tries. |

## Dependencies added since the start

All are maintained by Expo, Vercel, Supabase or long-standing projects and have a clear need:
Expo modules (`expo-*` including `expo-device`, added here for the rooted-phone warning),
`react-native-*` (navigation screens, safe areas, SVG, WebView, web), `@supabase/supabase-js` and
`@supabase/ssr`, TanStack Query and Table, Zustand, react-hook-form with `@hookform/resolvers` and
zod, `katex` (maths) and `markdown-it` (web notes), Radix UI with `class-variance-authority`,
`clsx` and `tailwind-merge` (shadcn/ui), `lucide-*` icons, Fontsource and Expo Google Fonts
(bundled fonts), `server-only`, and `get-nonce` (gives Radix's style tags the CSP nonce). No
analytics, advertising or tracking package is present. `pnpm audit --audit-level high` is clean.

## Before launch: what the owner must do

1. A-01 is decided and closed (W32): exam solutions after the last attempt.
2. Hosted Supabase: turn on leaked password protection, CAPTCHA with the Turnstile secret, the
   the one Auth hook, the password verification hook (Team plan, docs/SETUP.md W24), session
   time box and inactivity timeout (docs/PRODUCTION_ENVIRONMENT.md, "Before you invite real families"),
   asymmetric JWT signing keys; keep the service role key only in the functions' secrets.
3. Deploy `storage-cleanup` without JWT verification and make sure the Vault secrets
   `project_url` and `cron_secret` exist (docs/SETUP.md, W18 and W20); check the `housekeeping`
   cron job runs.
4. Processors: sign the DPAs and set retention at Twilio, Resend and Sentry; keep push texts to a
   first name at most (docs/DATA_MAP.md).
5. Privacy policy: say what is kept after deletion (id-only audit entries, backups for their
   retention period).
6. When the store accounts exist: App Attest and Play Integrity (ADR 0023).
7. Set `WHATSAPP_COUNTRY_CODES` to the countries of the families (for example `20` for Egypt), and
   in Twilio Verify keep only the WhatsApp channel with Geo permissions limited to the same
   countries: it caps what a flood of accounts can cost. Unset the review variables after review.
8. Before each release: CI green including the `e2e` abuse suite, CodeQL clean, `pnpm audit`.
9. Done (#259): the launch guardian consent is published as version `2026-12-16` by migration
   `20261216090000_guardian_consent_safe_side.sql`. It replaces only the default text; where an
   admin had published their own words, publish the words of that migration under a new version
   (docs/SETUP.md, "Legal pages").
10. Decide how production app updates are protected (open, not decided; docs/THREAT_MODEL.md,
    "Phone app"). "App update" with target `production` uses the repository secret `EXPO_TOKEN`,
    which any workflow in this repository can read; it waits for approval only while the
    environment `production` has a required reviewer, which the one-time steps for automatic
    deploys remove; updates are not code-signed. Choices: protect the channel on expo.dev
    (`eas channel:protect production`), a separate production token kept as a secret of the
    environment `production` only, code signing of updates.
11. Decide what to do about the public repository (docs/REVIEW_LOG.md, C-9 and O-28). `content/`
    holds every question of every quiz and exam with its answer key and worked solution, and
    anyone can read it on GitHub with no account; the server's care for answer keys (F-03, F-21)
    does not reach that far. Choices: make the repository private (look first at what the plan
    gives a private repository: workflow minutes and the code scan), move `content/` to a private
    repository the publishing workflow checks out, or accept it. The history keeps today's keys.
12. Decide about a password change from a session that has not passed the second step
    (docs/REVIEW_LOG.md, C-10 and O-30; docs/adr/0021, addendum): accept it, and consider Auth's
    "password changed" email notice.
13. Decide whether wrong second-step codes get a daily limit with an email to the adult
    (docs/REVIEW_LOG.md, C-11 and O-31): four wrong codes in every 10 minutes never lock.
