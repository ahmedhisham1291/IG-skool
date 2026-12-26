// After a merge that adds a migration: the open pull requests whose own new migration no longer
// sorts after main. Their CI ran against an older main and is still green, so each one gets a
// failed check on its head commit, which goes away with the push that renames the file
// (docs/OPERATIONS.md, "Migration order"). Run by .github/workflows/migration-order.yml.
import { readdirSync } from 'node:fs';
import { earlyMigrations } from './check.mjs';

const DIR = 'supabase/migrations/';

/** The pull requests that main has overtaken, each with its early migrations. */
export function overtaken(pulls, onMain) {
  return pulls.flatMap((pull) => {
    const own = pull.files
      .filter((f) => f.status !== 'removed' && f.filename.startsWith(DIR))
      .map((f) => f.filename.slice(DIR.length));
    const { newest, early } = earlyMigrations(own, onMain);
    return early.length > 0 ? [{ number: pull.number, sha: pull.sha, newest, early }] : [];
  });
}

/** The failed check for one of them. */
export function failedCheck({ sha, newest, early }) {
  return {
    name: 'migration order',
    head_sha: sha,
    status: 'completed',
    conclusion: 'failure',
    output: {
      title: 'Main has moved on: rename the new migration',
      summary: `Not after ${newest}, the newest migration on main: ${early.join(', ')}. The deploys would refuse it. Rebase on main and give the file a greater number.`,
    },
  };
}

/** Every page of a list of GitHub's REST API. */
async function list(api, path) {
  const all = [];
  for (let page = 1; ; page++) {
    const rows = await api(
      'GET',
      `${path}${path.includes('?') ? '&' : '?'}per_page=100&page=${page}`,
    );
    all.push(...rows);
    if (rows.length < 100) return all;
  }
}

export async function recheck(api, onMain) {
  const pulls = [];
  for (const pull of await list(api, '/pulls?state=open&base=main')) {
    const files = await list(api, `/pulls/${pull.number}/files`);
    pulls.push({ number: pull.number, sha: pull.head.sha, files });
  }
  const found = overtaken(pulls, onMain);
  for (const pull of found) await api('POST', '/check-runs', failedCheck(pull));
  return found;
}

if (process.argv[1] === import.meta.filename) {
  const base = `${process.env.GITHUB_API_URL}/repos/${process.env.GITHUB_REPOSITORY}`;
  const api = async (method, path, body) => {
    const res = await fetch(base + path, {
      method,
      headers: {
        authorization: `Bearer ${process.env.GITHUB_TOKEN}`,
        accept: 'application/vnd.github+json',
      },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
    if (!res.ok) throw new Error(`GitHub answered ${res.status} for ${method} ${path}`);
    return res.json();
  };
  const found = await recheck(api, readdirSync(DIR));
  for (const { number, early } of found) {
    console.log(`::warning title=Migration order::#${number} must rename ${early.join(', ')}`);
  }
  console.log(`migration-order.recheck overtaken ${found.length}`);
}
