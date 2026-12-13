// Every lesson under content/ (W46): each pack's keys pass the answer-key check, with the typed
// answers its reviewer listed in `answer-checks.json` next to `pack.json` (docs/LESSON_PACK.md).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { answerChecksSchema, checkPackKeys } from './key-check.ts';
import { parseLessonPack } from './pack.ts';

const CONTENT = new URL('../../../../content/', import.meta.url);

function packFolders(dir: URL): URL[] {
  const found: URL[] = [];
  for (const entry of readdirSync(dir).sort()) {
    const url = new URL(`${entry}/`, dir);
    if (!statSync(url).isDirectory()) continue;
    if (existsSync(new URL('pack.json', url))) found.push(url);
    else found.push(...packFolders(url));
  }
  return found;
}

const folders = packFolders(CONTENT).map(
  (url) => [url.pathname.slice(CONTENT.pathname.length), url] as const,
);

describe('answer keys in content/', () => {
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
