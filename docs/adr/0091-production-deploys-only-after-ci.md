# 0091 Production deploys a commit only after CI passed for it

- Status: accepted
- Date: 2026-12-15
- Amends: 0083 (and 0075, 0068 where they name the merge run)

## Context

Under 0083 a merge to `main` that touched server paths started "Production environment", whose
deploy job needed only the switch (`PRODUCTION_PANEL_URL`). Nothing waited for CI: a commit whose
CI failed, was cancelled or never ran went to production, migrations first. `main` is not
protected (the REST merge accepts a pull request with red checks), the owner's one-time steps
remove the required reviewers, and CI on `main` keeps one waiting run that the next merge
replaces, so many merged commits end with a cancelled CI run (five in a row on the morning of 15
December). Review finding C-W1.

## Decision

- **CI first, for the exact commit.** "Production environment" loses its `push` trigger and
  keeps only the run by hand (`workflow_dispatch`, typed word). Its first job, "CI passed for this
  commit", runs outside the `production` environment with no secret and waits for the CI workflow
  of `github.sha` on `main` (`scripts/app-update/production-follows-ci.mjs ci`): it goes on only
  when a CI run of that commit succeeded, and refuses at once when CI failed or was cancelled,
  after 10 minutes when no CI run is listed, after 80 minutes while CI still runs. The deploy job
  `needs` it.
- **A follower decides when.** The new workflow "Production follows CI" runs on `workflow_run` of
  CI (completed, branch `main`, push events of this repository). With the switch unset it ends
  green within seconds with the notice of 0083 and reads nothing more. Otherwise the script's
  `decide` mode starts "Production environment" (a `workflow_dispatch` with the switch's value as
  `panel_url`; the workflow token may start that event) only when CI succeeded, the CI's commit is
  still the newest on `main`, and production lacks a change under the old trigger paths
  (`DEPLOY_PATHS`: the last production deploy does not contain the newest commit of each path).
  A CI that failed on the newest commit while a server change waits makes the follower red.
- **Cancelled CI.** When a newer merge replaces a commit's CI, that commit is not deployed; the
  first later commit whose CI succeeds is, because the follower compares with what production
  last deployed, not with what the one commit changed. A later commit that changes no server file
  therefore still carries the earlier server change.
- **Runs by hand also need a green CI.** The typed word is not a review of the code, and a run by
  hand applies the same migrations to the same database; anyone who can merge can start one. At a
  quiet time the newest commit's CI is either green or still running (a run is only cancelled by
  a newer merge), so the rule costs a wait, not a dead end. A hand run while CI is red refuses
  with a line saying to start again once CI is green.
