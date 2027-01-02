# Operations

How to keep IG-Skool running: what is watched, how data is backed up and restored, what to do when something breaks, how to change keys, and how to turn a feature off. Accounts and first set-up are in [`SETUP.md`](SETUP.md).

## What is watched

| What | How | Where to look |
| --- | --- | --- |
| The web panel is up | An uptime monitor calls `GET https://<web panel>/api/health` every minute. | The monitor's dashboard |
| The functions and the database answer | The same monitor calls `GET https://<project>.supabase.co/functions/v1/health` every minute. | The monitor's dashboard |
| Errors in the phone app, the web server and the functions | Sentry, as a sink of each logger, when `SENTRY_DSN` (and `EXPO_PUBLIC_SENTRY_DSN` for the phone) is set. | Sentry, by event name, app and role |
| Crashes and start-up time of the phone app | Expo Observe, off at launch: only in a release build made with `APP_OBSERVE=on` and linked to EAS, and then only while an adult is signed in (docs/adr/0105). | expo.dev, project, Observe |
| Database load, auth and function logs | Supabase. | Supabase dashboard: Reports, Logs, Edge Functions |

### Health endpoints

Both answer `200` with `{ "data": { "status": "ok", "time": "..." } }` and `cache-control: no-store`. Neither shows a version, a configuration value or an error detail.

- `/api/health` on the web panel says the panel serves requests. It reads no session and does not call Supabase.
- The `health` Edge Function says the functions run and the database answers: its rate limit is a database call. It answers `503` with `{ "error": { "code": "network" } }` when the database or the function's environment fails, and `429` after 300 calls in a minute from everyone together (one global key, so no caller address is stored). It takes `GET` or `HEAD` only and refuses any query or body.

Set the monitor to alert after two failed checks in a row, on a status other than `200` or a time-out of 10 seconds. A `429` means someone is calling the endpoint too often; check the function logs.

### What monitoring never sends

