# IG-Skool: rules for coding agents

IG-Skool (working name) is a learning app for maths in Egyptian IG schools, from Year 7 to Year 12. Launch starts with Years 7 to 9; the other years are added later as data. It offers lesson videos, notes, quizzes and exams, with progress and grades for every kid. One phone app (iPhone and Android) and one web panel share a Supabase backend. Everything is in English. The app is free at launch; payment is added later. Internal reference for content work only: the lessons are written against the Cambridge curriculum (Lower Secondary for Years 7 to 9, IGCSE for Years 10 and 11, AS and A Level for Year 12); this name is never shown to users (see Product rules).

Read this file first, then your work item in `docs/WORK_ITEMS.md`.
For any lesson, video, quiz, lab or exam work, read `docs/LESSON_RULES.md` before you start, and add any new lesson rule from the owner to that file the same day.
For a lab, follow `docs/LAB_GUIDE.md` from start to end; `docs/labs/WORKBOOK_MAP.md` says which pages of the owner's workbooks it comes from.

## How to work

- One work item = one branch `wNN-short-name` = one pull request into `main`.
- Start only when the items you depend on are merged. `git fetch`, then branch from the latest `origin/main`.
- CI runs on every push to any branch. Get it green on your own branch first (`gh run list --branch <branch>`), and open the pull request only at the end, after a rebase on `origin/main` and a green run on that head. The code scan (CodeQL) then runs on the pull request; merge when it passes. Never push to `main` directly, never force-push `main`, never skip or weaken a check to get green.
- GitHub's GraphQL API is closed in this workspace, so `gh pr ...` commands fail. Use REST instead:
  - open the pull request: `gh api repos/ahmedhisham1291/ig-skool/pulls -f title='...' -f head='<branch>' -f base='main' -f body='...'`
  - follow the checks: `gh run list --branch <branch>`, `gh run watch <run id>`, `gh run view <run id> --log-failed`, or `gh api repos/ahmedhisham1291/ig-skool/commits/<sha>/check-runs`
  - read a failed job or a code-scan finding: `gh api repos/ahmedhisham1291/ig-skool/actions/jobs/<job id>/logs`, `gh api repos/ahmedhisham1291/ig-skool/check-runs/<id>/annotations`
  - merge when green: `gh api -X PUT repos/ahmedhisham1291/ig-skool/pulls/<number>/merge -f merge_method=squash`
  - with a migration in the pull request, run the order check again right before the merge call, because main may have moved since CI: `git fetch --depth=50 origin +refs/heads/main:refs/remotes/origin/main && node tooling/migration-order/check.mjs`; rename the file and push again when it fails
  - leave the merged branch where it is: this workspace may not delete branches, and the owner removes them later
  - if the merge call answers 405 or 409, another item merged first: rebase on `origin/main`, wait for the checks and merge again
- The clone is shallow. Fetch with `git fetch --depth=50 origin main` and push with `git -c push.negotiate=true push -u origin <branch>`. If git answers HTTP 429, wait 5 seconds and try again; other agents share the connection.
- Docker does not run in this workspace, so the local Supabase stack is not available here. Write database and function tests so that they run in the CI `db` and `functions` jobs, and read the CI logs to fix them.
- Do not edit `docs/STATUS.md`: the coordinator updates it from your report. In your pull request, add anything a human must set up (accounts, keys, store settings) to `docs/SETUP.md`.
- Nobody is available to answer questions. When something is unclear, take the option closest to this file, note the choice in the pull request description, and continue.
- When you are blocked by something only a human can do (an account, a key, a real device), build everything up to that line behind an environment variable, test it with a mock, record it in `docs/SETUP.md`, and finish the item.
- This repository is public. Never commit secrets, keys, tokens or real personal data. Use `.env.example` files with empty values.
- Do not create accounts, projects or paid resources anywhere. Do not change repository settings.
- Check the current official docs of a library before you use it; versions move. Do not add a dependency for something small.
- WebFetch asks the owner for permission for a URL that did not come from a WebSearch result, and nobody is there to answer. Search with WebSearch first and fetch only result URLs, or read the package's own files in `node_modules`.
- Usage is limited. Work economically: read only the files you need, keep command output short with `tail` or `grep`, run the local checks before you push, and push in batches instead of one fix at a time.
- Invented values in tests and mock data must not look like keys or passwords (use a spaced phrase): the secrets scan reads every commit. A log line carries an event name and an error code, never a raw response or error object.
- Keep to the stack below. No third-party analytics or advertising SDKs: the users are children.
- Several agents work at the same time, each in its own git worktree. Change only what your item needs. In shared files (`strings.ts`, route lists, `docs/SETUP.md`) make small edits next to related lines, and never reorder or reformat them.

## Stack

