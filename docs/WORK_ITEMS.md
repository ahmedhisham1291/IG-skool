# Work items

Each item is one branch and one pull request. Read `CLAUDE.md` first. Items in the same wave do not depend on each other and can run side by side. Record progress in `docs/STATUS.md`.

## W01 Repository, tooling and CI

Wave 1. Depends on: nothing.

Build:
- A pnpm and Turborepo monorepo with `apps/mobile` (Expo SDK 58, Expo Router, one placeholder screen), `apps/web` (Next.js App Router, Tailwind, shadcn/ui, one placeholder page), `packages/shared` (TypeScript library with one Vitest test) and `supabase/` (CLI config, empty `migrations`, `functions`, `tests`).
- Root scripts `lint`, `typecheck`, `test`, `build`. ESLint, Prettier, strict TypeScript, `.gitignore`, `.env.example` files.
- `.github/workflows/ci.yml` on pull requests and on `main`, with jobs `checks` (install, lint, typecheck, unit tests), `web-build`, `mobile-bundle` (`expo export` for iOS and Android), `db` (Supabase CLI: start, `db reset`, `test db`) and `functions` (`deno test`). Jobs with nothing to test yet must still pass.
- A secrets scan (gitleaks) in CI. A pull request template. `README.md` with run steps for a Mac. `docs/SETUP.md` with a first list of accounts and keys.

Done when: CI is green on the pull request and it is merged.

## W02 Database schema, access rules and seed

Wave 2. Depends on: W01.

Build:
- Migrations for every table, view and helper in the data model of `CLAUDE.md`, with enums, foreign keys, indexes and `updated_at` triggers where useful.
- RLS policies for every table as the rules describe, with `strong_session()` as a restrictive policy on every table (see "Accounts and sign-in" in `CLAUDE.md`), `check_rate_limit()`, and the `device_codes` and `rate_limits` tables for functions only.
- `seed.sql` for local use: subject Mathematics, one section, three lessons, a quiz and an exam with invented questions of the three types, and one demo user per role.
- Generated database types in `packages/shared`, with a script to regenerate them.
- pgTAP tests per role: a kid cannot read another kid's rows, a parent sees only their kids, a teacher only their classes, nobody but editors and admins reads `question_keys`, anonymous reads nothing. An adult session at `aal1` and a kid session that is not the registered one read nothing but their own profile row. Include a pgTAP helper that sets the user, `aal` and `session_id` of a test session.

Done when: the `db` job resets the database and passes the pgTAP tests.

## W26 Architecture and supply-chain guardrails

Wave 2. Depends on: W01.

Build:
- ESLint rules that enforce the layers and feature boundaries of `CLAUDE.md` in both apps and in `packages/shared`, with a fixture that proves a violation fails.
- The folder skeleton in both apps (`src/features`, `src/ui`, `src/lib`), one validated `env.ts` per app, the typed `AppError`, and the helper that reads `feature.<name>` switches.
- `docs/ARCHITECTURE.md`: the folder map, the layers, and short recipes: add a feature, remove a feature, add a function, add a table, add an outside service. An ADR template in `docs/adr/` with the first records (the stack, two-step sign-in, no DRM at launch).
- CI hardening: actions pinned to commit SHAs with least `permissions`, a frozen lockfile, `pnpm audit` failing on high severity with a reviewed allow-list, a CodeQL workflow, `.github/dependabot.yml`, pnpm `minimumReleaseAge` and a build-script allow-list.
- `SECURITY.md` with how to report a vulnerability.

Done when: CI is green with the new checks.

## W03 Accounts API

Wave 3. Depends on: W02.

Build:
- Edge Functions `create-kid`, `update-kid` (name, password reset), `delete-kid`, `delete-family`, `invite-teacher`, `set-role`, `register-session`, `device-code`, `reset-two-step`.
- Shared function helpers: the auth guard (role and `strong_session()`), zod validation, the JSON error shape, the rate limit on `check_rate_limit()`, audit log writes, the validated `env.ts`, and the `CodeSender` interface with Twilio Verify and mock implementations.
- The password policy in `packages/shared`, with tests.
- Auth configuration in the Supabase config file: email confirmation by 6-digit code for parents, Apple and Google providers from environment variables, password minimum 10, refresh token rotation, phone MFA on the WhatsApp channel through Twilio Verify with fixed test numbers for local runs and CI, TOTP MFA, and CAPTCHA (Turnstile) from environment variables.
- `create-kid` requires a consent record, enforces unique usernames and the password policy, and links the kid to the calling parent.
- `device-code` gives a parent a one-time code for one of their kids and stores only its hash. `register-session` accepts the registered device at once; for a new device it needs a code, from `device-code` or sent to the parent's WhatsApp on request, then stores the device and the session id and signs the older session out.
- `reset-two-step` lets an admin remove a user's second step, with an audit log entry and an email to the user.

Done when: Deno tests cover the happy paths, bad input, the wrong role, a weak session, a parent touching another family's kid, and a wrong, expired, reused and over-tried code.

## W04 Phone app shell and sign-in

Wave 3. Depends on: W26. Uses the function names of W03; mock them in tests.

Build:
- Design tokens and the UI kit of `docs/DESIGN.md`: Screen, Text, Button, Input, PasswordInput (strength meter, show and hide), CodeInput, Card, Row, Arc, ConstructionLines, Badge, Segmented, Sheet, EmptyState, ErrorState, Toast, Skeleton. Jost, Inter and Lucide icons from npm packages.
- `features/auth` as the first feature in the layout of `CLAUDE.md`.
- Navigation with route groups `(auth)`, `(kid)`, `(parent)`, `(teacher)` and a redirect by role and by session strength.
- Screens: welcome; parent sign-up (email and password, Apple, Google), email code, verify the WhatsApp number; sign-in with the second step (WhatsApp code or authenticator app) for parents and teachers; add an authenticator app; parent password reset; kid sign-in (username and password) followed by the code for a new device. Placeholder home per role.
- Supabase client with secure session storage, TanStack Query provider, global error boundary, `strings.ts`.
- Screenshots and recording blocked on every screen, with the iOS app-switcher blur.
- A development gallery route that shows every kit component and every screen state with mock data, and a `screenshots` script that exports the app for the web and captures the gallery and the screens at 390 by 844 with Playwright. CI uploads the pictures as an artifact.

Done when: logic and components are tested, the screenshots have been checked against `docs/DESIGN.md`, and the `mobile-bundle` job passes.

## W05 Web panel shell and sign-in

Wave 3. Depends on: W02, W26.

Build:
- Supabase SSR auth; a sign-in page with the second step (WhatsApp code or authenticator app); enrolment of the second step at a staff member's first sign-in; a set-password page for invited teachers with the password policy.
- Route guards in middleware: an `aal2` session everywhere in the panel; admins and editors reach the admin area, teachers the teacher area, everyone else is refused. Sign-out after 30 idle minutes.
- The tokens of `docs/DESIGN.md` in Tailwind, Jost and Inter from npm packages, a layout with the ink sidebar and a header, and base components: DataTable, Form fields, PasswordInput, CodeInput, Dialog, Toast, PageHeader, EmptyState.
- Security headers with a nonce-based Content-Security-Policy, and `noindex`.
- Placeholder pages for content, questions, people, classes and reports.
- A `screenshots` script that captures the main pages with Playwright. CI uploads the pictures as an artifact.

