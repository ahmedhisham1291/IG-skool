// W181 (docs/adr/0108): content/year-8/books.json places the Year 8 lessons in the units of the
// two books the schools teach from. Folders and keys stay; a re-run changes nothing.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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
// A pack with the `withdrawn` marker (docs/adr/0129) keeps its folder and its place in the list, but
// a run never imports it: the others are live.
const isWithdrawn = (l) =>
  JSON.parse(readFileSync(path.join(l.dir, 'pack.json'), 'utf8')).lesson.withdrawn !== undefined;
const withdrawn = new Set(year8.filter(isWithdrawn).map((l) => l.key));
const live = year8.filter((l) => !withdrawn.has(l.key));
/** The withdrawn lessons of a run on a project that never had them: reported, none failed or sent. */
const assertOnlyWithdrawn = (report) => {
  const rows = report.filter((r) => withdrawn.has(r.key));
  assert.equal(rows.length, withdrawn.size);
  for (const r of rows) {
    assert.equal(r.failed, null, r.key);
    assert.deepEqual(r.steps, ['lesson=withdrawn(not_on_this_project)'], r.key);
  }
};

const booksJson = JSON.parse(await readFile(path.join(repo, 'content/year-8/books.json'), 'utf8'));
const listed = new Map(
  booksJson.books[0].units.flatMap((u) =>
    u.lessons.map(({ lesson }, i) => [lesson, { unit: u, position: i }]),
  ),
);

test('every Year 8 lesson has one place, in one book (docs/adr/0112)', () => {
  assert.ok(year8.length > 100);
  assert.ok(
    year8.every((l) => l.place.also.length === 0),
    'no lesson in two books',
  );
  for (const l of year8) {
    const want = listed.has(l.folder) ? 'Learner 9' : 'Learner 8';
    assert.equal(l.place.section.book, want, l.key);
    if (/^1\d\d-/.test(l.key.split('/')[1])) assert.equal(l.place.section.book, 'Learner 9', l.key);
  }
  assert.ok(
    year8.every((l) => l.key.split('/').length === 3),
    'the keys do not change',
  );
});

test('a Learner 9 lesson or recap goes to its unit at its listed place; a Learner 8 one stays', async () => {
  const folder = '2-12-inequalities-part-2';
  const moved = await readLesson(byFolder.get(folder), config);
  assert.deepEqual(moved.section, {
    title: 'Equations and inequalities',
    position: 104,
    book: 'Learner 9',
    adopt: false,
  });
  assert.equal(moved.position, listed.get(folder).position);
  assert.equal(moved.also, undefined);
  const own = await readLesson(byFolder.get('1-3-square-cube-roots'), config);
  assert.deepEqual(own.section, { title: 'Integers', position: 1, book: 'Learner 8', adopt: true });
});

test('the unit test of a Learner 9 folder goes to that book unit, the others to the main book', async () => {
  const units = unitsOf(year8);
  const l9 = units.find((u) => u.key === 'year-8/104-equations-and-inequalities');
  assert.deepEqual(l9.section, {
    title: 'Equations and inequalities',
    position: 104,
    book: 'Learner 9',
  });
  const test = await readUnitTest(l9, config, { publish: false });
  assert.deepEqual(test.section, { ...l9.section, adopt: false });
  assert.ok(units.filter((u) => !u.section).every((u) => u.book === 'Learner 8'));
});

test('a publishing run places the lessons from the list, and a second run changes nothing', async () => {
  const project = new MockProject({ videoEnabled: false });
  const deps = { project, config, log: () => {} };
  const lessonsOf = (report) => report.filter((r) => r.steps[0]?.startsWith('pack='));
  const report = await run(year8, deps, { render: false });
  assertOnlyWithdrawn(report);
  const first = lessonsOf(report);
  assert.deepEqual(first.map((r) => r.key).sort(), live.map((l) => l.key).sort());
  assert.ok(first.every((r) => r.failed === null && r.steps[0] === 'pack=imported'));
  const places = new Map(project.places);
  assert.equal(places.size, live.length, 'every live lesson is placed, no withdrawn one');
  assert.equal([...places.values()].filter((p) => p.also.length > 0).length, 0);
  const again = lessonsOf(await run(year8, deps, { render: false }));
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
  const lesson = byFolder.get('1-3-square-cube-roots');
  const request = await readLesson(lesson, config);
  assert.deepEqual(
    signs(request).map((s) => [s.book, s.adopt]),
    [['Learner 8', true]],
  );
  const other = await readLesson(byFolder.get('2-12-inequalities-part-2'), config);
  assert.deepEqual(
    signs(other).map((s) => [s.book, s.adopt]),
    [['Learner 9', false]],
  );
  // The sign flipped (as if the other book were the main one): the same pack hash.
  const flipped = await readLesson({ ...lesson, mainBook: 'Learner 9' }, config);
  assert.deepEqual(
    signs(flipped).map((s) => s.adopt),
    [false],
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
  assertOnlyWithdrawn(failed);
  const sent = failed.filter((r) => !withdrawn.has(r.key));
  assert.ok(
    sent.length > live.length && sent.every((r) => r.failed !== null),
    'lessons and unit tests',
  );
  assert.equal(project.places.size, 0, 'no lesson was placed without its sign');
  assert.equal(project.unitTests.size, 0);
  const again = lessonsOf(await run(year8, { project, config, log: () => {} }, { render: false }));
  assert.ok(again.every((r) => r.failed === null && r.steps[0] === 'pack=imported'));
  assert.equal(project.places.size, live.length);
});
