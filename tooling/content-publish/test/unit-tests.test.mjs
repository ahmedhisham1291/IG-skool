// W66c (docs/adr/0067): the end-of-unit test of a unit folder. fixtures/90-fixture-unit is a unit
// used by these tests only: two small packs with spare questions and a unit test. It is never
// under content/, so it is never published.
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { discover, examUnits, select } from '../src/lessons.mjs';
import { MockProject } from '../src/project.mjs';
import { run } from '../src/publish.mjs';
import { readUnitTest, unitsOf } from '../src/unit-tests.mjs';

const repo = path.resolve(import.meta.dirname, '..', '..', '..');
const config = JSON.parse(
  await readFile(path.join(repo, 'tooling/content-publish/config.json'), 'utf8'),
);
const FIXTURE = path.join(import.meta.dirname, 'fixtures', '90-fixture-unit');
const UNIT = 'year-8/90-fixture-unit';

async function setup(edit) {
  const dir = await mkdtemp(path.join(tmpdir(), 'unit-test-'));
  const unitDir = path.join(dir, 'content', UNIT);
  await cp(FIXTURE, unitDir, { recursive: true });
  if (edit) {
    const file = path.join(unitDir, 'unit-test.json');
    await writeFile(file, JSON.stringify(edit(JSON.parse(await readFile(file, 'utf8')))));
  }
  const lessons = discover(path.join(dir, 'content'));
  const project = new MockProject({ videoEnabled: false });
  const deps = { project, config, log: () => {} };
  return { lessons, project, deps, unitDir };
}

const unitLine = (report) => report.find((r) => r.key === `${UNIT}/unit-test`);

test('the unit test is found once for its unit and read into one request', async () => {
  const { lessons } = await setup();
  const units = unitsOf(lessons);
  assert.deepEqual(
    units.map((u) => [u.key, u.unit.title, u.unit.position]),
    [[UNIT, 'Fixture unit', 90]],
  );
  const request = await readUnitTest(units[0], config, { publish: true });
  assert.equal(request.kind, 'unit_test');
  assert.deepEqual(request.subject, config.subjects['8']);
  assert.deepEqual(request.section, { title: 'Fixture unit', position: 90 });
  assert.match(request.test_hash, /^[0-9a-f]{64}$/);
  assert.equal(request.publish, true);
});

test('a run imports the lessons, then the test; it waits for the lessons, then publishes', async () => {
  const { lessons, project, deps } = await setup();
  project.unitWaiting.set(UNIT, 2);
  const first = await run(lessons, deps, { publish: true, render: false, allowNoVideo: true });
  assert.deepEqual(unitLine(first), {
    key: `${UNIT}/unit-test`,
    steps: ['test=imported', 'test=draft(lessons_waiting_2)'],
    failed: null,
  });
  project.unitWaiting.clear();
  const second = await run(lessons, deps, { publish: true, render: false, allowNoVideo: true });
  assert.deepEqual(unitLine(second).steps, ['test=unchanged', 'test=published']);
  const third = await run(lessons, deps, { publish: true, render: false, allowNoVideo: true });
  assert.deepEqual(unitLine(third).steps, ['test=unchanged', 'test=published']);
  assert.equal(project.calls.filter((k) => k === 'unit_test').length, 2, 'nothing sent again');
});

test('a dry run says what it would do and sends nothing', async () => {
  const { lessons, project, deps } = await setup();
  const report = await run(lessons, deps, { plan: true, publish: true, render: false });
  assert.deepEqual(unitLine(report).steps, [
    'test=would_import',
    'test=would_publish_when_lessons_are',
  ]);
  assert.equal(project.calls.includes('unit_test'), false);
});

test('a lesson question in its quiz or exam without reuse is refused before anything is sent', async () => {
  const { lessons, project, deps } = await setup((t) => ({
    ...t,
    items: [{ lesson: '1-1-alpha', ref: 'q1' }, ...t.items],
  }));
  const report = await run(lessons, deps, { publish: true, render: false, allowNoVideo: true });
  assert.match(
    unitLine(report).failed,
    /unit_test_refs: items\[0\] 1-1-alpha\/q1: in the lesson's quiz/,
  );
  assert.equal(project.calls.includes('unit_test'), false);
});

test('a wrong own key or a wrong file is refused', async () => {
  const wrongKey = await setup((t) => ({
    ...t,
    questions: [{ ...t.questions[0], answer_key: { value: 4 } }],
  }));
  const checks = { own1: { right: ['3'] } };
  await writeFile(path.join(wrongKey.unitDir, 'unit-test-checks.json'), JSON.stringify(checks));
  const r1 = await run(wrongKey.lessons, wrongKey.deps, { render: false });
  assert.match(unitLine(r1).failed, /answer_keys: own1/);
  const invalid = await setup((t) => ({ ...t, time_limit_s: 5 }));
  const r2 = await run(invalid.lessons, invalid.deps, { render: false });
  assert.match(unitLine(r2).failed, /unit_test_invalid: time_limit_s/);
});

test('a unit test staff hid stays hidden until its file changes (adr 0074)', async () => {
  const { lessons, project, deps, unitDir } = await setup();
  const options = { publish: true, render: false, allowNoVideo: true };
  const first = await run(lessons, deps, options);
  assert.deepEqual(unitLine(first).steps, ['test=imported', 'test=published']);
  project.unitTests.get(UNIT).published = false;
  const hidden = await run(lessons, deps, options);
  assert.deepEqual(unitLine(hidden).steps, ['test=unchanged', 'test=kept_hidden']);
  const again = await run(lessons, deps, options);
  assert.deepEqual(unitLine(again).steps, ['test=unchanged', 'test=kept_hidden']);
  assert.equal(project.unitTests.get(UNIT).published, false);
  const file = path.join(unitDir, 'unit-test.json');
  const changed = {
    ...JSON.parse(await readFile(file, 'utf8')),
    title: 'Fixture unit test, corrected',
  };
  await writeFile(file, JSON.stringify(changed));
  const updated = await run(lessons, deps, options);
  assert.deepEqual(unitLine(updated).steps, ['test=updated', 'test=published']);
});

test('the training exams of content/ are units without lessons, published by a run (adr 0183)', async () => {
  const units = examUnits(path.join(repo, 'content'));
  assert.equal(units.length, 26);
  const one = select(units, { only: ['content/year-8/201-final-exam-training-1'] });
  assert.deepEqual(
    one.map((u) => u.key),
    ['year-8/201-final-exam-training-1'],
  );
  const request = await readUnitTest(one[0], config, { publish: true });
  assert.deepEqual(request.section, {
    title: 'Year 8 Final Exam Training 1',
    position: 201,
    book: 'Year 8 Final Exam Training',
    exams_only: true,
    adopt: false,
  });
  const project = new MockProject({ videoEnabled: false });
  const deps = { project, config, log: () => {} };
  const report = await run([], deps, { publish: true, render: false, examUnits: one });
  assert.deepEqual(report, [
    {
      key: 'year-8/201-final-exam-training-1/unit-test',
      steps: ['test=imported', 'test=published'],
      failed: null,
    },
  ]);
});
