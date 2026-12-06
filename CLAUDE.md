# IG Skool: rules for coding agents

IG Skool (working name) is a learning app for IGCSE Mathematics: lesson videos, notes, quizzes and exams, with progress and grades for every kid. One phone app (iPhone and Android) and one web panel share a Supabase backend. Everything is in English. The app is free at launch; payment is added later.

Read this file first, then your work item in `docs/WORK_ITEMS.md`.

## How to work

- One work item = one branch `wNN-short-name` = one pull request into `main`.
- Start only when the items you depend on are merged. `git fetch`, then branch from the latest `origin/main`.
- Before merging: rebase on `origin/main` and make every CI check green. Never push to `main` directly, never force-push `main`, never skip or weaken a check to get green.
- GitHub's GraphQL API is closed in this workspace, so `gh pr ...` commands fail. Use REST instead:
  - open the pull request: `gh api repos/ahmedhisham1291/ig-skool/pulls -f title='...' -f head='<branch>' -f base='main' -f body='...'`
  - follow the checks: `gh run list --branch <branch>`, `gh run watch <run id>`, `gh run view <run id> --log-failed`, or `gh api repos/ahmedhisham1291/ig-skool/commits/<sha>/check-runs`
  - merge when green: `gh api -X PUT repos/ahmedhisham1291/ig-skool/pulls/<number>/merge -f merge_method=squash`
  - delete the branch: `gh api -X DELETE repos/ahmedhisham1291/ig-skool/git/refs/heads/<branch>`
- The clone is shallow. Fetch with `git fetch --depth=50 origin main` and push with `git -c push.negotiate=true push -u origin <branch>`. If git answers HTTP 429, wait 5 seconds and try again; other agents share the connection.
- Docker does not run in this workspace, so the local Supabase stack is not available here. Write database and function tests so that they run in the CI `db` and `functions` jobs, and read the CI logs to fix them.
- In the same pull request, update your row in `docs/STATUS.md`, and add anything a human must set up (accounts, keys, store settings) to `docs/SETUP.md`.
- Nobody is available to answer questions. When something is unclear, take the option closest to this file, note the choice in the pull request description, and continue.
- When you are blocked by something only a human can do (an account, a key, a real device), build everything up to that line behind an environment variable, test it with a mock, record it in `docs/SETUP.md`, and finish the item.
- This repository is public. Never commit secrets, keys, tokens or real personal data. Use `.env.example` files with empty values.
- Do not create accounts, projects or paid resources anywhere. Do not change repository settings.
- Check the current official docs of a library before you use it; versions move. Do not add a dependency for something small.
- Keep to the stack below. No third-party analytics or advertising SDKs: the users are children.

## Stack

- Node 22, pnpm workspaces, Turborepo, TypeScript strict everywhere, ESLint and Prettier.
- `apps/mobile`: Expo SDK 58, Expo Router, TanStack Query, Zustand, react-hook-form with zod, an in-house UI kit on StyleSheet with design tokens, expo-video, expo-screen-capture, expo-secure-store, expo-notifications. Jest with React Native Testing Library.
- `apps/web`: Next.js App Router, Tailwind CSS, shadcn/ui, TanStack Table, react-hook-form with zod, `@supabase/ssr`. Vitest for units, Playwright for flows.
- `supabase/`: SQL migrations, `seed.sql`, `functions/` (Deno, TypeScript), `tests/` (pgTAP). Local stack with the Supabase CLI, which needs Docker.
- `packages/shared`: generated database types, zod schemas, the marking engine and the lesson pack schema. Pure TypeScript that runs in Node, Deno and React Native. Vitest.
- Video: Mux with signed playback. Email: Resend. Push: Expo push service. Monitoring: Sentry and Expo Observe. Each is switched by environment variables: with a variable missing the feature is off and everything else still runs.
- Maths: content holds LaTeX between `$...$`. The web renders it with KaTeX. The phone app renders it with KaTeX in a WebView from bundled assets, never from a CDN.

## Product rules

- Roles: `parent`, `kid`, `teacher`, `editor`, `admin`. A parent owns the family account and creates the kid accounts. Teachers are invited by an admin and see only the kids in their classes. An editor manages content but not people.
- Kids sign in with a username and a password. `create-kid` makes the auth user with the internal address `<username>@kids.igskool.invalid`, which is never shown and never emailed. A kid profile holds a username and a first name only.
- A kid account can be created only after the parent accepts the guardian consent text; the acceptance is stored in `consents`.
- Content tree: subject, section, lesson. A lesson has one video, notes, one quiz and one exam. Maths is the first subject; adding a subject is data, not code.
- Quiz: unlimited tries, feedback and worked solution after each answer. Exam: time limit and maximum attempts set per exam (defaults 20 minutes and 2 attempts), solutions after submission.
- A lesson is completed when at least 90% of its video has been watched and its exam has been submitted once. The lesson grade is the best exam percentage.
- Answer keys live in `question_keys` and never reach a client before the answer is submitted. Marking happens only in Edge Functions, with the engine in `packages/shared`.
- Attempts, answers, grades, completion and notifications are written only by Edge Functions with the service role.
- Video plays online only through `playback-token`, which checks `can_access_lesson()` and returns a Mux token valid for 2 hours. No DRM at launch. No downloads and no offline cache of videos or questions.
- The phone app blocks screenshots and screen recording on every screen, shows the kid's username floating over the video, and allows one signed-in device per kid.
- `can_access_lesson()` returns true while `app_settings.free_period` is true. The tables for plans exist but stay unused.
- Account deletion works inside the app: a parent can delete the family, with all kids and their data.
- All user-facing text lives in one `strings.ts` per app. Times are stored in UTC and shown in the device time zone.

