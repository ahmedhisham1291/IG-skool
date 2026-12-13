# Load test (k6)

A script the owner runs by hand against a **staging** Supabase project to see how many students
the backend carries at once. It is not part of CI and must never point at production: it signs in
as real test kids, writes progress and uses exam attempts.

It needs [k6](https://grafana.com/docs/k6/latest/set-up/install-k6/) on the machine that runs it;
nothing is added to the apps.

## What it does

- `mixed` (ramps to `PEAK_VUS`, default 500, over `RAMP`, holds for `HOLD`): each virtual kid
  reads the home and lesson data, sends a video heartbeat every 30 seconds (`save-progress`, the
  main load), and now and then starts the quiz and answers a question.
- `exam_burst` (`BURST_VUS`, default 300, at `BURST_AT`, default 8 minutes in): every kid starts
  the exam, then all submit on the same 30-second mark, spread by up to `SPREAD_S` seconds
  (default 10, as the phone does; `SPREAD_S=0` is the worst case). An exam stored as `expired`
  counts in `exam_expired`, which must stay 0.

## Before running

1. A staging project with the migrations, functions and seed of this repository (never the
   production project). Set `free_period` to true.
2. One live lesson with a ready video, its quiz and its exam. Give the exam a high
   `max_attempts` (every run uses one attempt per kid) and a time limit longer than the test.
3. Test kids, each signed in once, and their access tokens in `tokens.json`:
   `[{ "access_token": "..." }, ...]`. Kid sign-in is limited per device, per address and per
   child (docs/adr/0025), so make the tokens over time, or with the limits raised on staging only.
   Tokens last an hour: make them just before the run. Keep the file out of git.
4. Tell Supabase support or check your plan before a large run on a hosted project.

## Running

```sh
k6 run -e STAGING_ONLY=yes -e TARGET_URL=https://<staging-ref>.supabase.co \
  -e ANON_KEY=<publishable key> -e TOKENS=./tokens.json \
  -e LESSON_ID=<uuid> -e QUIZ_ID=<uuid> -e EXAM_ID=<uuid> \
  -e PEAK_VUS=500 -e BURST_VUS=300 tooling/load-test/load.js
```

## What to watch

- k6: `http_req_failed` under 1%, p95 of `save-progress` under 0.8 s, `exam_expired` 0,
  `exam_submit_lag_ms` well under the 75-second grace (docs/adr/0031), and any 429
  (`rate_limited`) or 5xx.
- Supabase dashboard, during the run: database CPU and memory, active connections against the
  plan's limit, Edge Function invocations, duration and errors, the API request rate, and
  Auth errors.
- The database afterwards: `select status, count(*) from attempts group by 1` for the burst,
  and the size of `rate_limits` (pruned by housekeeping).

Raise the numbers step by step (100, 300, 1000 kids) and note where p95 or errors turn.
