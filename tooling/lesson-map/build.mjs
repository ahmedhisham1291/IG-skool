// Builds content/year-8/lesson-map.json from the book plan (books.mjs) and the question rules
// (rules.mjs), reading every old lesson pack. `--check` fails when the committed file differs.
// `--md <file>` also writes the plain-language map for the owner. docs/adr/0112.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { BOOKS, OLD_BOOK, UNPLACED_PILOTS } from './books.mjs';
import { RULES, RECAP_L8_CHECK, LAB_TABS, any } from './rules.mjs';
import { toMarkdown } from './markdown.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const yearDir = path.join(root, 'content/year-8');
const outFile = path.join(yearDir, 'lesson-map.json');

// Proposed size of a chapter exam (data; the owner may change it): the biggest size whose marks
// the chapter's pool of exam questions can fill. Below the smallest, the exam stays hidden.
export const CHAPTER_EXAM_SIZES = [
  { marks: 40, time_limit_s: 45 * 60, max_attempts: 2 },
  { marks: 30, time_limit_s: 35 * 60, max_attempts: 2 },
];
// Fewest quiz questions a one-topic lesson needs before it is shown to kids.
export const LESSON_MIN_QUIZ = 3;

const shortBook = (title) => `L${title.replace(/\D/g, '')}`;

function lessonIndex() {
  const byId = new Map();
  for (const b of BOOKS)
    for (const u of b.units)
      for (const sec of u.sections)
        for (const l of sec.lessons) {
          const id = `${shortBook(b.book)}-${sec.number}${l.letter}`;
          if (byId.has(id)) throw new Error(`duplicate lesson id ${id}`);
          byId.set(id, { id, book: b.book, unit: u.number, section: sec.number, ...l });
        }
  return byId;
}

function readOld(folder) {
  const pack = JSON.parse(fs.readFileSync(path.join(yearDir, folder, 'pack.json'), 'utf8'));
  // Scene ends in seconds: from the kept recording's timings when the folder has them, else
  // from the script's planned scene durations.
  const timingsFile = path.join(yearDir, folder, 'video/timings.json');
  const script = fs.readFileSync(path.join(yearDir, folder, 'video/script.md'), 'utf8');
  const planned = [...script.matchAll(/\*\*Duration:\*\*\s*(?:about\s*)?(\d+(?:\.\d+)?)\s*s/g)].map(
    (m) => Number(m[1]),
  );
  const sceneEnds = fs.existsSync(timingsFile)
    ? JSON.parse(fs.readFileSync(timingsFile, 'utf8')).scenes.map((x) => x.end)
    : planned.map((_, i) => planned.slice(0, i + 1).reduce((a, b) => a + b, 0));
  const quiz = new Set((pack.quiz?.questions ?? []).map((q) => q.ref));
  const exam = new Set((pack.exam?.questions ?? []).map((q) => q.ref));
  const examMarks = new Map((pack.exam?.questions ?? []).map((q) => [q.ref, q.marks]));
  return {
    pack,
    sceneEnds,
    quiz,
    exam,
    examMarks,
    lab: fs.existsSync(path.join(yearDir, folder, 'lab.html')),
  };
}

// A lesson's lab: the lab of the old video that teaches it, at its tab when the lab has one.
function labFor(lesson, id) {
  if (!lesson.from || !fs.existsSync(path.join(yearDir, lesson.from, 'lab.html'))) return null;
  const slug = `y8-${lesson.from.split('/')[1]}`;
  const tab = LAB_TABS[lesson.from]?.[id];
  if (
    tab &&
    !fs.readFileSync(path.join(yearDir, lesson.from, 'lab.html'), 'utf8').includes(`id="${tab}"`)
  )
    throw new Error(`${id}: ${slug} has no tab ${tab}`);
  return tab ? { slug, tab } : { slug, tab: null };
}

