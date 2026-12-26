// The check before a push to a hosted project (tooling/migration-order/deployable.mjs).
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { obstacles } from './deployable.mjs';

const FILES = ['20261214090000_a.sql', '20261215120000_b.sql', '20261216080000_c.sql', '.gitkeep'];

test('new migrations after the last applied one may go, also on an empty project', () => {
  assert.deepEqual(obstacles(FILES, ['20261214090000', '20261215120000']), []);
  assert.deepEqual(obstacles(FILES, []), []);
  assert.deepEqual(obstacles(FILES, ['20261214090000', '20261215120000', '20261216080000']), []);
});

test('a new migration before the last applied one is refused, and named', () => {
  const [line, ...rest] = obstacles(FILES, ['20261214090000', '20261216080000']);
  assert.equal(rest.length, 0);
  assert.match(line, /20261215120000_b\.sql is new but sorts before 20261216080000/);
});

test('an applied version that the checkout no longer holds is refused', () => {
  const lines = obstacles(FILES, ['20261214090000', '20261214100000']);
  assert.equal(lines.length, 1);
  assert.match(lines[0], /Migration 20261214100000 is applied there and no file here/);
});