- Node 22, pnpm workspaces, Turborepo, TypeScript strict everywhere, ESLint and Prettier.
- `apps/mobile`: Expo SDK 58, Expo Router, TanStack Query, Zustand, react-hook-form with zod, an in-house UI kit on StyleSheet with design tokens, expo-video, expo-screen-capture, expo-secure-store, expo-notifications, expo-updates, react-native-webview, react-native-svg. Jest with React Native Testing Library.
- `apps/web`: Next.js App Router, Tailwind CSS, shadcn/ui, TanStack Table, react-hook-form with zod, `@supabase/ssr`. Vitest for units, Playwright for flows.
- `supabase/`: SQL migrations, `seed.sql`, `functions/` (Deno, TypeScript), `tests/` (pgTAP). Local stack with the Supabase CLI, which needs Docker.
- `packages/shared`: generated database types, zod schemas, the marking engine and the lesson pack schema. Pure TypeScript that runs in Node, Deno and React Native. Vitest.
- Video: Mux with signed playback. Email: Resend. Push: Expo push service. Monitoring: Sentry and Expo Observe. Each is switched by environment variables: with a variable missing the feature is off and everything else still runs.
- Sign-in: Supabase Auth for the first step (password, Apple, Google). The second step is our own, in Edge Functions: a code on WhatsApp through Twilio Verify, or a code from an authenticator app (TOTP). Supabase's own MFA is switched off. Bot protection: Cloudflare Turnstile through Supabase Auth CAPTCHA.
- Fonts (Jost and Inter) and icons (Lucide) come from npm packages and are bundled; nothing loads from a CDN at run time.
- Maths: content holds LaTeX between `$...$`. The web renders it with KaTeX. The phone app renders it with KaTeX in a WebView from bundled assets, never from a CDN.

## Architecture rules

The aim: a feature can be added, changed or removed without touching the others, and a bug has one place to live.

- Feature folders. In both apps, code lives in `src/features/<feature>/` with `api/` (data access), `model/` (types, zod schemas, pure logic), `hooks/`, `components/` and `screens/`. Route files only compose screens. A feature shows the rest of the app one `index.ts`; nothing imports another feature's inner files. Removing a feature means deleting its folder, its routes and its lines in the registries.
- Layers point one way: routes, then features, then `src/ui` (the kit) and `src/lib` (Supabase client, query client, env, logger), then `packages/shared`. Nothing imports upwards, and `packages/shared` imports nothing from the apps. ESLint enforces this and CI fails on a violation.
- No Supabase or `fetch` calls in components or screens. Data access is typed functions in a feature's `api/`, built on the generated database types. Server state goes through TanStack Query with one query-key factory per feature; Zustand holds only small client state.
- The web panel is the exception to TanStack Query: it reads in server components through a feature's `api/queries.ts` and writes through server actions in `api/actions.ts` that answer an `ActionResult`; screens get data and actions as props (docs/adr/0041).
- A rule lives once: in `packages/shared` when it is logic (marking, password policy, schemas), in SQL when it is access (RLS, constraints). Screens never repeat it.
- Each Edge Function is a folder with a thin `index.ts` (guard, parse, call, respond), a pure `logic.ts` that the tests cover, and a `schema.ts`. Common code is in `functions/_shared`. Every outside service (Mux, Resend, Expo push, Twilio Verify, Sentry) sits behind a small interface with a real and a mock implementation, chosen by environment variables.
- Environment variables are read in one validated `env.ts` per app and one for the functions. A missing variable turns its feature off there, not in scattered checks.
- Feature switches are `app_settings` keys named `feature.<name>`, read through one typed helper. A feature that is off shows no entry point.
- One error shape end to end: a typed `AppError` with a `code`. User messages come from `strings.ts` by code; unknown errors go to the logger.
- Migrations are small and forward-only; a merged migration is never edited. A new migration's name must sort after every migration on `origin/main` when it is merged. A table change comes with its RLS policies and pgTAP tests in the same pull request.
- Keep files under about 300 lines and functions to one job. No `any`, no dead or commented-out code, no copy-paste between features: lift shared code to `src/lib`, `src/ui` or `packages/shared`.
- A choice that later readers will ask about gets a short record in `docs/adr/`.

## Product rules

