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
| A-01 | Medium | With 2 exam attempts and solutions shown after submission, a kid can hand in a blank first attempt, read the solutions and score full marks on the second (the grade is the best attempt). | The product rules say "solutions after submission". **Owner decision needed**: show an exam's solutions only after the last attempt (or after a date), or count the first attempt. |
| A-02 | Low | Supabase's signed upload links last 2 hours, though `attachment-url` reports 10 minutes. | Fixed by the platform. The path is fixed by the function, the upload cannot overwrite, and an upload that is never attached is removed after a day. |
| A-03 | Low | The functions answer CORS with `*`. | They take bearer tokens, never cookies, so a foreign page gains nothing; the web panel calls them from its server. |
| A-04 | Low | `register_push_token` moves a token to whoever registers it, so someone who knows another person's Expo push token could take their pushes. | Tokens are not exposed to other users; it is needed for shared phones. |
| A-05 | Low | Device-code hashes are keyed with the service role key; rotating the key ends the codes in flight. | Codes last 10 minutes; acceptable. |
| A-06 | Low | No app attestation (App Attest, Play Integrity). | Not stable enough to rely on yet and needs the owner's store set-up (ADR 0023). |
| A-07 | Low | Root and jailbreak detection is a heuristic that can be hidden. | It warns; the server never trusts the phone anyway. |
| A-08 | Low | `pnpm audit` lists moderate advisories in `glob` and `minimatch` inside Jest's tooling. | Development only, not shipped; high and critical are clean. Dependabot will update them. |
| A-09 | Low | `audit_log` has no retention limit. | It holds ids only; the owner should pick a period (suggested 2 years). |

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

1. Decide A-01 (exam solutions with more than one attempt).
2. Hosted Supabase: turn on leaked password protection, CAPTCHA with the Turnstile secret, the
   two Auth hooks (Team plan, docs/SETUP.md W24), session time box and inactivity timeout,
   asymmetric JWT signing keys; keep the service role key only in the functions' secrets.
3. Deploy `storage-cleanup` without JWT verification and make sure the Vault secrets
   `project_url` and `cron_secret` exist (docs/SETUP.md, W18 and W20); check the `housekeeping`
   cron job runs.
4. Processors: sign the DPAs and set retention at Twilio, Resend and Sentry; keep push texts to a
   first name at most (docs/DATA_MAP.md).
5. Privacy policy: say what is kept after deletion (id-only audit entries, backups for their
   retention period).
6. When the store accounts exist: App Attest and Play Integrity (ADR 0023).
7. Now that W27 and W28 have merged: the attack pass on the new WhatsApp second step and kid sign-in (session
   binding, code replay on another session, number change without the current second step,
   guessing across families, limits and locks, what a minted session can do before its device is
   registered).
8. Before each release: CI green including the `e2e` abuse suite, CodeQL clean, `pnpm audit`.
