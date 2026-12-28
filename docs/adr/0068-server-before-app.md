# 0068 Server first, then app: automatic test deploys and a server check before app releases

- Status: accepted
- Date: 2026-12-14
- Work item: W69

## Context

On 14 December every quiz on the test app answered 400: the app (updated over the air from
`main`) sent `resume_only` to `start-attempt` (0054), but the test project still ran the
functions deployed by hand the day before, and functions refuse unknown fields. Only "Test
environment" deployed all functions, by hand; "Publish lessons" deployed three.

## Decision

- **Test follows main by itself.** "Deploy test server" applies pending migrations, then deploys
  every function, after each merge that changes `supabase/`, `packages/shared/` or the deploy
  tooling. Deploy-only (no seed, settings, secrets or admin), one run at a time, refuses
  production (0060). "Publish lessons" no longer deploys on its own account (changed by 0075,
  which replaced "keeps its own idempotent migration and three-function deploy"): a publish run first
  checks the server; production refuses a server behind the commit, and test deploys its three
  functions only as a fallback when the server runs nothing newer than this commit.
- **Production stays by hand** ("Production environment"), run before a production app release
  when server code changed. (Changed by 0083: once the owner's one-time steps are done, a merge
  that changes server code starts "Production environment" by itself; by hand remains possible.
  Changed by 0091: only once CI has passed for the commit.)
- **Release order.** Functions keep refusing unknown fields (a security rule). Instead an app
  update or build checks that the target server already carries every server change of the
  commit it sends: the server's commit is the head of the latest successful run of its deploy
  workflow on `main`, and GitHub's compare API lists what changed after it
  (`scripts/app-update/server-check.mjs`). Test waits up to 15 minutes for the deploy that the
  same merge started; production refuses at once and says to run "Production environment".

## Consequences

- No server secret or function change is needed to know what a server runs, and nothing reads
  the project from the app workflows. A deploy made outside these workflows is not seen. Since
  0075 the only other route is the test publish fallback above, which never puts older code over
  newer; only runs whose deploy step ran count, and a deploy refuses a commit that lacks server
  code the server already runs, so a re-run of an old run cannot put old code back.
- The production web panel is not part of this order: Vercel deploys it on every merge to `main`
  while the production server waits for "Production environment" (docs/PRODUCTION_ENVIRONMENT.md,
  "Run it again"). Since 0083 a Vercel Deployment Check holds each production panel build until
  CI has passed for its commit and the production server holds that commit's server code (0091).
- A change of `packages/shared/src` that is app-only still waits for the test deploy (about two
  minutes) and needs a production deploy before a production release: cheap and on the safe side.
  One generated file is excepted (W110): `packages/shared/src/labs/slugs.generated.ts`, the
  apps' list of bundled labs, which no function or SQL reads (lab slugs are checked by pattern),
  so a lesson merge that adds a lab does not count as a server change. Nothing else is excepted.
- Each look reads the deploy runs once, unfiltered, and answers "deployed" and "still running"
  from that one read; after a running deploy finishes it looks again three times, 5 seconds
  apart, before "behind" (W110: two reads disagreed on d2e50ee). Test still waits at most 15
  minutes and production still refuses at once.
- A server change that removes or renames a field the app sends must wait until no phone runs
  the old app.
