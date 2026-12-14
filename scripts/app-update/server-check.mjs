// Release order (docs/APP_UPDATES.md, "Release order"): an app update or build goes out only when
// the target server already runs every server change of the commit being sent. The server's
// commit is the head of the latest successful run on main of the workflow that deploys it
// ("Deploy test server" or "Test environment" for test, "Production environment" for
// production); GitHub's compare API says which server files changed after it.
// Usage: node server-check.mjs test|production   (GH_TOKEN, GITHUB_REPOSITORY, HEAD_SHA)
// Test waits up to WAIT_S seconds (default 900) for the deploy that a merge starts by itself.
// Exit 0: the server is current; exit 1: it is behind (one line says what to run).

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

async function gh(path) {
  const res = await fetch(`https://api.github.com/repos/${process.env.GITHUB_REPOSITORY}${path}`, {
    headers: {
      authorization: `Bearer ${process.env.GH_TOKEN}`,
      accept: 'application/vnd.github+json',
      'x-github-api-version': '2022-11-28',
    },
  });
  if (!res.ok) throw new Error(`github_http_${res.status}`);
  return res.json();
}

/** The commits the target's deploy workflows last put on the server (newest successful run each). */
async function deployedCommits(target) {
  const shas = [];
  for (const file of DEPLOYERS[target]) {
    const runs = await gh(
      `/actions/workflows/${file}/runs?branch=main&status=success&per_page=1`,
    ).catch(() => null);
    const sha = runs?.workflow_runs?.[0]?.head_sha;
    if (sha) shas.push(sha);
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

async function main() {
  const target = process.argv[2];
  const head = process.env.HEAD_SHA;
  if (!DEPLOYERS[target] || !head) {
    console.error('Use: HEAD_SHA=<sha> node server-check.mjs test|production');
    process.exit(1);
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
    process.exit(1);
  });
}
