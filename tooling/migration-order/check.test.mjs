// The migration order check (tooling/migration-order/check.mjs). Run by CI (the checks job).
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';

import * as check from './check.mjs';
import { earlyMigrations } from './check.mjs';

const MAIN = ['20261214090000_a.sql', '20261215090300_b.sql', '20261215120000_c.sql'];

test('a new migration after the newest one on main passes', () => {
  const r = earlyMigrations([...MAIN, '20261215120100_mine.sql'], MAIN);
  assert.deepEqual(r, { newest: '20261215120000', early: [] });
});

test('a new migration before or at the newest one on main fails, and is named', () => {
  const r = earlyMigrations(
    [...MAIN, '20261215110000_mine.sql', '20261215120000_same.sql', '20261215130000_ok.sql'],
    MAIN,
  );
  assert.deepEqual(r.early, ['20261215110000_mine.sql', '20261215120000_same.sql']);
  assert.equal(r.newest, '20261215120000');
});

test('main itself, a branch without new migrations and a branch behind main pass', () => {
  // main: every file is on main (main may even be ahead of the commit CI checks).
  assert.deepEqual(earlyMigrations(MAIN, MAIN).early, []);
  assert.deepEqual(earlyMigrations(MAIN.slice(0, 2), MAIN).early, []);
  // Not .sql (a README, a folder): never a migration.
  assert.deepEqual(earlyMigrations([...MAIN, 'README.md'], MAIN).early, []);
});

test('with no migration on main, nothing is early', () => {
  assert.deepEqual(earlyMigrations(['20200101000000_first.sql'], []), {
    newest: undefined,
    early: [],
  });
});

// Merged migrations are never edited (docs/adr/0091): the check run in small git repositories,
// whose origin/main is set by hand, as CI runs it after fetching main.
const CHECK = join(import.meta.dirname, 'check.mjs');
const DIR = 'supabase/migrations';
const A = '20261214090000_a.sql';
const B = '20261215120000_b.sql';
const BASE = { [A]: 'create table a ();\n', [B]: 'create table b ();\n' };
const roots = [];
after(() => roots.forEach((root) => rmSync(root, { recursive: true, force: true })));

/** A repository whose main took `steps` (file to content, null deletes), with origin/main there. */
function repo(...steps) {
  const root = mkdtempSync(join(tmpdir(), 'migration-order-'));
  roots.push(root);
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' });
  git('init', '-q', '-b', 'main');
  git('config', 'user.email', 'ci@example.invalid');
  git('config', 'user.name', 'ci');
  git('config', 'commit.gpgsign', 'false');
  mkdirSync(join(root, DIR), { recursive: true });
  const commit = (files) => {
    for (const [file, content] of Object.entries(files)) {
      if (content === null) rmSync(join(root, DIR, file));
      else writeFileSync(join(root, DIR, file), content);
    }
    git('add', '-A');
    git('commit', '-q', '--allow-empty', '-m', 'step');
  };
  steps.forEach(commit);
  git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  return { root, git, commit };
}

/** A branch cut from main's tip with one commit of `files`. */
function branch(files, ...mainSteps) {
  const r = repo(BASE, ...mainSteps);
  r.git('checkout', '-q', '-b', 'topic');
  r.commit(files);
  return r.root;
}

function guard(root) {
  const run = spawnSync(process.execPath, [CHECK], { cwd: root, encoding: 'utf8' });
  return { status: run.status, out: run.stdout };
}

function refused(root, ...words) {
  const { status, out } = guard(root);
  assert.equal(status, 1, out);
  for (const word of [...words, 'Merged migration edited', 'write the change as a new migration']) {
    assert.ok(out.includes(word), `${word} missing in: ${out}`);
  }
}

function passes(root) {
  const { status, out } = guard(root);
  assert.equal(status, 0, out);
}

test('a branch that edits a merged migration fails, and names it', () => {
  refused(
    branch({ [B]: 'create table b (x int);\n' }),
    `${DIR}/${B} is on main with other content`,
  );
});

test('a white-space-only edit of a merged migration fails too', () => {
  refused(branch({ [A]: 'create table a ();  \n\n' }), `${DIR}/${A} is on main with other content`);
});

test('a branch that deletes a merged migration fails', () => {
  refused(branch({ [A]: null }), `${DIR}/${A} is on main and missing here`);
});

test('a branch that renames a merged migration fails, and names both files', () => {
  const to = '20261215130000_b.sql';
  refused(
    branch({ [B]: null, [to]: BASE[B] }),
    `${DIR}/${B} is on main and was renamed here to ${to}`,
  );
});

