// Every lesson under content/ (W46): each pack's keys pass the answer-key check, with the typed
// answers its reviewer listed in `answer-checks.json` next to `pack.json` (docs/LESSON_PACK.md).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { answerChecksSchema, checkPackKeys, checkQuestionKeys } from './key-check.ts';
import { type LessonPack, parseLessonPack } from './pack.ts';
import { checkUnitTestRefs, parseUnitTest } from './unit-test.ts';

const CONTENT = new URL('../../../../content/', import.meta.url);

function packFolders(dir: URL): URL[] {
  const found: URL[] = [];
  for (const entry of readdirSync(dir).sort()) {
    // A file (such as a unit-test.json) is not a folder: stat it without the trailing slash.
    if (!statSync(new URL(entry, dir)).isDirectory()) continue;
    const url = new URL(`${entry}/`, dir);
    if (existsSync(new URL('pack.json', url))) found.push(url);
    else found.push(...packFolders(url));
  }
  return found;
}

const folders = packFolders(CONTENT).map(
  (url) => [url.pathname.slice(CONTENT.pathname.length), url] as const,
);

describe('answer keys in content/', { timeout: 240_000 }, () => {
  it('has lessons', () => expect(folders.length).toBeGreaterThan(0));

  it.each(folders)('%s marks its keys right and common mistakes wrong', (_, folder) => {
    const parsed = parseLessonPack(readFileSync(new URL('pack.json', folder), 'utf8'));
    if (!parsed.ok) throw new Error('not a valid lesson pack (see content.test.ts)');
    const checksFile = new URL('answer-checks.json', folder);
    const checks = existsSync(checksFile)
      ? answerChecksSchema.parse(JSON.parse(readFileSync(checksFile, 'utf8')))
      : {};
    expect(checkPackKeys(parsed.pack, checks)).toEqual([]);
  });
});

// Every unit test under content/ (W66c): the schema, its lesson questions against the unit's
// packs (spares only, unless "reuse"), and its own keys with `unit-test-checks.json`.
// A unit of exams holds no lessons (docs/adr/0183): every year's unit folders are looked at.
const units = readdirSync(CONTENT)
  .filter((year) => year.startsWith('year-'))
  .flatMap((year) =>
    readdirSync(new URL(`${year}/`, CONTENT))
      .sort()
      .map((unit) => new URL(`${year}/${unit}/`, CONTENT)),
  )
  .filter((url) => existsSync(new URL('unit-test.json', url)))
  .map((url) => [url.pathname.slice(CONTENT.pathname.length), url] as const);

describe('unit tests in content/', { timeout: 240_000 }, () => {
  it.each(units)('%s passes the schema, the reference check and the key check', (_, unit) => {
    const parsed = parseUnitTest(readFileSync(new URL('unit-test.json', unit), 'utf8'));
    if (!parsed.ok) throw new Error(parsed.issues.join('; '));
    const packs = new Map<string, LessonPack>();
    for (const [where, folder] of folders) {
      if (!folder.href.startsWith(unit.href)) continue;
      const pack = parseLessonPack(readFileSync(new URL('pack.json', folder), 'utf8'));
      if (pack.ok) packs.set(where.split('/').at(-2) ?? '', pack.pack);
    }
    expect(checkUnitTestRefs(parsed.test, packs)).toEqual([]);
    const checksFile = new URL('unit-test-checks.json', unit);
    const checks = existsSync(checksFile)
      ? answerChecksSchema.parse(JSON.parse(readFileSync(checksFile, 'utf8')))
      : {};
    expect(checkQuestionKeys(parsed.test.questions ?? [], checks)).toEqual([]);
  });
});
