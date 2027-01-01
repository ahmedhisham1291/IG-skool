# 0189. The lab check runs in three parts at the same time

Date: 1 January 2027. Status: accepted (the owner asked for it on 1 January 2027).

## Context

Every lesson lab is played at phone and tablet size before a merge: 1,502 tests of 266 labs. On 1 January 2027 the
step "Lesson labs at phone and tablet size" took more than 20 minutes of the `web-build` job, while the next slowest job
needed 12. Each lab pull request waited for it, and so did the run on `main` that the release follows. ADR 0149 had
named jobs of their own as the next step, "not needed yet".

## Decision

1. The job `labs` runs three times at once, each with `pnpm labs --shard=N/3`. Playwright deals the tests out: every test
   runs in exactly one part. No test, project or retry changes.
2. The build, the smoke flow, the accessibility check and the screenshots stay together in the job `web-pages`.
3. `web-build` stays as the one name that the gate, the ruleset and the deployment check read. It waits for both and is green only
   when the pages and all three parts are green. It always runs, because GitHub counts a skipped check as passed.
4. Three parts, not more: the repository has 20 machines at once for all agents, and three parts end before the
   slowest other job does.

## Consequences

- The wait for a lab pull request is now set by the slowest other job. When a part takes longer than that, raise the
  number in the two places of `ci.yml` (`part` and `--shard`).
- Each part sets up its own machine, about half a minute.
- A failed lab is in the log of its part; the other parts still run to the end.
- On a private repository the three parts use about the same paid minutes as the one job did.

Check after a change of the number: the lists of `pnpm labs --list --shard=N/3` together are the list of
`pnpm labs --list`.
