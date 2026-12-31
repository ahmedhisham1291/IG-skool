// End-of-unit tests (W66c, docs/adr/0067): `content/year-<n>/<unit>/unit-test.json` becomes one
// exam of the unit's section. It runs after the unit's lessons (its lesson questions must be
// imported first) and is published by the server once every lesson of the unit is published.
// A test staff hid stays hidden until its file changes (adr 0074): the server answers kept_hidden.
import { existsSync, readdirSync, statSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import {
  answerChecksSchema,
  checkQuestionKeys,
  checkUnitTestRefs,
  parseLessonPack,
  parseUnitTest,
  UNIT_TEST_FILE,
} from '@ig-skool/shared';
import { hashOf, sha256 } from './hash.mjs';
import { signed, subjectOf } from './lessons.mjs';

const CHECKS_FILE = 'unit-test-checks.json';

/** The units of the chosen lessons that have a unit-test.json, once each, in course order. */
export function unitsOf(lessons) {
  const units = new Map();
  for (const l of lessons) {
    const dir = path.dirname(l.dir);
    const key = l.key.split('/').slice(0, 2).join('/');
    if (units.has(key) || !existsSync(path.join(dir, UNIT_TEST_FILE))) continue;
    units.set(key, {
      key,
      dir,
      year: l.year,
      unit: l.unit,
      course: l.course,
      book: l.unitBook,
      section: l.unitSection,
      main: l.mainBook,
    });
  }
  return [...units.values()];
}

const fail = (what, problems) => {
  throw new Error(`${what}: ${problems.slice(0, 3).join('; ')}`);
};

/** Every lesson pack of the unit folder, by lesson folder. */
async function unitPacks(dir) {
  const packs = new Map();
  for (const name of readdirSync(dir)) {
    const file = path.join(dir, name, 'pack.json');
    if (!statSync(path.join(dir, name)).isDirectory() || !existsSync(file)) continue;
    const parsed = parseLessonPack(await readFile(file, 'utf8'));
    if (parsed.ok) packs.set(name, parsed.pack);
  }
  return packs;
}

/** Reads and checks a unit's test into the import request (the schema, refs and key checks). */
export async function readUnitTest(unit, config, { publish }) {
  const text = await readFile(path.join(unit.dir, UNIT_TEST_FILE), 'utf8');
  const parsed = parseUnitTest(text);
  if (!parsed.ok) fail('unit_test_invalid', parsed.issues.length ? parsed.issues : [parsed.reason]);
  const refProblems = checkUnitTestRefs(parsed.test, await unitPacks(unit.dir));
  if (refProblems.length > 0) fail('unit_test_refs', refProblems);
  const checksFile = path.join(unit.dir, CHECKS_FILE);
  const checks = existsSync(checksFile)
    ? answerChecksSchema.parse(JSON.parse(await readFile(checksFile, 'utf8')))
    : {};
  const keyProblems = checkQuestionKeys(parsed.test.questions ?? [], checks);
  if (keyProblems.length > 0) fail('answer_keys', keyProblems);
  const request = {
    kind: 'unit_test',
    unit_key: unit.key,
    school_year: unit.year,
    subject: subjectOf(unit, config),
    section: unit.section
      ? { ...unit.section }
      : unit.book
        ? { title: unit.unit.title, position: unit.unit.position, book: unit.book }
        : { title: unit.unit.title, position: unit.unit.position },
    test_text: JSON.stringify(JSON.parse(text)),
  };
  request.test_hash = hashOf({ v: 1, ...request, test_text: sha256(request.test_text) });
  request.section = signed(request.section, unit.main);
  return { ...request, publish: Boolean(publish) };
}

/** A unit test whose file carries `withdrawn` (adr 0129): taken off the project, never imported. */
async function withdrawTest(marker, unit, known, { project, options, log }) {
  log(
    `publish.withdrawn ${unit.key}/unit-test date=${marker.date} reason=${JSON.stringify(marker.reason)}`,
  );
  if (!known) return 'test=withdrawn(not_on_this_project)';
  if (known.withdrawn?.reason === marker.reason && known.withdrawn.date === marker.date)
    return 'test=withdrawn';
  if (options.plan || !options.publish) return 'test=would_withdraw';
  await project.call({ kind: 'unit_test_withdraw', unit_key: unit.key, withdrawn: marker });
  return 'test=withdrawn_now';
}

/** Phase 7: the unit tests of the chosen lessons, after their lessons. Notes go in `report`. */
export async function runUnitTests(lessons, deps, options, report) {
  const units = [...unitsOf(lessons), ...(options.examUnits ?? [])];
  if (units.length === 0) return;
  const { project, log } = deps;
  const answer = await project.call({ kind: 'unit_test_state', units: units.map((u) => u.key) });
  const state = new Map(answer.units.map((u) => [u.unit_key, u]));
  for (const unit of units) {
    const key = `${unit.key}/${'unit-test'}`;
    const entry = { key, steps: [], failed: null };
    report.push(entry);
    const unitLessons = lessons.filter((l) => l.key.startsWith(`${unit.key}/`));
    const lessonFailed = unitLessons.some((l) => l.failed);
    try {
      const request = await readUnitTest(unit, deps.config, options);
      const known = state.get(unit.key);
      const marker = JSON.parse(request.test_text).withdrawn;
      if (marker) {
        entry.steps.push(await withdrawTest(marker, unit, known, { project, options, log }));
        continue;
      }
      if (lessonFailed) throw new Error('a lesson of the unit failed in this run');
      const same = known?.test_hash === request.test_hash && !known.withdrawn;
      if (same && (known.published || !options.publish)) {
        entry.steps.push('test=unchanged', `test=${known.published ? 'published' : 'draft'}`);
        continue;
      }
      if (options.plan) {
        entry.steps.push(same ? 'test=unchanged' : 'test=would_import');
        entry.steps.push(options.publish ? 'test=would_publish_when_lessons_are' : 'test=draft');
        continue;
      }
      const done = await project.call(request);
      entry.steps.push(
        !done.changed ? 'test=unchanged' : done.created ? 'test=imported' : 'test=updated',
      );
      entry.steps.push(
        done.published
          ? 'test=published'
          : done.kept_hidden
            ? 'test=kept_hidden'
            : options.publish
              ? `test=draft(lessons_waiting_${done.lessons_waiting})`
              : 'test=draft',
      );
    } catch (e) {
      entry.failed = `unit_test: ${String(e?.message ?? e).slice(0, 300)}`;
      log(`publish.failed ${key} ${entry.failed}`);
    }
  }
}
