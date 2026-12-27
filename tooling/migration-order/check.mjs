// Guards the migrations that `supabase db push` applies to the hosted databases (docs/adr/0091).
//
// 1. Order. Fails a branch whose new migrations sort before the newest migration on main: the
//    deploys refuse a migration whose version sorts before the newest one already applied, while
//    CI builds a fresh database in name order and stays green (docs/OPERATIONS.md, "Deploying
//    server code"). New means: in supabase/migrations here, not on origin/main. It cannot see a
//    migration that lands on main after this run: check again before merging. When that happens
//    all the same, recheck.mjs marks the open pull requests that main has overtaken, and main's
//    own run fails while it holds a migration that arrived out of order. Its arrival is read from
//    the fetched history: once that commit is older than the 200 fetched, the guard cannot know.
// 2. Merged migrations are never edited. Fails when a migration that main holds has different
//    content here (white space included), was deleted or was renamed: the hosted databases have
//    applied that name, so `db push` would skip an edit without a word. What main holds is read
//    from the fetched history of main, each file at the first content seen there, so an edit that
//    reached main also fails main's later runs (a run cancelled by a newer merge does not hide
//    it) until it is reverted or leaves the fetched history.
//   git fetch --no-tags --depth=200 origin +refs/heads/main:refs/remotes/origin/main
//   node tooling/migration-order/check.mjs
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';

const DIR = 'supabase/migrations';
const FETCH = 'git fetch --no-tags --depth=200 origin +refs/heads/main:refs/remotes/origin/main';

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
 * The merged migrations that changed here. `here` maps each file to its content id; `history`
 * holds the same maps for main's commits, oldest first, and a file counts with the first content
 * seen. A file of main missing here is renamed when a new file here has its content, else
 * missing, except on a checkout that may be behind main (`headIsMainTip` false) when it sorts
 * after every file here that main also holds (the branch's own new files do not count): then it
 * landed on main after the branch was cut. One exception: a migration that reached main
 * sorting before a migration main already held may be renamed or deleted, since the deploys
 * refused it and no hosted database holds it (docs/OPERATIONS.md, "Migration order"). While main
 * still holds such a file it is `misplaced`, edited in place or not: every deploy and every
 * publishing run refuses it. Only a commit of main (`headOnMain`) reports it, main's tip or one
 * that main has passed since. The files of the oldest tree read are never called misordered.
 */
export function changedMigrations(here, history, { headIsMainTip, headOnMain = headIsMainTip }) {
  const merged = new Map();
  const misordered = new Set();
  let newestBefore;
  for (const tree of history) {
    const files = Object.keys(tree).filter(isMigration);
    for (const file of files.filter((f) => !merged.has(f))) {
      merged.set(file, tree[file]);
      if (newestBefore !== undefined && version(file) <= newestBefore) {
        misordered.add(file);
      }
    }
    newestBefore = files.map(version).sort().at(-1);
  }
  const files = Object.keys(here).filter(isMigration);
  const newestHere = files
    .filter((f) => merged.has(f))
    .map(version)
    .sort()
    .at(-1);
  const misplaced = headOnMain ? files.filter((f) => misordered.has(f)).sort() : [];
  const edited = [];
  const missing = [];
  const renamed = [];
  for (const file of [...merged.keys()].sort()) {
    const id = merged.get(file);
    if (Object.hasOwn(here, file)) {
      if (here[file] !== id && !misplaced.includes(file)) edited.push(file);
      continue;
    }
    if (misordered.has(file)) continue;
    const to = files.find((f) => !merged.has(f) && here[f] === id);
    if (to !== undefined) renamed.push({ from: file, to });
    else if (headIsMainTip || (newestHere !== undefined && version(file) <= newestHere)) {
      missing.push(file);
    }
  }
  return { edited, missing, renamed, misplaced };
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
  const head = git('rev-parse', 'HEAD');
  return {
    history: commits.filter(Boolean).map(treeAt),
    headIsMainTip: head === git('rev-parse', 'origin/main'),
    headOnMain: commits.includes(head),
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
  const { edited, missing, renamed, misplaced } = changedMigrations(here, main.history, main);
  const fix =
    'The hosted databases have applied it under that name, so `db push` would skip the change without a word: restore the file exactly as on main and write the change as a new migration.';
  const lines = [
    ...errors(
      'Migration order',
      early.map(
        (file) =>
          `${DIR}/${file} sorts before ${newest}, the newest migration on main, so the deploys would refuse it. Rename it so that its number is greater than ${newest}.`,
      ),
    ),
    ...errors(
      'Migration order',
      misplaced.map(
        (file) =>
          `${DIR}/${file} reached main after a migration with a greater number, so every deploy and every publishing run now refuses to start. Give it a new number after the newest one, with the same SQL, in a pull request of its own.`,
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
