import assert from 'node:assert/strict';
import { resolve } from 'node:path';
import { test } from 'node:test';
import { check, findForbidden } from './check.mjs';

test('finds the curriculum names and codes', () => {
  const words = findForbidden(
    'Cambridge maths\nan IGCSE course\nthe Checkpoint test\nsyllabus 0580\n',
  ).map((h) => h.word);
  assert.deepEqual(words, ['Cambridge', 'IGCSE', 'Checkpoint', '0580']);
});

test('allows IG, IG Skool, IG schools and ordinary words', () => {
  assert.deepEqual(
    findForbidden('IG Skool for IG schools\nsave a checkpoint\nrow 10580 and 05800\n'),
    [],
  );
});

test('the user-facing files of the repository are clean', () => {
  assert.deepEqual(check(resolve(import.meta.dirname, '..', '..')), []);
});
