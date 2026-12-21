// Applies the lesson map to content/ once (docs/adr/0112, W197): writes a folder for every
// one-topic lesson that has a quiz of at least LESSON_MIN_QUIZ questions, moves its questions (and
// their answer checks) out of the old packs, turns the 36 old lessons into recap items, writes each
// chapter's exam (unit-test.json) where its pool allows and the year's books.json. Nothing is
// deleted: a question no new lesson takes stays in its old pack as a bank question.
// Usage: node tooling/lesson-map/apply.mjs   (run once; the result is committed)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  CHAPTER_EXAM_SIZES,
  LESSON_MIN_QUIZ,
} from '../../packages/shared/src/lesson-pack/course-rules.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const yearDir = path.join(root, 'content/year-8');

export const slugOf = (text, max = 40) =>
  text
    .normalize('NFKD')
    .toLowerCase()
    .replace(/π/g, 'pi')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .split('-')
    .reduce(
      (out, word) => (out && `${out}-${word}`.length > max ? out : out ? `${out}-${word}` : word),
      '',
    );

/** A one-topic lesson's folder name: its book section, its letter and its title. */
export function lessonFolder(lesson) {
  return `${lesson.section.replace('.', '-')}-0${lesson.id.at(-1)}-${slugOf(lesson.title)}`;
}

const readJson = (file) => JSON.parse(fs.readFileSync(file, 'utf8'));
const writeJson = (file, value) => {
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, `${JSON.stringify(value, null, 2)}\n`);
};

function unitFolders() {
  return fs
    .readdirSync(yearDir)
    .filter((n) => /^\d+-/.test(n) && fs.statSync(path.join(yearDir, n)).isDirectory());
}

/** The unit folder of a chapter: Learner 8 at its number, Learner 9 at 100 plus its number. */
function unitFolderFor(book, unit) {
  const number = book === 'Learner 8' ? unit.number : 100 + unit.number;
  const found = unitFolders().find((n) => Number(n.split('-')[0]) === number);
  return found ?? `${String(number).padStart(2, '0')}-${slugOf(unit.title, 60)}`;
}

/** Picks exam items round the lessons in turn until the marks are exactly `target`. */
export function examItems(pools, target) {
  const queues = pools.map((p) => [...p]);
  const items = [];
  let sum = 0;
  while (sum < target && queues.some((q) => q.length > 0)) {
    for (const q of queues) {
      const next = q.shift();
      if (!next || sum >= target) continue;
      const over = sum + next.marks - target;
      items.push(over > 0 ? { ...next, marks: next.marks - over } : next);
      sum += next.marks - Math.max(0, over);
    }
  }
  return sum === target ? items : null;
}

// Recap titles where two old videos of one chapter would read the same (their old titles differed
// by "part 2" only).
export const RECAP_TITLES = {
  'year-8/02-expressions-formulae-and-equations/2-12-inequalities-part-2':
    'Recap: Solving inequalities',
  'year-8/05-angles-and-constructions/5-6-constructions-part-2': 'Recap: More constructions',
  'year-8/06-collecting-data/6-3-sampling-part-2': 'Recap: Bias',
  'year-8/07-fractions/7-9-making-fraction-calculations-easier-part-2':
    'Recap: Making calculations easier',
  'year-8/09-sequences-and-functions/9-3-using-the-nth-term-part-2':
    'Recap: Sequences with squares and cubes',
  'year-8/15-distance-area-and-volume/15-4-calculating-the-volume-of-prisms-part-2':
    'Recap: Volume of a cylinder',
};