## Data model

Table and column names are fixed so that work items fit together. Add columns when needed; do not rename.

```
profiles(id = auth.users.id, role, display_name, username unique, parent_id, deactivated_at, created_at)
consents(id, parent_id, kid_id, text_version, accepted_at)
kid_sessions(kid_id pk, device_id, started_at)
classes(id, subject_id, name, teacher_id)            class_members(class_id, kid_id)
subjects(id, slug, title, position, published)
sections(id, subject_id, title, position, published)
lessons(id, section_id, title, summary, notes_md, position, status draft|published, published_at)
lesson_videos(lesson_id pk, mux_upload_id, mux_asset_id, mux_playback_id, duration_s, status uploading|ready|errored)
attachments(id, lesson_id, class_id null, kid_id null, created_by, kind file|link, storage_path, url, note, created_at)
questions(id, type mcq|numeric|exact, stem_md, options jsonb, marks, calculator bool, tags text[], image_path)
question_keys(question_id pk, answer_key jsonb, solution_md)
assessments(id, kind quiz|exam, lesson_id null, section_id null, title, time_limit_s, max_attempts, published)
assessment_questions(assessment_id, question_id, position, marks)
attempts(id, assessment_id, kid_id, status in_progress|submitted|expired, started_at, deadline_at, submitted_at, score, max_score)
attempt_answers(attempt_id, question_id, answer jsonb, is_correct, marks_awarded, answered_at)
lesson_progress(kid_id, lesson_id, watched_s, watched_pct, last_position_s, completed_at, updated_at)
notifications(id, user_id, kind, title, body, data jsonb, read_at, created_at)
push_tokens(user_id, token, platform, updated_at)    notification_prefs(user_id pk, push bool, weekly_email bool)
plans, subscriptions, entitlements                    app_settings(key pk, value jsonb)
audit_log(id, actor_id, action, entity, entity_id, data jsonb, created_at)
views: v_lesson_grades(kid_id, lesson_id, best_quiz_pct, best_exam_pct, completed_at), v_section_progress
sql helpers: is_admin(), is_editor(), is_parent_of(kid), teaches_kid(kid), can_access_lesson(user, lesson)
```

Row-level security is on for every table and denies by default. A kid reads their own rows, a parent the rows of their kids, a teacher the rows of kids in their classes, an editor the content tables, an admin everything. `question_keys` is readable by editors and admins only.

## Edge Functions

`create-kid`, `update-kid`, `delete-kid`, `delete-family`, `invite-teacher`, `set-role`, `register-session`, `playback-token`, `mux-upload-url`, `mux-webhook`, `start-attempt`, `answer-question`, `submit-attempt`, `get-attempt-review`, `save-progress`, `attachment-url`, `send-notification`, `weekly-report`.

Every function checks the caller's role, validates input with zod, returns JSON `{ data }` or `{ error: { code, message } }`, and has Deno tests for the happy path, bad input and the wrong role.

## Environment variables

`SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `MUX_TOKEN_ID`, `MUX_TOKEN_SECRET`, `MUX_SIGNING_KEY_ID`, `MUX_SIGNING_PRIVATE_KEY`, `MUX_WEBHOOK_SECRET`, `RESEND_API_KEY`, `EMAIL_FROM`, `SENTRY_DSN`, `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY`, `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `APP_NAME`, `APP_BUNDLE_ID`.

## Design standard

- Modern, calm and consistent. Every screen is designed, including its loading, empty and error states.
- Colours: navy `#0F2542` for brand and headers, blue `#3498DB` for primary actions, light blue `#8FD0FF`, yellow `#FFC857` for highlights and rewards, mint `#6EE7B7` for success, red `#FF8585` for errors, slate neutrals. Font: Inter. Spacing on a 4-point grid. Radius 12 on cards and 10 on buttons. Tap targets at least 44 points. Contrast at WCAG AA.
- Kid screens use large cards and progress rings, friendly without being childish: the kids are 13 to 16. Parent and teacher screens favour clear summaries and tables.
- Light theme first, with tokens structured so a dark theme can follow.
- Every control has an accessibility label, and text respects the device's font size setting.

## Definition of done

- Lint, typecheck, unit tests and builds pass locally and in CI.
- New tables come with RLS policies and pgTAP tests that prove who can and who cannot read and write.
- New Edge Functions come with Deno tests. New screens come with tests of their logic.
- `docs/STATUS.md` is updated, and `docs/SETUP.md` when a human has something to set up.
- The pull request description says what was built, which choices were made, how to test it, and what a human must still do.
