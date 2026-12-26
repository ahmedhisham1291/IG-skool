# 0121 Lessons and app updates follow test to production by themselves

- Status: accepted
- Date: 2026-12-26
- Amends: 0060, 0064, 0083, 0091

## Context

The server and the panel already follow `main` to production (0083, 0091). Lessons, videos and
labs, and phone app updates, reached test by themselves but production only by hand. The owner
decided that everything in test goes to production by itself.

## Decision

- **One follower, by state.** "Production follows test" wakes when "Publish lessons", "App
  update", CI or "Production environment" ends on `main`. The event is only a wake-up:
  `scripts/app-update/production-follows-test.mjs` reads GitHub and decides for the newest commit
  of `main`. It starts the production run only when no run to test is queued or running,
  production does not have the same files (or a run sending them) yet, this commit was not tried
  yet, the newest test run that a merge started is green and holds every change to those files,
  CI passed for the commit, and the production server holds it (it waits up to 45 minutes for a
  running deploy, then asks everything again).
- **A red test run never counts**, whatever failed in it: the run's result does not say which
  lesson failed or why, and the cost of waiting for the next green run is small. A test run by
  hand does not count either (it may hold one lesson or be a dry run); running a failed merge run
  again does.
- **Nothing is lost.** A production lessons run names no lesson, so it compares every lesson with
  what production holds and sends what differs. A production run replaced in the shared queue, or
  a test run that failed, is covered by the next start. The follower does not start while a run to
  test waits, because GitHub keeps one waiting run per queue and would drop the test run.
- **One automatic try per commit.** A failed production run is not repeated for the same commit
  (no loop); the next commit of `main` whose CI passes tries again.
- **The run names say what was sent.** `run-name` marks a production run of every lesson and a
  production app update, so a run by hand of one lesson never counts as "production has it".
- **The commit is checked twice.** A start names `main`, not a commit, so it carries the decided
  commit and the production job is skipped when `main` has moved on; the newer commit decides.
- **Green means finished.** A production run used to end green while Mux still prepared videos,
  with their lessons left as drafts (21 December); the follower would then count production as up
  to date and never publish them. On production the publisher now ends red in that case
  (`--videos-must-finish`), so the next commit tries again; nothing is uploaded twice.
- **No money by itself.** The lessons run copies the recordings from test and never uses the voice
  API. The app path only sends an update; the fingerprint rule of 0064 sends nothing while no
  production build can run the code. App builds and store submissions stay by hand.
- **One switch**: the repository variable `PRODUCTION_PANEL_URL`, as for the server.

## Consequences

- Nobody looks at a lesson or an app fix on test before families get it: CI and the checks of the
  test run are what stands in between.
- A finished video reaches production from the render cache the test run saved: checking and
  uploading takes about a minute each (45 videos in 57 minutes on 21 December, none drawn again).
  When that cache is gone (GitHub removes it after 7 days without use) the production run draws
  the video again: 15 to 60 minutes for a rich one, inside its limit of 175 minutes; what does not
  fit is kept in the cache and goes on with the next commit.
- Test and production lessons share one queue, so a test run waits while production publishes.
- A test run that is queued in the few seconds between the last look and the start can still be
  replaced by the production run; the next change to lessons, or "Publish lessons" by hand, sends
  it.
