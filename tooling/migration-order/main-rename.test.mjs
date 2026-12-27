// Main itself renamed a migration that had reached it out of order, and the guard no longer reads
// the arrival: the oldest commit fetched already holds the old name (27 December 2026,
// docs/adr/0091, addendum).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DIR, guard, passes, refused, repo, shallow } from './test-repo.mjs';

const FIRST = '20261214090000_a.sql';
const OLD = '20261226213000_free_lessons.sql';
const NEWEST = '20261226220400_n.sql';
const NEW = '20261226230000_free_lessons.sql';
const SQL = 'create table free_lessons ();\n';
const TREE = { [FIRST]: 'create table a ();\n', [NEWEST]: 'select 400;\n' };
const RENAME = { [OLD]: null, [NEW]: SQL };
const LATER = '20261227080000_later.sql';
const later = { [LATER]: 'select 5;\n' };

/** Main after `steps`, cloned so that the oldest commit read is the one that brought OLD. */
const cut = (...steps) => shallow(repo(TREE, { [OLD]: SQL }, ...steps).root, steps.length + 1);

/** A branch from the tip of that main with one commit of `files`. */
function topic(files, ...steps) {
  const r = cut(...steps);
  r.git('checkout', '-q', '-b', 'topic');
  r.commit(files);
  return r.root;
}

test("a rename that main made passes on main's head and on a branch from it", () => {
  passes(cut(RENAME).root);
  passes(cut({}, RENAME, later).root);
  passes(topic({}, RENAME));
  passes(topic({ '20261227090000_mine.sql': 'select 6;\n' }, RENAME, later));
});

test("the rename passes on main's own run when main has moved on", () => {
  const r = cut(RENAME, later);
  r.git('checkout', '-q', '--detach', 'HEAD~1');
  passes(r.root);
});

test('the rename passes wherever the fetched history starts', () => {
  const { root } = repo(TREE, { [OLD]: SQL }, {}, RENAME, later);
  for (const depth of [1, 2, 3, 4, 5]) passes(shallow(root, depth).root);
});

test('a branch that deletes the file main renamed is refused, also when it is the newest', () => {
  refused(topic({ [NEW]: null }, RENAME), `${DIR}/${NEW} is on main and missing here`);
  refused(topic({ [NEW]: null }, RENAME, later), `${DIR}/${NEW} is on main and missing here`);
});

test('a branch that edits it or renames it again is refused', () => {
  refused(topic({ [NEW]: 'select 7;\n' }, RENAME), `${DIR}/${NEW} is on main with other content`);
  const again = '20261227100000_free_lessons.sql';
  const root = topic({ [NEW]: null, [again]: SQL }, RENAME);
  refused(root, `${DIR}/${NEW} is on main and was renamed here to ${again}`);
  assert.ok(!guard(root).out.includes(OLD), 'the name main itself took away is not mentioned');
});

/** Refused with one line that says to rebase, and never to rename the file. */
function rebase(root, words) {
  const { status, out } = guard(root);
  assert.equal(status, 1, out);
  assert.equal(out.trim().split('\n').length, 1, out);
  assert.ok(out.includes(`${DIR}/${OLD} is no longer on main, which ${words}`), out);
  assert.ok(out.includes('rebase this branch on origin/main'), out);
  assert.ok(!out.includes('Rename it'), out);
}

test('a branch that still holds the old name is refused and told to rebase', () => {
  const to = `renamed it to ${NEW}`;
  rebase(topic({ [OLD]: SQL }, RENAME), to);
  // Behind main: cut before the rename, so it holds the old name alone.
  const behind = cut(RENAME);
  behind.git('checkout', '-q', '-b', 'topic', 'HEAD~1');
  behind.commit({});
  rebase(behind.root, to);
  // The same when the arrival is read, and when main deleted the file.
  const whole = repo(TREE, { [OLD]: SQL }, RENAME);
  whole.commit({ [OLD]: SQL });
  rebase(whole.root, to);
  // Main's own commit that brought it, run after the rename: nothing is left to rename.
  whole.git('checkout', '-q', '--detach', 'origin/main~1');
  rebase(whole.root, to);
  const deleted = repo(TREE, { [OLD]: SQL }, { [OLD]: null });
  deleted.commit({ [OLD]: SQL });
  rebase(deleted.root, 'deleted it');
});

const gone = `${DIR}/${OLD} is on main and missing here`;

test('a rename on main that changed the content is refused, on main and on a branch', () => {
  const changed = { [OLD]: null, [NEW]: 'create table free_lessons (id int);\n' };
  refused(cut(changed).root, gone);
  refused(topic({}, changed), gone);
  // Also when the edit came to main after the rename.
  refused(
    cut(RENAME, { [NEW]: 'select 8;\n' }).root,
    gone,
    `${DIR}/${NEW} is on main with other content`,
  );
});

test('a migration that main deleted, or whose SQL came back in a later commit, is refused', () => {
  refused(cut({ [OLD]: null }).root, gone);
  refused(cut({ [OLD]: null }, { [NEW]: SQL }).root, gone);
  // One new file does not account for two old ones with the same SQL.
  const twin = '20261226214000_twin.sql';
  const root = repo({ ...TREE, [OLD]: SQL, [twin]: SQL }, { ...RENAME, [twin]: null }).root;
  refused(root, `${DIR}/${twin} is on main and missing here`);
});

test('a rename on main of a migration that cannot have been out of order is refused', () => {
  // The newest of the oldest commit read: nothing was there for it to sort before.
  const root = repo(TREE, { [NEWEST]: null, [NEW]: TREE[NEWEST] }).root;
  refused(root, `${DIR}/${NEWEST} is on main and missing here`);
  // Read many commits before the rename: a file out of order keeps main red and is renamed soon.
  const idle = Array.from({ length: 20 }, () => ({}));
  refused(cut(...idle, RENAME).root, gone);
  passes(cut(...idle.slice(1), RENAME).root);
});

test('a rename on main to a number that is not after its newest is refused', () => {
  const early = '20261226214000_free_lessons.sql';
  refused(cut({ [OLD]: null, [early]: SQL }).root, gone);
});
