// W181 (docs/adr/0108): content/year-8/books.json places the Year 8 lessons in the units of the
// two books the schools teach from. Folders and keys stay; a re-run changes nothing.
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { hashOf, sha256 } from '../src/hash.mjs';
import { discover } from '../src/lessons.mjs';
import { MockProject, ProjectError } from '../src/project.mjs';
import { readLesson, run } from '../src/publish.mjs';
import { readUnitTest, unitsOf } from '../src/unit-tests.mjs';

const repo = path.resolve(import.meta.dirname, '..', '..', '..');
const config = JSON.parse(
  await readFile(path.join(repo, 'tooling/content-publish/config.json'), 'utf8'),
);
const year8 = discover(path.join(repo, 'content')).filter((l) => l.year === 8);
const byFolder = new Map(year8.map((l) => [l.folder, l]));

test('every Year 8 lesson has a place: 16 in one book, 20 in both', () => {
  assert.equal(year8.length, 36);
  const books = year8.map((l) => [l.place.section.book, l.place.also.length > 0]);
  const count = (book, both) => books.filter(([b, a]) => b === book && a === both).length;
  assert.deepEqual(
    [count('Learner 8', false), count('Learner 9', false), count('Learner 8', true)],
    [10, 6, 20],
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
    adopt: false,
  });
  assert.equal(moved.position, 1);
  assert.equal(moved.also, undefined);
  const both = await readLesson(byFolder.get('11-3-gradient-and-intercept'), config);
  const graphs = { title: 'Graphs', position: 11, book: 'Learner 8', adopt: true };
  assert.deepEqual(both.section, graphs);
  assert.deepEqual(both.also, [
    { section: { title: 'Graphs', position: 110, book: 'Learner 9', adopt: false }, position: 2 },
  ]);
  const own = await readLesson(byFolder.get('1-3-square-cube-roots'), config);
  assert.deepEqual(own.section, { title: 'Integers', position: 1, book: 'Learner 8', adopt: true });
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
  assert.equal(first.length, 36);
  assert.ok(first.every((r) => r.failed === null && r.steps[0] === 'pack=imported'));
  const places = new Map(project.places);
  assert.equal([...places.values()].filter((p) => p.also.length > 0).length, 20);
  const again = lessonsOf(await run(year8, deps, { render: false }));
  assert.equal(again.length, 36);
  assert.ok(again.every((r) => r.steps[0] === 'pack=unchanged'));
  assert.deepEqual(project.places, places);
});

// A-27: only a unit of the main book may take over a unit made before the year had books.
const signs = (request) => [request.section, ...(request.also ?? []).map((a) => a.section)];
const unsigned = (section) => {
  const { adopt: _adopt, ...rest } = section;
  return rest;
};

test('only the main book carries the take-over sign, and the sign is not in the hashes', async () => {
  const lesson = byFolder.get('11-3-gradient-and-intercept');
  const request = await readLesson(lesson, config);
  assert.deepEqual(
    signs(request).map((s) => [s.book, s.adopt]),
    [
      ['Learner 8', true],
      ['Learner 9', false],
    ],
  );
  // The sign flipped (as if the other book were the main one): the same pack hash.
  const flipped = await readLesson({ ...lesson, unitBook: 'Learner 9' }, config);
  assert.deepEqual(
    signs(flipped).map((s) => s.adopt),
    [false, true],
  );
  assert.equal(flipped.pack_hash, request.pack_hash);

  const [unit] = unitsOf(year8);
  const test = await readUnitTest(unit, config, { publish: false });
  assert.equal(test.section.adopt, true);
  const { publish: _publish, test_hash, ...rest } = test;
  const plain = { ...rest, section: unsigned(rest.section) };
  assert.equal(test_hash, hashOf({ v: 1, ...plain, test_text: sha256(plain.test_text) }));
});

test('a year without books sends no sign', async () => {
  const dir = await mkdtemp(path.join(tmpdir(), 'content-publish-'));
  const folder = 'year-8/01-integers/1-3-square-cube-roots';
  await cp(path.join(repo, 'content', folder), path.join(dir, 'content', folder), {
    recursive: true,
  });
  const [lesson] = discover(path.join(dir, 'content'));
  const request = await readLesson(lesson, config);
  assert.deepEqual(request.section, { title: 'Integers', position: 1 });
  assert.equal(request.also, undefined);
});

test('against an older function the book lessons fail and nothing is recorded; the next run repairs', async () => {
  const project = new MockProject({ videoEnabled: false });
  // The function before the sign: its strict schema refuses an unknown field in a section.
  const older = {
    call: (body) =>
      body.section && signs(body).some((s) => 'adopt' in s)
        ? Promise.reject(new ProjectError('bad_request', 'The request is not valid.'))
        : project.call(body),
  };
  const lessonsOf = (report) => report.filter((r) => r.steps[0]?.startsWith('pack='));
  const failed = await run(year8, { project: older, config, log: () => {} }, { render: false });
  assert.ok(failed.length > 36 && failed.every((r) => r.failed !== null), 'lessons and unit test');
  assert.equal(project.places.size, 0, 'no lesson was placed without its sign');
  assert.equal(project.unitTests.size, 0);
  const again = lessonsOf(await run(year8, { project, config, log: () => {} }, { render: false }));
  assert.ok(again.every((r) => r.failed === null && r.steps[0] === 'pack=imported'));
  assert.equal(project.places.size, 36);
});