Done when: unit tests and a Playwright smoke flow (sign-in page, guarded redirect) pass, the screenshots have been checked against `docs/DESIGN.md`, and `web-build` passes.

## W09 Marking engine

Wave 3. Depends on: W01.

Build in `packages/shared`:
- Types and zod schemas for the three question types and their keys.
- `mark(question, key, answer)` returning correctness, marks awarded and the normalised answer.
- Numeric answers: absolute or relative tolerance, optional required significant figures or decimal places, optional units.
- Exact answers: normalise spaces, `×`, `*`, `π` and `pi`, fractions, powers and square roots, and accept equivalent forms such as `25π`, `25pi` and `25*pi`.
- No Node-only APIs, so it runs in Deno and React Native.

Done when: at least 100 unit cases and a set of property tests pass, and a README shows examples.

## W06 Content tools in the web panel

Wave 4. Depends on: W05.

Build:
- Create, edit, order (drag) and delete subjects, sections and lessons.
- Lesson editor: title, summary, notes in Markdown with LaTeX and a live preview, draft and published states.
- A read-only preview of the lesson as a kid sees it.
- Audit log entries for every change.

Done when: creating, ordering and publishing are covered by tests.

## W07 Video with Mux

Wave 4. Depends on: W05.

Build:
- `mux-upload-url` for editors and admins: a direct upload URL and a `lesson_videos` row.
- `mux-webhook`: verify the signature, store the asset, the signed playback id, the duration and the status.
- `playback-token`: check the caller, the kid's session and `can_access_lesson()`, then return a signed playback token valid for 2 hours and a thumbnail token.
- In the lesson editor: upload with progress, replace the video, upload a `.vtt` captions file as a text track, show the status.
- Signed playback policy only; no DRM.

Done when: tests with a mocked Mux client and real signature checks pass, and `docs/SETUP.md` explains the Mux keys and the webhook address.

## W10 Question bank and quiz and exam builder

Wave 4. Depends on: W05, W09.

Build:
- Create and edit questions of the three types with a LaTeX preview, an optional image in private storage, marks and tags. The key and the worked solution go to `question_keys`.
- A list with search and filters.
- Quiz builder and exam builder: pick and order questions, set the time limit, the attempts and the marks, attach to a lesson or a section.
- A try-it preview that uses the marking engine.
- Import and export of a lesson pack as JSON, with its schema in `packages/shared` and documented in `docs/LESSON_PACK.md`, so that lessons can be prepared as files.

Done when: form logic and pack validation are tested.

## W11 Attempts and progress API

Wave 4. Depends on: W02, W09.

Build:
- `start-attempt`: check access and attempt limits, create the attempt, return the questions without keys; for an exam set a server deadline.
- `answer-question` for quizzes: mark, store, return correctness and the worked solution.
- `submit-attempt` for exams: mark everything, allow 15 seconds of grace, store the score, mark late attempts as expired.
- `get-attempt-review`: answers and solutions after submission, for the kid, the parent and the teacher.
- `save-progress`: the video heartbeat; never lowers progress, and sets completion by the rule in `CLAUDE.md`.
- All calls are safe to repeat.

Done when: Deno tests cover limits, timing, repeated calls and the wrong role.

## W24 Sign-in hardening

Wave 4. Depends on: W03, W04, W05.

Build:
- Turnstile on sign-up, sign-in, password reset and code requests: the widget on the web, and in the phone app a small page served by the web app and shown in a WebView. Off while the keys are missing.
- A Security screen in the phone app and in the web panel: change the password (signs out the other sessions), change the WhatsApp number (needs the current second step), add or remove an authenticator app, sign out everywhere.
- The flows tested end to end in the CI stack with the fixed test numbers and generated TOTP codes: sign-up to a strong session, sign-in with each second step, a kid on a new device, an admin reset.
- Rate limits and the lock on every code and password endpoint, with tests that prove them, and messages that do not reveal whether an account exists.
- `docs/SETUP.md`, in order: the Twilio Verify service, the WhatsApp sender and its approval by Meta, and the Supabase settings (phone MFA, leaked password protection, CAPTCHA).

Done when: the flows pass in CI.

## W08 Lesson pages in the phone app

Wave 5. Depends on: W04, W07, W11.

Build:
- Kid home with "continue" and the list of sections; section screen with lesson status; lesson screen with Video, Notes, Quiz, Exam and Attachments.
- Player on expo-video with the signed stream: play, seek, speed, captions, full screen, resume from the saved position.
- The kid's username floating over the video and changing position.
- Heartbeat to `save-progress` every 10 seconds and on pause or exit.
- Notes rendered from Markdown with LaTeX. Clear states for no connection, loading and errors.

Done when: hooks and logic are tested and `mobile-bundle` passes.

## W12 Quiz and exam players in the phone app

Wave 5. Depends on: W04, W11.

Build:
- Quiz: one question per screen, answer, feedback, worked solution, retry.
- Exam: countdown from the server deadline, question navigator, flag for review, submit confirmation, automatic submission at the deadline, resume after the app restarts.
- A maths keypad for numeric and exact answers (digits, fraction, power, π, square root) with a live preview.
- Results and a review screen with solutions.

Done when: the timer, navigation and answer state logic are tested.

## W13 Progress and grades

Wave 5. Depends on: W11.

Build:
- Views and secured functions for progress and grades per lesson, section and subject, and the history of attempts.
- pgTAP tests of the numbers and of who may read them.
- The kid's "My progress" screen in the phone app.
- Shared types for the parent and teacher screens that follow.

Done when: database and logic tests pass.

## W14 Parent area in the phone app

Wave 6. Depends on: W03, W13.

Build:
- List of kids; add a kid (consent screen, then `create-kid`), edit, reset password, remove.
- For each kid, "Code for a new device": calls `device-code` and shows the code with the time it has left.
- A page per kid: lessons, quiz and exam history with review, time spent.
- Attachments for each kid.
- Settings: notifications, legal links, delete the family account with a clear confirmation.

Done when: flows and logic are tested.

## W15 Classes and the teacher dashboard on the web

Wave 6. Depends on: W05, W13.

Build:
- Admin: create classes, assign a teacher, add and remove kids found by username or parent email.
- Teacher: my classes, a class table of kids by lessons with progress, best quiz and exam grade, sorting, filters and CSV export.
- Kid detail with attempt review.
- pgTAP tests that a teacher reaches only their own classes.

Done when: tests pass.

## W16 Attachments

Wave 6. Depends on: W05, W08.

Build:
- A private storage bucket for PDF, PNG and JPG up to 20 MB, with policies.
- `attachment-url`: a signed download link after a scope check.
- Web, for teachers and admins: add a file or a link with a note to a lesson, for a class or one kid; list and remove.
- Phone app: the Attachments tab of a lesson and an inbox for the kid and the parent.

Done when: tests cover scope and the upload rules.

## W17 Teacher mode in the phone app

Wave 6. Depends on: W13, W16.

Build:
- My classes, class progress, kid detail with grades and attempts.
- Add an attachment from the phone (document or image picker) with a note.

