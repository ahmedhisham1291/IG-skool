# 0083 Production follows main by itself: the server first, then the panel

- Status: accepted (amended by 0091: a merge reaches production only after CI passed for it, since
  28 December 2026 also one that changes only the website; the panel check is no longer cancelled by
  a newer merge)
- Date: 2026-12-15
- Amends: 0060, 0068, 0075

## Context

Vercel deploys the production web panel (`ig-skool`) on every merge to `main`; the production
server (migrations and Edge Functions) moved only when the owner ran "Production environment" by
hand. After a merge that changes the database the production panel ran ahead of its server and
its pages failed (seen on test on 14 December, #85 to #87). The owner, not an engineer, decided
that production must follow `main` by itself, with one-time steps from him and nothing after.

## Decision

- **The server: "Production environment" also runs on a merge.** The same workflow gets a `push`
  trigger on `main` with the paths of "Deploy test server" (`supabase/**`, `packages/shared/**`,
  `tooling/functions-deploy/**`, `scripts/lib/hosted.sh`, its own script and workflow). It runs
  the same `scripts/prod-env/configure.sh` in the same job and environment: guards, then the
  refusal of older code (0075), then migrations, then functions, then settings. A merge run
  confirms with the switch instead of the typed word and takes the panel address from it; a run
  by hand is unchanged. The deploy step keeps its name, so `server-check.mjs` counts merge runs as
  deploys exactly like hand runs, and "App update", "App build" and "Publish lessons to
  production" see them with no change.
- **The switch: the repository variable `PRODUCTION_PANEL_URL`.** A `gate` job outside the
  environment reads it. Unset (production not set up), the merge run ends green with a notice and
  its deploy job is skipped: no approval is asked, no production secret is read, and
  `server-check.mjs` does not count the run (its deploy step never ran). The owner sets it last,
  after his first run by hand is green. Its value is the panel address because the script writes
  that address into the auth settings on every run; a fixed default would undo a later domain
  change. A repository variable, not an environment one, because a job's `if` and a job outside
  the environment cannot see environment values.
- **The panel: a Vercel Deployment Check.** Vercel's Deployment Checks hold a production build
  back from the production domains until chosen GitHub checks have passed on its commit; the
  setting is per project, needs no token, and leaves `ig-skool-test` deploying from Git as before.
  The new read-only workflow "Production panel" runs on every merge with one job, "Production
  server holds this commit", which runs `server-check.mjs production` with a wait: green at once
  when the server holds the commit's server code (a lesson or panel-only merge), otherwise it
  waits while a "Production environment" run on `main` is queued, waiting or running (up to 45
  minutes), then answers. `server-check.mjs` now waits for the target's own automatic deploy on
  production too, but only when `WAIT_S` is given: app releases to production still refuse at
  once; "Publish lessons to production" (which already passed `WAIT_S`) now waits for a running
  production deploy instead of refusing.
- **Rejected: a deploy hook with Git deployments off for one project.** Vercel's
  `git.deploymentEnabled` lives in `apps/web/vercel.json`, shared by both projects, and Vercel
  staff state that the per-project "Ignored Build Step" set to "Don't build anything" cancels
  deploy-hook builds too, with no variable telling a hook build from a Git build. A Vercel token
  in GitHub (to deploy or promote) would hold far more than this needs.
- **Concurrency.** "Production environment" keeps its group without cancelling: a deploy is never
  cut in the middle; a newer merge waits, and GitHub replaces an older waiting run with the newer
  one, which carries its code. "Production panel" cancels an older waiting check: it only reads,
  and the older build then stays unpublished while the newer one carries its code.
- **Required reviewers.** With the owner as required reviewer every merge run waits for his
  click, and the panel with it (consistent, but not automatic; the panel check gives up after 45
  minutes). The one-time steps untick it and keep `main` as the only deployment branch. Cost: the
  hand-run production workflows no longer wait for approval either; they still need `main` and
  the typed word.

## Consequences

- The first merges after this one, before the owner's steps: each server merge leaves a green
  "Production environment" run with a notice and nothing deployed; every merge leaves a green
  "Production panel" run with a notice; Vercel keeps deploying the production panel on every
  merge as before.
- A failed production deploy is a red run on `main` (read by the morning and night reviews; GitHub
  also emails the account whose merge started it), the panel stays on the build that matches the
  server, and the next server merge, or a run by hand, tries again. A build held this way is not
  published later; the next merge's build is.
- A commit pushed with `[skip ci]` starts no workflow, so its panel build is never published
  (Deployment Checks wait for a check that never comes); the next merge publishes.
- Each merge now reads GitHub about seven times for the panel check, plus one look every 30
  seconds while a production deploy runs: well inside the token's hourly limit.
- Only real runs can show: that Vercel's check holds the `ig-skool.vercel.app` domain as it holds
  custom domains, and how Vercel shows a held build. If it does not hold it, the server still
  deploys by itself and the panel goes first as before this record.
- Runs by hand and merge runs share one queue. A run by hand that is still waiting when a newer
  merge run arrives is replaced by it (GitHub keeps one waiting run per group) and shows as
  cancelled: start it again. The refusal of older code (0075) applies to every run.
