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
- RLS policies for every table as the rules describe.
- `seed.sql` for local use: subject Mathematics, one section, three lessons, a quiz and an exam with invented questions of the three types, and one demo user per role.
- Generated database types in `packages/shared`, with a script to regenerate them.
- pgTAP tests per role: a kid cannot read another kid's rows, a parent sees only their kids, a teacher only their classes, nobody but editors and admins reads `question_keys`, anonymous reads nothing.

Done when: the `db` job resets the database and passes the pgTAP tests.

## W03 Accounts API

Wave 3. Depends on: W02.

Build:
- Edge Functions `create-kid`, `update-kid` (name, password reset), `delete-kid`, `delete-family`, `invite-teacher`, `set-role`, `register-session`.
- Shared function helpers: auth guard by role, zod validation, the JSON error shape, a simple rate limit, audit log writes.
- Auth configuration in `supabase/config.toml`: email confirmation for parents, Apple and Google providers read from environment variables.
- `create-kid` requires a consent record, enforces unique usernames and a password rule, and links the kid to the calling parent.
- `register-session` records the kid's device and invalidates the previous one.

Done when: Deno tests cover the happy paths, bad input, the wrong role and a parent touching another family's kid.

## W04 Phone app shell and sign-in

Wave 3. Depends on: W01. Uses the function names of W03; mock them in tests.

Build:
- Design tokens and a UI kit: Screen, Button, Input, Card, ListItem, ProgressRing, Badge, EmptyState, ErrorState, Toast, Skeleton.
- Navigation with route groups `(auth)`, `(kid)`, `(parent)`, `(teacher)` and a redirect by role.
- Screens: welcome, parent sign-up and sign-in (email, Apple, Google), email check notice, parent password reset, kid sign-in (username and password), teacher sign-in. Placeholder home per role.
- Supabase client with secure session storage, TanStack Query provider, global error boundary, `strings.ts`.
- Screenshots and recording blocked on every screen, with the iOS app-switcher blur.

Done when: logic and components are tested and the `mobile-bundle` job passes.

## W05 Web panel shell and sign-in

Wave 3. Depends on: W02.

Build:
- Supabase SSR auth, a sign-in page, and a set-password page for invited teachers.
- Route guards: admins and editors reach the admin area, teachers the teacher area, everyone else is refused.
- Layout with sidebar and header, and base components: DataTable, Form fields, Dialog, Toast, PageHeader, EmptyState.
- Placeholder pages for content, questions, people, classes and reports.

Done when: unit tests and a Playwright smoke flow (sign-in page, guarded redirect) pass, and `web-build` passes.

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
- Users by role with search; user detail; deactivate and reactivate; resend a teacher invite; reset a kid's password.
- Audit log viewer.
- Reports with charts and CSV export: active kids over 7 and 30 days, completion by lesson, average exam grade by lesson, questions most often answered wrong.

Done when: tests pass.

## W20 Security pass

Wave 7. Depends on: all of waves 1 to 6.

Build:
- One device per kid, end to end: the older device is signed out.
- Rate limits on account functions. Review of token lifetimes, storage policies and input validation.
- A test that fails when a table has no RLS policy.
- `pnpm audit` and the secrets scan clean. Security headers on the web panel.
- Account deletion verified end to end. `docs/DATA_MAP.md`: what personal data is stored, where and why.

Done when: the new tests pass and findings are fixed or listed.

## W21 Quality and monitoring

Wave 7. Depends on: all of waves 1 to 6.

Build:
- Sentry in the phone app, the web panel and the functions, off when `SENTRY_DSN` is empty. Expo Observe in the phone app.
- Accessibility pass and performance pass on long lists.
- Playwright flow for the admin: create a lesson, a question and a quiz. Maestro flow files for the phone app: sign in, watch, quiz, exam.
- Flaky tests fixed; a coverage report in CI.

Done when: CI is green with the new flows.

## W22 Release readiness

Wave 7. Depends on: all of waves 1 to 6.

Build:
- `app.config.ts` with the app name and bundle id from environment variables, icons and splash in the brand colours, `eas.json` with development, preview and production profiles and update channels.
- Privacy policy and terms pages on the web, marked as drafts for legal review, linked from the app.
- `docs/SETUP.md` complete: every account, key and setting, in order, with where each value goes.
- `docs/RELEASE.md`: store checklist, privacy answers, review notes and demo accounts.

Done when: CI is green and the two documents are complete.

## W23 Integration sweep

Wave 8. Depends on: everything above.

Build:
- Run every suite and the whole local stack; fix mismatches between the phone app, the web panel and the functions.
- Check each product rule in `CLAUDE.md` against the code and list any gap in `docs/STATUS.md`.
- A short walkthrough in `README.md`: start the stack, sign in as each demo role, follow a lesson to its grade.

Done when: CI is green and `docs/STATUS.md` shows every item merged or its gap.

## Held until after launch

Payment through RevenueCat, video DRM, written answers marked by teachers, and more subjects.
