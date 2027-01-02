// Writes the chapters and lessons most asked about in the exam papers the owner studied
// (docs/adr/0183) for the apps: packages/shared/src/training/important.generated.ts.
//   node tooling/exam-bank/important.mjs [--check]
// `weights.json` holds the marks of each book lesson in those papers. A book lesson is several
// lessons of ours: all of them are marked.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..', '..');
const YEAR = path.join(ROOT, 'content', 'year-8');
const TARGET = path.join(ROOT, 'packages', 'shared', 'src', 'training', 'important.generated.ts');
/**
 * The fewest marks of an important lesson and chapter; Level 9 has more marks to share out.
 * `added`: chapters ('15') and book lessons ('1.1') that a second count of the papers, with those of
 * the end of Level 8, puts among the most asked (owner, 2 January 2027). They are named here and not
 * in `weights.json`, because that file also shares out the marks of the exams.
 */
const BOOKS = [
  { book: 'Level 8', digit: '8', units: 0, lesson: 12, chapter: 35, added: ['15', '1.1', '15.3'] },
  { book: 'Level 9', digit: '9', units: 100, lesson: 17, chapter: 50, added: ['4.3', '15.4'] },
];

const weights = JSON.parse(readFileSync(path.join(import.meta.dirname, 'weights.json'), 'utf8'));
const folders = readdirSync(YEAR, { withFileTypes: true }).filter((e) => e.isDirectory());

function titlesOf(units, chapter, section) {
  const folder = folders.find((e) => Number(e.name.split('-')[0]) === units + chapter).name;
  return readdirSync(path.join(YEAR, folder))
    .filter((name) => new RegExp(`^${chapter}-${section}-0[a-z]-`).test(name))
    .map(
      (name) =>
        JSON.parse(readFileSync(path.join(YEAR, folder, name, 'pack.json'), 'utf8')).lesson.title,
    );
}

const list = BOOKS.map(({ book, digit, units, lesson, chapter, added }) => {
  const own = Object.entries(weights)
    .filter(([key]) => key.startsWith(`${digit}-`))
    .map(([key, marks]) => {
      const [c, s] = key.slice(2).split('.').map(Number);
      return { c, s, marks };
    });
  const totals = new Map();
  for (const { c, marks } of own) totals.set(c, (totals.get(c) ?? 0) + marks);
  return {
    book,
    chapters: [...totals]
      .filter(([c, m]) => m >= chapter || added.includes(`${c}`))
      .map(([c]) => c)
      .sort((a, b) => a - b),
    lessons: own
      .filter((l) => l.marks >= lesson || added.includes(`${l.c}.${l.s}`))
      .sort((a, b) => a.c - b.c || a.s - b.s)
      .flatMap(({ c, s }) => titlesOf(units, c, s).map((title) => ({ chapter: c, title }))),
  };
});
const { format, resolveConfig } = await import('prettier');
const text = await format(
  `// Made by tooling/exam-bank/important.mjs from tooling/exam-bank/weights.json: do not edit.\nexport const IMPORTANT = ${JSON.stringify(list)} as const;\n`,
  { ...(await resolveConfig(TARGET)), filepath: TARGET },
);
if (process.argv.includes('--check')) {
  if (readFileSync(TARGET, 'utf8') !== text) {
    console.error(
      'important.generated.ts is out of date: run node tooling/exam-bank/important.mjs',
    );
    process.exit(1);
  }
} else writeFileSync(TARGET, text);
console.log(
  list
    .map((b) => `${b.book}: chapters ${b.chapters.join(', ')}; ${b.lessons.length} lessons`)
    .join('\n'),
);
