# 0180 Ready for a private repository

- Status: accepted
- Date: 2026-12-31
- Work item: W493
- Answers: the first choice of O-28 (docs/REVIEW_LOG.md)

## Context

On 31 December 2026 the repository was private for about 40 minutes and nothing could be merged or sent to
production: `checks` could not fetch `main`, CodeQL is not offered for a private repository on GitHub Free
or Pro, `web-build` was cut at its 20 minutes, and a phone test ran past its 5 seconds, because the
machines of a private repository have half the processors. The owner: "Fix it as in near future we will
make it private."

## Decision

- The fetch of `main` in `checks` signs in with the read-only token of the run, for that one command. The
  checkouts still keep no credentials.
- A second scan, `code scan`, runs in both cases: Semgrep Community Edition, pinned with hashes, with the
  public rules at one fixed commit. It covers `apps`, `packages`, `supabase`, `scripts` and `.github`,
  fails on a finding of the level ERROR, and first has to find a hole in a sample of its own.
- CodeQL stays as it is while the repository is public and does not start in a private one.
- `gate.sh` asks GitHub which of the two it is, and wants 14 or 11 named checks.
- Every job that reads the runs of GitHub names `actions: read` (W513): without it a private repository answers
  403, and production refuses to deploy.
- `web-build` may take 45 minutes, `checks` 30, one phone test 20 seconds.

## Consequences

- A job that reads the workflow runs needs `actions: read`; a public repository did not ask for it. The first private
  "Production environment" run stopped there with 403 on 31 December 2026, so its deploy job, "Publish lessons to
  production" and "Deploy test server" have it now.
- The lab tests ran six at a time on two cores and 18 of 872 ran past their 30 seconds. They now run three for every
  two cores, the share they always had. No limit and no test changed.

- In a private repository the scan is weaker: Semgrep's free edition reads one file at a time, while CodeQL
  follows data from file to file. With GitHub Team and Code Security CodeQL can come back.
- Labs, lesson videos and tooling are not in the new scan: they write their own fixed HTML, which its rules
  report as a hole each time.
- GitHub's plan, the run minutes and the secrets of `production` cannot be solved in code: `docs/SETUP.md`,
  "Before the repository becomes private".
