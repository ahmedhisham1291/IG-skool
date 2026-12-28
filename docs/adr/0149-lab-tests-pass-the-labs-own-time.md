# 0149: The lab tests pass the lab's own time instead of sleeping

Status: accepted, 28 December 2026 (review finding 14-CI1)

## Context

The step "Lesson labs at phone and tablet size" (`pnpm labs`) took 13 min 57 s of the 19 min 32 s of the `web-build` job, and each new lab added about half a minute. Production waits for CI (ADR 0091). The 376 tests ran on two workers of a four-core machine, and most of their time was sleep: after every tap a test slept 120 to 700 ms for the lab's animation, and some waited seconds for a walk, a pour or a delay drawn by chance.

## Decision

1. **Waits pass at once.** `openLab` installs Playwright's clock in the page and makes `page.waitForTimeout(ms)` run the lab's own timers and frames forward by `ms`, in order, and move its CSS transitions on by the same amount. Everything that would have happened in that time has happened; nobody slept. It is done in `openLab`, not in each test, so a new lab's test is fast without its author knowing. Between waits the clock runs at normal speed, so `expect` polls as before.
2. **`passTimeUntil(page, locator)`** passes time in tenths of a second until something is on the page, for ends of animations and chance delays. It asserts nothing; the `expect` after it stays.
3. **No second scroll.** The tests scrolled to a button and then called `tap()`, which scrolls by itself. The first scroll is gone.
4. **Six workers on CI, and tests of one file may run side by side** (`fullyParallel`). A test mostly waits for the browser's next frame, so six fit on four cores.
5. **The job stays one job.** `web-build` keeps its name and its steps, so the ruleset, the deployment check and `gate.sh` need no change. Its limit is 20 minutes again.

No test, assertion or screen size was removed, and no retry was added.

## Result

On CI the step took 3 min 17 s for the same 376 tests, and the job 9 min 0 s. A new lab adds about 3 seconds, no longer half a minute: what is left is the browser drawing its frames and opening pages. When the step passes about 8 minutes again, which is some 90 labs away, split it with `--shard` into jobs that `web-build` needs and fails with.

## Options considered

- **Shards in jobs of their own**, with `web-build` needing them: more machines for the same sleep, and a setup for each. Not needed yet.
- **Reduced motion in the tests**: fast, but then the animations that most kids see are never run.
- **A browser without a frame limit**: no gain, drawing the frames is the cost.

## Limits

A lab's test must open the lab with `openLab`; a sleep in a page opened otherwise is a real one. Animations between two waits still take their real time, which `passTimeUntil` avoids.
