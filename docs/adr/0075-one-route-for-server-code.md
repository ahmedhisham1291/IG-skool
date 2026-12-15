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

- **What "server code" means, without file lists.** For a commit, its server code is, per server
  path (`supabase/functions`, `supabase/migrations`, `packages/shared/src`), the newest commit in
  its history that touched that path (`GET /commits?sha=<commit>&path=<path>&per_page=1`). A
  server holds it when each of those commits is in the deployed commit's history (the compare
  endpoint's `status`: `ahead` or `identical`). GitHub cuts the compare file list at 300 files,
  and lesson merges change about 20 files each, so the earlier rule (read the changed files) took
  about 14 lesson merges in a row for a server change; ancestry never reads a file list. A commit
  that touched only a test file under those paths counts as server code: on the safe side.
- **Only real deploys count.** Per workflow, the newest successful run on `main` whose deploy step
  (named in `DEPLOY_STEPS`; a test keeps the names equal to the workflows) succeeded, read from
  the run's jobs; a run whose gate skipped the step is passed over.
- **A read error is never "behind".** Any failed GitHub call ends the check with exit 2 ("GitHub
  could not be read"), distinct from exit 1 ("behind" or "refused"), and every caller says so.
- **The wait waits only for a deploy that is coming.** On test the check waits (up to 15 minutes,
  every 30 seconds) only while a "Deploy test server" run on `main` is queued or in progress;
  otherwise it answers at once. This also fixes "App update" on test.
- **Deploys never put older server code back.** `scripts/test-env/deploy.sh` and
  `scripts/prod-env/configure.sh` ask `server-check.mjs deployable` before they change anything,
  and refuse (red, nothing changed, "start a new run from main") only when the server's last real
  deploy already holds server code that the run's commit lacks: a re-run of an old run. A run
  whose commit is older than `main`'s head but newer than what is deployed (a merge that lands
  while the run starts, or while the owner's production run waits for approval) deploys as before;
  the newer run follows. There is no "force": going back is a revert merged to `main`.
  "Test environment" (by hand, any branch) is left as it was.
  - GitHub unreadable on **test**: a `::warning`, and the deploy goes on: the automatic deploy after
    a merge matters more than the rare re-run case, and the next merge's deploy corrects it.
  - GitHub unreadable on **production**: refused, "GitHub could not be read, start the run again".
    The run is by hand, so someone is there to start it again, nothing has changed yet, and
    production is where putting old code back would reach families.
- **Publish runs check before they deploy.** `publish-run.sh open` first asks whether the
  project's server holds this commit's server code.
  - Production: when it does not, the run stops before anything is changed and says to run
    "Production environment" first; when GitHub cannot be read, it stops and says to start the run
    again. When it does, nothing is deployed: the server already has it.
  - Test: when the server holds it, nothing is deployed. When a server deploy is running, it waits
    for it (so a combined merge no longer runs two `db push` at once). When the server is still
    behind, the run applies the migrations and deploys its three functions only when the server
    runs nothing newer than this commit (the first run on an empty project, or a failed server
    deploy); otherwise it deploys nothing, leaves a notice and publishes. When GitHub cannot be
    read, it deploys nothing, leaves a `::warning` and publishes (the run ends green).
- The two publish workflows get `actions: read` to read the deploy runs.

## Consequences

- One check makes: one runs list per deploy workflow, one jobs answer per run looked at (usually
  one), three commits-by-path, and up to three compares per deployed commit: 7 to 13 calls on
  test, 5 to 8 on production, plus one runs list per 30-second wait.
- A content-only merge no longer touches the server at all, however many lesson merges came since
  the last server merge. A combined merge publishes after the server deploy, a few minutes later
  than before. A publish run queued for an hour behind newer server merges finds the server ahead
  of its commit and deploys nothing.
- A failing "Deploy test server" makes the next publish run deploy its three functions itself, at
  once, as before 0075.
- A deploy run now reads GitHub's API: on test a read error is a warning, on production a refusal.
- The production panel still follows `main` through Vercel before its server. That is written
  down for the owner (docs/PRODUCTION_ENVIRONMENT.md, "Run it again"); whether to gate it is the
  owner's decision, not this record's. (The owner decided: 0083 deploys the production server
  after each server merge and holds the panel until its server code is there. The refusals above
  apply unchanged to those runs; production runs by hand are no longer the only route, and
  "Publish lessons to production" now waits while a production deploy is running, as test does.)
