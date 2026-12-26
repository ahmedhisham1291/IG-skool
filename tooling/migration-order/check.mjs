// Guards the migrations that `supabase db push` applies to the hosted databases (docs/adr/0091).
//
// 1. Order. Fails a branch whose new migrations sort before the newest migration on main: the
//    deploys refuse a migration whose version sorts before the newest one already applied, while
//    CI builds a fresh database in name order and stays green (docs/OPERATIONS.md, "Deploying
//    server code"). New means: in supabase/migrations here, not on origin/main. It cannot see a
//    migration that lands on main after this run: rebase and run CI again before merging.
// 2. Merged migrations are never edited. Fails when a migration that main holds has different
//    content here (white space included), was deleted or was renamed: the hosted databases have
//    applied that name, so `db push` would skip an edit without a word. What main holds is read
//    from the fetched history of main, each file at the first content seen there, so an edit that
//    reached main also fails main's later runs (a run cancelled by a newer merge does not hide
//    it) until it is reverted or leaves the fetched history.
// 3. A migration that reached main out of order all the same fails main itself, and every branch
//    that holds it, until it is renamed: production deploys only a commit whose CI passed, so it
//    never applies the file under that name. The arrival is read from the fetched history too:
//    once that commit is older than the 50 fetched, the guard cannot know and passes.
//   git fetch --no-tags --depth=50 origin +refs/heads/main:refs/remotes/origin/main
//   node tooling/migration-order/check.mjs
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';

const DIR = 'supabase/migrations';
const FETCH = 'git fetch --no-tags --depth=50 origin +refs/heads/main:refs/remotes/origin/main';

/** The version of a migration file: the digits before the first underscore. */
const version = (file) => file.split('_')[0];
const isMigration = (file) => file.endsWith('.sql');

/** The new migrations (here, not on main) whose version is not after main's newest. */
export function earlyMigrations(here, onMain) {
  const main = onMain.filter(isMigration);
  const newest = main.map(version).sort().at(-1);
  const known = new Set(main);
  const early = here
    .filter((f) => isMigration(f) && !known.has(f))
    .filter((f) => newest !== undefined && version(f) <= newest)
    .sort();
  return { newest, early };
}

/**
 * The migrations that reached main out of order, each with the newest migration main held just
 * before it arrived (its version is not after that one's). `history` holds main's trees, oldest
 * first. The files of the oldest tree arrived before what was read, so nothing is said of them.
 */
export function misorderedMigrations(history) {
  const misordered = new Map();
  const seen = new Set();
  let newestBefore;
  for (const tree of history) {
    const files = Object.keys(tree).filter(isMigration).sort();
    for (const file of files.filter((f) => !seen.has(f))) {
      seen.add(file);
      if (newestBefore !== undefined && version(file) <= version(newestBefore)) {
        misordered.set(file, newestBefore);
      }
    }
    newestBefore = files.at(-1);
  }
  return misordered;
}

/**
 * The merged migrations that changed here. `here` maps each file to its content id; `history`
 * holds the same maps for main's commits, oldest first, and a file counts with the first content
 * seen. A file of main missing here is renamed when a new file here has its content, else
 * missing, except on a checkout that may be behind main (`headIsMainTip` false) when it sorts
 * after every file here that main also holds (the branch's own new files do not count): then it
 * landed on main after the branch was cut. The ones that reached main out of order are left out:
 * they must be renamed (docs/OPERATIONS.md, "Migration order"), so "restore it" would be wrong.
 */
export function changedMigrations(here, history, { headIsMainTip }) {
  const merged = new Map();
  const misordered = misorderedMigrations(history);
  for (const tree of history) {
    for (const file of Object.keys(tree).filter((f) => isMigration(f) && !merged.has(f))) {
      merged.set(file, tree[file]);
    }
  }
  const files = Object.keys(here).filter(isMigration);
  const newestHere = files
    .filter((f) => merged.has(f))
    .map(version)
    .sort()
    .at(-1);
  const edited = [];
  const missing = [];
  const renamed = [];
  for (const file of [...merged.keys()].sort()) {
    if (misordered.has(file)) continue;
    const id = merged.get(file);
    if (Object.hasOwn(here, file)) {
      if (here[file] !== id) edited.push(file);
      continue;
    }
    const to = files.find((f) => !merged.has(f) && here[f] === id);
    if (to !== undefined) renamed.push({ from: file, to });
    else if (headIsMainTip || (newestHere !== undefined && version(file) <= newestHere)) {
      missing.push(file);
    }
  }
  return { edited, missing, renamed };
}

