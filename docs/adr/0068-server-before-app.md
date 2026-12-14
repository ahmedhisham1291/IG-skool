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
  production (0060). "Publish lessons" keeps its own idempotent migration and three-function
  deploy so a publish run never waits on another workflow.
- **Production stays by hand** ("Production environment"), run before a production app release
  when server code changed.
- **Release order.** Functions keep refusing unknown fields (a security rule). Instead an app
  update or build checks that the target server already carries every server change of the
  commit it sends: the server's commit is the head of the latest successful run of its deploy
  workflow on `main`, and GitHub's compare API lists what changed after it
  (`scripts/app-update/server-check.mjs`). Test waits up to 15 minutes for the deploy that the
  same merge started; production refuses at once and says to run "Production environment".

## Consequences

- No server secret or function change is needed to know what a server runs, and nothing reads
  the project from the app workflows. A deploy made outside these workflows is not seen; there is
  no such route.
- A change of `packages/shared/src` that is app-only still waits for the test deploy (about two
  minutes) and needs a production deploy before a production release: cheap and on the safe side.
- A server change that removes or renames a field the app sends must wait until no phone runs
  the old app.
