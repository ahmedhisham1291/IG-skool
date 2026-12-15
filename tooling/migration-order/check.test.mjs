// The migration order check (tooling/migration-order/check.mjs). Run by CI (the checks job).
import assert from 'node:assert/strict';
import { test } from 'node:test';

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
