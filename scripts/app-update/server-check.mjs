// Release order (docs/APP_UPDATES.md, "Release order"; docs/adr/0068, 0075): server code goes on a
// project before an app or a lesson run that may need it, and never older over newer.
// What a server runs: the head of the newest successful run on main of a workflow that deploys
// it ("Deploy test server" or "Test environment" for test, "Production environment" for
// production) whose deploy step really ran. A commit's "server code" is, per server path, the
// newest commit that touched it (the commits endpoint); a server holds it when that commit is in
// the deployed commit's history (the compare endpoint's status, never its file list, which
// GitHub cuts at 300 files).
// Usage (GH_TOKEN, GITHUB_REPOSITORY, HEAD_SHA):
//   node server-check.mjs test|production         does that server hold HEAD_SHA's server code?
//     Test waits up to WAIT_S seconds (default 900), but only while a "Deploy test server" run
//     on main is queued or in progress; otherwise it answers at once.
//   node server-check.mjs deployable test|production   may HEAD_SHA's server code go on it, that
//     is: does the server not already hold server code newer than HEAD_SHA's?
// Exit 0: yes; 1: no (one line says what to run; REPORT=quiet prints plain lines only);
// 2: GitHub could not be read (never reported as "behind").
// GitHub calls per check: one runs list per deploy workflow, one jobs answer per run looked at
// (usually one), three commits-by-path, and up to three compares per deployed commit; so test
// 7 to 13, production 5 to 8, plus one runs list per 30-second wait.

/** Paths whose change the server must carry before an app or a lesson that may depend on it. */
export const SERVER_PATHS = ['supabase/functions', 'supabase/migrations', 'packages/shared/src'];

export const DEPLOYERS = {
  test: ['deploy-test-server.yml', 'test-environment.yml'],
  production: ['production-environment.yml'],
};

/** The step of each deploy workflow that changes the server; a run where it was skipped (the
 * gate found no access token) or failed deployed nothing. Keep in step with the workflows. */
export const DEPLOY_STEPS = {
  'deploy-test-server.yml': 'Migrations, then every Edge Function',
  'test-environment.yml': 'Deploy to the test project',
  'production-environment.yml': 'Deploy to the production project',
};

const PENDING = new Set(['queued', 'in_progress', 'waiting', 'pending', 'requested']);

/** A run's jobs (GET /actions/runs/{id}/jobs, latest attempt) to: did its deploy step succeed. */
export function deployedBy(jobs, stepName) {
  return (jobs.jobs ?? []).some((job) =>
    (job.steps ?? []).some((step) => step.name === stepName && step.conclusion === 'success'),
  );
}

/** A runs list to: is one of them queued or in progress. */
export function isPending(runs) {
  return (runs.workflow_runs ?? []).some((run) => PENDING.has(run.status));
}

/** The commits the target's deploy workflows last put on the server: per workflow, the newest
 * successful run on main whose deploy step ran (a green run without the access token did not). */
async function deployedCommits(gh, target) {
  const shas = [];
  for (const file of DEPLOYERS[target]) {
    const runs = await gh(`/actions/workflows/${file}/runs?branch=main&status=success&per_page=10`);
    for (const run of runs.workflow_runs ?? []) {
      if (deployedBy(await gh(`/actions/runs/${run.id}/jobs`), DEPLOY_STEPS[file])) {
        shas.push(run.head_sha);
        break;
      }
    }
  }
  return shas;
}

/** Per server path, the newest commit in sha's history that touched it. */
async function serverCommits(gh, sha) {
  const found = new Set();
  for (const path of SERVER_PATHS) {
    const list = await gh(`/commits?sha=${sha}&path=${path}&per_page=1`);
    if (list[0]?.sha) found.add(list[0].sha);
  }
  return [...found];
}

/** The server commits of `of` that are not in the history of `at`. */
async function missingIn(gh, at, commits) {
  const missing = [];
  for (const c of commits) {
    if (c === at) continue;
    const { status } = await gh(`/compare/${c}...${at}`);
    if (status !== 'ahead' && status !== 'identical') missing.push(c);
  }
  return missing;
}

