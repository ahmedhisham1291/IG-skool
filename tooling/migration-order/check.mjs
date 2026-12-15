// Fails a branch whose new migrations sort before the newest migration on main. The deploys
// apply migrations with `supabase db push`, which refuses a migration whose version sorts before
// the newest one already applied, while CI builds a fresh database in name order and stays green
// (docs/OPERATIONS.md, "Deploying server code"). New means: in supabase/migrations here, not on
// origin/main. On main itself and on a branch without new migrations nothing is new, so it
// passes. It cannot see a migration that lands on main after this run: check again before merging.
//   git fetch --no-tags --depth=1 origin +refs/heads/main:refs/remotes/origin/main
//   node tooling/migration-order/check.mjs
import { execFileSync } from 'node:child_process';
import { readdirSync } from 'node:fs';

const DIR = 'supabase/migrations';

/** The version of a migration file: the digits before the first underscore. */
const version = (file) => file.split('_')[0];

/** The new migrations (here, not on main) whose version is not after main's newest. */
export function earlyMigrations(here, onMain) {
  const main = onMain.filter((f) => f.endsWith('.sql'));
  const newest = main.map(version).sort().at(-1);
  const known = new Set(main);
  const early = here
    .filter((f) => f.endsWith('.sql') && !known.has(f))
    .filter((f) => newest !== undefined && version(f) <= newest)
    .sort();
  return { newest, early };
}

function mainFiles() {
  const out = execFileSync('git', ['ls-tree', '--name-only', 'origin/main', `${DIR}/`], {
    encoding: 'utf8',
  });
  return out
    .split('\n')
    .filter(Boolean)
    .map((path) => path.slice(DIR.length + 1));
}

if (process.argv[1] === import.meta.filename) {
  let onMain;
  try {
    onMain = mainFiles();
  } catch {
    console.log(
      '::error title=Migration order::origin/main is not available: fetch it first (git fetch --no-tags --depth=1 origin +refs/heads/main:refs/remotes/origin/main).',
    );
    process.exit(2);
  }
  const { newest, early } = earlyMigrations(readdirSync(DIR), onMain);
  for (const file of early) {
    console.log(
      `::error title=Migration order::${DIR}/${file} sorts before ${newest}, the newest migration on main, so the deploys would refuse it. Rename it so that its number is greater than ${newest}.`,
    );
  }
  if (early.length === 0) console.log(`migration-order.ok newest on main ${newest ?? 'none'}`);
  process.exit(early.length === 0 ? 0 : 1);
}