Done when: logic is tested.

## W18 Notifications

Wave 6. Depends on: W04.

Build:
- Push permission flow and token registration in the phone app; an in-app inbox with an unread badge.
- `send-notification` through the Expo push service, with batching and receipts.
- Notifications for: lesson published, attachment added, exam result.
- Email through Resend: teacher invite and the weekly report. `weekly-report` runs on Sundays at 18:00 Africa/Cairo and sends each parent a summary per kid.
- Preferences for push and for the weekly email.

Done when: tests with mocked providers pass.

## W19 People and reports in the web panel

Wave 6. Depends on: W05, W13.

Build:
- Users by role with search; user detail; deactivate and reactivate; resend a teacher invite; reset a kid's password; reset a user's second step with `reset-two-step`.
- Audit log viewer.
- Reports with charts and CSV export: active kids over 7 and 30 days, completion by lesson, average exam grade by lesson, questions most often answered wrong.

Done when: tests pass.

## W20 Security pass

Wave 7. Depends on: all of waves 1 to 6.

Build:
- `docs/THREAT_MODEL.md`: what is worth stealing or breaking, who would try, and the threats for each part (phone app, web panel, functions, database, video, files, sign-in), each with its control and the test that proves it.
- An abuse suite that runs in CI against the local stack: read and write another family's or class's rows by id; raise one's own role; read `question_keys` before submission; repeat `submit-attempt`; answer after the deadline; use a deactivated or signed-out session, an `aal1` adult session, and a kid session on a device that is not registered; send oversized and malformed input; forge a Mux webhook; upload a file type that is not allowed; guess codes past the limit.
- A test that fails when a table has no RLS policy or lacks the `strong_session()` policy, and one that fails when a function skips the shared guard.
- Review and fix: token lifetimes, storage policies, CORS, security headers, messages that leak details, logs that hold personal data. Scan the exported phone bundle and the web build for secrets.
- Phone app: Android backup off, a warning on jailbroken and rooted devices, deep links validated, WebViews limited to bundled content. Check the official Expo module for app attestation (App Attest and Play Integrity) and wire it behind an environment variable if it is stable.
- One device per kid, end to end: the older device is signed out. Account deletion verified end to end.
- `pnpm audit`, CodeQL and the secrets scan clean. `docs/DATA_MAP.md`: what personal data is stored, where and why.

Done when: the new tests pass and findings are fixed or listed.

## W21 Quality and monitoring

Wave 7. Depends on: all of waves 1 to 6.

Build:
- Sentry in the phone app, the web panel and the functions, off when `SENTRY_DSN` is empty. Expo Observe in the phone app.
- Accessibility pass and performance pass on long lists.
- Playwright flow for the admin: create a lesson, a question and a quiz. Maestro flow files for the phone app: sign in, watch, quiz, exam.
- Flaky tests fixed; a coverage report in CI.
- The `health` function and `/api/health` on the web for an uptime monitor. `docs/OPERATIONS.md`: backups and a restore drill, what to do in an incident, key rotation, and how to turn a feature off.

Done when: CI is green with the new flows.

## W22 Release readiness

Wave 7. Depends on: all of waves 1 to 6.

Build:
- `app.config.ts` with the app name and bundle id from environment variables, icons and splash in the brand colours, `eas.json` with development, preview and production profiles and update channels.
- Privacy policy and terms pages on the web, marked as drafts for legal review, linked from the app.
- `docs/SETUP.md` complete: every account, key and setting, in order, with where each value goes.
- `docs/RELEASE.md`: store checklist, privacy answers, review notes and demo accounts.

Done when: CI is green and the two documents are complete.

## W25 Design review and polish

Wave 7. Depends on: all of waves 1 to 6.

Build:
- Run both `screenshots` scripts and look at every picture next to `docs/DESIGN.md`: space, type, colour, alignment, the states, one primary action per screen, and the words.
- Fix every mismatch. The same component looks the same everywhere; one-off styles give way to the kit.
- Check each flow for ease: taps to reach a lesson, form errors, empty and failed screens with a next step, large text, screen reader labels.
- The arc, motion and haptics as specified, with Reduce Motion honoured.
- `docs/DESIGN_REVIEW.md`: what was checked, what was fixed and what is left, with pictures of the main screens.

Done when: CI is green and the review file is complete.

## W27 Kid sign-in by code

Wave 7. Depends on: W24.

Owner decision: no username and no password for the kid sign-in, only a random code.

Build:
- `kid-sign-in`, called with the publishable key and no session: an 8-digit one-time code from the parent, the device id and a Turnstile pass. It creates the kid's session, registers it in `kid_sessions`, signs the older device out and tells the parent. One `code_invalid` for every code that does not work; limits per device id, per client address and a global warning. It replaces `register-session`.
- `device-code`: 8 random digits, a keyed hash that is looked up by the code alone, unique among unused codes; a new code replaces the older one. No WhatsApp channel for kid codes.
- Kids have no password: `create-kid` makes none, `update-kid` sets none, every kid password reset is removed, and the database keeps a kid's password empty and address fixed. `kid-sign-out` lets a parent sign a child's device out.
- Phone: the student sign-in is one code field; the parent's "Code for a new device" shares the code or uses it on this phone; the child's page shows the device and "Sign out this device". Web panel: no kid password reset.
- Deno, pgTAP, end-to-end (Turnstile on and off) and Jest tests; ADR 0025.

Done when: CI is green and the end-to-end jobs prove a kid signs in with the code only.

## W28 Second step on our own functions

Depends on: W24, W20, W27. Owner decision: WhatsApp through Twilio, without a monthly fee.

Build:
- The adults' second step moves out of Supabase MFA (switched off) into our functions `two-step-state`, `two-step-whatsapp`, `two-step-app`, `two-step-verify`; `reset-two-step` clears them. A strong adult session is a `verified_sessions` row for a live session; `strong_session()` no longer reads `aal`.
- Tables `whatsapp_steps`, `totp_steps`, `verified_sessions` (functions only). TOTP (RFC 6238) and AES-256-GCM secrets under `SECOND_STEP_KEY`; QR code as SVG from the function.
- Our own locks (5 wrong codes per method, 10 minutes, session signed out) and WhatsApp send limits; country allow-list; the store-review switch.
- Both apps use the state function; Deno, pgTAP, end-to-end and unit tests; ADR 0026.

Done when: CI is green and the end-to-end jobs prove sign-up and sign-in with each method, the lock and the admin reset.

## W23 Integration sweep

Wave 8. Depends on: everything above.

Build:
- Run every suite and the whole local stack; fix mismatches between the phone app, the web panel and the functions.
- Check each product rule in `CLAUDE.md` against the code and list any gap in `docs/STATUS.md`.
- A short walkthrough in `README.md`: start the stack, sign in as each demo role, follow a lesson to its grade.

Done when: CI is green and `docs/STATUS.md` shows every item merged or its gap.

## W32 Exam solutions after the last attempt

Wave 9. Depends on: W11, W12. Owner decision: hide exam solutions until the last attempt (docs/SECURITY_REVIEW.md, A-01).

