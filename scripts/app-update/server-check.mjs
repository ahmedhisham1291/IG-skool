// Release order (docs/APP_UPDATES.md, "Release order"): an app update or build goes out only when
// the target server already runs every server change of the commit being sent. The server's
// commit is the head of the latest successful run on main of the workflow that deploys it
// ("Deploy test server" or "Test environment" for test, "Production environment" for
// production) whose deploy step really ran (docs/adr/0075); GitHub's compare API says which
// server files changed after it.
// Usage: node server-check.mjs test|production|latest   (GH_TOKEN, GITHUB_REPOSITORY, HEAD_SHA)
//   test|production  is that server current for HEAD_SHA? Test waits up to WAIT_S seconds
//                    (default 900) for the deploy that a merge starts by itself.
//   latest           is HEAD_SHA still main's newest server code? The deploy scripts and the
//                    publish runs ask this before they put server code on a project (adr 0075).
// Exit 0: yes; exit 1: no (one line says what to run; REPORT=quiet prints plain lines only);
// exit 2: GitHub could not be read.

/** Files whose change the server must carry before an app that may depend on it. */
export function isServerFile(path) {
  if (path.endsWith('.test.ts')) return false;
  return (
    path.startsWith('supabase/functions/') ||
    path.startsWith('supabase/migrations/') ||
    path.startsWith('packages/shared/src/')
  );
}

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

/** A run's jobs (GET /actions/runs/{id}/jobs, latest attempt) to: did its deploy step succeed. */
export function deployedBy(jobs, stepName) {
  return (jobs.jobs ?? []).some((job) =>
    (job.steps ?? []).some((step) => step.name === stepName && step.conclusion === 'success'),
  );
}

/** GitHub's compare answer (deployed...head) to a verdict. A list cut at 300 files counts as behind. */
export function verdict(compare) {
  if (compare.status === 'identical' || compare.status === 'behind')
    return { current: true, files: [] };
  const files = (compare.files ?? []).map((f) => f.filename).filter(isServerFile);
  const truncated = (compare.files ?? []).length >= 300;
  if (files.length === 0 && !truncated) return { current: true, files: [] };
  return {
    current: false,
    files: truncated && files.length === 0 ? ['(more than 300 files changed)'] : files,
  };
}

/** GitHub's compare answer (commit...main) to: no server file changed on main after the commit. */
export function latestVerdict(compare) {
  return verdict(compare);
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

/** The commits the target's deploy workflows last put on the server: per workflow, the newest
 * successful run on main whose deploy step ran (a green run without the access token did not). */
async function deployedCommits(target) {
  const shas = [];
  for (const file of DEPLOYERS[target]) {
    const runs = await gh(
      `/actions/workflows/${file}/runs?branch=main&status=success&per_page=10`,
    ).catch(() => null);
    for (const run of runs?.workflow_runs ?? []) {
      if (deployedBy(await gh(`/actions/runs/${run.id}/jobs`), DEPLOY_STEPS[file])) {
        shas.push(run.head_sha);
        break;
      }
    }
  }
  return shas;
}

/** Current when any deployed commit already holds every server change up to head. */
async function check(target, head) {
  let behind = null;
  for (const sha of await deployedCommits(target)) {
    const result = verdict(await gh(`/compare/${sha}...${head}`));
    if (result.current) return { current: true, sha };
    behind = { current: false, sha, files: result.files };
  }
  return behind ?? { current: false, sha: null, files: [] };
}

/** Exit 0 when HEAD_SHA is main's newest server code, 1 when main changed server files after it. */
async function latest(head) {
  const result = latestVerdict(await gh(`/compare/${head}...main`));
  if (result.current) {
    console.log(`server-check.latest ${head.slice(0, 7)} holds main's newest server code`);
    return;
  }
  console.log(`server-check.older ${head.slice(0, 7)}: main has newer server code`);
  for (const f of result.files.slice(0, 20)) console.log(`- ${f}`);
  process.exit(1);
}

async function main() {
  const target = process.argv[2];
  const head = process.env.HEAD_SHA;
  if (target === 'latest' && head) return latest(head);
  if (!DEPLOYERS[target] || !head) {
    console.error('Use: HEAD_SHA=<sha> node server-check.mjs test|production|latest');
    process.exit(2);
  }
  const deadline = Date.now() + Number(process.env.WAIT_S ?? (target === 'test' ? 900 : 0)) * 1000;
  for (;;) {
    const result = await check(target, head);
    if (result.current) {
      console.log(`server-check.current ${target} deployed ${result.sha}`);
      return;
    }
    if (Date.now() >= deadline) {
      const how =
        target === 'test'
          ? 'Run Actions, "Deploy test server" (branch main), then this workflow again.'
          : 'Run Actions, "Production environment" (branch main), then this workflow again.';
      const where = result.sha
        ? `runs commit ${result.sha.slice(0, 7)}`
        : 'has no successful deploy on record';
      if (process.env.REPORT === 'quiet') {
        console.log(`server-check.behind ${target}: the server ${where}`);
        process.exit(1);
      }
      console.log(
        `::error title=Server check::The ${target} server ${where}, older than server code this app may need. Nothing was sent. ${how}`,
      );
      for (const f of result.files.slice(0, 20)) console.log(`- ${f}`);
      process.exit(1);
    }
    console.log(
      `server-check.waiting ${target}: the server is behind; checking again in 30 seconds`,
    );
    await new Promise((r) => setTimeout(r, 30_000));
  }
}

if (process.argv[1] === import.meta.filename) {
  main().catch((error) => {
    console.log(
      `::error title=Server check::Could not read the deploy runs from GitHub (${error instanceof Error ? error.message : 'unknown'}). Run the workflow again.`,
    );
    process.exit(2);
  });
}
