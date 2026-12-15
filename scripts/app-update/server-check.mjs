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
//     It waits up to WAIT_S seconds (default 900 for test, 0 for production), but only while
//     the target's automatic deploy ("Deploy test server"; on production "Production follows
//     CI" or the "Production environment" run it starts, docs/adr/0083, 0091) has a run on main
//     queued, waiting or in progress; when such a run finishes it looks again SETTLE_TRIES
//     times SETTLE_S seconds apart before it answers "behind" (GitHub's lists catch up late).
//     Otherwise it answers at once.
//   node server-check.mjs deployable test|production   may HEAD_SHA's server code go on it, that
//     is: does the server not already hold server code newer than HEAD_SHA's?
// Exit 0: yes; 1: no (one line says what to run; REPORT=quiet prints plain lines only);
// 2: GitHub could not be read (never reported as "behind").
// GitHub calls per check: one runs list per deploy workflow, and one for "Production follows
// CI" on production (a list answers both "deployed" and "still running", so the two can never
// disagree), one jobs answer per run looked at (usually one), four commits-by-path, one commit per newest packages/shared/src commit looked at
// (usually one or two), and up to three compares per deployed commit.

/** Paths whose change the server must carry before an app or a lesson that may depend on it.
 * supabase/config.jsonc counts: the function deploy reads each function's verify_jwt and import
 * map from it. */
export const SERVER_PATHS = [
  'supabase/functions',
  'supabase/migrations',
  'packages/shared/src',
  'supabase/config.jsonc',
];

/** Generated files under a server path that no server code reads: the lab list is for the apps
 * and the editor's picker (the server checks a lab slug by pattern only). A commit that changes
 * only these, under the server paths, is not a server change. Nothing else is excluded. */
export const NOT_SERVER = new Set(['packages/shared/src/labs/slugs.generated.ts']);
const SHARED = 'packages/shared/src';
const LOOK_BACK = 20;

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

/** The workflows of each target whose queued or running run means a deploy is coming. On
 * production a deploy starts only once CI has passed: "Production follows CI" decides, then
 * starts "Production environment" (docs/adr/0091). */
export const AUTO_DEPLOYER = {
  test: ['deploy-test-server.yml'],
  production: ['production-follows-ci.yml', 'production-environment.yml'],
};

const PENDING = new Set(['queued', 'in_progress', 'waiting', 'pending', 'requested']);
const SETTLE_TRIES = 3;
const SETTLE_S = 5;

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

/** A commit (GET /commits/{sha}) to: did it change a server file other than NOT_SERVER. A file
 * list GitHub may have cut (300 files) counts as a server change, on the safe side. */
export function changesServer(commit) {
  const files = commit.files ?? [];
  if (files.length >= 300) return true;
  return files.some((f) => f.filename.startsWith(`${SHARED}/`) && !NOT_SERVER.has(f.filename));
}

/** What the target's deploy workflows say, from ONE runs list per workflow (no status filter):
 * the commits they last put on the server (per workflow, the newest successful run on main whose
 * deploy step ran; a green run without the access token did not), and whether a run of the
 * target's automatic deploy is still queued, waiting or in progress. Two separate reads could disagree: a run that
 * finished between them was neither deployed nor running. */
export async function deployState(gh, target) {
  const shas = [];
  let pending = false;
  for (const file of new Set([...AUTO_DEPLOYER[target], ...DEPLOYERS[target]])) {
    const runs = await gh(`/actions/workflows/${file}/runs?branch=main&per_page=30`);
    if (AUTO_DEPLOYER[target].includes(file)) pending ||= isPending(runs);
    if (!DEPLOYERS[target].includes(file)) continue;
    for (const run of runs.workflow_runs ?? []) {
      if (run.status !== 'completed' || run.conclusion !== 'success') continue;
      if (deployedBy(await gh(`/actions/runs/${run.id}/jobs`), DEPLOY_STEPS[file])) {
        shas.push(run.head_sha);
        break;
      }
    }
  }
  return { shas, pending };
}

/** The newest commit in sha's history that changed a server file of packages/shared/src. */
async function newestSharedCommit(gh, sha) {
  const list = await gh(`/commits?sha=${sha}&path=${SHARED}&per_page=${LOOK_BACK}`);
  for (const { sha: c } of list) {
    if (changesServer(await gh(`/commits/${c}`))) return c;
  }
  return list[0]?.sha;
}

/** Per server path, the newest commit in sha's history that touched it. */
async function serverCommits(gh, sha) {
  const found = new Set();
  for (const path of SERVER_PATHS) {
    if (path === SHARED) {
      const c = await newestSharedCommit(gh, sha);
      if (c) found.add(c);
      continue;
    }
    const list = await gh(`/commits?sha=${sha}&path=${path}&per_page=1`);
    if (list[0]?.sha) found.add(list[0].sha);
  }
  return [...found];
}

/** The commits of `commits` that are not in the history of `at`. */
export async function missingIn(gh, at, commits) {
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
  const { shas: deployed, pending } = await deployState(gh, target);
  if (deployed.length === 0) return { current: false, sha: null, missing: [], pending };
  const needed = await serverCommits(gh, head);
  let behind = null;
  for (const sha of deployed) {
    const missing = await missingIn(gh, sha, needed);
    if (missing.length === 0) return { current: true, sha };
    behind ??= { current: false, sha, missing, pending };
  }
  return behind;
}

/** Refused when a deployed commit holds server code that head lacks (it would go back). */
async function deployable(gh, target, head) {
  for (const sha of (await deployState(gh, target)).shas) {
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
    // Production waits only when asked (the "Production panel" workflow); an app release or a
    // lesson run on production keeps WAIT_S 0 and refuses at once.
    const deadline = io.now() + Number(env.WAIT_S ?? (target === 'test' ? 900 : 0)) * 1000;
    let settle = null; // looks left after a running deploy finished; null: none was seen
    for (;;) {
      const result = await check(io.gh, target, head);
      if (result.current) {
        io.log(`server-check.current ${target} deployed ${result.sha}`);
        return 0;
      }
      const inTime = io.now() < deadline;
      if (inTime && result.pending) {
        settle = SETTLE_TRIES;
        io.log(
          `server-check.waiting ${target}: a server deploy is running; checking again in 30 seconds`,
        );
        await io.sleep(30_000);
      } else if (inTime && settle !== null && settle > 0) {
        settle -= 1;
        io.log(
          `server-check.settling ${target}: the server deploy finished; checking again in ${SETTLE_S} seconds`,
        );
        await io.sleep(SETTLE_S * 1000);
      } else {
        return behind(io, env, target, result);
      }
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

/** One GitHub REST read of this repository (GH_TOKEN, GITHUB_REPOSITORY). */
export async function gh(path) {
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