/** Git's id of a file's content (as `git hash-object`), so files on disk compare with main's. */
export const blobId = (content) =>
  createHash('sha1').update(`blob ${content.length}\0`).update(content).digest('hex');

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' }).trim();

function treeAt(commit) {
  const tree = {};
  for (const line of git('ls-tree', commit, `${DIR}/`).split('\n').filter(Boolean)) {
    const [meta, path] = line.split('\t');
    tree[path.slice(DIR.length + 1)] = meta.split(' ')[2];
  }
  return tree;
}

function hereTree() {
  const tree = {};
  for (const file of readdirSync(DIR).filter(isMigration)) {
    tree[file] = blobId(readFileSync(`${DIR}/${file}`));
  }
  return tree;
}

function readMain() {
  const commits = git('rev-list', '--first-parent', '--reverse', 'origin/main').split('\n');
  return {
    history: commits.filter(Boolean).map(treeAt),
    headIsMainTip: git('rev-parse', 'HEAD') === git('rev-parse', 'origin/main'),
  };
}

const errors = (title, lines) => lines.map((line) => `::error title=${title}::${line}`);

if (process.argv[1] === import.meta.filename) {
  let main;
  try {
    main = readMain();
  } catch {
    console.log(
      `::error title=Migration order::origin/main is not available: fetch it first (${FETCH}).`,
    );
    process.exit(2);
  }
  const here = hereTree();
  const { newest, early } = earlyMigrations(
    Object.keys(here),
    Object.keys(main.history.at(-1) ?? {}),
  );
  const { edited, missing, renamed } = changedMigrations(here, main.history, main);
  const misordered = misorderedMigrations(main.history);
  const standing = [...misordered].filter(([file]) => Object.hasOwn(here, file));
  // Renamed on main since: still here on a branch cut before that. One message, the exact one.
  const own = early.filter((file) => !misordered.has(file));
  const fix =
    'The hosted databases have applied it under that name, so `db push` would skip the change without a word: restore the file exactly as on main and write the change as a new migration.';
  const lines = [
    ...errors(
      'Migration order',
      own.map(
        (file) =>
          `${DIR}/${file} sorts before ${newest}, the newest migration on main, so the deploys would refuse it. Rename it so that its number is greater than ${newest}.`,
      ),
    ),
    ...errors(
      'Migration reached main out of order',
      standing.map(
        ([file, after]) =>
          `${DIR}/${file} sorts before ${after}, which main already held when it arrived. Rename it, content unchanged, so that its number is greater than ${newest}, the newest on main. If main has renamed it already, rebase this branch on origin/main. The rename is safe: "Deploy test server" refused the file and production does not follow a red main, so no hosted database holds it (check that run first: docs/OPERATIONS.md, "Migration order").`,
      ),
    ),
    ...errors('Merged migration edited', [
      ...edited.map((file) => `${DIR}/${file} is on main with other content. ${fix}`),
      ...missing.map(
        (file) =>
          `${DIR}/${file} is on main and missing here. If this branch is behind main, rebase it on origin/main. If the file was deleted here, restore it exactly as on main and write the change as a new migration: the hosted databases have applied it under that name.`,
      ),
      ...renamed.map(
        ({ from, to }) => `${DIR}/${from} is on main and was renamed here to ${to}. ${fix}`,
      ),
    ]),
  ];
  lines.forEach((line) => console.log(line));
  if (lines.length === 0) {
    console.log(
      `migration-order.ok newest on main ${newest ?? 'none'}, ${main.history.length} commits of main read`,
    );
  }
  process.exit(lines.length === 0 ? 0 : 1);
}
