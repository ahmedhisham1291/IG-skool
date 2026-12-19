// W181 (docs/adr/0108): content/year-8/books.json places the Year 8 lessons in the units of the
// two books the schools teach from. Folders and keys stay; a re-run changes nothing.
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import test from 'node:test';
import { discover } from '../src/lessons.mjs';
import { MockProject } from '../src/project.mjs';
import { readLesson, run } from '../src/publish.mjs';
import { unitsOf } from '../src/unit-tests.mjs';

const repo = path.resolve(import.meta.dirname, '..', '..', '..');
const config = JSON.parse(
  await readFile(path.join(repo, 'tooling/content-publish/config.json'), 'utf8'),
);
const year8 = discover(path.join(repo, 'content')).filter((l) => l.year === 8);
const byFolder = new Map(year8.map((l) => [l.folder, l]));

// 37 Year 8 lessons with the pilot lesson 1-1-1-factors (W183, Learner 8).
test('every Year 8 lesson has a place: 17 in one book, 20 in both', () => {
  assert.equal(year8.length, 37);
  const books = year8.map((l) => [l.place.section.book, l.place.also.length > 0]);
  const count = (book, both) => books.filter(([b, a]) => b === book && a === both).length;
  assert.deepEqual(
    [count('Learner 8', false), count('Learner 9', false), count('Learner 8', true)],
    [11, 6, 20],
  );
  assert.ok(
    year8.every((l) => l.key.split('/').length === 3),
    'the keys do not change',
  );
});

test('a Book 9 lesson moves to its unit; a lesson of both stays home and is shown in Book 9', async () => {
  const moved = await readLesson(byFolder.get('2-12-inequalities-part-2'), config);
  assert.deepEqual(moved.section, {
    title: 'Equations and inequalities',
    position: 104,
    book: 'Learner 9',
  });
  assert.equal(moved.position, 1);
  assert.equal(moved.also, undefined);
  const both = await readLesson(byFolder.get('11-3-gradient-and-intercept'), config);
  assert.deepEqual(both.section, { title: 'Graphs', position: 11, book: 'Learner 8' });
  assert.deepEqual(both.also, [
    { section: { title: 'Graphs', position: 110, book: 'Learner 9' }, position: 2 },
  ]);
  const own = await readLesson(byFolder.get('1-3-square-cube-roots'), config);
  assert.deepEqual(own.section, { title: 'Integers', position: 1, book: 'Learner 8' });
  assert.equal(own.also, undefined);
});

test('the unit test of a unit folder goes to its unit of the main book', () => {
  const units = unitsOf(year8);
  assert.ok(units.length >= 1);
  assert.ok(units.every((u) => u.book === 'Learner 8'));
});

test('a publishing run places the lessons from the list, and a second run changes nothing', async () => {
  const project = new MockProject({ videoEnabled: false });
  const deps = { project, config, log: () => {} };
  const lessonsOf = (report) => report.filter((r) => r.steps[0]?.startsWith('pack='));
  const first = lessonsOf(await run(year8, deps, { render: false }));
  assert.equal(first.length, 37);
  assert.ok(first.every((r) => r.failed === null && r.steps[0] === 'pack=imported'));
  const places = new Map(project.places);
  assert.equal([...places.values()].filter((p) => p.also.length > 0).length, 20);
  const again = lessonsOf(await run(year8, deps, { render: false }));
  assert.equal(again.length, 37);
  assert.ok(again.every((r) => r.steps[0] === 'pack=unchanged'));
  assert.deepEqual(project.places, places);
});
