import assert from 'node:assert/strict';
import { test } from 'node:test';

import { namesFolder, withdrawnProblems } from './withdrawn.mjs';

const U = 'year-8/07-fractions';
const withdrawn = { reason: 'Learner 8, 7.6, page 160: not taught', date: '2026-12-26' };
const world = (over = {}) => ({
  packs: new Map([
    [`${U}/7-6-0a-adding`, { lesson: { title: 'Adding' } }],
    [`${U}/7-6-0b-reordering`, { lesson: { title: 'Reordering', withdrawn } }],
    [`${U}/7-9-recap`, { lesson: { kind: 'recap', covers: [`${U}/7-6-0a-adding`] } }],
  ]),
  tests: new Map([[U, { items: [{ lesson: '7-6-0a-adding', ref: 'a1' }, { ref: 'own1' }] }]]),
  files: [],
  ...over,
});
const file = (key, name, text) => ({
  key: `${U}/${key}`,
  file: `content/${U}/${key}/${name}`,
  text,
});

test('a withdrawn lesson nothing leads to is fine', () => {
  assert.deepEqual(withdrawnProblems(world()), []);
});

test('a recap that covers a withdrawn lesson fails, unless it is withdrawn too', () => {
  const w = world();
  const recap = w.packs.get(`${U}/7-9-recap`);
  recap.lesson.covers.push(`${U}/7-6-0b-reordering`);
  w.files = [file('7-9-recap', 'pack.json', `"${U}/7-6-0b-reordering"`)];
  const found = withdrawnProblems(w);
  assert.equal(found.length, 1, 'named once');
  assert.match(found[0], /7-9-recap\/pack\.json lesson\.covers: .*7-6-0b-reordering is withdrawn/);
  recap.lesson.withdrawn = withdrawn;
  assert.deepEqual(withdrawnProblems(w), []);
});

test('a chapter exam that uses its questions fails and names them, unless it is withdrawn too', () => {
  const w = world();
  const exam = w.tests.get(U);
  exam.items.push(
    { lesson: '7-6-0b-reordering', ref: 'b1' },
    { lesson: '7-6-0b-reordering', ref: 'b2' },
  );
  assert.match(
    withdrawnProblems(w).join(),
    /unit-test\.json: the exam uses b1, b2 of 7-6-0b-reordering/,
  );
  exam.withdrawn = withdrawn;
  assert.deepEqual(withdrawnProblems(w), []);
});

test('a link written by hand fails: a path, or its lab', () => {
  const link = (text, name = 'lab.html') =>
    withdrawnProblems(world({ files: [file('7-6-0a-adding', name, text)] })).length;
  assert.equal(link(`<a href="../7-6-0b-reordering/lab.html">`), 1);
  assert.equal(link('"lab_slug": "y8-7-6-0b-reordering"', 'pack.json'), 1);
  assert.equal(link('7-6-0b-reordering-part-2 and 17-6-0b-reordering'), 0);
  const own = world({ files: [file('7-6-0b-reordering', 'lab.html', 'y8-7-6-0b-reordering')] });
  assert.deepEqual(withdrawnProblems(own), [], 'its own files may name it');
});

test('a folder name two books share counts only with its unit', () => {
  const w = world();
  w.packs.set('year-8/108-fractions/7-6-0b-reordering', { lesson: { title: 'Other' } });
  const other = { key: 'year-8/108-fractions/7-6-0b-reordering', file: 'x' };
  w.files = [{ ...other, text: 'y8-7-6-0b-reordering' }];
  assert.deepEqual(withdrawnProblems(w), []);
  w.files = [{ ...other, text: '07-fractions/7-6-0b-reordering' }];
  assert.equal(withdrawnProblems(w).length, 1);
});

test('names are matched whole', () => {
  assert.ok(namesFolder('../7-1-0a-x/', '7-1-0a-x'));
  assert.ok(!namesFolder('../7-1-0a-xy/', '7-1-0a-x'));
});