test('a migration that reached main out of order may be renamed (the deploys refused it)', () => {
  const early = '20261215110000_x.sql';
  const to = '20261215130000_x.sql';
  passes(
    branch({ [early]: null, [to]: 'create table x ();\n' }, { [early]: 'create table x ();\n' }),
  );
  // Main after that fix: the old name is gone and nothing else is touched.
  passes(repo(BASE, { [early]: 'create table x ();\n' }, { [early]: null, [to]: 'x' }).root);
});

test('a new migration that sorts last passes, and one that sorts early still fails', () => {
  passes(branch({ '20261215130000_c.sql': 'create table c ();\n' }));
  const { status, out } = guard(branch({ '20261215110000_c.sql': 'create table c ();\n' }));
  assert.equal(status, 1);
  assert.ok(out.includes('title=Migration order::'), out);
});

test('a branch without a migration change passes, also when main has moved on', () => {
  passes(branch({}));
  // Behind main: main has a newer migration that this branch does not hold yet.
  const r = repo(BASE, { '20261215130000_c.sql': 'create table c ();\n' });
  r.git('checkout', '-q', '-b', 'topic', 'HEAD~1');
  r.commit({});
  passes(r.root);
});

test('a branch behind main with its own later migration passes', () => {
  // Cut before main gained C; the branch adds D, which sorts after C.
  const r = repo(BASE, { '20261215200000_c.sql': 'create table c ();\n' });
  r.git('checkout', '-q', '-b', 'topic', 'HEAD~1');
  r.commit({ '20261215210000_d.sql': 'create table d ();\n' });
  passes(r.root);
  // But a deletion of a merged migration that is not main's newest is still refused there.
  r.commit({ [A]: null });
  refused(r.root, `${DIR}/${A} is on main and missing here`, 'rebase it on origin/main');
});

test('a branch behind main by more than the fetched history passes', () => {
  const r = repo(BASE, { '20261215200000_c.sql': 'create table c ();\n' });
  r.git('checkout', '-q', '-b', 'topic', 'HEAD~1');
  r.commit({ '20261215210000_d.sql': 'create table d ();\n' });
  // As in CI: main and the branch fetched one commit deep, so main's history is its tip alone.
  const clone = mkdtempSync(join(tmpdir(), 'migration-order-'));
  roots.push(clone);
  const git = (...args) =>
    execFileSync('git', args, { cwd: clone, encoding: 'utf8', stdio: 'pipe' });
  git('clone', '-q', '--depth=1', '--branch', 'main', `file://${r.root}`, '.');
  git('fetch', '-q', '--depth=1', 'origin', 'topic');
  git('checkout', '-q', 'FETCH_HEAD');
  passes(clone);
});

test('on main, a merged edit fails on every later run until it is reverted', () => {
  const edit = { [B]: 'create table b (x int);\n' };
  const later = { '20261215130000_c.sql': 'create table c ();\n' };
  refused(repo(BASE, edit).root, `${DIR}/${B} is on main with other content`);
  // The run of the editing commit was cancelled by a newer merge: the newer run still sees it.
  refused(repo(BASE, edit, later).root, B);
  passes(repo(BASE, edit, { [B]: BASE[B] }, later).root);
  // On main nothing is behind: a deleted newest migration is a deletion.
  refused(repo(BASE, { [B]: null }).root, `${DIR}/${B} is on main and missing here`);
  passes(repo(BASE, later).root);
});

// A migration that reached main out of order fails main itself, so that production, which needs a
// green CI, cannot apply it before it is renamed. The history of 26 December 2026 in small: five
// migrations merged, then one from a branch whose CI had run before them.
const FIVE = Object.fromEntries(
  ['000', '100', '200', '300', '400'].map((n) => [`20261226220${n}_n.sql`, `select ${n};\n`]),
);
const NEWEST = '20261226220400_n.sql';
const LATE = '20261226213000_free_lessons.sql';
const RENAMED = '20261226230000_free_lessons.sql';
const SQL = 'create table free_lessons ();\n';

/** Fails for each of `files` as out of order, once each, and with nothing else. */
function outOfOrder(root, files, after = NEWEST) {
  const { status, out } = guard(root);
  assert.equal(status, 1, out);
  const lines = out.trim().split('\n');
  assert.equal(lines.length, files.length, out);
  files.forEach((file, i) => {
    assert.ok(lines[i].startsWith('::error title=Migration reached main out of order::'), out);
    assert.ok(lines[i].includes(`${DIR}/${file} `), out);
    assert.ok(lines[i].includes(`before ${after}`), out);
    assert.ok(lines[i].includes('Rename it, content unchanged'), out);
  });
}

