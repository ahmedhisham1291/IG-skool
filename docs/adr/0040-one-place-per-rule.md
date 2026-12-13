# 0040 One place per rule: exam attempts, exam defaults, deploy and schema checks

- Status: accepted
- Date: 2026-12-13
- Work item: W37

## Context

An architecture review found rules written more than once and checks that nothing enforced:

- The exam attempts rule lived in four places: `attemptsLeft` and `examFinished` in `packages/shared/src/api/solutions.ts`, `examAttemptsLeft` in `progress.ts`, the phone's own `attemptsLeft` with hard-coded defaults (20 minutes, 2 attempts) in `features/assessments/model/intro.ts`, and `used >= max` in `start-attempt`.
- The admin's exam defaults (`exam.default_time_limit_s`, `exam.default_max_attempts`) were never applied: the builder and lesson packs always sent 1200 seconds and 2 attempts, and the trigger `set_exam_defaults` only fills empty values.
- `cleanFileName` had two differing copies; `canRemove` and `hasMethod` were the same in both apps.
- Functions could be deployed from a stale `_vendor` copy of `packages/shared`.
- The current SQL is spread over forward-only migrations (`strong_session()` is redefined three times), so a reader cannot see the database as it is.

## Decision

- `packages/shared/src/api/exam-attempts.ts` holds the rule: `attemptsLeft`, `canStartAttempt` and `examFinished`. `examAttemptsLeft` delegates to it. The phone and `start-attempt` call it. The phone has no limits of its own: an exam row comes with both (constraint `assessments_exam_limits`), and a row without them is an error.
- The settings are the one source of exam defaults. The builder starts with empty limit fields and sends `null` for an empty one; a lesson pack may leave the limits out. The trigger fills them from the settings. `EXAM_DEFAULTS` stays only as the fallback when a setting row is missing, the same one the trigger uses.
- `cleanFileName` (attachments) and `hasSecondStep` / `canRemoveSecondStep` live in `packages/shared`; the apps re-export them under their old names.
- `pnpm functions:deploy` (`tooling/functions-deploy/deploy.mjs`) is the one deploy path: it syncs, compares a hash of `packages/shared/src` with the copy and refuses to deploy on a difference. `functions:check` in CI makes the same comparison. The Test environment workflow uses the script.
- `supabase/schema/public.sql` is a dump of the public schema after all migrations (`supabase db dump --local --schema public`, the CLI's own dump, with pg_dump's per-run `\restrict` lines removed). The `db` job fails when it differs and uploads the new dump as the `schema-snapshot` artifact. Migrations stay the source; the snapshot is for reading and review.
- `packages/shared/src/api/access.ts` mirrors `can_access_lesson()` for display (`canOpenLesson`), so that plans can give a per-lesson answer later in one place (ADR 0042).

## Options considered

- Pre-fill the builder from the settings: editors may not read the private exam settings, so the form would need a new function; sending `null` reuses the trigger that already exists.
- A declarative schema (`supabase db schema declarative`): would change how migrations are written for every work item. A checked dump changes nothing for authors except one generated file.
- A git hook for `functions:sync`: hooks are not shared by a clone; a deploy script is.

## Consequences

A pull request that adds a migration must also commit the new `supabase/schema/public.sql`: from the `schema-snapshot` artifact of its `db` job, or, where artifacts cannot be downloaded, with `gh api repos/<owner>/<repo>/actions/jobs/<job id>/logs | node tooling/schema-snapshot/from-log.mjs` (the job prints the dump, gzipped, in its log). A new exam in the builder shows empty limit fields with the hint that the settings fill them. Deploying with a plain `supabase functions deploy` still works but is not the documented path.

Two pull requests that each add a migration can both be green and still leave `main` with a stale snapshot when the second merges without a rebase. The `db` job on `main` then fails with the same message, and the next pull request commits the new file.
