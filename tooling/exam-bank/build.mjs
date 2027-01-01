// Builds the "Year 8 Final Exam Training" exams (docs/adr/0183) from the question bank:
//   node tooling/exam-bank/build.mjs           writes content/year-8/2NN-final-exam-training-N/
//   node tooling/exam-bank/build.mjs --check   fails when the files differ from the bank
// Every exam has 40 marks. Odd exams need no calculator. A slot holds two sets of numbers of one
// template, so the second attempt asks other questions; a template used in two exams gives each of
// them its own numbers. A third set (training-sets.mjs) stands in no quiz. The same bank always gives the same files.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { templates } from './lib.mjs';
import { withPicture } from './pictures.mjs';
import { trainingSet } from './training-sets.mjs';

const YEAR = path.resolve(import.meta.dirname, '..', '..', 'content', 'year-8');
const WEIGHTS = JSON.parse(readFileSync(path.join(import.meta.dirname, 'weights.json'), 'utf8'));
export const EXAMS = 26;
export const MARKS = 40;
const BANKS = [
  'learner-8',
  'learner-9-number-algebra',
  'learner-9-sequences-graphs',
  'learner-9-shapes',
  'learner-9-data',
  'papers-number-algebra',
  'papers-shapes',
  'papers-data',
];

const dirs = (d) => readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory());
/** `102:2-4-0a` -> the lesson's content key. */
export function lessonKey(short) {
  const [unit, prefix] = short.split(':');
  const folder = dirs(YEAR).find((e) => Number(e.name.split('-')[0]) === Number(unit))?.name;
  const lesson =
    folder && dirs(path.join(YEAR, folder)).find((e) => e.name.startsWith(`${prefix}-`))?.name;
  if (!lesson) throw new Error(`no lesson ${short}`);
  return `year-8/${folder}/${lesson}`;
}
/**
 * Templates whose lesson in the bank is not the one that teaches them (found in W524). The bank's
 * own lesson still places them in the exams, so that the published exams keep their questions.
 */
const TAUGHT_IN = {
  t113: '101:1-3-0a', // index laws with a negative index
  t114: '101:1-3-0a',
  t116: '1:1-4-0a', // 16 as a power in different ways
  t140: '4:4-2-0b', // a product from a known product
  t158: '109:9-1-0b', // a rule that squares
  t169: '11:11-2-0a', // a point on y = mx + c
  t171: '11:11-3-0b', // two y-intercepts
  t172: '11:11-4-0b', // a speed from a distance-time graph
  t174: '11:11-2-0c', // a conversion graph
  t190: '8:8-2-0d', // the perimeter of a semicircle
  t365: '6:6-2-0b', // the good and bad sides of a sample; 6.2d is withdrawn
  t367: '16:16-1-0b', // classes of measured data; 6.1d is withdrawn
};
/** The content key of the lesson that teaches a template. */
export const lessonOf = (t) => lessonKey(TAUGHT_IN[t.id] ?? t.lesson);
const unitOf = (t) => Number(t.lesson.split(':')[0]);
const weightOf = (t) => {
  const [unit, prefix] = t.lesson.split(':');
  const [chapter, section] = prefix.split('-');
  return WEIGHTS[`${Number(unit) > 100 ? 9 : 8}-${chapter}.${section}`] ?? 0;
};
function seeded(text) {
  let h = 2166136261;
  for (const c of text) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^= h >>> 16) >>> 0) / 4294967296;
  };
}
function shuffled(list, random) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

/** A question whose answer is the same with every set of values is asked in one exam only. */
function hasOneAnswer(t) {
  const answers = t.values.map((v) => {
    const x = t.make(v);
    return JSON.stringify([x.a, x.e, x.m?.[0]]);
  });
  return new Set(answers).size === 1;
}
/**
 * The uses of the bank in the order they are placed: every template once, so that the exams
 * together ask every type of question of the papers, then the lessons with most marks again.
 */
function uses(bank) {
  const byWeight = (a, b) => weightOf(b) - weightOf(a) || a.id.localeCompare(b.id);
  const first = [...bank].sort((a, b) => b.marks - a.marks || byWeight(a, b));
  const again = bank
    .filter((t) => !hasOneAnswer(t))
    .sort((a, b) => Number(unitOf(b) > 100) - Number(unitOf(a) > 100) || byWeight(a, b));
  return [...first.map((t) => ({ t, half: 0 })), ...again.map((t) => ({ t, half: 1 }))];
}