export function apply(map) {
  for (const r of map.recaps) r.title = RECAP_TITLES[r.source] ?? r.title;
  const packs = new Map();
  const pack = (source) => {
    const folder = source.replace('year-8/', '');
    if (!packs.has(folder)) {
      const dir = path.join(yearDir, folder);
      const checks = path.join(dir, 'answer-checks.json');
      packs.set(folder, {
        dir,
        pack: readJson(path.join(dir, 'pack.json')),
        checks: fs.existsSync(checks) ? readJson(checks) : null,
        moved: new Set(),
      });
    }
    return packs.get(folder);
  };
  const created = new Map();
  const otherUnits = [];
  for (const book of map.books.filter((b) => b.title !== 'Learner 7')) {
    for (const unit of book.units) {
      const unitFolder = unitFolderFor(book.title, unit);
      const listed = [];
      const pools = [];
      for (const item of unit.items) {
        if (item.kind === 'recap') {
          listed.push(item.source.split('/').at(-1));
          continue;
        }
        if (item.quiz.length < LESSON_MIN_QUIZ) continue;
        const folder = lessonFolder(item);
        const key = `year-8/${unitFolder}/${folder}`;
        created.set(item.id, key);
        listed.push(folder);
        const questions = [];
        const checks = {};
        const take = ({ source, ref }) => {
          const old = pack(source);
          const q = old.pack.questions.find((x) => x.ref === ref);
          if (!q) throw new Error(`${source}#${ref} not found`);
          if (questions.some((x) => x.ref === ref)) throw new Error(`${key}: ref ${ref} twice`);
          old.moved.add(ref);
          questions.push(q);
          if (old.checks?.[ref]) checks[ref] = old.checks[ref];
          return q;
        };
        const quiz = item.quiz.map((q) => {
          take(q);
          const old = pack(q.source).pack.quiz?.questions.find((x) => x.ref === q.ref);
          return old?.marks ? { ref: q.ref, marks: old.marks } : { ref: q.ref };
        });
        const pool = item.chapter_exam_pool.map((q) => ({ ...q, q: take(q) }));
        pools.push(pool.map((p) => ({ lesson: folder, ref: p.ref, marks: p.marks })));
        const dir = path.join(yearDir, unitFolder, folder);
        writeJson(path.join(dir, 'pack.json'), {
          format: 'ig-skool/lesson-pack',
          version: 1,
          lesson: { title: item.title, summary: item.idea },
          questions,
          quiz: { title: `${item.title}: quiz`, questions: quiz },
        });
        if (Object.keys(checks).length > 0) writeJson(path.join(dir, 'answer-checks.json'), checks);
        fs.writeFileSync(
          path.join(dir, 'README.md'),
          `# ${item.title}\n\nOne-topic lesson ${item.id} (docs/adr/0112): ${item.idea}\n\n` +
            `Its questions were moved from the older lessons named by \`content/year-8/lesson-map.json\`.\n` +
            'Notes (a revision card), common mistakes, its video and its lab come later.\n',
        );
      }
      const marks = pools.flat().reduce((a, q) => a + q.marks, 0);
      const size = CHAPTER_EXAM_SIZES.find((s) => marks >= s.marks);
      const items = size ? examItems(pools, size.marks) : null;
      const testFile = path.join(yearDir, unitFolder, 'unit-test.json');
      if (items) {
        writeJson(testFile, {
          format: 'ig-skool/unit-test',
          version: 1,
          title: `Chapter ${unit.number}: ${unit.title} exam`,
          time_limit_s: size.time_limit_s,
          max_attempts: size.max_attempts,
          items,
        });
      } else if (fs.existsSync(testFile)) fs.rmSync(testFile);
      if (book.title !== 'Learner 8' && listed.length > 0) {
        const own = fs.existsSync(path.join(yearDir, unitFolder));
        otherUnits.push({
          number: unit.number,
          title: unit.title,
          ...(own ? { folder: unitFolder } : {}),
          lessons: listed.map((lesson) => ({ lesson })),
        });
      }
    }
  }
  // The old lessons become recap items: their quiz and exam go (unpublished, never deleted on
  // the project), the questions no lesson took stay as bank questions.
  for (const recap of map.recaps) {
    const old = pack(recap.source);
    const covers = recap.covers.map((id) => created.get(id)).filter(Boolean);
    const lesson = { ...old.pack.lesson, title: recap.title, kind: 'recap' };
    if (covers.length > 0) lesson.covers = covers;
    else delete lesson.covers;
    const { quiz: _quiz, exam: _exam, ...rest } = old.pack;
    writeJson(path.join(old.dir, 'pack.json'), {
      ...rest,
      lesson,
      questions: old.pack.questions.filter((q) => !old.moved.has(q.ref)),
    });
    const checksFile = path.join(old.dir, 'answer-checks.json');
    if (old.checks) {
      const left = Object.fromEntries(
        Object.entries(old.checks).filter(([ref]) => !old.moved.has(ref)),
      );
      if (Object.keys(left).length > 0) writeJson(checksFile, left);
      else fs.rmSync(checksFile);
    }
  }
  const books = readJson(path.join(yearDir, 'books.json'));
  books.books = [{ title: 'Learner 9', position: 100, units: otherUnits }];
  writeJson(path.join(yearDir, 'books.json'), books);
  return created;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const mapFile = path.join(yearDir, 'lesson-map.json');
  const map = readJson(mapFile);
  const created = apply(map);
  map.applied = Object.fromEntries(created);
  fs.writeFileSync(mapFile, `${JSON.stringify(map, null, 1)}\n`);
  console.log(`lesson-map.applied lessons=${created.size}`);
}
