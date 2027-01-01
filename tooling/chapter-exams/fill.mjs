// Puts the question bank (tooling/exam-bank, docs/adr/0183) into the chapter exams (docs/adr/0188):
//   node tooling/chapter-exams/fill.mjs           writes the unit-test.json of each chapter
//   node tooling/chapter-exams/fill.mjs --check   fails when an exam lacks a question of the bank
// Every bank question of the chapter's lessons joins the chapter's exam, as it stands in the quiz of
// its lesson. A question that was there stays, with its marks; only its slot may change. An attempt
// draws one question per slot (docs/adr/0115): 24 questions and 40 marks in every chapter.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { CHAPTER_EXAM_SIZES } from '../../packages/shared/src/lesson-pack/course-rules.ts';
import { bankTemplates, lessonOf, question } from '../exam-bank/build.mjs';
import { isBank, lessonPacks, withSkillKeys } from '../quiz-bank/fill.mjs';
import { examTemplates, quizTemplates } from '../quiz-bank/template.mjs';
import { arrange } from './arrange.mjs';
import { MORE_SETS } from './more-sets.mjs';

const YEAR = path.resolve(import.meta.dirname, '..', '..', 'content', 'year-8');

const WEIGHTS = JSON.parse(
  readFileSync(path.resolve(import.meta.dirname, '..', 'exam-bank', 'weights.json'), 'utf8'),
);
const [SIZE] = CHAPTER_EXAM_SIZES;
/**
 * Every chapter exam has 24 questions and 40 marks (the owner, 1 January 2027), as the twenty papers
 * give 592 questions 993 marks. The slots of each marks follow the papers too: about half are worth 1
 * mark, a third 2, and the others 3 or 4.
 */
const MIX = new Map([
  [1, 12],
  [2, 8],
  [3, 4],
]);
/** The same exam where the chapter has questions of 4 marks. */
const MIX_WITH_FOUR = new Map([
  [1, 13],
  [2, 7],
  [3, 3],
  [4, 1],
]);
/** The chapters this tool fills, by the number of their folder. */
const inScope = (number) => number < 200;
/**
 * Chapters that had no exam. The bank alone is too small for one, or leaves a lesson out, so their
 * exams also hold the quizzes' own templates and the spare questions of their lessons.
 */
const MADE_HERE = [3, 10, 101, 102, 103, 105, 106, 110, 111, 112];

/**
 * Chapters whose old exam asked the same questions in every attempt, and whose bank has too few kinds
 * to give each of them a partner: the quizzes' own templates join too.
 */
const TOPPED_UP = [4, 5, 7, 8, 9, 11, 104, 108, 109];
/** The same, for the lessons of the chapter that the bank does not ask about. */
const TOPPED_UP_IN_PART = [1, 2];

/** Spare questions that stay out: one says a word no new exam may hold, one is a bank question too. */
const LEFT_OUT = new Set(['e17-change', 'k11-hexagon-perimeter']);

/** One list of questions per template, from lists of questions named `<template>-<set>`. */
function byTemplate(questions, lesson) {
  const kinds = new Map();
  for (const q of questions) {
    const id = q.ref.replace(/-\d+$/, '');
    kinds.set(id, [...(kinds.get(id) ?? []), { ref: q.ref, marks: q.marks, teaches: lesson, q }]);
  }
  return [...kinds.values()];
}

/** The chapters in scope: their folder, title, lessons and the exam they have now. */
export function chapters() {
  const books = JSON.parse(readFileSync(path.join(YEAR, 'books.json'), 'utf8'));
  const units = [books.main, ...books.books].flatMap((b) => b.units ?? []);
  const packs = lessonPacks().filter(({ pack }) => !pack.lesson.withdrawn);
  return units
    .map(({ folder, title }) => ({ folder, title, number: Number(folder.split('-')[0]) }))
    .filter((c) => inScope(c.number))
    .map((c) => {
      const file = path.join(YEAR, c.folder, 'unit-test.json');
      return {
        ...c,
        file,
        exam: existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : undefined,
        lessons: packs.filter((p) => p.key.startsWith(`year-8/${c.folder}/`)),
      };
    });
}

