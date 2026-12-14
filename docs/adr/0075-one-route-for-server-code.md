# 0075 One route for server code: publish runs check, deploys refuse older code

- Status: accepted
- Date: 2026-12-14
- Amends: 0068

## Context

ADR 0068 says server code reaches a project only through "Deploy test server" and "Production
environment", and `scripts/app-update/server-check.mjs` reads those runs to decide whether an app
may go out. The night review of 14 December found four ways the record and the server could part:

1. "Publish lessons" (`scripts/content/publish-run.sh open`) ran `supabase db push` and deployed
   `content-publish`, `mux-upload-url` and `mux-webhook` from its own commit, unrecorded. On test, a
   publish run that waited behind a long one could put an older commit's functions over newer
   ones; a merge that changed lessons and `supabase/` ran two `db push` within seconds (runs
   49339142007 and 49339142005 on fcd59c9). On production, "Publish lessons to production" at a
   newer `main` would apply every new migration and three new functions, leaving every other
   function old against a new database.
2. "Deploy test server" ends green without deploying when `SUPABASE_ACCESS_TOKEN` is missing, and
   the check took any green run as a deploy.
3. A re-run deploys the old commit again: GitHub's documentation ("Re-run workflows and jobs")
   says a re-run uses "the same `GITHUB_SHA` (commit SHA) and `GITHUB_REF`" of the original event,
   is possible for 30 days, and is a new attempt of the same run (same run id, `run_attempt` + 1).
   The REST documentation does not state the order of the list the check reads
   (`/actions/workflows/{file}/runs?branch=main&status=success`); the runs of this repository come
   newest created first, and a re-run keeps its run and so, as far as can be told, its place. The
   server would then run the old code while the check believed the newest run's commit. Whatever
   the order, the fix below makes the question moot.
4. The production web panel is deployed by Vercel on every merge to `main`, ahead of a production
   server that moves only by hand (O-1 of docs/REVIEW_LOG.md showed this on test).

## Decision

- **Deploys refuse older server code.** `scripts/test-env/deploy.sh` and
  `scripts/prod-env/configure.sh` ask `server-check.mjs latest` before they change anything: when
  `main` changed server files (`supabase/functions/`, `supabase/migrations/`,
  `packages/shared/src/`) after the run's commit, the run fails, changes nothing and says to start
  a new run from `main`. So a re-run of an old run cannot put old code back, and the newest
  recorded deploy stays what the server runs. A run started from `main` by hand is always the head
  and passes; a run that waited while only lessons or docs merged still passes. There is no
  "force": going back is a revert merged to `main`. "Test environment" (by hand, any branch) is
  left as it was.
- **Only real deploys count.** The check takes, per workflow, the newest successful run on `main`
  whose deploy step (named in `DEPLOY_STEPS`, a test keeps the names equal to the workflows)
  succeeded, read from the run's jobs; a run whose gate skipped the step is passed over.
- **Publish runs check before they deploy.** `publish-run.sh open` first asks whether the
  project's server already runs this commit's server code.
  - Production: when it does not, the run stops before anything is changed and says to run
    "Production environment" first. When it does, nothing is deployed: the server already has it.
  - Test: it waits up to 15 minutes for "Deploy test server" (the deploy of a combined merge, so
    the two `db push` no longer overlap). When the server is current, nothing is deployed. When it
    is not, the run applies the migrations and deploys its three functions only if its commit is
    still `main`'s newest server code (the first run on an empty project, or a failed server
    deploy); otherwise, or when GitHub cannot be read, it deploys nothing, leaves a notice and
    publishes.
- The two publish workflows get `actions: read` to read the deploy runs.

## Consequences

- A content-only merge no longer touches the server at all. A combined merge publishes after the
  server deploy, a few minutes later than before. A publish run queued for an hour behind newer
  server merges finds the server current (it is ahead of the run's commit) and deploys nothing.
- The first publish on an empty test project, with no deploy on record, waits 15 minutes before it
  deploys its three functions; run "Test environment" first instead (docs/TEST_ENVIRONMENT.md).
- A failing "Deploy test server" makes every publish run wait 15 minutes, then do what it did
  before 0075.
- A deploy run now needs GitHub's API: when it cannot be read, the run fails and changes nothing.
- The production panel still follows `main` through Vercel before its server. That is written
  down for the owner (docs/PRODUCTION_ENVIRONMENT.md, "Run it again"); whether to gate it is the
  owner's decision, not this record's.
