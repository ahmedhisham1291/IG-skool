// Recap items in a run (adr 0112): they go after the lessons, and a recap's hash changes when one
// of its covered lessons appears on the project, so its covers are sent again.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { coversOf, recapsLast, withCoversHash } from '../src/publish.mjs';

const lessonReq = { pack_hash: 'a', pack_text: JSON.stringify({ lesson: { title: 'Factors' } }) };
const recapReq = {
  pack_hash: 'b',
  pack_text: JSON.stringify({ lesson: { title: 'Recap', kind: 'recap', covers: ['k/1', 'k/2'] } }),
};

test('a recap request names its covers; a lesson request has none', () => {
  assert.deepEqual(coversOf(recapReq), ['k/1', 'k/2']);
  assert.equal(coversOf(lessonReq), null);
});

test('recap items go after the one-topic lessons, each group kept in order', () => {
  const requests = new Map([
    ['r', recapReq],
    ['l1', lessonReq],
    ['l2', lessonReq],
  ]);
  const order = recapsLast([{ key: 'r' }, { key: 'l1' }, { key: 'l2' }], requests).map(
    (l) => l.key,
  );
  assert.deepEqual(order, ['l1', 'l2', 'r']);
});

test('a recap hash follows which covered lessons exist; a lesson hash is untouched', () => {
  const one = withCoversHash(recapReq, (k) => k === 'k/1').pack_hash;
  const both = withCoversHash(recapReq, () => true).pack_hash;
  assert.notEqual(one, both);
  assert.equal(withCoversHash(recapReq, (k) => k === 'k/1').pack_hash, one, 'stable');
  assert.equal(
    withCoversHash(lessonReq, () => true),
    lessonReq,
  );
});
