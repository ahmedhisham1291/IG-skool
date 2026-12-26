// W320 (docs/adr/0129): a pack or unit-test.json with `withdrawn` on two projects in memory, over
// the unit of fixtures/90-fixture-unit.
import assert from 'node:assert/strict';
import { cp, mkdtemp, readdir, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { discover } from '../src/lessons.mjs';
import { MockProject } from '../src/project.mjs';
import { run, summaryNotes } from '../src/publish.mjs';

const repo = path.resolve(import.meta.dirname, '..', '..', '..');
const config = JSON.parse(
  await readFile(path.join(repo, 'tooling/content-publish/config.json'), 'utf8'),
);
const FIXTURE = path.join(import.meta.dirname, 'fixtures', '90-fixture-unit');
const UNIT = 'year-8/90-fixture-unit';
const marker = { reason: 'Learner 8, section 9.9, page 12: not taught', date: '2026-12-26' };
const PUBLISH = { publish: true, render: false, allowNoVideo: true };

async function setup() {
  const dir = await mkdtemp(path.join(tmpdir(), 'withdrawn-'));
  const unitDir = path.join(dir, 'content', UNIT);
  await cp(FIXTURE, unitDir, { recursive: true });
  const folders = (await readdir(unitDir, { withFileTypes: true }))
    .filter((e) => e.isDirectory())
    .map((e) => e.name)
    .sort();
  const logs = [];
  const go = (project, options = PUBLISH) =>
    run(
      discover(path.join(dir, 'content')),
      { project, config, log: (l) => logs.push(l) },
      options,
    );
  const edit = async (file, change) => {
    const at = path.join(unitDir, file);
    const json = JSON.parse(await readFile(at, 'utf8'));
    change(json);
    await writeFile(at, JSON.stringify(json));
  };
  const project = () => new MockProject({ videoEnabled: false });
  return { first: folders[0], edit, go, logs, project };
}

const stepsOf = (report, name) => report.find((r) => r.key === `${UNIT}/${name}`);
/** The unit test keeps off the first lesson, as the content check asks. */
const withoutLesson = (folder) => (t) => {
  t.items = t.items.filter((i) => i.lesson !== folder);
};

test('a marked lesson is withdrawn on each project, stays so when its pack changes, and comes back', async () => {
  const { first, edit, go, logs, project } = await setup();
  const [onTest, onProduction] = [project(), project()];
  await go(onTest);
  await go(onProduction);
  const key = `${UNIT}/${first}`;
  assert.equal(onTest.rows.get(key).lesson_status, 'published');
  // On the test project somebody had also hidden it by hand; the result is the same.
  onTest.rows.get(key).lesson_status = 'draft';

  await edit(`${first}/pack.json`, (p) => (p.lesson.withdrawn = marker));
  await edit('unit-test.json', withoutLesson(first));
  for (const p of [onTest, onProduction]) {
    const report = await go(p);
    assert.deepEqual(stepsOf(report, first).steps, ['lesson=withdrawn_now']);
    assert.equal(p.rows.get(key).lesson_status, 'draft');
    assert.deepEqual(stepsOf(report, 'unit-test').failed, null);
    assert.match(summaryNotes(report).join(), /Withdrawn by this run: .*nothing was deleted/);
  }
  assert.ok(
    logs.some((l) => l.includes(`publish.withdrawn ${key} date=2026-12-26 reason="Learner`)),
  );

  // The same again, then a changed pack: nothing is sent for it.
  const calls = onTest.calls.length;
  assert.deepEqual(stepsOf(await go(onTest), first).steps, ['lesson=withdrawn']);
  await edit(`${first}/pack.json`, (p) => (p.lesson.summary = 'Changed while withdrawn.'));
  assert.deepEqual(stepsOf(await go(onTest), first).steps, ['lesson=withdrawn']);
  const sent = onTest.calls.slice(calls);
  assert.ok(!sent.includes('withdraw') && !sent.includes('import') && !sent.includes('publish'));

  // A new reason is recorded.
  await edit(`${first}/pack.json`, (p) => (p.lesson.withdrawn.reason = 'Learner 9, page 40'));
  assert.deepEqual(stepsOf(await go(onTest), first).steps, ['lesson=withdrawn_now']);

  // The marker removed: imported and published again on both, also with the first pack unchanged.
  await edit(`${first}/pack.json`, (p) => delete p.lesson.withdrawn);
  await edit(`${first}/pack.json`, (p) => delete p.lesson.summary);
  for (const p of [onTest, onProduction]) {
    assert.deepEqual(stepsOf(await go(p), first).steps, ['pack=updated', 'lesson=published_now']);
    assert.equal(p.rows.get(key).lesson_status, 'published');
    assert.deepEqual(stepsOf(await go(p), first).steps, ['pack=unchanged', 'lesson=published']);
  }
});

test('a marked lesson the project never had is not put on it; a plan withdraws nothing', async () => {
  const { first, edit, go, project } = await setup();
  const known = project();
  await go(known);
  await edit(`${first}/pack.json`, (p) => (p.lesson.withdrawn = marker));
  await edit('unit-test.json', withoutLesson(first));
  const fresh = project();
  assert.deepEqual(stepsOf(await go(fresh), first).steps, [
    'lesson=withdrawn(not_on_this_project)',
  ]);
  assert.ok(!fresh.rows.has(`${UNIT}/${first}`));
  const planned = await go(known, { ...PUBLISH, plan: true });
  assert.deepEqual(stepsOf(planned, first).steps, ['lesson=would_withdraw']);
  assert.equal(known.rows.get(`${UNIT}/${first}`).lesson_status, 'published');
});

test('an exam that still uses a withdrawn lesson fails; a marked exam is taken off and comes back', async () => {
  const { first, edit, go, project } = await setup();
  const p = project();
  await go(p);
  assert.equal(p.unitTests.get(UNIT).published, true);
  await edit(`${first}/pack.json`, (j) => (j.lesson.withdrawn = marker));
  assert.match(
    stepsOf(await go(p), 'unit-test').failed,
    /unit_test_refs: .*the lesson is withdrawn/,
  );

  await edit('unit-test.json', (t) => (t.withdrawn = marker));
  assert.deepEqual(stepsOf(await go(p), 'unit-test').steps, ['test=withdrawn_now']);
  assert.equal(p.unitTests.get(UNIT).published, false);
  assert.deepEqual(stepsOf(await go(p), 'unit-test').steps, ['test=withdrawn']);

  await edit(`${first}/pack.json`, (j) => delete j.lesson.withdrawn);
  await edit('unit-test.json', (t) => delete t.withdrawn);
  assert.deepEqual(stepsOf(await go(p), 'unit-test').steps.at(-1), 'test=published');
});

test('a refused withdrawal is reported for its lesson and the others go on', async () => {
  const { first, edit, go, project } = await setup();
  const p = project();
  await go(p);
  await edit(`${first}/pack.json`, (j) => (j.lesson.withdrawn = marker));
  const call = p.call.bind(p);
  p.call = (body) =>
    body.kind === 'withdraw' ? Promise.reject(new Error('internal: internal')) : call(body);
  const report = await go(p);
  assert.match(stepsOf(report, first).failed, /^withdraw: internal/);
  assert.ok(report.some((r) => r.steps.includes('lesson=published')));
});