The users are children. A Sentry event holds the event name of the log line (such as `create-kid.failed`), the codes `reason`, `where`, `name` (an error's class) and `status`, the signed-in role, the app, the environment and the release. It never holds an id, a name, a username, an email, a phone number, an error message, a URL, a request body, a stack trace, a screenshot or a replay. `packages/shared/src/monitoring` builds every event and replaces any value that could identify someone with `[redacted]`; tests in each app prove it. See [`adr/0024-error-monitoring.md`](adr/0024-error-monitoring.md).

The server logs of the functions (Supabase) and of the web panel (its host) keep the same log lines, which are already safe by construction (`log_safe.ts` and the shared log sanitizer), plus the time and the function's request details that Supabase records.

## Retention

A daily job (`prune-old-rows`, 02:41 UTC, W36) deletes rows past the period in app_settings:

| Table | Key | Default | Floor |
| --- | --- | --- | --- |
| `notifications` | `retention.notifications_days` | 180 | 30 |
| `notification_events` (processed only) | `retention.notification_events_days` | 90 | 7 |
| `push_tickets` | `retention.push_tickets_days` | 2 | 1 |
| `audit_log` | `retention.audit_log_days` | 730 | 365 |
| `trial_memory` (old free-week memory of deleted families, no longer written: adr 0127) | none: its own `expires_at`, 12 months after the deletion | | |
| `cron.job_run_details` (pg_cron's log of runs, counted as `cron_run_details`) | none: 7 days after the run ended | | |

`rate_limits` windows older than two days go every 10 minutes with housekeeping. `audit_log` keeps at least a year so that second-step resets, deletions and role changes stay traceable; nothing in the functions reads it back. A value that is not a whole number falls back to the default.

## Load testing

`tooling/load-test` holds a k6 script for a staging project, with what to watch (README there).

## Backups and the restore drill

### What is backed up

- **Database**: Supabase takes a daily backup of the database on paid plans and keeps it for 7 days (Pro). Point-in-time recovery is an add-on: turn it on before launch if losing up to a day of answers and grades is not acceptable. Check the current retention in the dashboard under Database, Backups.
- **Storage** (the `attachments`, `question-images`, `captions`, `lesson-images` and `narration` buckets): not in the database backups. The weekly export below copies them.
- **Videos**: kept by Mux. The database keeps the Mux ids; the source files stay with whoever uploaded them.
- **Code and migrations**: this repository. The database can always be rebuilt empty from `supabase/migrations`.

### Weekly export (owner, about 10 minutes)

1. `supabase link --project-ref <ref>` once, then `supabase db dump --linked -f backup/schema.sql` and `supabase db dump --linked --data-only -f backup/data.sql`. Use the database password from the dashboard, never commit it, and never commit the files: they hold personal data.
2. Copy the storage buckets with the Supabase S3 protocol or the dashboard to the same private place.
3. Keep the files encrypted (an encrypted disk or a password manager vault), for no longer than 30 days.

### Restore drill (every 3 months, and before launch)

The aim is to prove a backup can be read back, without touching production.

1. Start the local stack: `supabase start`, then `supabase db reset` (migrations only, no seed: set `"seed": { "enabled": false }` for this run, or delete the seeded rows).
2. Load the data: `psql "$(supabase status -o env | sed -n 's/^DB_URL="\(.*\)"/\1/p')" -f backup/data.sql`.
3. Check the numbers against production (Reports page of the web panel): counts of parents, kids, lessons, attempts, and the latest attempt's time.
4. Sign in to the local web panel as an admin and open a kid's report; sign in to a development build of the phone app as that kid's parent.
5. Write the date, the backup's date, how long the restore took and any problem in the drill log below. Then `supabase stop --no-backup` and delete the local copy.

To restore production itself from a daily backup or a point in time, use the dashboard (Database, Backups). The project is read-only while it restores; tell users first (see "Incidents").

| Date | Backup from | Time to restore | Result |
| --- | --- | --- | --- |
| | | | |

## Incidents

An incident is anything that stops kids from learning or exposes data: the panel or the app down, sign-in failing, wrong grades, or a key or personal data seen where it should not be.

1. **Confirm.** Check the health endpoints, Sentry (sorted by count, last hour), and the Supabase status page. Note the time it started.
2. **Contain.** Turn the broken feature off (see "Turn a feature off") instead of hot-fixing in production. If a key may have leaked, rotate it now (see "Rotate a key"). If personal data may have leaked, also go to step 5.
3. **Fix.** A change goes through a branch, CI and a pull request as always. A broken release of the phone app can be rolled back with an EAS Update to the previous update on the same channel; a broken web deploy with the host's "redeploy previous". Migrations are forward-only: fix a bad one with a new migration.
4. **Tell.** For an outage longer than an hour, tell parents by email (Resend) in plain words: what does not work, since when, and when to try again.
5. **Personal data.** If children's data may have been seen by someone who should not see it: write down what, whose and when; the person responsible for privacy decides within 72 hours whether the authority and the families must be told (GDPR article 33 and the Egyptian Personal Data Protection Law). Do not delete logs that show what happened.
6. **Learn.** Within a week, write a short note in `docs/incidents/` (date, impact, cause, fix, what changes so it does not happen again) and add a test that would have caught it.

## Deploying server code

- Test: "Deploy test server" applies the migrations and deploys every Edge Function after each
  merge that changes server code (docs/TEST_ENVIRONMENT.md). If the phone app gets 400 answers
  after a merge, check that its latest run is green and names the merged commit.
- Production: "Production environment", by itself after CI has passed on the newest commit of
  `main` (automatic deploys are on since 21 December 2026; docs/adr/0083, 0091;
  docs/PRODUCTION_ENVIRONMENT.md, "One-time steps for automatic deploys"), or by hand.
- Migration order: both deploys apply migrations with `supabase db push`, which refuses a
  migration whose name sorts before the newest one already applied. CI builds a fresh database in
  name order and would stay green, so the `checks` job fails a branch whose new migration sorts
  before the newest one on `main` (`tooling/migration-order`). It cannot see a migration that
  lands on `main` after the branch's last CI run: run the check again right before the merge call
  (CLAUDE.md, "How to work"). After each merge that adds a migration, the workflow "Migration
  order" puts a failed check "migration order" on every open pull request that `main` has
  overtaken. If one slips through, the `checks` job of `main`, "Deploy test server", "Publish
  lessons" and a production deploy all turn red until it is renamed. The deploys read the
  project's applied migrations first and change nothing when the commit's do not follow them
  (`tooling/migration-order/deployable.mjs`). Fix it at once (the guard reads only the last 200
  commits of `main`) with a new pull request that gives that migration a later name, content
  unchanged, and never with `--include-all` (docs/adr/0091). It is the one rename of a merged
  migration that is allowed, since no hosted database holds the old name: the test server refused
  it, and production deploys only a commit whose CI passed. Check first that "Deploy test server"
  did refuse it: one deploy that carries both merges applies them in name order. Any other
  edit, deletion or rename of a merged migration fails the same check, on `main` too: the hosted
  databases would skip it without a word, so the change goes in a new migration. A branch that
  still holds the old name after such a rename is told to rebase: do that, and do not number the
  file again.
- Order: server first, then the app that depends on it (docs/APP_UPDATES.md, "Release order").
  "App update" and "App build" stop when the target server is older than server code changed
  before the commit they send (docs/adr/0068).

## Rotate a key

Rotate on a schedule (every 12 months), when someone with access leaves, and at once when a key may have leaked. Each key is set in one place and read through one `env.ts`, so a rotation is: make the new key, set it, redeploy, remove the old one.

**On production, change the key in GitHub first.** This holds for the Mux, Resend, Twilio, Turnstile and Expo keys (secrets) and `SENTRY_DSN` (a variable). Change it in GitHub, Settings, Environments, `production`, run "Production environment", check that it works, and only then delete the old key. Every run copies these values into the function secrets, the Resend key also into Auth's SMTP password and the Turnstile secret also into Auth's Attack Protection, so `supabase secrets set` alone is overwritten by the next run. The workflow does not touch `AUTH_FORWARDING_KEY`, and it makes `CRON_SECRET` only when it is missing: set those two as the table says. The test project's workflows set none of the outside services' keys: there, follow the table as it is.

| Key | Make the new one | Set it in | Then |
| --- | --- | --- | --- |
| Supabase JWT secret, anon and service role keys | Dashboard, Settings, API: roll the keys (or move to the new publishable and secret keys). | Nothing on the functions: Supabase provides `SUPABASE_ANON_KEY` and `SUPABASE_SERVICE_ROLE_KEY` (never create them as secrets; names starting with `SUPABASE_` are refused). Web host (`NEXT_PUBLIC_SUPABASE_ANON_KEY`), EAS environment (`EXPO_PUBLIC_SUPABASE_ANON_KEY`). | Redeploy the functions and the web panel; publish an EAS Update for the app. Every session is signed out. Device codes are keyed by the service role key: codes in flight stop working (they last 10 minutes). |
| Mux token, signing key and webhook secret | Mux dashboard: new access token, new signing key, new webhook secret. | `supabase secrets set MUX_...` | Redeploy the functions, then delete the old Mux key. Playback tokens already given last up to 2 hours. |
| Resend API key | Resend dashboard. | `supabase secrets set RESEND_API_KEY=...` | Delete the old key. |
| Twilio auth token | Twilio console: secondary token, promote it. | `supabase secrets set TWILIO_AUTH_TOKEN=...` (Supabase Auth's phone settings are not used: the second step is ours, docs/adr/0026). | Check a WhatsApp code arrives, then delete the old token. |
| Turnstile secret | Cloudflare: rotate the widget's secret. | Supabase Auth, Attack Protection, and `supabase secrets set TURNSTILE_SECRET_KEY=...` | The site keys stay. |
| Expo access token | expo.dev, account settings. | `supabase secrets set EXPO_ACCESS_TOKEN=...` | Revoke the old token. |
| Auth forwarding key | Supabase, Project Settings, API Keys: create a new secret key. | `supabase secrets set AUTH_FORWARDING_KEY=...` | Try a kid sign-in, then delete the old secret key. |
| Cron secret | Make a long random value. | `supabase secrets set CRON_SECRET=...` and the scheduled jobs that send it. | Run `weekly-report` once by hand to check. |
| Sentry DSN | Sentry, project settings, Client Keys: new key, then disable the old one. | `SENTRY_DSN` on the functions and the web host, `EXPO_PUBLIC_SENTRY_DSN` in EAS. | A DSN is not secret, but rotating it stops events from an old build. |

After a rotation, check the health endpoints and sign in once as an admin and as a parent.

## Turn a feature off

- **A switch.** An admin turns a feature off in the web panel: **Settings, Features**, untick the feature, **Save settings**. Each switch has a one-line explanation there, the change is written to the audit log (panel, Audit log), and turning it on again is the same tick. No SQL is needed. Behind it, each switch is an `app_settings` row named `feature.<name>` holding `true` or `false`, written public so the apps can read it; the list and the defaults are `FEATURE_DEFAULTS` in `packages/shared/src/features.ts`, and while a row is missing the default applies. What each switch does:
  - `whatsapp_codes` "WhatsApp codes" (default off): WhatsApp codes for the second step are offered only when it is on and the Twilio secrets are set. When it is off, `two-step-state` stops offering WhatsApp and `two-step-whatsapp` and `two-step-verify` refuse WhatsApp codes (`not_configured`); the store review account still gets its fixed code. Careful (the panel says so next to the switch): an adult whose only second step is WhatsApp cannot finish signing in while it is off.
  - `parent_second_step` "Second step for parents" (off for the launch, docs/adr/0132; a missing row reads as on): off, parents sign in with email and password only. Turn it on together with `whatsapp_codes`, once Twilio works: every parent is then asked for a second step at the next use, signed-in ones included. Turning it off again asks for none.
  - `attachments` "Files" (default on): when off, the phone app hides the files of a lesson, a class and a kid, and the web panel hides a class's files (its page answers "not found"). The server does not refuse: `attachment-url` and the admin's Attachments page in the panel keep working.
  - `teachers` "Teachers and classes" (default off, docs/adr/0124): off hides every page and text about teachers and classes in both apps, `invite-teacher` and `set-role` refuse to make a teacher (`feature_off`), and the database refuses new classes and class members. While it is off, Settings does not list it or `teacher_mode`: the ADR has the SQL that turns it on.
  - `parent_invites` "Parent invitations" (default off, docs/adr/0130): on, an admin can invite a parent by email from People in the panel, while the website's parent area is open (`PARENT_WEB`). Off, the panel does not offer it and `invite-parent` refuses (`feature_off`); parents already invited keep their accounts. Turn it on only while the website is open to parents: the link of the email ends there.
  - `complete_lessons_only` "Complete lessons only" (default on, docs/adr/0137): on, kids and parents see a lesson only when it has notes, a quiz and a lab (a recap: a ready video, notes and a lab; docs/adr/0202), and a chapter's exam only when every lesson of the chapter is complete. The database applies it. Turning it off shows them every published lesson, also the ones that are not finished.
  - `question_figures` "Pictures in questions" (default off in the code, docs/adr/0135): on, quizzes and exams show the pictures drawn from data. Off, the functions send no picture, the apps say that it cannot be shown, and a lesson pack with such a picture is refused. Turning it off takes the pictures out of questions that need them, so kids cannot answer those until it is on again.
  - `teacher_mode` "Teaching in the phone app" (default on): when off, the phone app shows a teacher no class list. The server does not refuse.
  - `mini_player` "Small video window" (default on): when off, the lesson video does not shrink into the in-app window. Nothing on the server.
  - `notifications` "Notifications" (default on): when off, `send-notification` writes no inbox row and sends no push; the events raised meanwhile are closed unsent, so turning it on again sends only what happens after, not a burst of old news. This includes the notice a parent gets when a child signs in on a new device (and the older device is signed out): while the switch is off, parents are not told. Whether that notice should be sent anyway is the owner's decision (review of 15 Dec, C-W3). The phone app hides the Inbox tab, the offer to turn on push and the push row of the notification settings, and stops registering its push token. Receipts of pushes already sent are still read.
  - `weekly_email` "Weekly email" (default on): when off, `weekly-report` sends nothing and records nothing (it answers `switched_off`), so turning it on again within the Sunday evening window still sends that week's report. The phone app hides the parents' weekly email toggle, and the website's Settings page says that it is off for everyone. Each parent's own choice in `notification_prefs` is kept.
  The apps read the switches when they load (the phone keeps them up to 10 minutes); the functions read them on every run.
- **Other ways to stop pushes and emails.** Use the switches above first. Removing the Edge Function secret `EXPO_ACCESS_TOKEN` also stops every push (inbox rows are still written), and nothing else. Removing `RESEND_API_KEY` stops every email our functions send, the sign-up and forgotten-password codes included: no parent can sign up or reset a password. To stop only the weekly email, use its switch. On production, remove either key in GitHub's environment `production` too, or the next run of "Production environment" puts it back. Each parent can also turn off pushes and the weekly email in the phone app's notification settings, and the weekly email on the website under Settings (both stored in `notification_prefs`).
- **A missing service.** Removing a service's variables (for example the Mux or Resend ones) turns its feature off where the variables are read, and everything else keeps running.
- **Free period.** `free_period` controls `can_access_lesson()`: turning it off closes every lesson that is not marked Free, for every kid without Pro. Do not use it to stop an incident. Before it is ever turned off, an admin must mark the free lessons in the panel (Content, then a subject: the Free or Pro label of each lesson, or "Make all lessons Free" in a chapter's menu). Every lesson is Pro until then, so with none marked a kid without Pro could open nothing. A lesson's notes and files are not behind payment yet: only video, quiz and exam are.
- **Monitoring.** Remove `SENTRY_DSN` (or `EXPO_PUBLIC_SENTRY_DSN` with an EAS Update) to stop sending events. Expo Observe stops when the build has no EAS project id; it can also be turned off for a build with `dispatchingEnabled: false` in `apps/mobile/src/lib/observe.ts`.

## End-to-end flows

### Web panel (Playwright, in CI)

The `e2e` CI job starts the local Supabase stack, builds the web panel against it and runs the `live` Playwright project, which includes the admin content flow (`apps/web/e2e/admin-content.live.spec.ts`): sign in with the second step, create a lesson, a question and a quiz with that question. The `web-build` job runs the smoke flow, the accessibility check (`pnpm a11y`: axe, WCAG 2.1 AA, on every main screen) and the screenshots.

To run the live flows on a computer with Docker: `supabase start`, then build the panel with `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_ANON_KEY` from `supabase status`, and run `pnpm --filter @ig-skool/web e2e:live` with the `E2E_*` variables the CI job sets.

### Phone app (Maestro, by the owner)

Maestro needs a simulator or a device, so it does not run in CI. The flows are in `apps/mobile/.maestro/`: the kid signs in, watches the first lesson and takes its quiz. `kid-exam.yaml` still opens an "Exam" tab in the first lesson, which the app no longer shows (a lesson's tabs are notes, common mistakes, quiz, lab and files; the exam belongs to the chapter, `apps/mobile/src/features/learn/model/lesson.ts`), so expect it to stop there until it is moved to the chapter's exam.

1. Install Maestro (`curl -fsSL "https://get.maestro.mobile.dev" | bash`) and Java 17.
2. Start the local stack with the seed and the functions: `supabase start`, `supabase db reset`, `supabase functions serve`.
3. Build and start a development build pointed at it (`EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` from `supabase status`; on Android use `http://10.0.2.2:24321`).
4. Run `maestro test apps/mobile/.maestro -e APP_ID=<bundle id>`. The first run on a device asks for a device code: run once, read the code in the parent's app (sign in as `parent@example.com`, open Sam, "Code for a new device", then "Show a code") and run again with `-e DEVICE_CODE=<code>`.
5. The exam allows 2 attempts: `supabase db reset` before running the exam flow a third time. Without Mux the video flow checks the lesson and its notes only.

## Coverage

CI prints a coverage table in the job summary of `checks` (shared package, web panel, phone app) and `functions` (Edge Functions). It is a report, not a gate: there is no threshold, so nobody is pushed to write tests that touch lines without checking behaviour. Read it to find logic with no test, such as a branch of a marking rule or an error path of a function, and test that behaviour.

## Database types

`packages/shared/src/database.types.ts` is generated from the migrated database by the Supabase CLI. The `db` job generates it again and fails when the committed file differs, printing the diff. After a migration: `supabase start`, `supabase db reset`, `pnpm --filter @ig-skool/shared gen:types`, and commit the file. Without Docker, push, then apply the diff printed in the `db` job's log (its `+` lines are the generated file).

## CI and the local stack's ports

The local Supabase stack uses ports 24320 to 24329 (`supabase/config.jsonc`), not the CLI's default 54320 to 54329. The defaults lie inside Linux's ephemeral port range (32768 to 60999), so any outgoing connection, such as a download in an earlier step, can hold one as its source port while it is open and for about 60 seconds after it closes. The next container then fails with "address already in use". Reserving the ports with `net.ipv4.ip_local_reserved_ports` was not enough: it stops new connections from taking them, but does not free one that is already taken. Keep the stack's ports below 32768.

If a job still fails with "address already in use", read its "Show the stack's ports" step, which lists any holder, and look for a second `supabase start` in the same job. On a computer where the stack was running on the old ports, run `supabase stop` before pulling this change, then `supabase start`, and update any local `.env` that names port 54321.