test('a migration that reached main out of order fails main and every later run there', () => {
  outOfOrder(repo(BASE, FIVE, { [LATE]: SQL }).root, [LATE]);
  // Later merges, with and without a migration, do not hide it.
  const later = { '20261226231000_later.sql': 'select 1;\n' };
  outOfOrder(repo(BASE, FIVE, { [LATE]: SQL }, {}, later).root, [LATE]);
});

test('a branch cut from such a main fails until it carries the rename', () => {
  const r = repo(BASE, FIVE, { [LATE]: SQL });
  r.git('checkout', '-q', '-b', 'topic');
  r.commit({ '20261226231000_mine.sql': 'select 1;\n' });
  outOfOrder(r.root, [LATE]);
  r.commit({ [LATE]: null, [RENAMED]: SQL });
  passes(r.root);
});

test('main passes once the file is renamed or deleted; a branch cut before that must rebase', () => {
  passes(repo(BASE, FIVE, { [LATE]: SQL }, { [LATE]: null }).root);
  const r = repo(BASE, FIVE, { [LATE]: SQL }, { [LATE]: null, [RENAMED]: SQL });
  passes(r.root);
  r.git('checkout', '-q', '-b', 'topic', 'HEAD~1');
  r.commit({});
  outOfOrder(r.root, [LATE]);
  assert.ok(guard(r.root).out.includes('rebase this branch on origin/main'));
});

test('renamed to a name that still sorts early, it fails', () => {
  const r = repo(BASE, FIVE, { [LATE]: SQL });
  r.git('checkout', '-q', '-b', 'topic');
  const still = '20261226220350_free_lessons.sql';
  r.commit({ [LATE]: null, [still]: SQL });
  assert.ok(guard(r.root).out.includes(`title=Migration order::${DIR}/${still}`));
  // Merged all the same, it reached main out of order under its new name.
  r.git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  outOfOrder(r.root, [still]);
});

test('edited in place it is told to be renamed, not to be restored', () => {
  const edit = { [LATE]: 'create table free_lessons (x int);\n' };
  outOfOrder(repo(BASE, FIVE, { [LATE]: SQL }, edit).root, [LATE]);
});

test('two migrations out of order are both named, merged together or one by one', () => {
  const other = '20261226214000_other.sql';
  outOfOrder(repo(BASE, FIVE, { [LATE]: SQL, [other]: 'select 2;\n' }).root, [LATE, other]);
  const r = repo(BASE, FIVE, { [LATE]: SQL }, { [other]: 'select 2;\n' });
  outOfOrder(r.root, [LATE, other]);
  r.commit({ [LATE]: null, [RENAMED]: SQL });
  r.git('update-ref', 'refs/remotes/origin/main', 'HEAD');
  outOfOrder(r.root, [other]);
});

test('a branch behind main that lacks the misordered migration passes', () => {
  const r = repo(BASE, FIVE, { [LATE]: SQL });
  r.git('checkout', '-q', '-b', 'topic', 'HEAD~1');
  r.commit({ '20261226231000_mine.sql': 'select 1;\n' });
  passes(r.root);
});

test('misorderedMigrations judges only the arrivals the history shows', () => {
  const [one, both] = [
    { [A]: '1', [B]: '2' },
    { [A]: '1', [B]: '2', '20261215110000_x.sql': '3' },
  ];
  assert.deepEqual([...check.misorderedMigrations([one, both])], [['20261215110000_x.sql', B]]);
  // The oldest commit read already holds it (also when more than 50 commits hide its arrival).
  assert.deepEqual([...check.misorderedMigrations([both, both])], []);
  // Main's first migrations, in one commit, and an arrival in order.
  assert.deepEqual([...check.misorderedMigrations([{}, one])], []);
  assert.deepEqual([...check.misorderedMigrations([{ [A]: '1' }, one])], []);
  // The same version twice: `db push` cannot hold both.
  const same = '20261215120000_c.sql';
  assert.deepEqual([...check.misorderedMigrations([one, { ...one, [same]: '3' }])], [[same, B]]);
});

test('changedMigrations reads each file at its first content on main', () => {
  const history = [{ [A]: '1' }, { [A]: '1', [B]: '2' }, { [A]: '3', [B]: '2' }];
  const here = { [A]: '3', [B]: '2', 'README.md': '9' };
  assert.deepEqual(check.changedMigrations(here, history, { headIsMainTip: true }), {
    edited: [A],
    missing: [],
    renamed: [],
  });
  // A file of main after every migration here is not deleted on a branch that may be behind.
  assert.deepEqual(check.changedMigrations({ [A]: '1' }, history, { headIsMainTip: false }), {
    edited: [],
    missing: [],
    renamed: [],
  });
  assert.equal(check.blobId(Buffer.from('create table a ();\n')).length, 40);
});
