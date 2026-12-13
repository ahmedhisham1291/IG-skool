// The lessons in content/ (CI content check): every pack.json passes the lesson pack schema and
// names only a lab that is bundled, and every lab.html is in the generated list. The rules for
// the lab pages themselves are in tooling/labs/labs.mjs, which CI runs with --check.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { parseLessonPack } from '../lesson-pack/index.ts';
import { LAB_SLUGS } from './index.ts';

const CONTENT = new URL('../../../../content/', import.meta.url);

function files(dir: URL, name: string): URL[] {
  const found: URL[] = [];
  for (const entry of readdirSync(dir).sort()) {
    const url = new URL(entry, dir);
    if (statSync(url).isDirectory()) found.push(...files(new URL(`${entry}/`, dir), name));
    else if (entry === name) found.push(url);
  }
  return found;
}

const where = (url: URL) => url.pathname.slice(CONTENT.pathname.length);
const packs = files(CONTENT, 'pack.json');
const labs = files(CONTENT, 'lab.html');

describe('content/', () => {
  it('has lessons', () => expect(packs.length).toBeGreaterThan(0));

  it.each(packs.map((url) => [where(url), url] as const))('%s is a valid lesson pack', (_, url) => {
    const result = parseLessonPack(readFileSync(url, 'utf8'));
    expect(result.ok ? [] : result.issues).toEqual([]);
    const slug = result.ok ? result.pack.lesson.lab_slug : undefined;
    if (slug !== undefined) expect(LAB_SLUGS).toContain(slug);
  });

  it('bundles every lab', () => {
    const slugs = labs.map((url) => {
      const [year, , lesson] = where(url).split('/');
      return `y${year?.replace('year-', '')}-${lesson}`;
    });
    expect([...LAB_SLUGS].sort()).toEqual(slugs.sort());
  });
});