/** What was there before this tool: the slots of the old exam, each a list of its items. */
function oldKinds({ exam, lessons }) {
  const own = new Map((exam?.questions ?? []).map((q) => [q.ref, q]));
  const slots = new Map();
  (exam?.items ?? []).forEach((item, i) => {
    if (!item.lesson && isBank(item.ref)) return;
    const pack = lessons.find((l) => l.key.endsWith(`/${item.lesson}`))?.pack;
    const marks = item.marks ?? pack?.questions.find((q) => q.ref === item.ref)?.marks ?? 1;
    const kind = { ref: item.ref, marks, item, q: own.get(item.ref) };
    const name = item.slot ?? `alone ${i}`;
    slots.set(name, [...(slots.get(name) ?? []), kind]);
  });
  // A slot this tool made holds questions of several origins: each old one is a kind of its own.
  return [...slots.values()].flatMap((slot) => {
    const pair = slot.every((k) => k.item.lesson === slot[0].item.lesson) && slot.length === 2;
    return pair ? [slot] : slot.map((k) => [k]);
  });
}

/** The questions of a lesson that are in no quiz, for an exam that is made here. */
function spareKinds({ key, pack }) {
  const inQuiz = new Set((pack.quiz?.questions ?? []).map((i) => i.ref));
  const lesson = key.split('/').at(-1);
  return pack.questions
    .filter((q) => !inQuiz.has(q.ref) && !LEFT_OUT.has(q.ref))
    .map((q) => [{ ref: q.ref, marks: q.marks ?? 1, item: { lesson, ref: q.ref } }]);
}

/** A question as a kid sees it, whatever the order of its options. */
export const face = (q) =>
  JSON.stringify([q.stem_md, q.figure, q.options?.map((o) => o.text_md).sort()]);

/** What the exam of a chapter must hold: one list of questions per template, and its spares. */
export function wanted(chapter, extra) {
  const made = MADE_HERE.includes(chapter.number);
  // Two templates of the bank may meet in one question, or in an old one; an exam asks it once.
  const old = new Set((chapter.exam?.items ?? []).map((i) => `${i.lesson}/${i.ref}`));
  const seen = new Set(
    chapter.lessons.flatMap(({ key, pack }) =>
      pack.questions.filter((q) => old.has(`${key.split('/').at(-1)}/${q.ref}`)).map(face),
    ),
  );
  const first = (q) => !seen.has(face(q)) && seen.add(face(q));
  return chapter.lessons.flatMap(({ key, pack }) => {
    const inBank = pack.questions.some((q) => q.ref.startsWith('bank-'));
    const topped =
      TOPPED_UP.includes(chapter.number) || (TOPPED_UP_IN_PART.includes(chapter.number) && !inBank);
    const banks = made || topped ? /^(bank|own)-/ : /^bank-/;
    const written = (extra.get(key) ?? []).flat();
    const keyed = withSkillKeys({ ...pack, questions: [...pack.questions, ...written] });
    const refs = new Set(written.map((q) => q.ref));
    const questions = keyed.questions.filter(
      (q) => (banks.test(q.ref) || refs.has(q.ref)) && first(q),
    );
    return [...byTemplate(questions, key), ...(made ? spareKinds({ key, pack }) : [])];
  });
}

/** What the exam lacks: a question that is not in it, or one that reads differently. */
export function missing(chapter, kinds) {
  const own = new Map((chapter.exam?.questions ?? []).map((q) => [q.ref, JSON.stringify(q)]));
  const items = new Set((chapter.exam?.items ?? []).map((i) => i.ref));
  return kinds
    .flat()
    .filter((k) => !items.has(k.ref) || (k.q && own.get(k.ref) !== JSON.stringify(k.q)))
    .map((k) => k.ref);
}

/**
 * The part of the exam's marks that each lesson should have: as the twenty papers weigh its section
 * (tooling/exam-bank/weights.json), shared by the lessons of the section. None is left out.
 */
export function shares({ number, lessons }) {
  const sectionOf = (key) => key.split('/').at(-1).split('-').slice(0, 2).join('.');
  const weightOf = ({ key }) => {
    const section = sectionOf(key);
    const papers = WEIGHTS[`${number > 100 ? 9 : 8}-${section}`] ?? 0;
    return Math.max(1, papers / lessons.filter((l) => sectionOf(l.key) === section).length);
  };
  const all = lessons.reduce((n, l) => n + weightOf(l), 0);
  return new Map(lessons.map((l) => [l.key, weightOf(l) / all]));
}

/** True when the exam has the size of today, with a question in every slot for every attempt. */
export function fits({ exam }) {
  const slots = new Map();
  for (const { slot } of exam?.items ?? []) slots.set(slot, (slots.get(slot) ?? 0) + 1);
  return (
    exam?.max_attempts === SIZE.max_attempts &&
    exam.time_limit_s === SIZE.time_limit_s &&
    slots.size === SIZE.questions &&
    [...slots.values()].every((n) => n >= SIZE.max_attempts)
  );
}