- **Why a follower and a dispatch, not a push trigger that waits or a `workflow_run` deploy.**
  `server-check.mjs` counts a deploy by the run's `head_sha` and the success of the step "Deploy
  to the production project", reading the 30 newest runs of the deploy workflow. A run on every
  merge (a push trigger without paths, or `workflow_run` on the deploy workflow itself) would fill
  that list with runs that deployed nothing, pushing the last real deploy out of sight and costing
  one jobs read per run. A `workflow_run` run's own `github.sha` is the tip of `main`, not the CI
  run's commit, which would mislabel the deploy. With the dispatch, the deploy workflow's runs stay
  deploys, each run deploys its own `head_sha`, and its CI job checks that very commit again (a
  merge between the decision and the dispatch only makes the run wait for the newer commit's CI).
- **The panel.** "Production panel" answers at once when the server already holds the commit;
  otherwise it waits for CI of its commit (no deploy starts before), then, as before, while a
  "Production follows CI" or "Production environment" run on `main` is queued or running
  (`AUTO_DEPLOYER.production` lists both). Timeout 140 minutes. A commit that carries a server
  change whose CI failed or was cancelled is red there, its build stays unpublished, and a newer
  merge's check (which cancels the older one) publishes the panel once its server is deployed:
  never red for ever, never ahead of the server. A commit without a server change passes at once
  without looking at CI, as before this record: web panel code whose CI failed still goes live.
  (No longer: see the addendum of 28 December 2026.)
- **Concurrency stays.** "Production environment": one run at a time, never cancelled in the
  middle, the newest waiting run replaces an older waiting one; the CI wait runs in a job outside
  the environment. Re-running an old run still cannot put older server code back: its CI job
  passes for its old commit, then `configure.sh` refuses older server code (0075). Re-running an
  old follower run reads the current tip and deploys nothing for an older commit.
- **Function deploy after the migrations (finding C-W4).** `push_schema` applies the migrations
  and then deploys the functions; when the function deploy fails, production runs the new schema
  with the old functions. The deploy is safe to repeat, so it is tried once more after 30 seconds;
  a second failure stops the run with a hint that the database is already updated and a new run
  is needed soon (the owner's guide says the same).
- **Migration order.** `supabase db push` (without `--include-all`) refuses a migration whose
  name sorts before the newest one applied, while CI builds a fresh database in name order. The
  CI `checks` job now fails a branch whose new migrations sort before the newest migration on
  `origin/main` (`tooling/migration-order`). It cannot see a migration that lands on `main` after
  the branch's last CI run; the owner's ruleset with "Require branches to be up to date"
  (docs/PRODUCTION_ENVIRONMENT.md, one-time step 4) closes that, since every merge then needs a
  green CI on a head that contains `main`. `--include-all` is rejected: it would apply an
  older-named migration after newer ones on a database with real families, in an order no CI
  build has run (a function redefined in it would silently undo the newer definition).
- **Merged migrations are never edited.** A hosted database that applied a migration's name skips
  that name on every later `db push`, so an edit, a deletion or a rename of a merged migration
  would leave the test server and production different from the repository (and from the schema
  snapshot CI checks) without a word. The same guard fails a head where a migration that `main`
  holds has other content (white space included), is missing, or is back under a new name. An
  edit or a rename gets "restore it exactly as on main and write a new migration"; a missing file
  gets both readings in order: rebase on `origin/main` if the branch is behind it, else restore
  the file and write a new migration. What `main` holds is read from its last 200 commits (the
  step fetches them), each file at the first content seen there, not from the tip alone: on a
  push to `main` the tip is the commit itself, and the run of the commit that brought an edit may
  have been cancelled by a newer merge, so every later run on `main` stays red until the edit is
  reverted or the editing commit is older than the 200 commits read (then the edit is the first
  content seen and `main` turns green without a revert; production deploys only a commit whose
  CI passed, so those 200 merges are the window to notice and revert it). A branch behind `main`
  (also by more than 200 commits; the CI checkout of a branch is one commit deep, so there is no
  merge base to read) lacks newer migrations: a missing file that sorts after every file of the
  branch that `main` also holds counts as not yet there, whatever new migrations the branch adds
  itself (only on the tip of `main` is every missing file refused). A missing file whose content
  is on the branch under a new name is a rename and is refused first. Known limit: a branch that
  deletes the newest migrations of `main` (sorting after every other merged file it keeps) without
  putting their content under another name passes, since it looks like a branch cut before them;
  `db push` then stops loudly on the remote versions it cannot find, and once the branch merges,
  the next run on `main` refuses the deletion. The one allowed rename is the fix described
  under "Migration order": a migration that reached `main` sorting before one `main` already held
  (the deploys refused it, no hosted database holds it) may be renamed or deleted.

## Consequences

- With automatic deploys on, every merged database change reaches production with no person
  approving it; CI on that exact commit is the only gate. Without the owner's ruleset on `main`
  a pull request can still be merged with red checks; its CI then runs again on `main` and
  production waits for it, but anything the tests do not catch goes out. A backup or
  point-in-time recovery must be on before the switch is set.
- A server change reaches production about one CI run (around 30 minutes, more while CI runs
  queue) after its merge, not minutes; the panel waits that long too.
- Merging this record's pull request starts no "Production environment" run; with the switch
  unset, the "Production follows CI" run after its CI ends green with the notice.
- The follower holds `actions: write` (to start the deploy workflow), the only write it has.

## Addendum, 26 December 2026: a migration out of order keeps `main` red (finding C-14)

- **What happened.** #361 merged the migrations `20261226220000` to `20261226220400` and the test
  server applied them. Eight minutes later #394 merged `20261226213000_free_lessons.sql`; its CI had
  passed against an older `main` and did not run again. "Deploy test server" refused the file, but
  CI on `main` stayed green: the guard compared new files with `origin/main`, and on `main` nothing
  is new. Production had applied none of these migrations, so its next deploy would have applied
  them all in name order, the refused one included, and the rename (#396) would then have stopped
  its deploys on a version the files no longer hold. The rename landed first, by luck.
- **The rule (#398, completed by #399).** A migration whose version was not after the newest one
  `main` held when it arrived fails the guard on every commit of `main` that holds it, edited in
  place or not, until it is renamed or deleted. Production needs a green CI, so it cannot apply the
  file under that name: that, and the refusal of the test server, is what "no hosted database holds
  it" above rests on.
- **Limits.** The arrival is read from the last 200 commits of `main` (50 until 27 December 2026);
  after that the guard cannot know and passes a file still there. One that was renamed on `main` was
  refused while the oldest commit read still held the old name; the next addendum ends that. The test server does not wait for CI, and its newest waiting deploy replaces an
  older one, so one deploy can carry both merges and apply the file in name order: look at that run
  before the rename.

## Addendum, 27 December 2026: a rename that `main` itself made is recognised

- **What happened.** With `main` at 5749e03 the guard failed on every checkout, `main`'s own
  included: "`20261226213000_free_lessons.sql` is on main and missing here". No migration was wrong.
  The oldest of the 50 commits read held that name without its arrival, so the guard took the
  repair of #396 for a deletion. #442 made CI read 200 commits, which only puts the same alarm off
  until the window starts there again.
- **The rule.** A file of the oldest commit read that `main`'s tip lacks counts as renamed by
  `main` when one commit took the old name away and brought a file with the same content, byte for
  byte, numbered after everything `main` held; `main`'s tip still holds that file unchanged; the
  old file was not the newest of the oldest commit read (then it cannot have come out of order);
  and the rename is at most 20 commits after that oldest commit. A checkout must then hold the new
  name: a branch that deletes, edits or renames it again is refused under that name.
- **Why 20 commits.** From the oldest commit alone, a repair cannot be told from a forbidden rename
  of an applied migration that was merged in spite of a red check. A misplaced file keeps `main`
  red and is renamed soon (two commits later on 26 December), so a rename far from the oldest
  commit is not excused: a forbidden one keeps `main` red for about 180 merges, until the window
  starts within 20 commits of it. After that only the deploys refuse it, on the applied version
  that no file holds. A misplaced file left for more than 20 merges can still raise the old alarm.
- **The way out for a branch.** A branch that still holds a name `main` renamed or deleted is
  refused with "rebase this branch on origin/main", not "rename it".
- `deployable.mjs` compares the files with the project's own list of applied migrations and
  `recheck.mjs` with the files `main` holds now. Neither reads history, so neither has this fault.

## Addendum, 28 December 2026: the website waits for CI of every commit (finding C-17)

- **What was wrong.** "A commit without a server change passes at once without looking at CI"
  (under "The panel" above) was chosen when the panel was for staff. The same Vercel project now
  carries the public website and the sign-in of parents. For 97c5fed "Production panel" was green
  ten minutes before CI ended, so website code that failed lint, types, unit tests or the browser
  flows could reach parents.
- **The rule.** "Production panel" first asks for CI of its own commit, whatever the commit
  changed, and is red unless CI passed. Then it looks at the server as before. Failed, cancelled and
  absent (10 minutes) CI, CI that still runs after 80 minutes and an unreadable GitHub are all red
  with a line that says which; none of them passes. CI has no path filter, so every merge has a
  run; a commit pushed with `[skip ci]` gets neither run and its build stays unpublished (0083).
- **A newer merge no longer cancels the check that runs.** The check now lasts as long as CI. If
  each merge cancelled the check before it, nothing would go live until a pause between merges
  longer than CI. Reckoned on the 199 finished CI runs of `main` from 20 to 28 December 2026, a
  merge would have waited up to 300 minutes (90% within 85) for a build that carries it; with
  `cancel-in-progress: false`, up to 75 (90% within 36). The checks then run one at a time in merge
  order, the newest waiting one replacing an older waiting one, as CI on `main` does, so an older
  commit's check never turns green after a newer one's. Waiting behind an older check costs a newer
  commit little: its CI waits for the older CI anyway, and it needs every server change the older
  one waits for.
- **Time limit.** The job may run 180 minutes (140 before): CI 80, the server twice 45, one minute
  between. The old limit was shorter than the waits together, and a job cut by its limit does not
  say why.
- **Costs.** A change of the website alone goes live about 12 minutes after its merge instead of
  within minutes, an urgent repair included. The owner can still publish a build by hand in Vercel
  (Force Promote), which skips every check.
- **Limits.** The check reads the workflow "CI" only. The code scan (CodeQL) is a workflow of its
  own; it runs on the pull request, before the merge. With automatic deploys off (the variable
  unset) the check is green with its notice and the website follows `main` without waiting, as
  before.
- **What to watch.** A CI job cut by its own time limit ends CI as "cancelled" and holds the
  website like a failure. On 28 December 2026 the `web-build` job took 17 to 19 of its 20 minutes,
  13 of them for the lesson labs, whose test grows with every lab. Its limit was raised
  to 35 minutes that morning to buy time, and went back to 20 the same night, when the labs step
  was made fast (docs/adr/0149).

## Addendum, 28 December 2026: every production job asks for CI (finding 14-C2)

- **What was wrong.** "Runs by hand also need a green CI" above held for "Production environment"
  only. The production jobs of "App update", "App build" and "Publish lessons to production" asked
  only whether the server holds the commit's server code, which is true at once for a commit that
  changes only the app or lessons. An iPhone build of a0f42ce (27 December) started 11 minutes
  before its CI ended, a lessons run of aa5111f (21 December) 3 minutes before; both CIs passed.
- **The rule.** Every job in the GitHub environment `production` needs a job "CI passed for this
  commit" that asks the same question (`production-follows-ci.mjs ci`) outside the environment.
  `scripts/app-update/production-needs-ci.test.mjs` reads all workflow files and fails when a job in
  that environment does not.
- **Exempt: `rollback` and `check` of "App update".** An undo is needed most when `main` is broken,
  and it sends no code of the commit; the check sends nothing. A dry run of the lessons is not
  exempt: it runs the commit's publishing code beside the production keys and writes a run key to
  the production database.
- **It looks for two minutes instead of waiting 80.** These runs hold a queue: a production update
  that waited for all of CI would keep a rollback behind it, and a lessons run would keep the
  lessons of test waiting. A refused run says to start again once CI is green. The two minutes
  cover GitHub listing a finished run late. "Production environment" keeps its long wait.
- **A refused run is not a try.** "Production follows test" gives each commit one automatic try
  (0121). A run by hand that ended in the CI job sent nothing, so it does not use up that try;
  otherwise starting an update too early would have kept it from going out by itself.
- **Cost.** A run started by a follower gains one short job (a checkout and one read of GitHub).