export function build() {
  const lessons = lessonIndex();
  const quiz = new Map([...lessons.keys()].map((id) => [id, []]));
  const pool = new Map([...lessons.keys()].map((id) => [id, []]));
  const byDefault = new Map();
  const olds = {};
  for (const [folder, rules] of Object.entries(RULES)) {
    const old = readOld(folder);
    olds[folder] = old;
    for (const [id] of rules)
      if (!lessons.has(id)) throw new Error(`${folder}: unknown lesson ${id}`);
    if (rules.at(-1)[1] !== any)
      throw new Error(`${folder}: the last rule must catch every question`);
    for (const q of old.pack.questions) {
      const index = rules.findIndex(([, test]) => test(q));
      const [id] = rules[index];
      if (index === rules.length - 1) byDefault.set(id, (byDefault.get(id) ?? 0) + 1);
      const marks = old.exam.has(q.ref)
        ? (old.examMarks.get(q.ref) ?? q.marks ?? 1)
        : (q.marks ?? 1);
      const entry = { source: folder, ref: q.ref, marks };
      (old.exam.has(q.ref) ? pool : quiz).get(id).push(entry);
    }
  }
  const missing = Object.keys(OLD_BOOK).filter((f) => !RULES[f]);
  if (missing.length) throw new Error(`no rules for ${missing.join(', ')}`);

  const recaps = Object.keys(OLD_BOOK).map((folder) => {
    const old = olds[folder];
    const covers = [...lessons.values()].filter((l) => l.from === folder).map((l) => l.id);
    const place = OLD_BOOK[folder] === 'L8' ? 'Learner 8' : 'Learner 9';
    const placed = covers.filter((id) => lessons.get(id).book === place);
    const seconds = Math.round(old.sceneEnds.at(-1));
    const check = RECAP_L8_CHECK[folder];
    return {
      source: `year-8/${folder}`,
      title: `Recap: ${old.pack.lesson.title.replace(/: part \d$/i, '')}`,
      old_title: old.pack.lesson.title,
      book: place,
      taught: OLD_BOOK[folder],
      after: placed.at(-1),
      covers,
      seconds,
      lab: old.lab,
      ...(check
        ? {
            learner_8: {
              class: check.cls,
              ...(check.cut
                ? { cut_after_scene: check.cut, seconds: Math.round(old.sceneEnds[check.cut - 1]) }
                : {}),
              why: check.why,
            },
          }
        : {}),
    };
  });
  for (const r of recaps)
    if (!r.after) throw new Error(`${r.source}: covers no lesson in ${r.book}`);

  const books = BOOKS.map((b) => ({
    title: b.book,
    units: b.units.map((u) => {
      const items = [];
      let poolQ = 0;
      let poolMarks = 0;
      for (const sec of u.sections)
        for (const l of sec.lessons) {
          const id = `${shortBook(b.book)}-${sec.number}${l.letter}`;
          const p = pool.get(id);
          poolQ += p.length;
          poolMarks += p.reduce((a, q) => a + q.marks, 0);
          items.push({
            kind: 'lesson',
            id,
            section: sec.number,
            section_title: sec.title,
            title: l.title,
            idea: l.idea,
            state: quiz.get(id).length >= LESSON_MIN_QUIZ ? 'publish' : 'not_yet',
            video: l.rich ? { pilot: l.rich } : null,
            notes: 'none yet',
            common_mistakes: 'none yet',
            lab: labFor(l, id),
            recap_source: l.from ? `year-8/${l.from}` : null,
            quiz: quiz.get(id).map(({ source, ref }) => ({ source: `year-8/${source}`, ref })),
            chapter_exam_pool: p.map(({ source, ref, marks }) => ({
              source: `year-8/${source}`,
              ref,
              marks,
            })),
            by_default: byDefault.get(id) ?? 0,
          });
          for (const r of recaps.filter((x) => x.after === id))
            items.push({ kind: 'recap', source: r.source, title: r.title });
        }
      const size = CHAPTER_EXAM_SIZES.find((x) => poolMarks >= x.marks);
      const exam = {
        pool_questions: poolQ,
        pool_marks: poolMarks,
        ...(size ?? {}),
        status: size ? 'build' : 'hidden_until_enough_questions',
      };
      return { number: u.number, title: u.title, chapter_exam: exam, items };
    }),
  }));
  return {
    format: 'ig-skool/lesson-map',
    version: 1,
    books,
    recaps,
    unplaced_pilots: UNPLACED_PILOTS,
  };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const map = build();
  const text = `${JSON.stringify(map, null, 1)}\n`;
  if (process.argv.includes('--check')) {
    if (!fs.existsSync(outFile) || fs.readFileSync(outFile, 'utf8') !== text) {
      console.error('lesson-map.out_of_date run node tooling/lesson-map/build.mjs');
      process.exit(1);
    }
    console.log('lesson-map.ok');
  } else {
    fs.writeFileSync(outFile, text);
    console.log(`lesson-map.written ${path.relative(root, outFile)}`);
  }
  const md = process.argv.indexOf('--md');
  if (md > 0) fs.writeFileSync(process.argv[md + 1], toMarkdown(map));
}
