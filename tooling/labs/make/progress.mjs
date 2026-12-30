// Which lessons have a plain lab, chapter by chapter (docs/LAB_GUIDE.md).
//   node tooling/labs/make/progress.mjs            every chapter, in book order
//   node tooling/labs/make/progress.mjs 12         the lessons of one chapter folder number
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const HOME = resolve(import.meta.dirname, '..', '..', '..', 'content', 'year-8');
const only = process.argv[2];
const number = (f) => Number(f.split('-')[0]);
const lab = (dir) => {
  const file = join(dir, 'lab.src.html');
  if (existsSync(file))
    return readFileSync(file, 'utf8').includes('<!-- lab-kit: plain -->') ? 'plain' : 'other';
  return existsSync(join(dir, 'lab.html')) ? 'other' : 'none';
};
const chapters = readdirSync(HOME)
  .filter((f) => /^\d+-/.test(f))
  .sort((a, b) => number(a) - number(b));
for (const chapter of chapters) {
  const n = number(chapter);
  if (only && Number(only) !== n) continue;
  const lessons = readdirSync(join(HOME, chapter))
    .filter((f) => existsSync(join(HOME, chapter, f, 'pack.json')) && /-0[a-z]-/.test(f))
    .map((f) => ({ f, lab: lab(join(HOME, chapter, f)) }));
  const count = (kind) => lessons.filter((l) => l.lab === kind).length;
  const book = n > 100 ? `Learner 9, chapter ${n - 100}` : `Learner 8, chapter ${n}`;
  console.log(
    `${book.padEnd(22)} ${chapter}: ${lessons.length} lessons, ${count('plain')} plain, ${count('other')} other, ${count('none')} none`,
  );
  if (only) for (const l of lessons) console.log(`  ${l.lab.padEnd(6)}${l.f}`);
}