/** Which use goes into which exam: the emptiest one that has least of the same lesson and chapter. */
export function plan(bank) {
  const needsCalculator = (t) => Boolean(t.make(t.values[0]).calc);
  const exams = Array.from({ length: EXAMS }, () => ({ marks: 0, items: [] }));
  for (const use of uses(bank)) {
    const calc = needsCalculator(use.t);
    const same = (e, of) => e.items.filter((i) => of(i.t) === of(use.t)).length;
    const open = exams.filter(
      (e, n) =>
        (!calc || n % 2 === 1) &&
        e.marks + use.t.marks <= MARKS &&
        e.marks + use.t.marks !== MARKS - 1 + (use.t.marks === 1 ? 2 : 0) &&
        !e.items.some((i) => i.t === use.t),
    );
    if (open.length === 0) {
      if (use.half === 0) throw new Error(`no exam has room for ${use.t.id}`);
      continue;
    }
    open.sort(
      (a, b) =>
        same(a, (t) => t.lesson) - same(b, (t) => t.lesson) ||
        same(a, unitOf) - same(b, unitOf) ||
        a.marks - b.marks,
    );
    const best = open[0];
    if (use.half === 1 && same(best, (t) => t.lesson) > 1) continue;
    best.items.push(use);
    best.marks += use.t.marks;
  }
  exams.forEach((e, i) => {
    if (e.marks !== MARKS) throw new Error(`exam ${i + 1} has ${e.marks} marks`);
    // Easy questions first; the chapters stay mixed.
    e.items.sort((a, b) => a.t.marks - b.t.marks || a.t.id.localeCompare(b.t.id));
    const random = seeded(`exam ${i + 1}`);
    e.items = [1, 2, 3, 4].flatMap((m) =>
      shuffled(
        e.items.filter((x) => x.t.marks === m),
        random,
      ),
    );
  });
  return exams;
}

const clean = (o) => Object.fromEntries(Object.entries(o).filter(([, v]) => v !== undefined));
export function question(t, index, ref) {
  const x = t.make(t.values[index]);
  if (x.ok === false) throw new Error(`${t.id} (${t.lesson}) refuses its values ${index}`);
  const base = {
    ref,
    stem_md: x.s,
    marks: t.marks,
    calculator: Boolean(x.calc),
    solution_md: x.sol,
    tags: [`level-${Math.min(3, t.marks)}`],
  };
  const picture = x.f
    ? { figure: x.f, figure_check: x.c, ...(x.reads ? { figure_reads_answer: true } : {}) }
    : {};
  if (x.m) {
    const right = x.m[0];
    const order = shuffled(x.m, seeded(`${ref} ${x.s} ${right}`));
    return {
      ...base,
      type: 'mcq',
      ...picture,
      options: order.map((text, i) => ({ id: 'abcd'[i], text_md: text })),
      answer_key: { correct: 'abcd'[order.indexOf(right)] },
    };
  }
  if (x.e)
    return { ...base, type: 'exact', answer_key: clean({ accepted: x.e, ...x.k }), ...picture };
  return { ...base, type: 'numeric', answer_key: clean({ value: x.a, ...x.k }), ...picture };
}

export function examFile(exam, number) {
  const questions = [];
  const items = [];
  exam.items.forEach(({ t, half }, i) => {
    ['a', 'b'].forEach((letter, k) => {
      const ref = `${t.id}-${letter}${half + 1}`;
      questions.push(question(t, half * 2 + k, ref));
      items.push({ ref, slot: i + 1, marks: t.marks, teaches: lessonOf(t) });
    });
    const extra = trainingSet(t.id, half);
    if (!extra) return;
    const ref = `${t.id}-c${half + 1}`;
    questions.push(question({ ...t, values: [extra] }, 0, ref));
    items.push({ ref, slot: i + 1, marks: t.marks, teaches: lessonOf(t) });
  });
  return {
    format: 'ig-skool/unit-test',
    version: 1,
    title: `Year 8 Final Exam Training ${number}`,
    time_limit_s: 3000,
    max_attempts: 2,
    questions,
    items,
  };
}

export const folderOf = (n) => `${200 + n}-final-exam-training-${n}`;
/** Every template of the bank, in its order. */
export async function bankTemplates() {
  for (const bank of BANKS) await import(`./bank/${bank}.mjs`);
  return templates().map(withPicture);
}
export async function build() {
  return plan(await bankTemplates()).map((e, i) => examFile(e, i + 1));
}

if (process.argv[1] === import.meta.filename) {
  const check = process.argv.includes('--check');
  const files = await build();
  let stale = 0;
  files.forEach((file, i) => {
    const target = path.join(YEAR, folderOf(i + 1), 'unit-test.json');
    if (check) {
      const same =
        existsSync(target) &&
        JSON.stringify(JSON.parse(readFileSync(target, 'utf8'))) === JSON.stringify(file);
      if (!same) {
        stale += 1;
        console.error(`${target} differs from the bank: run node tooling/exam-bank/build.mjs`);
      }
      return;
    }
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, `${JSON.stringify(file, null, 2)}\n`);
  });
  if (!check)
    execFileSync(
      'npx',
      [
        'prettier',
        '--write',
        '--log-level',
        'warn',
        ...files.map((_, i) => path.join(YEAR, folderOf(i + 1), 'unit-test.json')),
      ],
      { stdio: 'inherit' },
    );
  if (stale > 0) process.exit(1);
  console.log(
    `${files.length} exams, ${files.reduce((n, f) => n + f.questions.length, 0)} questions, ${files.reduce((n, f) => n + f.questions.filter((q) => q.figure).length, 0)} with a picture`,
  );
}