Build:
- `get-attempt-review` gives a kid or a parent an exam's answer keys and worked solutions only once the exam is finished for the kid: every allowed attempt closed (submitted or expired), or one attempt with full marks. Before that each question has the answer, right or wrong and its marks, with plain feedback, and the fields are absent from the JSON. Teachers and admins always see them. The rule is `examFinished()` in `packages/shared`, evaluated on every review, so raising `max_attempts` closes them again. Quizzes are unchanged.
- Clients can no longer read `attempt_answers.feedback`, whose codes hint at the key.
- The phone review says why solutions are missing and offers "Try again"; the parent's copy gives the reason only. Deno, pgTAP, end-to-end and phone tests; ADR 0028.

Done when: CI is green and the Deno tests prove the JSON of each case (first of two, last, full marks, expired, in progress, parent, teacher, another family, weak session).

## W33 Security review

Wave 10. Depends on: W32. Build: a review of the sign-in and consent paths; fixes the race in which two confirmations of a pending second step could both pass, and records the consent text a parent accepted. pgTAP and Deno tests. Done when: CI is green (pull request #39).

## W34 School years

Wave 10. Depends on: W32. Owner decision (13 Dec): the app covers Cambridge mathematics from Year 7 to Year 12 in Egyptian IG schools: Years 7 to 9 (Cambridge Lower Secondary Mathematics 0862, Stages 7 to 9), Years 10 and 11 (IGCSE Mathematics 0580), Year 12 (AS and A Level). Launch starts with Years 7 to 9; the rest is added as data. What Year 9 holds is not decided. Kids are about 11 to 18.

Build:
- CLAUDE.md and the docs that state the old scope (store listing, release, design, privacy and terms drafts, guardian consent with a new text version).
- School year as data: `profiles.school_year` and `subjects.school_year`; a kid sees the subjects of their own year only, enforced by RLS and `can_access_lesson()`; parents, teachers, editors and admins are not limited. `create-kid` takes the year, `update-kid` changes it; the parent's add and edit screens, the web subject form and the demo seed (Year 7). pgTAP, Deno and screen tests; ADR 0033.
- Wording in both `strings.ts` and the store listing for Cambridge mathematics from Year 7 to Year 12. (Replaced in W40: user-facing text names no curriculum.)

Done when: CI is green and pgTAP proves a Year 7 kid cannot read Year 8 content.

## W35 Logic fixes

Wave 10. Depends on: W32. Build: results refresh after a submit, removed exam questions left out of marking, completable lessons in the progress views, keys of questions shared with an unfinished exam withheld in reviews, fraction marking, a double submit counted once. ADR 0029. Done when: CI is green (#40).

## W36 Capacity

Wave 10. Depends on: W35. Build: exam submits that survive load, video coverage and a 30-second heartbeat; the functions' guard in one SQL call (`guard_call()`), retention jobs, the weekly report in batches, the kid's address forwarded to Auth, a load-test kit. ADRs 0031 and 0032. Done when: CI is green (#42, #43).

## W37 Architecture

Wave 10. Depends on: W36. Build: one place per rule (exam defaults from settings), the `functions:deploy` script, the schema snapshot, infrastructure in `src/lib`, data-access modules known to lint, a gallery per feature. ADRs 0040, 0041, 0042, 0043. Done when: CI is green (#49, #51).

## W38 Consent record, kid name and family limit

Wave 10. Depends on: W33, W34. Build: `consent_texts` keeps every published guardian text; a kid cannot rename themselves; the family limit holds under concurrent `create-kid` calls. ADR 0033 (consent texts). Done when: CI is green (#44).

## W39 Auth forwarding key

Wave 10. Depends on: W36. Build: the functions read the key for IP forwarding from `AUTH_FORWARDING_KEY`, falling back to the platform's `SUPABASE_SECRET_KEYS`. Done when: CI is green (#53).

## W40 Closing pass

Wave 10. Depends on: W33 to W39. Build: no curriculum names in anything users or stores see, with a CI guard (owner's decision, 13 Dec); the phone's attachments slot (ADR 0043); a version on the caption list so caption edits and Mux events cannot overwrite each other; an exam cannot go live with a question whose key a review may have shown; a kid moved between years gets their work back (ADR 0045); one staff client on the web; this status page and the test-environment guide brought up to date.

Content work for Year 8 ran in its own numbering (lessons 1.1 to 1.4 and the lesson videos, pull requests #45 to #48, #52 and #55); it is listed in docs/STATUS.md.

## W242 to W247 Family accounts and Pro per kid

Decided by the owner on 26 December 2026; ADR 0127. W242: the record, up to 10 kids per parent, no free week. W243: kids an admin adds to their own account or under a parent, and parents invited by an admin. W244: an admin makes a kid Pro. W247 (after W244): an admin disables an account. W245: free lessons and the access rules. W246: seats and the choice of kids on the website, up to the payment provider. Each depends on the one before.

## W320 Withdrawn content

Decided by the owner on 26 December 2026: only what the books teach is shown. Build: a `withdrawn` marker in a pack or a unit test, carried out by the publishing runs on both projects; ADR 0129. Done when: CI is green.

## W260 Labs for Learner 8 chapter 15

Asked by the owner on 26 December 2026; ADR 0133. Build: one lab for each of the chapter's lessons, in the world of its video, from guided steps to free play, with the story part of the lab kit. First the area of a parallelogram, then the others in the same pattern. Done when: each lab has its maths test and its touch test, CI is green and the lab is published.

## W280 Learner 8 chapter 14 from the book

Questions, notes and the chapter exam of chapter 14 written again from the book's section: what the book does not teach is out, its missing kinds are in, reflections and rotations are two lessons each. Videos, labs and questions with a figure follow in later items.

## Held until after launch

Video DRM, written answers marked by teachers, and more subjects.

## W300 Learner 8 chapter 13, Probability, from the book

Text content matched to the book's chapter: question kinds and methods the book does not use are out, the missing kinds are in, quizzes show 10 or 11 questions a try, and "Equally likely outcomes" is split so that lists and tree diagrams are a lesson of their own (L8-13.1c). Videos and labs follow, one work item a lesson.

## W410 Learner 8 chapter 16 completed from the book

Asked by the owner on 27 December 2026: one chapter at a time, finished completely. Every lesson of the chapter gets its notes, quiz, video and lab from the book's section; a section with two ideas becomes two lessons (counted and measured data first). What the book does not teach leaves the chapter. Done when: every lesson has its four parts, the chapter exam covers them and CI is green.

## W425 security.txt and robots.txt on the website

Asked by the owner on 27 December 2026 after an outside look at ig-skool.com: `/.well-known/security.txt` (RFC 9116) names where to report a flaw and points to `SECURITY.md`; `/robots.txt` lets a search engine read the four public pages while the web is open to parents and nothing else. Both are served by name without the proxy. Done when: both answer 200 as plain text, every other path under `/.well-known/` still goes through the guard, and CI is green.

## W426 Lock in the admin-RPC guards with an abuse test

Asked by the owner on 27 December 2026 after the production security review of the 42 SECURITY DEFINER functions the Supabase linter (0029) flags. Finding: it is by design and cannot be tightened safely. `anon` can call none of them (130_security_pass); the sensitive `admin_*` ones guard themselves with `require_admin()`/`is_admin()` and refuse a non-admin; and the helpers run with the caller's rights (SECURITY INVOKER) or inside invoker functions, so revoking the `authenticated` execute grant breaks the admin panel and many flows (CI confirmed across six test files). So no grant change is made. A new abuse test (`131_admin_rpc_guards`) proves the admin RPCs refuse a signed-in editor and parent and serve an admin, so a future change that drops a guard fails CI. Done when CI is green.

## W430 The robot check runs on demand and out of sight

Asked by the owner on 30 December 2026: sign-in freezes because of Cloudflare, and people should not have to tick a box. The check loads when a form is sent, shows only when Cloudflare asks for a tap, and never leaves a button busy for good (docs/adr/0150). Done when: both apps do so on every form that needs a pass, the server still refuses a request without one, and CI is green.

## W431 A lesson's video starts by itself, and faster

Asked by the owner on 30 December 2026: a tap on a lesson starts its video, with no second tap and a short wait (docs/adr/0151). Done when: the first stream plays once ready, never behind another screen; the token is asked for beside the lesson; CI is green.

## W433 A lighter app

Asked by the owner on 30 December 2026: the app is slow. The bundled labs and the PDF viewer are packed and unpacked when opened, and only the icons in use are loaded (docs/adr/0152). Done when: the phone's code is well under half of its 28 MB, every lab opens as before, the native fingerprint is unchanged and CI is green.

## W434 The app opens faster

Asked by the owner on 30 December 2026: opening the app is slow. The lesson list is one request (`kid_outline`), the checks at the start run together, and the last list shows while the fresh one loads (docs/adr/0153). Done when: the list is the same for every kind of caller as before, no session enters that did not before, and CI is green.

Asked by the owner on 30 December 2026: the app is slow. The bundled labs and the PDF viewer are packed and unpacked when opened, and only the icons in use are loaded (docs/adr/0154). Done when: the phone's code is well under half of its 28 MB, every lab opens as before, the native fingerprint is unchanged and CI is green.

## W432 A new logo for the app and the website

Asked by the owner on 30 December 2026: the new logo, a gold integral sign with a pearl in orbit, replaces the arc as the mark of the app and the website (docs/adr/0152). Done when: the app icon (light, dark, tinted, Android), the splash, the mark beside the name in both apps, the front page, the favicon and the Google Play pictures show it; the arc is left for progress; CI is green.

## W435 Version 1.1.0

Asked by the owner on 30 December 2026: a new build for the stores. Version 1.0.0 is live, so the next one is 1.1.0; its "What's new" text is in docs/store/listing.md. Done when: the iPhone build is on TestFlight and the Android bundle is made.

## W436 Quicker sign-in

Asked by the owner on 30 December 2026: sign-in still loads for a long time in 1.1.0. The early robot check is kept when a person turns to "Parent", its page is light, the calls after the password go together and the website runs in Frankfurt (docs/adr/0155). Done when: a parent's press uses the pass fetched as the screen opened, the page sends the same messages as before, and CI is green.

## W450 Practise my mistakes

Asked by the owner on 30 December 2026: a short round of the questions a kid got wrong (docs/adr/0160). Done when: a kid can put a missed quiz question right without taking the quiz again, no grade changes, no key of another question can be read, and CI is green.

## W451 Find a lesson

Asked by the owner on 30 December 2026: type a topic and go straight to the lesson (docs/adr/0161). Done when: a word of a title or a chapter finds the lesson while typing, also offline, and CI is green.

## W452 Saved lessons

Asked by the owner on 30 December 2026: mark a lesson to revise before an exam (docs/adr/0162). Done when: the bookmark is on every lesson, the list is on the kid's home and follows the kid to another phone, nobody else reads it, and CI is green.

## W453 A weekly goal

Asked by the owner on 30 December 2026: a reason to come back each week (docs/adr/0163). Done when: the kid's home shows the week's lessons against the kid's own goal and the weeks in a row, the kid can change the goal, and CI is green.

## W454 A study reminder

Asked by the owner on 30 December 2026: a gentle notification at a time the parent chooses (docs/adr/0164). Done when: a parent sets days and a time for their own kid, the kid's phone reminds without a connection, a tap opens the lessons, and CI is green.

## W455 Where a child needs help

Asked by the owner on 30 December 2026: a parent sees the weak topics and goes to the right lesson (docs/adr/0165). Done when: the child's page names the lessons with the most open mistakes and opens their chapter, and CI is green.

## W456 A dark theme

Asked by the owner on 30 December 2026: a dark look for studying at night (docs/adr/0166). Done when: Light and Dark are in the settings of every role, both themes keep AA contrast, no new build is needed, and CI is green.

## W457 A rating request for parents

Asked by the owner on 30 December 2026: ask for a store rating after a good exam result, parents only (docs/adr/0167). Done when: the system's sheet is asked for as a parent leaves a good result, seldom, never for a kid, and CI is green. It needs a new build.

## W470 Master My Mistakes stands out, and every word right

Asked by the owner on 30 December 2026: highlight the round of missed questions in its own colour, link each question to its lesson, and correct every word in the app (docs/adr/0168). Done when: the card is on the kid's home in both themes, a question opens its lesson and the round waits, the texts of the apps, emails, legal pages and lessons were checked, and CI is green.

## W471 System beside Light and Dark

Asked by the owner on 31 December 2026: the app may follow the phone's own look (docs/adr/0169). Done when: System is in the settings of every role, a change of the phone never interrupts an exam, a video or a form, and CI is green. It needs a new build.

## W480 A daily streak

Asked by the owner on 31 December 2026 (docs/adr/0170). Done when: a kid sees the days in a row on the home and on its own screen, two missed days a week keep it, a parent sees it on the child's page, and CI is green.

## W481 Points and a gift from the parent

Asked by the owner on 31 December 2026 (docs/adr/0171). Done when: study earns points on the server, a parent promises, changes, takes back and gives a gift, is told when it is reached, the kid sees the points and the way to the gift, and CI is green.

## W482 A daily challenge

Asked by the owner on 31 December 2026 (docs/adr/0172). Done when: five questions of finished lessons are asked once a day, each is marked once with its solution and the way to its lesson, finishing them earns points and a day of the streak, and CI is green.

## W483 Help before the answer

Asked by the owner on 31 December 2026 (docs/adr/0173). Done when: a kid can ask for a hint, the method and the answer in quizzes, Master My Mistakes and the daily challenge, never in an exam, no help holds the answer in any question of the lessons, and CI is green.

## W484 A timetable to a school exam

Asked by the owner on 31 December 2026 (docs/adr/0174). Done when: a kid sets an exam's day and book, sees the days left and the lessons of today, a parent sees the countdown, the home shows streak, points and week in one strip, and CI is green.

## W485 Badges and certificates

Asked by the owner on 31 December 2026 (docs/adr/0175). Done when: a kid sees earned and next badges, a parent shares the certificate of a finished chapter as a picture, a kid only looks at it, and CI is green. It needs a new build.

## W486 A placement test

Asked by the owner on 31 December 2026 (docs/adr/0176). Done when: a kid answers one question of each chapter of a book, sees which chapters to begin with, can stop and go on, and CI is green.

## W490 The chapter lab is always there

Asked by the owner on 31 December 2026 (docs/adr/0177). Done when: every chapter with a lab is shown with its chapter lab, its unfinished lessons and its exam stay hidden, and CI is green.

## W491 A question that needed a hint

Asked by the owner on 31 December 2026 (docs/adr/0178). Done when: a quiz question right only after a hint waits in Master My Mistakes, only a right answer without a hint takes it off, the kid is told, grades stay, and CI is green.

## W495 Rewards for a streak

Asked by the owner on 31 December 2026 (docs/adr/0179). Done when: a streak pays points at its milestones on top of the daily limit, each has a named badge, the streak screen shows the next reward, the points count towards the gift, and CI is green.

## W496 A gift for a streak

Asked by the owner on 31 December 2026 (docs/adr/0181). Done when: a parent promises, changes, takes back and gives a gift for days in a row, the kid sees the way to it on the streak screen, the parent is told when it is reached, the gift for points is untouched, and CI is green.

## W497 Every chapter and lesson listed

Asked by the owner on 31 December 2026 (docs/adr/0182). Done when: kids and parents see every chapter and lesson, unfinished ones say "Coming Soon" and stay closed, every chapter shows its chapter lab and chapter exam in two colours, and CI is green.

## W516 Learner 9, chapter by chapter: every lesson a lab

The owner put Learner 9 before Learner 8 on 31 December 2026. Chapters 1, 2, 3, 5, 6, 8, 10 and 11, one pull request each, in this order. Done when: every lesson of Learner 9 has a plain lab with the kinds of question of both books of its year, played by touch, and CI is green.

## W514 Learner 8 chapter 3: three new labs

The owner asked on 31 December 2026 to go on with the labs. Done when: every lesson of Learner 8 chapter 3 (Place value and rounding) has a plain lab with the kinds of question of both books of its year, played by touch, and CI is green.

## W523 Level 8, chapter by chapter: every lesson a lab

The owner asked on 1 January 2027 to complete Level 8. Chapters 5, 6, 7, 8, 9, 10 and 14, in this order, whole chapters only. Done when: every lesson of Level 8 that is not a recap has a plain lab planned from our own topic list, reviewed for originality, played by touch, and CI is green.

## W522 Labs: the right option stands in different places

In some older labs the right option of a choice question was nearly always the first one, so a kid could guess it. The owner asked on 1 January 2027 to fix it. Done when: the choices of Level 9 chapter 7 and Level 8 chapters 12, 13 and 15 are spread evenly, no lab keeps all its right options at one place (`checkLab` refuses it), and CI is green.

## W516 Exam reports

Asked by the owner on 31 December 2026 (docs/adr/0186). Done when: a finished exam has a report with the grade, the mistakes, the questions and the correct answers; the kid and the parent find every report again; nothing can be saved or printed; a training exam gives 50 minutes; and CI is green.

## W510 Year 8 Final Exam Training

Asked by the owner on 31 December 2026 (docs/adr/0183). Done when: the important chapters and lessons are marked, 26 training exams are open to every kid, each question of a finished attempt leads to its lesson, the chapter exams are unchanged, and CI is green.

## W437 A plain lab for the area of a parallelogram

Asked by the owner on 30 December 2026: lesson labs should look and teach like the recap labs (docs/adr/0156). Done when: the lab of L8-15.2a is replaced, its number test and its touch test pass, CI is green and the update is out.

## W438 Plain labs, chapter by chapter

Asked by the owner on 30 December 2026: remake the lab of every lesson but the recaps, from Learner 8 chapter 1 to Learner 9 chapter 15, and make the missing ones. One pull request a chapter. Done when: every lesson has a plain lab that covers its workbook exercise.

Order changed by the owner on 30 December 2026: Learner 8 chapter 16 (W439) and chapter 15 (W440) come after chapter 1, because their lessons already have videos. Then Learner 8 chapters 12 (W441) and 13, and Learner 9 chapters 7 (W462) and 15 (W463), for the same reason. After them come the chapters with a last old lab, each chapter whole (owner, 31 December 2026): Learner 8 chapters 2 (W464) and 4 (W465). Then, asked by the owner on 31 December 2026, Learner 9 chapters 9 (W466) and 12 (W467), and after them Learner 9 chapters 13 (W468) and 14 (W469). That was the last chapter with an old lab; the chapters without labs come next, when the owner asks for them. The chapter lab stays the list of the lesson labs (owner, 30 December 2026). How: [`docs/LAB_GUIDE.md`](LAB_GUIDE.md), written for every agent (W461, asked by the owner on 30 December 2026: any agent makes the same labs with the same quality, from the same books). What is done: `node tooling/labs/make/progress.mjs`.

## W460 The chapter lab holds every lab

Asked by the owner on 30 December 2026: in the chapter lab each title is written once, and every lab of the chapter is there, also when its lesson is still hidden (docs/adr/0157). Done when: the list is live, the lessons themselves stay hidden, and CI is green.

## W513 Production deploys from a private repository

On 31 December 2026 the repository became private and the first production deploy stopped: its job had no permission to read the runs of GitHub, which a public repository gives to everyone. Done when: the two deploy jobs have `actions: read`, a test asks it of every job that reads the runs, and a production deploy is green.

## W493 Ready for a private repository

Asked by the owner on 31 December 2026: the repository becomes private in the near future, and everything must go on working (docs/adr/0180). Done when: every check passes in a private repository as in a public one, a code scan runs in both, and `docs/SETUP.md` says what the owner does before the switch.

## W496, W498 and W499 The most important chapters: perfect labs

Asked by the owner on 31 December 2026: "This is the list of most important topics. Learner 8: chapters 13, 11, 15, 2. Learner 9: 4, 13, 15. Make sure all these chapters are perfect in Lab." The owner gave all four books: both learner's books and both workbooks (outside this repository, as always). W496: Learner 8 chapter 11, 11 new labs. W498: Learner 9 chapter 4, 6 new labs. W499: the five chapters that have labs already, read again question by question against both books of their year. Done when: every type of question of both books that a phone can ask is in a lab, every view was looked at, and the labs are live.

## W511 Level instead of Learner

Asked by the owner on 31 December 2026: the books are called Level 7, Level 8 and Level 9 (docs/adr/0184). Done when: no screen, lab or store text says "Learner 8", the database is renamed with it, and CI is green.

## W512 The rules for original content agree

Asked by the owner on 31 December 2026: change the documents only, no lab and no question. New content is planned from our own topic list (docs/adr/0185). Done when: no rule tells an agent to plan from a book, the record of the existing labs is kept, and CI is green.

## W515 The live app on an Android phone

Asked by the owner on 31 December 2026: an Android app to install from a link that uses the live server, not the test server. Done when: "App build" makes the live app as an APK (docs/adr/0064, point 8), CI is green, and the owner has the link.

## W522 The store texts and pictures for version 1.1.0

Asked by the owner on 1 January 2027: publish the newest build on the App Store. Done when: the pictures say "Level" and show the lab at its full size, the texts match what is live, and build 13 is on TestFlight.

## W553 Levels 8 and 9: the gaps in notes, quizzes and chapter exams

Asked by the owner on 1 January 2027, before more labs of Level 7. Every lesson of Levels 8 and 9 gets its notes card and three common mistakes (68 had none), and the topics of the books that only the labs taught get quiz questions and exam questions (25 kinds). Done when: no lesson of the two levels is without notes, each topic is in notes, quiz and exam, no old question is lost, and CI is green. ADR 0194. The videos stay as they are.

## W552 Level 7 chapter 3: all labs

The next chapter after W551: a lesson lab for both lessons of chapter 3 (place value and rounding). Done when: both lessons have their lab, every goal of sections 3.1 and 3.2 is in one of them, and CI is green. Next: chapters 4 to 16.

## W551 Level 7 chapter 2: all labs

Asked by the owner on 1 January 2027: the labs of Level 7, whole chapters, in book order. Build: a lesson lab for each of the seven lessons of chapter 2 (expressions, formulae and equations); docs/adr/0190. The lessons stay coming soon until their video, notes and quiz exist. Done when: every lesson of the chapter has its lab, every goal of sections 2.1 to 2.6 is in one of them, and CI is green. Next: chapters 3 to 16.

## W550 The parts of the books that no lab had

Part of what the owner asked on 1 January 2027 (docs/adr/0190): a check of every section of the learner's books of Levels 8 and 9, goal by goal, found small parts that no lab practised. Done when: each of these parts has a question in its lab and CI is green. Still to write: notes and quiz questions of the parts that only a lab has, and a lesson of its own for the straight-line graphs from real life of Level 9 (10.4), which today stand in the labs of 10.4 and in the recap placed there. It must arrive with its video, notes, quiz and lab together, because an unfinished lesson hides the exam of its chapter.

## W548 Nothing in the books is missing: the labs

Asked by the owner on 1 January 2027: every topic of the learner's books of Levels 7, 8 and 9 has a place in our lessons and labs; what is missing is added, and teaching more is fine (docs/adr/0190). Order: the labs made from topic names first (Level 9 chapters 6, 8, 10 and 11, Level 8 chapters 5 to 10 and 14), then every other chapter goal by goal. Done when: every goal of every section is taught in a lesson and practised in a lab, and CI is green.

## W552 Each exam attempt opens its own solutions

Decided by the owner on 1 January 2027: no attempt at an exam repeats a question, so the correct answers and worked solutions of each attempt open when it is handed in; the training exams stay at 2 attempts (docs/adr/0193). Done when: the kid and the parent see them after the first attempt, an exam that could repeat a question still hides them, tests cover both, and CI is green.

## W549 Four attempts at a chapter exam, and exam mistakes to review

Asked by the owner on 1 January 2027: 4 attempts at each exam with the grade of each kept, and every question a kid could not solve joins the questions to review again (docs/adr/0192). Done when: every chapter exam has 4 attempts that share no question, the exam's first page lists the grade of each attempt, a question missed in a handed-in exam is in Master My Mistakes, tests cover who sees what and when, and CI is green.

## W563 Pictures for the shape questions of the other Level 9 chapters

Approved as W561. 78 questions of Chapters 2, 4, 5, 7, 8 and 15: lengths with letters, angles on a line and round a point, circles, frequency polygons and lines of best fit. The back-to-back stem-and-leaf diagrams keep their rows in the text: there is no drawing of that kind yet. Questions that ask for the type of a correlation, a formula or a number of sides stay without a picture: it would be the answer. Done when: as in W556.

## W540 The question bank in the chapter exams

Asked by the owner on 1 January 2027: each chapter exam holds every question of the bank (docs/adr/0183) that belongs to its chapter, next to the questions it has, which stay; a chapter without an exam gets one. The same day: every chapter exam has the same time, the same number of questions and the same marks, weighted by the marks in the twenty papers. Done when: every bank question is in its chapter's exam, all 31 exams of Levels 8 and 9 have 24 questions, 40 marks, 45 minutes and 2 attempts, every attempt asks about every lesson of the chapter, no old question is changed or removed, and CI is green (docs/adr/0188).

## W543 An exam asks first what the kid has not met

From the review of 1 January 2027, started by the owner the same day: chapter and training exams share their questions with the quizzes, which show the answers. Done when: a new exam attempt draws in each slot a question the kid met in no quiz, other exam, daily challenge or placement test, as long as there is one (docs/adr/0191), with tests in the shared package, the function and the database, and CI is green.

## W562 Pictures for the shape questions of Level 9 Chapter 14

Approved as W561. 188 questions on prisms, cylinders, pyramids and cuboids. A pyramid is shown as its net, where both lengths of the question can be seen. Questions on what a solid is, on counting its faces or planes of symmetry, and on letters as solids stay without a picture: it would be the answer. Done when: as in W556.

## W544 Questions that stand in exams only, for seventeen chapters

Approved by the owner on 1 January 2027, after W543: new number sets that no quiz holds, for the kids who repeat the quizzes, starting with the chapters that are complete. Here: Level 8 Chapters 12 to 16 and Level 9 Chapters 1 to 4, 7 and 9 to 15. Done when: every slot of these exams has two questions that no quiz holds, no exam holds more than 200 questions, no old question has changed, each answer is worked out by its template and has been read, the pictures have been looked at, and CI is green.

## W551 Questions that stand in exams only, for the other chapters

Approved by the owner on 1 January 2027 for all the chapters that were left after W544: Level 8 Chapters 1 to 11 and Level 9 Chapters 5, 6 and 8. Done when: every slot of these exams has two questions that no quiz holds, except where the limit of 200 questions per exam leaves room for fewer (Level 8 Chapters 5 and 11, Level 9 Chapter 5), no old question has changed, each answer has been read, the pictures have been looked at, and CI is green.

## W565 Master My Mistakes, chapter by chapter

Asked by the owner on 2 January 2027. The page says what it is, then offers every mistake at once or one chapter; the parent sees the same list for a child. Done when: a round can be drawn for one chapter, nobody reads another family's list, both pages are in the gallery with a checked screenshot, and CI is green. ADR 0195.

## W561 Pictures for the shape questions of Level 9 Chapter 13

Approved by the owner on 1 January 2027 ("we need to start on level 9 questions pictures"). 229 questions: journeys and positions from bearings, points on a line segment, combined transformations and enlargements, among them three templates of the question bank (also in six training exams). A journey is shown as a sketch that is not to scale; an image, a centre or a point asked for is never shown. Also three bearings over 270 degrees of Level 8 Chapter 14, left out in W559: the note "Not drawn to scale" now keeps clear of the lowest angle. Done when: as in W556.

## W554 Questions of their own for the training exams

Approved by the owner on 1 January 2027, after W551: every slot of the 26 training exams gets a third question that no lesson quiz holds. Done when: every slot has one, no old question has changed, each answer has been read, the pictures have been looked at, a test holds the exams to it, and CI is green (docs/adr/0191).

## W578 Exam answers saved while the exam runs

Chosen by the owner on 2 January 2027 after the app review: an exam whose time ran out with the phone put away was lost. Done when: the phone saves the answers during the exam, the server hands in what was saved in time, late answers still do not count, no client reads the saved answers, and CI is green. ADR 0204.

## W574 Start in the kid's own year

Chosen by the owner on 2 January 2027 after the app review: the Start card and the placement test led every new kid to Level 7. Done when: both begin with the kid's own year, the test says how many questions it has, a book with fewer than 5 chapters ready is not offered, and CI is green. ADR 0203.

## W577 Lessons open without their video

Chosen by the owner on 2 January 2027 after the app review: 186 lessons had notes, a quiz and a lab and were closed only for their video. Done when: such a lesson opens with "Lesson video coming soon", a lesson without notes, a quiz or a lab stays "Coming Soon", the panel gives no missing video as a reason, and CI is green. ADR 0202.

## W573 The ideas that the lessons of Levels 8 and 9 left out

Asked by the owner on 2 January 2027, after all old lessons were compared with the topic list and with what exams ask. 22 lessons get the missing idea in their notes, 91 quiz questions of our own (`tooling/quiz-bank/bank/lesson-gaps.mjs`) ask about them, eight labs get the missing words or a question, and each README says what the video of the lesson must also teach. Done when: every check passes, a Fable review is answered, and CI is green.

## W570 The tour shows until the checkbox is ticked

Asked by the owner on 2 January 2027. Done when: a tour comes back at each opening of the app, also after its last step, until the checkbox is ticked, and CI is green. ADR 0201.

## W560 Pictures for the shape questions of the other Level 8 chapters

Approved as W557. 37 questions of Chapters 1, 2, 4, 9 and 11: number pyramids, rectangles and angles with letters, number lines, a matchstick pattern, straight lines and real-life graphs. The other chapters have no question about a shape without a picture, or only ones where it would be the answer. Three questions that compare two graphs stay without one: the names of the lines would lie on each other. Done when: as in W556.

## W566 A first-time tour for kids and parents

Asked by the owner on 2 January 2027. Steps that light up the real buttons and say what they do, with Skip and "Don't show this again", and a way to see it again. Done when: both roles get it once, it never covers the place it explains, a screen reader can follow it, the steps are in the gallery with checked screenshots, and CI is green. ADR 0196.

## W555 Pictures for the bank's shape questions

From the review of 1 January 2027: questions of the bank name a shape and have no picture (the owner's rule of 28 December 2026). Here: 14 templates get one, in every quiz and exam that asks them; `tooling/exam-bank/pictures.mjs` says which templates have none on purpose, and why. Done when: 190 questions have their picture and have changed in nothing else, no quiz or exam has changed its slots, every picture has been looked at, and CI is green.

## W569 Finish the lab, and a maths keypad that comes and goes

Agreed with the owner on 2 January 2027. Done when: what a kid finishes in a lab is kept and pays once, the lesson, the quiz and a weak result lead to the lab, the parent sees the labs of a chapter, the keypad opens and closes at the kid's wish, and CI is green. ADR 0199, 0200.

## W559 Pictures for the shape questions of Level 8 Chapter 14

Approved as W557. 212 questions on bearings, midpoints, translations, reflections, rotations and enlargements, among them one template of the question bank (reflection in a vertical line). Each shows what the question gives, never the image or the point asked for. Questions on rules, wording and method stay without a picture, and five whose labels would lie on each other. Done when: as in W556.

## W556 Pictures for the shape questions of Level 8 Chapter 15

Approved by the owner on 1 January 2027, chapter by chapter where a picture helps and does not show the answer. Here: 185 questions of area, volume and surface area. 27 stay without one: the picture would be the answer (how many faces, which net), the question is about a formula or a unit, or the picture was too crowded to read. Done when: each picture has the numbers of its question and has been looked at, nothing else in a question has changed, and CI is green.

## W567 The Files tab only where there is a file

Agreed with the owner on 2 January 2027. Done when: a lesson without a file or a link has no Files tab on the phone, one with a file has it, and CI is green. ADR 0197.

## W557 Pictures for the shape questions of Level 8 Chapter 5

Approved by the owner on 1 January 2027 ("do same for all level 8"). 36 questions of the lesson quizzes get a picture, and 24 of the chapter exam. The pictures of questions made from a template come from `tooling/quiz-bank/pictures.mjs`, which reads the numbers from the question itself. Questions on the steps or the tools of a construction stay without one: the picture would be the answer or would only decorate. Done when: as in W556.

## W568 The Lab tab before the Quiz tab

Asked by the owner on 2 January 2027. Done when: every lesson on the phone and the panel's preview lists Notes, Common mistakes, Lab, Quiz, Files, and CI is green. ADR 0198.

## W558 Pictures for the shape questions of Level 8 Chapter 8

Approved as W557. 68 questions on quadrilaterals, circles, parts of circles and elevations, 60 in the lesson quizzes and 8 in the chapter exam. Questions on names, counting sides and faces, lines of symmetry, nets and views stay without a picture: it would be the answer. Done when: as in W556.

## W564 The questions of Level 9 Chapter 13 that waited for a picture

Approved by the owner on 2 January 2027. The 12 questions tagged `needs figure` get their picture and a place in the quiz of their lesson, next to alternatives of the same marks. A phone shows no true centimetres, so the three that needed a ruler give the real distances and ask for a scale drawing on paper, like their neighbours. The two bearings measured on the map stay a measuring task (the picture is to scale) and accept an answer up to 5 degrees out. Done when: no question carries the tag, the pictures have been looked at, and CI is green.

## W524 The question bank in the lesson quizzes

Asked by the owner on 1 January 2027: the questions of the bank (docs/adr/0183) join the quiz of the lesson they teach, a lesson without a quiz gets one, no old quiz question is removed or replaced, and each try shows 10 questions that change (docs/adr/0187). The same day he asked for new questions for the 121 lessons that still had fewer than 20. Done when: every question of the bank is in its lesson's quiz, every Year 8 lesson that is not withdrawn has 20 questions or more and shows 10, the old questions are unchanged, and CI is green.

## W528 A mistake in an exam report opens its own question

Reported by the owner on 1 January 2027: in a parent's report of an exam, "Question 7" under "Mistakes to learn from" opened question 6, the first of its page; a mistake of the first page did not move at all. Done when: a tapped mistake is at the top of the screen and stays there while the maths above it is drawn, for parents and kids, with a test, and CI is green.
## W529 "Share code" gives the code alone

Asked by the owner on 1 January 2027: "Share code" and then Copy put a whole sentence on the clipboard. Done when: the parent's share holds the 8 digits only, with a test, and CI is green.

## W530 The countdown of a sign-in code

Asked by the owner on 1 January 2027: after making a code the parent sees a 10-minute countdown; when the child signs in the parent is told and the countdown ends; when the time is over a warning says that the code no longer works and a new one is needed. The code screen and the child's page share one code (`useKidCode`, in memory only) and ask every 4 seconds, while it is live, whether the child has a newer sign-in (`kid_sessions`, readable by the parent). Done when: the three endings have tests, the screens are in the gallery, and CI is green.

## W572 The Important labels follow the papers of both levels

Chosen by the owner on 2 January 2027, after the labels were checked against the papers he gave: Level 8 chapter 15 and the lessons of Level 8 1.1 and 15.3 and of Level 9 4.3 and 15.4 are marked important (docs/adr/0183). Done when: the app shows the labels, no label is lost, the marks of the exams are unchanged, and CI is green.