- Only parents, kids and admins use the product (owner's decision, docs/adr/0124): `feature.teachers` is off, which hides teachers and classes everywhere and makes the server refuse new ones. Everything below about teachers holds only when it is on; no user text names teachers outside those screens.
- Roles: `parent`, `kid`, `teacher`, `editor`, `admin`. A parent owns the family account and creates the kid accounts. Teachers are invited by an admin and see only the kids in their classes. An editor manages content but not people.
- Kids have no password. A kid signs in by typing a one-time code that a parent makes for that child in the parent's account. `create-kid` makes the auth user with the internal address `kid-<32 random hex>@kids.igskool.invalid` (never derived from the username, which is not secret), which is never shown and never emailed, and with no password. A kid profile holds a username, a first name and a school year only; the username is the name shown over the video and in class lists.
- A kid account can be created only after the parent accepts the guardian consent text; the acceptance is stored in `consents` in the transaction that makes the account (`finish_new_kid()`, docs/adr/0130). An admin adds parents by invitation, kids to their own account, and kids under a parent who agreed (active at once, the consent row marked as recorded by the admin, the parent told), and may make a sign-in code for any kid (docs/adr/0130).
- Content tree: school year, subject, section, lesson. Every subject belongs to one school year (7 to 12), and a year's course is one or more subjects of that year, so what a year holds (for Year 9: the Year 9 course, a bridging course to Year 10, or both) is data, not code. A section names its book (`sections.book`, "Learner 8"); the apps head the content by book and show a section as a chapter ("Chapter 1: Integers"). A kid has one school year, chosen by the parent and changeable later, but every kid sees every published subject of every year (docs/adr/0112); the year no longer limits content. A lesson is a one-topic lesson (`kind = 'lesson'`: its own video, a short notes card, common mistakes, a quiz, maybe a lab) or a recap item (`kind = 'recap'`, title "Recap: ...": an older video over several lessons, listed after the last of them, `lesson_recap_covers`). A lesson of the map with nothing in it yet is published as coming soon (docs/adr/0117): it is listed, but it is not completable (`lessons.completable`), not counted and not announced. Kids and parents open complete lessons only (`feature.complete_lessons_only`, docs/adr/0137): a ready video, notes, a quiz (not for a recap item) and a lab; a chapter's exam opens once every lesson of the chapter is complete. Every chapter and every published lesson is listed all the same, an unfinished one as "Coming Soon" with its title only, and every chapter shows its chapter lab and its chapter exam, highlighted in two colours, "Coming Soon" while there is none (docs/adr/0182). The chapter lab lists every lab of a chapter, also the labs of lessons still hidden (docs/adr/0157). The top level of the content is books only, each book once; a section with no book or no published lesson is not shown (`booksOf()` in `packages/shared`, docs/adr/0118). Maths is the first subject; adding a subject or a year's course is data, not code.
- Quiz: unlimited tries, feedback and worked solution after each answer. A quiz or exam item may carry a `slot`: each attempt draws one question per slot and stores the draw (`attempts.question_ids`, docs/adr/0115). A one-topic lesson has no exam; a chapter has at most one, the section's end-of-unit test, and a chapter without enough questions yet has none (docs/adr/0112): time limit and maximum attempts set per exam (40 marks, 45 minutes and 2 attempts, or 30, 35 and 2 for a smaller chapter; none below 30 marks; the database refuses an attempt past the maximum, docs/adr/0070), solutions after the last attempt or a full-marks attempt; before that the kid sees the score and which answers were wrong.
- Training exams ("Year 8 Final Exam Training", docs/adr/0183): a book whose units hold an exam and no lessons, open without finishing any; no result of them is in a chapter grade. Each question of a review leads to the lesson that teaches it. They are made from `tooling/exam-bank/`.
- Marking: any answer equal to the key passes in every quiz and exam (`10x10x3.14` for 314), with two exceptions: the question asks for a form in words (`form` in the key) or a rounding, or the question itself shows the sum (docs/adr/0145, docs/LESSON_RULES.md "Quiz").
- Marking: a lesson that teaches the arithmetic itself (`lesson.skill` has `arithmetic`, docs/adr/0147) requires the final number; a sum passes only where arithmetic is a tool (area, volume, averages, substitution).
- Marking: the form asked for on a plain number (a fraction, a mixed number, a decimal, simplest form) is enforced in the lessons that teach that form (`number_form`, `written_as` in the key); elsewhere a right value in another form passes.
- Marking: an equal amount in another unit of the same kind passes (45 mg for 0.045 g), except where the question names the unit of the answer (`unit_asked` in the key, docs/adr/0148).
- A one-topic lesson is completed when its video, if it has a ready one, is watched to 90% and its quiz, if it has a published one, is submitted once. The lesson grade is the best quiz percentage; the chapter grade is the best chapter exam percentage. A recap item is never required and never counted.
- A chapter's exam is locked for a kid until every completable lesson shown in the chapter, its own and the ones placed in it (docs/adr/0108), is completed (docs/adr/0067, 0070, 0112). A one-topic lesson pack under `content/` has a quiz of at least 3 questions and no exam, or is marked `coming_soon` and has neither yet (docs/adr/0117; `packages/shared/src/lesson-pack/course-rules.ts`).
- Answer keys live in `question_keys` and never reach a client before the answer is submitted. Marking happens only in Edge Functions, with the engine in `packages/shared`.
- Attempts, answers, grades, completion and notifications are written only by Edge Functions with the service role.
- Video plays online only through `playback-token`, which checks `can_access_lesson()` and returns a Mux token valid for 2 hours. No DRM at launch. No downloads and no offline cache of videos or questions.
- The phone app blocks screenshots and screen recording on every screen, shows the kid's username floating over the video, and allows one signed-in device per kid.
- `can_access_lesson()` returns true while `app_settings.free_period` is true. There is no free week: the lessons an admin marks free (`lessons.is_free`, false by default) are open to every kid (docs/adr/0127). `create-kid` keeps the family within `app_settings.family.max_kids` (10). Payments (docs/adr/0085, 0127: Pro per kid, paid on the website only, never named in the phone app) are built in stages behind it: with it false, `content_open_for()` opens content that is not free to a kid with a current entitlement, a parent with at least one such kid, and teachers. Nothing is switched off until the owner decides.
- Account deletion works inside the app: a parent can delete the family, with all kids and their data.
- The names Cambridge and IGCSE and the syllabus codes never appear in anything a user or a store sees: app texts, store listing and review notes, legal pages, consent, emails and notifications, demo content and screenshots. Describe the app in neutral words ("Maths for Year 7 to Year 12") and never claim it is official or approved. "IG" is allowed ("IG-Skool", "IG schools"; the owner approved the name). `tooling/brand-guard/check.mjs` checks this in CI (`pnpm lint`).
- No Arabic words written in English letters in a new video script, caption, on-screen text, note, quiz or lab (owner's rule, 28 Dec 2026: the narrator cannot say them). Say the English word: grandmother, pie, market. The kids' first names and Egyptian settings stay. Lessons already recorded or live are not remade for this.
- Every quiz and exam question about a shape, a diagram, a compound or shaded area, a part of a circle or a reading from a drawing carries a picture (owner's rule, 28 Dec 2026; docs/question-figures/GUIDE.md). A question of words and numbers needs none. The pull request of a lesson says how many questions it has, how many carry a picture, and why any question about a shape has none.
- All user-facing text lives in one `strings.ts` per app. Times are stored in UTC and shown in the device time zone.

## Accounts and sign-in

- One password policy, written once in `packages/shared` and used by both apps and the functions: 8 to 72 characters, at least one capital letter (A to Z) and one special character (a sign of an English keyboard, `PASSWORD_SPECIAL_CHARACTERS`), a strength of good or very good by our own estimator (a score of 3 or 4), refused when it contains the username, the email name or the first name, and refused by the server when it is on a list of leaked passwords (Supabase leaked password protection). It is typed twice on every screen that chooses one (`refineNewPassword`). The policy is for new passwords only: nobody's current password stops working (docs/adr/0123). Every password field has a strength meter, a show and hide control, and works with password managers. Passwords and codes are never logged, stored in plain text or sent by email.
- Parents sign up with email and password, or with Apple or Google. The email is confirmed with a 6-digit code. That is all at launch (docs/adr/0132). With `feature.parent_second_step` on, the parent then sets up a second step: a WhatsApp number verified with a code sent on WhatsApp while WhatsApp is offered, otherwise the authenticator app (#257). A verified number belongs to one account; that it is taken is said only to a caller who has just proved it with its code (docs/adr/0123).
- At launch parents sign in with email and password only: `feature.parent_second_step` is off, a parent's session counts as proven when the email is confirmed, and no screen names a second step (owner's decision; a stolen password is enough to read a family's data, docs/adr/0132). Staff always need the second step.
- A parent has one live session in total, app and website together: `parent-session` makes the new one the session of `parent_sessions` and ends the older ones at once; any other parent session gets nothing but the parent's own profile row.
- Two-step sign-in is required for `parent` (while the switch above is on), `teacher`, `editor` and `admin`: after the first step, a 6-digit code sent to the verified WhatsApp number or a code from an authenticator app (TOTP). Both are checked by our own functions, and a session that passed is recorded in `verified_sessions`; the `aal` claim of Supabase Auth is not used. Parents enrol right after sign-up, staff at their first sign-in, and a user may enrol both. Except for the first one, a second step is added, changed or removed only from a strong session, and the last one cannot be removed; one exception: a parent whose only second step is a lost WhatsApp number proves a new one from a session that began with a code sent by email (docs/adr/0131). Until the session is recorded, the server gives these roles nothing but their own profile row.
- Kids have no phone number, no email and no password. Every kid sign-in needs a one-time code from a parent: 8 random digits made for one child by `device-code` and shown in the parent's app, valid for 10 minutes and for one use; a new code replaces the child's older one. `kid-sign-in` takes only the code and the device id, finds the child, creates the session, stores the device and the session id in `kid_sessions`, signs the older device out and tells the parent. A kid session that is not the one in `kid_sessions` gets nothing but the kid's own profile row. A parent can sign a child's device out at any time.
- `strong_session()` is the one SQL check for these rules. It is a restrictive policy on every table except a user's own `profiles` row and the public keys of `app_settings`, and the shared auth guard of the functions applies the same check.
- Codes by email (sign-up, forgotten password, a new address) are 6 digits, made and checked by our own function `email-code`, never by Supabase Auth: the 3rd wrong try, counted per account over all codes and devices, voids the code and locks the account's email codes for 15 minutes; a right code, the end of the lock or 24 hours without a wrong try clears the count, a new code does not (docs/adr/0136). Auth's own codes have 10 digits and no email carries them.
- Codes last 10 minutes. The others lock after 5 wrong tries, and all are limited to 3 sends in 15 minutes and 10 a day per number (reset codes on WhatsApp are counted apart: 3 and 5). Five wrong second-step codes lock that method for 10 minutes and sign the session out; our functions keep the count. Kid codes are limited to 3 in 15 minutes and 10 a day per child, and `kid-sign-in` allows 5 wrong codes in 15 minutes per device id, 20 wrong codes and 60 calls an hour per client address. Sign-up, sign-in, password reset and code requests carry a Turnstile token and are rate limited. Answers never reveal whether an email, a username or a number is registered.
- While WhatsApp is offered, a parent signs in with the email or the verified number and the same password (`phone-sign-in`), and takes a reset code by email or on WhatsApp (`whatsapp-reset`): either channel alone recovers the account. A parent changes the email from a strong session with a code sent to the new one (`change-email`). Every new password, number or email is told in the inbox, by push and by email, never with a code or a link (docs/adr/0131).
- A password change or reset signs out every other session. A lost second step is reset by an admin with `reset-two-step` after an identity check; the reset is written to `audit_log` and the user is told by email.
- WhatsApp codes go through one `CodeSender` port with a Twilio Verify implementation and a mock. While the Twilio variables are missing, WhatsApp is not offered. Authenticator secrets are stored encrypted with `SECOND_STEP_KEY`; while it is missing, the authenticator app is not offered. `REVIEW_ACCOUNT_EMAIL` and `REVIEW_ACCOUNT_CODE` together let one demo parent account pass the WhatsApp step with a fixed code for store review, and are unset otherwise.

## Security rules

- Treat every client as hostile. Each permission is enforced by RLS or by an Edge Function; the apps only hide what the server already refuses.
- Every function: verify the session and the role through the shared guard, validate input with zod and refuse unknown fields, rate limit with `check_rate_limit()`, write privileged actions to `audit_log`, and answer with the shared error shape without internal details. The service role key exists only inside functions.
- Take the caller's id from the session, never from the request body. Check ownership of every id that arrives (kid, family, class, attempt, attachment).
- Never log or return passwords, codes, tokens, keys or full phone numbers. Show a number masked, like `+20 ••• ••• 4821`.
- Webhooks are verified by signature and timestamp before anything is read from them.
- Files: private buckets, type and size checked on the server, signed links that last 10 minutes at most.
- Web panel: a nonce-based Content-Security-Policy, HSTS, no framing, no inline scripts, `noindex`, cookies `httpOnly`, `secure` and `sameSite=lax`, sign-out after 30 idle minutes.
- Phone app: sessions in the keychain and keystore, only publishable keys in the bundle, Android backup off, deep links validated, WebViews load bundled content only with JavaScript messages checked.
- Markdown and LaTeX are rendered as untrusted input: HTML is stripped and KaTeX runs with `trust` off.
- Supply chain: frozen lockfile in CI, GitHub Actions pinned to commit SHAs with least permissions, `pnpm audit` clean of high findings, no new dependency without need.
- Personal data is kept to the minimum a feature needs, and a kid's data is a username, a first name and a school year. No third-party trackers.
- A new endpoint or table ships with abuse tests: the wrong role, another family's ids, a weak session, a repeated call and oversized input.

## Data model

Table and column names are fixed so that work items fit together. Add columns when needed; do not rename.

```
profiles(id = auth.users.id, role, display_name, username unique, parent_id, deactivated_at, school_year 7-12 kids only, created_at)
consents(id, parent_id, kid_id, text_version, accepted_at, method parent|admin, recorded_by)
kid_sessions(kid_id pk, device_id, session_id, started_at)
device_codes(id, kid_id, created_by, code_hash, expires_at, used_at, created_at)    rate_limits(key, window_start, count)
classes(id, subject_id, name, teacher_id)            class_members(class_id, kid_id)
subjects(id, slug, title, position, published, school_year 7-12, ever_published)
sections(id, subject_id, title, position, published, book null, ever_published, exams_only)    lesson_placements(id, lesson_id, section_id, position)
lessons(id, section_id, title, summary, notes_md, position, status draft|published, published_at, lab_slug null, kind lesson|recap, mistakes jsonb, is_free, withdrawn_on, withdrawn_reason; computed field completable = lesson_completable(), the one rule the apps read)    lesson_recap_covers(recap_id, lesson_id)
lesson_videos(lesson_id pk, mux_upload_id, mux_asset_id, mux_playback_id, duration_s, status uploading|ready|errored)
attachments(id, lesson_id, class_id null, kid_id null, created_by, kind file|link, storage_path, url, note, created_at)
questions(id, type mcq|numeric|exact, stem_md, options jsonb, marks, calculator bool, tags text[], image_path, figure jsonb)
question_keys(question_id pk, answer_key jsonb, solution_md, figure_source jsonb, solution_figure jsonb)
assessments(id, kind quiz|exam, lesson_id null, section_id null, title, time_limit_s, max_attempts, published, withdrawn_on, withdrawn_reason)
assessment_questions(assessment_id, question_id, position, marks, slot null)
attempts(id, assessment_id, kid_id, status in_progress|submitted|expired, started_at, deadline_at, submitted_at, score, max_score, question_ids)
attempt_answers(attempt_id, question_id, answer jsonb, is_correct, marks_awarded, answered_at, feedback)
practice_answers(kid_id, question_id, is_correct, answered_at; the latest practice answer, right only without help, functions only)
question_help(attempt_id, question_id, in_practice, asked_at; a hint was read, docs/adr/0178, functions only)
saved_lessons(kid_id, lesson_id, created_at; the kid's own, written under RLS)
question_lessons(question_id pk, lesson_id; the lesson that teaches a training exam's question, docs/adr/0183, functions only)
placement_questions(kid_id, section_id, question_id, lesson_id, position, marks, is_correct null, answered_at; the latest test, functions only)
daily_questions(kid_id, day, question_id, position 1-5, lesson_id, attempt_id, marks, is_correct null, answered_at; functions only)
point_events(kid_id, kind lesson|quiz|mistake|week|challenge|streak, ref, points, earned_at; written by triggers)
gifts(id, kid_id, title, points null, streak_days null, created_at, reached_at, given_at; for points or for a streak, one open of each per kid)
study_plans(kid_id pk, weekly_goal, reminder_days 0-6, reminder_minute, exam_on, exam_book, updated_at)
lesson_progress(kid_id, lesson_id, watched_s, watched_pct, last_position_s, completed_at, updated_at, watched_ranges)
notifications(id, user_id, kind, title, body, data jsonb, read_at, created_at, dedupe_key, kid_id generated from data)
push_tokens(user_id, token, platform, updated_at)    notification_prefs(user_id pk, push bool, weekly_email bool)
notification_events(id, kind, entity_id, created_at, claimed_at, tries, processed_at, last_error)    push_tickets(ticket_id pk, user_id, token, created_at)
weekly_reports(parent_id, week_ending, sent_at, kids)    consent_texts(version pk, text, text_sha256, published_at)
parent_sessions(parent_id pk, device_id, session_id, platform app|web, started_at, app_device, web_device)
panel_sessions(session_id pk, user_id, seen_at)    storage_deletions(bucket, path, queued_at)
plans(+ level 1-3, provider, store_product_id), subscriptions(+ status, provider, provider_ref, environment, auto_renew, grace_ends_at, pending_plan_id, last_event_at; one live per family), entitlements(+ kind trial|pro|grant)    app_settings(key pk, value jsonb, is_public)
family_billing(parent_id pk, trials_used 0-3, updated_at)    trial_memory(hash pk, used, expires_at)
billing_intents(id, parent_id, plan_id, provider, created_at, expires_at, used_at)    billing_events(provider, event_id, received_at, kind)
billing_payments(id, parent_id, subscription_id, plan_id, provider paymob|mock, provider_txn_ref, kind first|renewal|upgrade, amount_cents, currency, paid_at, refunded_at, created_at)
audit_log(id, actor_id, action, entity, entity_id, data jsonb, created_at)
whatsapp_steps(user_id pk, phone_e164, verified_at, pending_phone_e164, pending_expires_at, updated_at)
totp_steps(user_id pk, secret_enc, confirmed_at, last_step, pending_secret_enc, pending_expires_at, updated_at)
verified_sessions(session_id pk, user_id, method whatsapp|totp, verified_at)
password_resets(user_id pk, ticket_hash, expires_at)    email_changes(user_id pk, new_email, code_hash, expires_at)
email_codes(address_hash pk, code_hash, expires_at, wrong_tries, last_wrong_at, locked_until, spent_hash, spent_by, updated_at)
content_sources(source_key pk, lesson_id, pack_hash, question_refs, video_hash, captions_hash)    content_publish_tokens(token_hash pk, expires_at)
content_unit_tests(unit_key pk, assessment_id, test_hash, question_refs)
content_narration_sources(lesson_key pk, url, narration_hash, edits jsonb, created_at)
views: v_lesson_grades(kid_id, lesson_id, best_quiz_pct, best_exam_pct, completed_at), v_section_progress, v_unit_test_progress(kid_id, section_id, assessment_id, attempts_used, best_pct, status), v_completable_lessons(lesson_id), v_lesson_state (what the complete-lessons rule knows of each lesson; no grants)
views: v_lesson_progress(kid_id, subject_id, section_id, lesson_id, lesson_title, subject_position, section_position, lesson_position, status, watched_pct, last_position_s, completed_at, best_quiz_pct, best_exam_pct, quiz_attempts_submitted, exam_attempts_used, exam_max_attempts, last_activity_at, kind, completable), v_attempt_history(attempt_id, kid_id, assessment_id, assessment_title, kind, lesson_id, lesson_title, section_id, subject_id, attempt_number, status, started_at, deadline_at, submitted_at, score, max_score, percent, max_attempts, counts_for_grade), v_subject_progress(kid_id, subject_id, subject_slug, subject_title, subject_position, lessons_total, lessons_completed, completed_pct, avg_best_exam_pct, last_activity_at)
sql helpers: is_admin(), is_editor(), is_parent_of(kid), may_have_kids(role), kid_consent(kid), teaches_kid(kid), can_access_lesson(user, lesson), can_access_section(user, section), year_allows_subject|section|lesson(user, id), strong_session(), my_session_replaced(), check_rate_limit(key, max, window_s)
sql helpers (payments, service role only): section_is_free(section), kid_has_access(kid), content_open_for(user), recompute_family_access(parent), family_max_kids(), family_billing_state(parent), grant_free_week(parent, kid, memory), remember_family_trials(parent, memory)
sql helpers: can_see_kid(kid), visible_kid_ids(), teachers_on(), teaches_class(class), in_class(class), lesson_completable(lesson), complete_lessons_only(), lesson_missing_parts(lesson), lesson_is_complete(lesson), lesson_is_published(lesson), lesson_is_live(lesson), section_is_live(section), section_exam_is_live(section), their set forms for read policies complete_lesson_ids(), live_lesson_ids(), live_section_ids(), listed_section_ids(), exam_only_section_ids(), coming_soon_lessons(kid), coming_soon_placements(kid), live_exam_section_ids(), assessment_is_live(assessment), can_finish_attempt(user, attempt), my_open_assessment_ids(), hidden_exam_attempt_ids(), kid_lesson_placements(kid), kid_outline(kid), chapter_labs(), class_progress_by_kid(class), kids_progress_summary(class, subject), lesson_progress_of_kids(kids, subject), subject_progress_of_kids(kids), kid_mistakes(kid), open_mistakes(kid), kid_study_days(kid, zone), kid_rewards(kid), set_gift(kid, title, points), set_streak_gift(kid, title, days), remove_gift(kid, streak), give_gift(kid, streak), award_points(kid, kind, ref, points), study_days_of(kid, zone), streak_with_today(kid), streak_to(kid, day), points_left(kid), study_zone(), my_daily_challenge(), my_placement(), draw_placement(kid, book), daily_pool(kid), draw_daily_questions(kid), set_weekly_goal(goal), set_study_reminder(kid, days, minute), set_exam_plan(date, book), chapter_exam_bests(kids), chapter_grades(kids, subject), kid_time_spent(kid), weekly_kid_summary(kids, since, until), fresh_question_assessments(), restore_email_code(address, code, try), reset_second_step(user, admin), admin_set_lessons_free(free, lesson | section), prune_old_rows(), housekeeping_if_due()
```

Row-level security is on for every table and denies by default. A kid reads their own rows, a parent the rows of their kids, a teacher the rows of kids in their classes, an editor the content tables, an admin everything. `question_keys` is readable by editors and admins only. `device_codes`, `rate_limits`, `whatsapp_steps`, `totp_steps`, `verified_sessions`, `password_resets`, `email_changes`, `email_codes`, `content_sources`, `content_unit_tests`, `content_publish_tokens`, `trial_memory`, `billing_intents` and `billing_events` are reached only by functions with the service role.

## Edge Functions

`create-kid`, `admin-create-kid`, `update-kid`, `delete-kid`, `delete-family`, `invite-teacher`, `invite-parent`, `set-role`, `kid-sign-in`, `kid-sign-out`, `device-code`, `parent-session`, `two-step-state`, `two-step-whatsapp`, `two-step-app`, `two-step-verify`, `reset-two-step`, `phone-sign-in`, `whatsapp-reset`, `email-code`, `change-email`, `playback-token`, `mux-upload-url`, `mux-webhook`, `start-attempt`, `answer-question`, `submit-attempt`, `get-attempt-review`, `save-progress`, `practice-mistakes`, `daily-challenge`, `question-help`, `placement-test`, `attachment-url`, `image-url`, `send-notification`, `weekly-report`, `storage-cleanup`, `health`, `billing-state`, `content-publish` (the publishing workflow only, docs/CONTENT_PIPELINE.md).
Payments (docs/adr/0085), added by their work items: `billing-intent`, `apple-transaction`, `apple-notifications`, `web-checkout`, `web-change-plan`, `web-cancel`, `web-billing-webhook`, `billing-jobs`, `billing-grant`.

Every function checks the caller's role, validates input with zod, returns JSON `{ data }` or `{ error: { code, message } }`, and has Deno tests for the happy path, bad input and the wrong role.

## Environment variables

`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `MUX_TOKEN_ID`, `MUX_TOKEN_SECRET`, `MUX_SIGNING_KEY_ID`, `MUX_SIGNING_PRIVATE_KEY`, `MUX_WEBHOOK_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM`, `SENTRY_DSN`, `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `APP_NAME`, `APP_BUNDLE_ID`, `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_VERIFY_SERVICE_SID`, `TWILIO_VERIFY_RESET_SERVICE_SID` (password reset codes), `SECOND_STEP_KEY`, `WHATSAPP_COUNTRY_CODES`, `REVIEW_ACCOUNT_EMAIL`, `REVIEW_ACCOUNT_CODE`, `TURNSTILE_SECRET_KEY`, `AUTH_FORWARDING_KEY`, `NEXT_PUBLIC_TURNSTILE_SITE_KEY`, `EXPO_PUBLIC_TURNSTILE_SITE_KEY`, `EXPO_PUBLIC_WEB_URL`, `EAS_PROJECT_ID`, `APP_VARIANT`, `ELEVENLABS_API_KEY`, `CONTENT_PUBLISH_URL`, `CONTENT_PUBLISH_KEY` (the last three in the publishing workflow only), `EXPO_TOKEN`, `ASC_APP_ID` (the app update and app build workflows only). Also read by the functions (`supabase/functions/_shared/env.ts`): `CRON_SECRET`, `EXPO_ACCESS_TOKEN`, `MUX_UPLOAD_CORS_ORIGIN`, `SENTRY_ENVIRONMENT`, `WHATSAPP_MOCK_CODE` and `EMAIL_MOCK_URL` (local stack and CI only), `SUPABASE_SECRET_KEYS` (provided by Supabase; its `default` key is used when `AUTH_FORWARDING_KEY` is unset), `WEB_PAYMENT_PROVIDER`, `WEB_PAYMENT_MOCK_SECRET`, `WEB_PAYMENT_RETURN_ORIGIN` (the web payment route; only `mock` on the local stack today; unset turns it off). By the apps: `EXPO_PUBLIC_SENTRY_DSN`, `EXPO_PUBLIC_SIGN_IN_PROVIDERS` (phone: `apple,google`; unset hides both buttons, docs/adr/0125), `EXPO_PUBLIC_GALLERY` (phone, `pnpm screenshots` only), `WEB_GALLERY` (web, development only), `PARENT_WEB` (web: `on` opens the front page, parent accounts and the parent area, docs/adr/0122), `APP_STORE_URL` and `PLAY_STORE_URL` (web: the store buttons), `APP_OBSERVE` (phone, `app.config.ts`: `on` turns Expo Observe on), `GOOGLE_SERVICES_JSON` (phone, `app.config.ts`: the Firebase file for Android push). By the workflows only: `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD`, `SUPABASE_TEST_PROJECT_REF` (the test environment, deploy test server and publish lessons workflows; the production workflows read it too), `SUPABASE_PRODUCTION_ACCESS_TOKEN`, `SUPABASE_PRODUCTION_DB_PASSWORD`, `SUPABASE_PRODUCTION_PROJECT_REF` (the production environment and publish lessons to production workflows), `PUBLISH_WITHOUT_VIDEO` (the publish lessons workflow), `SIGN_IN_PROVIDERS` (the production environment workflow: which of Apple and Google are on), `PRODUCTION_PANEL_URL` (a repository variable; while it is unset, production is not deployed automatically).

## Design standard

The full specification is `docs/DESIGN.md`. Read it before any screen or component. In short:

- The look is a precise drawing instrument: navy ink on cool paper, fine lines, one brass accent, a lot of space. Elegant because nothing is extra; easy because each screen has one clear next step. Friendly without being childish: the kids are about 11 to 18.
- Colours: ink `#0F2542`, paper `#F5F7FA`, surface `#FFFFFF`, line `#DCE2EA`, brass `#C9A35B`, sky `#3498DB`, with the deeper shades for text on light surfaces in `docs/DESIGN.md`. Components use semantic tokens, never raw hex: each has a light and a dark value (docs/adr/0166).
- Type: Jost for titles, numbers and buttons; Inter for reading and data. Sentence case everywhere, no all-caps labels.
- Shape: a 4-point grid, hairlines in place of shadows, radius by size (inputs and buttons 14, cards 20, sheets 28), tap targets at least 44 points.
- The signature is the arc: progress, timers and grades are drawn as a thin brass arc with a point at its end. It is the only decoration.
- Every screen is designed in its loading, empty and error states, has an accessibility label on every control, respects the device font size, and meets WCAG AA contrast.
- A screen is finished when it is in the gallery and its screenshot has been checked against `docs/DESIGN.md`.

## Definition of done

- Lint, typecheck, unit tests and builds pass locally and in CI.
- New tables come with RLS policies and pgTAP tests that prove who can and who cannot read and write.
- New Edge Functions come with Deno tests, including the abuse cases of the security rules. New screens come with tests of their logic, a place in the gallery and a checked screenshot.
- The architecture rules hold: no boundary violation, no data access in components, no rule written twice.
- `docs/SETUP.md` is updated when a human has something to set up.
- The pull request description says what was built, which choices were made, how to test it, and what a human must still do.
