// W66b (docs/adr/0066): a year holds its main course and the extra courses of its courses.json.
import assert from 'node:assert/strict';
import { cp, mkdtemp, readFile, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { courseLines, discover, subjectOf } from '../src/lessons.mjs';
import { MockProject } from '../src/project.mjs';
import { readLesson, run } from '../src/publish.mjs';

const repo = path.resolve(import.meta.dirname, '..', '..', '..');
const config = JSON.parse(
  await readFile(path.join(repo, 'tooling/content-publish/config.json'), 'utf8'),
);
const LESSON = 'content/year-8/01-integers/1-3-square-cube-roots';
const BRIDGING = {
  slug: 'bridging-to-year-10',
  title: 'Bridging to Year 10',
  position: 4,
  units: ['20-bridging-number'],
};

const manifest = (courses) =>
  JSON.stringify({ format: 'ig-skool/year-courses', version: 1, courses });

/** A content folder with the lesson at each `year-<n>/<unit>/<lesson>` key given. */
async function contentWith(keys, manifests = {}) {
  const dir = await mkdtemp(path.join(tmpdir(), 'courses-'));
  for (const key of keys) {
    await cp(path.join(repo, LESSON), path.join(dir, 'content', key), { recursive: true });
  }
  for (const [year, courses] of Object.entries(manifests)) {
    await writeFile(path.join(dir, 'content', year, 'courses.json'), manifest(courses));
  }
  return path.join(dir, 'content');
}

const IMPORT_FIELDS = [
  'kind',
  'source_key',
  'school_year',
  'subject',
  'section',
  'position',
  'pack_text',
  'pictures',
  'pack_hash',
];

test('the Year 8 lessons keep their keys and their requests, with or without courses.json', async () => {
  const real = discover(path.join(repo, 'content')).filter((l) => l.year === 8);
  assert.ok(real.length >= 4);
  assert.ok(real.every((l) => l.course === null && l.key.split('/').length === 3));
  const before = [];
  for (const l of real) before.push(await readLesson(l, config));
  for (const request of before) {
    // `also` is there only for a lesson shown in a unit of the other book (W181, books.json).
    assert.deepEqual(
      Object.keys(request).filter((k) => k !== 'also'),
      IMPORT_FIELDS,
      'no new field changes the pack hash',
    );
    assert.deepEqual(request.subject, config.subjects['8']);
  }
  // The same folders beside an extra course of Year 8: same keys, same requests, same hashes.
  const dir = await mkdtemp(path.join(tmpdir(), 'courses-y8-'));
  await cp(path.join(repo, 'content/year-8'), path.join(dir, 'content/year-8'), {
    recursive: true,
  });
  await cp(path.join(repo, LESSON), path.join(dir, 'content/year-8/20-bridging-number/b1'), {
    recursive: true,
  });
  await writeFile(
    path.join(dir, 'content/year-8/courses.json'),
    manifest([{ ...BRIDGING, slug: 'bridging-to-year-9', title: 'Bridging to Year 9' }]),
  );
  const after = discover(path.join(dir, 'content')).filter((l) => l.course === null);
  assert.deepEqual(
    after.map((l) => l.key),
    real.map((l) => l.key),
  );
  for (const [i, l] of after.entries()) {
    const request = await readLesson(l, config);
    assert.equal(request.pack_hash, before[i].pack_hash, `${l.key} is reported unchanged`);
  }
});

test('a second course of a year gets its own subject, title, slug and position', async () => {
  const content = await contentWith(
    ['year-9/01-number/1-1-a', 'year-9/20-bridging-number/b1-1-a'],
    {
      'year-9': [BRIDGING],
    },
  );
  const lessons = discover(content);
  assert.deepEqual(
    lessons.map((l) => [l.key, l.course?.slug ?? null, l.unit.position]),
    [
      ['year-9/01-number/1-1-a', null, 1],
      ['year-9/20-bridging-number/b1-1-a', 'bridging-to-year-10', 20],
    ],
  );
  assert.deepEqual(subjectOf(lessons[0], config), config.subjects['9']);
  assert.deepEqual(subjectOf(lessons[1], config), {
    slug: 'bridging-to-year-10',
    title: 'Bridging to Year 10',
    position: 4,
  });
  const project = new MockProject({ videoEnabled: false });
  const report = await run(lessons, { project, config, log: () => {} }, { render: false });
  assert.deepEqual(
    report.map((r) => [r.failed, r.steps[0]]),
    [
      [null, 'pack=imported'],
      [null, 'pack=imported'],
    ],
  );
  assert.deepEqual(Object.fromEntries(project.subjects), {
    'mathematics-year-9': { year: 9, title: 'Mathematics', position: 1 },
    'bridging-to-year-10': { year: 9, title: 'Bridging to Year 10', position: 4 },
  });
  const again = await run(lessons, { project, config, log: () => {} }, { render: false });
  assert.deepEqual(
    again.map((r) => r.steps[0]),
    ['pack=unchanged', 'pack=unchanged'],
  );
});

test('a dry run names each course and what it would import', async () => {
  const content = await contentWith(
    ['year-9/01-number/1-1-a', 'year-9/20-bridging-number/b1-1-a'],
    {
      'year-9': [BRIDGING],
    },
  );
  const lessons = discover(content);
  const lines = [];
  const report = await run(
    lessons,
    { project: new MockProject(), config, log: (line) => lines.push(line) },
    { plan: true, render: false },
  );
  assert.deepEqual(courseLines(lessons, config), [
    'publish.course year=9 subject=mathematics-year-9 title="Mathematics" main lessons=1',
    'publish.course year=9 subject=bridging-to-year-10 title="Bridging to Year 10" extra lessons=1',
  ]);
  assert.ok(courseLines(lessons, config).every((line) => lines.includes(line)));
  assert.deepEqual(
    report.map((r) => r.steps[0]),
    ['pack=would_import', 'pack=would_import'],
  );
});

test('a wrong courses.json stops the run before anything is sent', async () => {
  const missing = await contentWith(['year-9/01-number/1-1-a'], { 'year-9': [BRIDGING] });
  assert.throws(() => discover(missing), /no unit folder 20-bridging-number/);
  const twice = await contentWith(['year-9/20-bridging-number/b1-1-a'], {
    'year-9': [BRIDGING, { ...BRIDGING, slug: 'other' }],
  });
  assert.throws(() => discover(twice), /unit in two courses/);
  const main = await contentWith(['year-9/20-bridging-number/b1-1-a'], {
    'year-9': [{ ...BRIDGING, slug: 'mathematics-year-9' }],
  });
  assert.throws(() => subjectOf(discover(main)[0], config), /course_slug_is_the_main_course/);
});