/** Does any deployed commit hold every server commit of head. */
async function check(gh, target, head) {
  const deployed = await deployedCommits(gh, target);
  if (deployed.length === 0) return { current: false, sha: null, missing: [] };
  const needed = await serverCommits(gh, head);
  let behind = null;
  for (const sha of deployed) {
    const missing = await missingIn(gh, sha, needed);
    if (missing.length === 0) return { current: true, sha };
    behind ??= { current: false, sha, missing };
  }
  return behind;
}

/** Refused when a deployed commit holds server code that head lacks (it would go back). */
async function deployable(gh, target, head) {
  for (const sha of await deployedCommits(gh, target)) {
    const missing = await missingIn(gh, head, await serverCommits(gh, sha));
    if (missing.length > 0) return { ok: false, sha, missing };
  }
  return { ok: true };
}

const short = (sha) => sha.slice(0, 7);

async function reportDeployable(io, target, head) {
  const result = await deployable(io.gh, target, head);
  if (result.ok) {
    io.log(`server-check.deployable ${short(head)}: the ${target} server runs nothing newer`);
    return 0;
  }
  io.log(
    `server-check.older ${short(head)}: the ${target} server already runs newer server code (commit ${short(result.sha)}; ${result.missing.map(short).join(', ')})`,
  );
  return 1;
}

/** The command line, with GitHub, the log and the clock given (the tests give recorded ones). */
export async function main(args, env, io) {
  const head = env.HEAD_SHA;
  const [mode, target] = args[0] === 'deployable' ? ['deployable', args[1]] : ['check', args[0]];
  if (!DEPLOYERS[target] || !head) {
    io.log('Use: HEAD_SHA=<sha> node server-check.mjs [deployable] test|production');
    return 2;
  }
  try {
    if (mode === 'deployable') return await reportDeployable(io, target, head);
    const deadline = io.now() + Number(env.WAIT_S ?? (target === 'test' ? 900 : 0)) * 1000;
    for (;;) {
      const result = await check(io.gh, target, head);
      if (result.current) {
        io.log(`server-check.current ${target} deployed ${result.sha}`);
        return 0;
      }
      const wait =
        target === 'test' &&
        io.now() < deadline &&
        isPending(
          await io.gh('/actions/workflows/deploy-test-server.yml/runs?branch=main&per_page=5'),
        );
      if (!wait) return behind(io, env, target, result);
      io.log(
        `server-check.waiting ${target}: a server deploy is running; checking again in 30 seconds`,
      );
      await io.sleep(30_000);
    }
  } catch (error) {
    const why = error instanceof Error ? error.message : 'unknown';
    if (env.REPORT === 'quiet') io.log(`server-check.unreadable ${why}`);
    else
      io.log(
        `::error title=Server check::Could not read the deploy runs from GitHub (${why}). Run the workflow again.`,
      );
    return 2;
  }
}

function behind(io, env, target, result) {
  const where = result.sha
    ? `runs commit ${short(result.sha)}`
    : 'has no successful deploy on record';
  if (env.REPORT === 'quiet') {
    io.log(`server-check.behind ${target}: the server ${where}`);
  } else {
    const how =
      target === 'test'
        ? 'Run Actions, "Deploy test server" (branch main), then this workflow again.'
        : 'Run Actions, "Production environment" (branch main), then this workflow again.';
    io.log(
      `::error title=Server check::The ${target} server ${where}, older than server code this app may need. Nothing was sent. ${how}`,
    );
  }
  if (result.missing.length > 0)
    io.log(`- server commits it lacks: ${result.missing.map(short).join(', ')}`);
  return 1;
}

async function gh(path) {
  const headers = { accept: 'application/vnd.github+json', 'x-github-api-version': '2022-11-28' };
  if (process.env.GH_TOKEN) headers.authorization = `Bearer ${process.env.GH_TOKEN}`;
  const res = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}${path}`, {
    headers,
  });
  if (!res.ok) throw new Error(`github_http_${res.status}`);
  return res.json();
}

if (process.argv[1] === import.meta.filename) {
  const io = {
    gh,
    log: (line) => console.log(line),
    sleep: (ms) => new Promise((resolve) => setTimeout(resolve, ms)),
    now: () => Date.now(),
  };
  process.exit(await main(process.argv.slice(2), process.env, io));
}