/** Tells a question of an exam of this chapter that no quiz holds, as a kid sees it. */
function onlyInExams({ lessons }) {
  const own = new Map(
    lessons.flatMap(({ key, pack }) =>
      pack.questions.map((q) => [`${key.split('/').at(-1)}/${q.ref}`, q]),
    ),
  );
  const inQuiz = new Set(
    lessonPacks().flatMap(({ pack }) => {
      const refs = new Set((pack.quiz?.questions ?? []).map((i) => i.ref));
      return pack.questions.filter((q) => refs.has(q.ref)).map(face);
    }),
  );
  return ({ q, item }) => !inQuiz.has(face(q ?? own.get(`${item.lesson}/${item.ref}`)));
}

/** The exam of a chapter with the whole bank in it. */
export function examOf(chapter, added) {
  const kinds = [...(MADE_HERE.includes(chapter.number) ? [] : oldKinds(chapter)), ...added];
  const part = shares(chapter);
  const lessonOfKind = (k) => k.teaches ?? `year-8/${chapter.folder}/${k.item.lesson}`;
  const mix = kinds.some((k) => k[0].marks === 4) ? MIX_WITH_FOUR : MIX;
  const shareOf = (lesson) => part.get(lesson);
  const only = onlyInExams(chapter);
  const slots = arrange(kinds, mix, lessonOfKind, shareOf, SIZE.max_attempts, only);
  const items = slots.flatMap((slot, n) =>
    slot.map(({ ref, marks, item, teaches }) => ({
      ...(item ?? { ref }),
      slot: n + 1,
      marks,
      ...(teaches ? { teaches } : {}),
    })),
  );
  return {
    format: 'ig-skool/unit-test',
    version: 1,
    title: chapter.exam?.title ?? `Chapter ${chapter.number % 100}: ${chapter.title} exam`,
    time_limit_s: SIZE.time_limit_s,
    max_attempts: SIZE.max_attempts,
    questions: slots.flat().flatMap((k) => (k.q ? [k.q] : [])),
    items,
  };
}

/** The questions written for the chapter exams alone, by lesson. */
export async function extraKinds() {
  const byLesson = new Map();
  const add = (t, kind) => byLesson.set(lessonOf(t), [...(byLesson.get(lessonOf(t)) ?? []), kind]);
  for (const t of await examTemplates())
    add(
      t,
      t.values.map((_, i) => question(t, i, `${t.id}-${i + 1}`)),
    );
  // More sets of a template carry on its numbers, so they join its slot (docs/adr/0191).
  const addMore = (t, name) => {
    const more = MORE_SETS[t.id] ?? [];
    const all = { ...t, values: [...t.values, ...more] };
    const first = t.values.length;
    if (more.length > 0)
      add(
        t,
        more.map((_, i) => question(all, first + i, `${name}-${first + i + 1}`)),
      );
  };
  for (const t of await bankTemplates()) addMore(t, `bank-${t.id}`);
  for (const t of await quizTemplates()) addMore(t, t.id);
  return byLesson;
}

if (process.argv[1] === import.meta.filename) {
  const check = process.argv.includes('--check');
  const extra = await extraKinds();
  const files = [];
  let stale = 0;
  for (const chapter of chapters()) {
    const kinds = wanted(chapter, extra);
    const lacks = missing(chapter, kinds);
    if (lacks.length === 0 && fits(chapter)) continue;
    stale += 1;
    if (check) console.error(`${chapter.file} lacks ${lacks.length} questions, or its size is old`);
    else {
      const next = examOf(chapter, kinds);
      // A question that only reads differently keeps its place: the slots stay as they are.
      const inExam = new Set((chapter.exam?.items ?? []).map((i) => i.ref));
      const settled = fits(chapter) && lacks.every((ref) => inExam.has(ref));
      const items = settled ? chapter.exam.items : next.items;
      writeFileSync(chapter.file, `${JSON.stringify({ ...next, items }, null, 2)}\n`);
      files.push(chapter.file);
    }
  }
  if (files.length > 0)
    execFileSync('npx', ['prettier', '--write', '--log-level', 'warn', ...files], {
      stdio: 'inherit',
    });
  if (check && stale > 0) process.exit(1);
  console.log(`${stale} chapter exams ${check ? 'differ' : 'written'}`);
}
