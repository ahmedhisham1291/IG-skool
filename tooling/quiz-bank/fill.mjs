// Adds the question bank (tooling/exam-bank, docs/adr/0183) to the lesson quizzes (docs/adr/0187):
//   node tooling/quiz-bank/fill.mjs           writes the packs of content/
//   node tooling/quiz-bank/fill.mjs --check   fails when a quiz misses a question of the bank
// Every set of numbers of every template joins the quiz of the lesson it teaches, as a question of
// the pack (`bank-<template>-<set>`). A lesson with no quiz gets one. A question that was there
// stays as it was; only its slot may change, so that each try shows SHOWN questions.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { checkPackKeys } from '../../packages/shared/src/lesson-pack/key-check.ts';
import { lessonPackSchema } from '../../packages/shared/src/lesson-pack/pack.ts';
import { groupSlots } from '../../packages/shared/src/pools/slots.ts';
import { POOL_RULES, poolReport } from '../../packages/shared/src/pools/rules.ts';
import { bankTemplates, lessonOf, question } from '../exam-bank/build.mjs';
import { share, withCompany } from './slots.mjs';
import { SKILLS } from './skills.mjs';
import { quizTemplates } from './template.mjs';

const CONTENT = path.resolve(import.meta.dirname, '..', '..', 'content');
/** A question of a bank: the training exams', the quizzes' own, or the chapter exams' own. */
export const isBank = (ref) => /^(bank-t\d{3}|(?:own|exam)-\d+-[\d-]+[a-z]-k\d+)-\d+$/.test(ref);

/** The bank's questions for each lesson key, one list per template. */
export async function bankKinds() {
  const byLesson = new Map();
  for (const t of await bankTemplates()) {
    const key = lessonOf(t);
    const kind = t.values.map((_, i) => question(t, i, `bank-${t.id}-${i + 1}`));
    byLesson.set(key, [...(byLesson.get(key) ?? []), kind]);
  }
  for (const t of await quizTemplates()) {
    const key = lessonOf(t);
    const kind = t.values.map((_, i) => question(t, i, `${t.id}-${i + 1}`));
    byLesson.set(key, [...(byLesson.get(key) ?? []), kind]);
  }
  return byLesson;
}

/** What the lesson's skill asks of a key (docs/adr/0147, 0148), said by the key check, is added. */
export function withSkillKeys(pack) {
  const problems = checkPackKeys(lessonPackSchema.parse(pack));
  const asked = (words) =>
    new Set(problems.filter((p) => p.includes(words)).map((p) => p.split(':')[0]));
  const number = asked('add "form": "number"');
  const unit = asked('add "unit_asked": true');
  const units = asked('and "units_strict"');
  const strict = pack.questions.some((q) => q.answer_key.units_strict === true);
  const questions = pack.questions.map((q) => {
    if (!isBank(q.ref)) return q;
    const answer_key = {
      ...q.answer_key,
      ...(number.has(q.ref) ? { form: 'number' } : {}),
      ...(unit.has(q.ref) ? { unit_asked: true } : {}),
      ...(units.has(q.ref) ? { units_strict: strict } : {}),
    };
    return { ...q, answer_key };
  });
  return { ...pack, questions };
}

export function filled(pack, key, kinds) {
  const own = pack.questions.filter((q) => !isBank(q.ref));
  const added = kinds.flat();
  const ownItems = (pack.quiz?.questions ?? []).filter((i) => !isBank(i.ref));
  const marksOf = new Map(own.map((q) => [q.ref, q.marks ?? 1]));
  const ownKinds = groupSlots(
    ownItems.map((i, position) => ({
      id: i.ref,
      position,
      marks: i.marks ?? marksOf.get(i.ref),
      slot: i.slot ?? null,
    })),
  ).map((slot) => slot.map((i) => ({ ref: i.id, marks: i.marks })));
  const choices = new Set(added.filter((q) => q.type === 'mcq').map((q) => q.ref));
  const all = [...ownKinds, ...kinds.map((k) => k.map((q) => ({ ref: q.ref, marks: q.marks })))];
  // A typed question moves rather than a choice, which is worth one mark (docs/LESSON_RULES.md).
  const typed = withCompany(
    share(all, POOL_RULES.quiz.shown),
    (ref) => isBank(ref) && !choices.has(ref),
  );
  const slots = withCompany(typed, isBank);
  const pooled = slots.some((s) => s.length > 1);
  const { coming_soon: soon, ...rest } = pack.lesson;
  const lesson = added.length > 0 || soon !== true ? rest : pack.lesson;
  const skill = lesson.skill ?? SKILLS[key.split('/').slice(1).join('/')];
  return withSkillKeys({
    ...pack,
    lesson: added.length > 0 ? { ...lesson, skill: skill ?? [] } : lesson,
    questions: [...own, ...added],
    quiz: {
      ...pack.quiz,
      title: pack.quiz?.title ?? `${pack.lesson.title}: practice`,
      questions: slots.flatMap((slot, n) =>
        slot.map((q) => ({ ref: q.ref, marks: q.marks, ...(pooled ? { slot: n + 1 } : {}) })),
      ),
    },
  });
}

export function lessonPacks() {
  const dirs = (d) => readdirSync(d, { withFileTypes: true }).filter((e) => e.isDirectory());
  return dirs(CONTENT)
    .filter((y) => y.name.startsWith('year-'))
    .flatMap((y) => dirs(path.join(CONTENT, y.name)).map((u) => `${y.name}/${u.name}`))
    .flatMap((u) => dirs(path.join(CONTENT, u)).map((l) => `${u}/${l.name}`))
    .map((key) => ({ key, file: path.join(CONTENT, key, 'pack.json') }))
    .filter(({ file }) => existsSync(file))
    .map((p) => ({ ...p, pack: JSON.parse(readFileSync(p.file, 'utf8')) }))
    .filter(({ pack }) => pack.lesson.kind !== 'recap');
}

/** What a kid reads and sees. The key is left out: withSkillKeys() adds to it. */
const shown = (q) => JSON.stringify([q?.stem_md, q?.options, q?.solution_md, q?.figure]);
const same = (a, b) => shown(a) === shown(b);

/** What a quiz lacks: a question of the bank, or one that differs from it. */
export function missing(pack, kinds) {
  const inQuiz = new Set((pack.quiz?.questions ?? []).map((i) => i.ref));
  const byRef = new Map(pack.questions.map((q) => [q.ref, q]));
  return kinds
    .flat()
    .filter((q) => !inQuiz.has(q.ref) || !same(byRef.get(q.ref), q))
    .map((q) => q.ref);
}

if (process.argv[1] === import.meta.filename) {
  const bank = await bankKinds();
  const packs = lessonPacks();
  if (process.argv.includes('--check')) {
    const bad = packs.flatMap((p) =>
      missing(p.pack, bank.get(p.key) ?? []).map((r) => `${p.key}: ${r}`),
    );
    bad.forEach((b) => console.error(b));
    if (bad.length > 0) process.exit(1);
  } else {
    const written = [];
    for (const { key, file, pack } of packs) {
      const kinds = bank.get(key) ?? [];
      if (kinds.length === 0 && !pack.quiz) continue;
      const items = (pack.quiz?.questions ?? []).map((i, position) => ({
        ...i,
        id: i.ref,
        position,
      }));
      if (missing(pack, kinds).length === 0 && poolReport(items, 'quiz').problems.length === 0)
        continue;
      const inQuiz = new Set(items.map((i) => i.ref));
      const next = filled(pack, key, kinds);
      // A question that only reads differently keeps its place: the slots stay as they are.
      const settled =
        kinds.flat().every((q) => inQuiz.has(q.ref)) &&
        poolReport(items, 'quiz').problems.length === 0;
      const { lesson, quiz } = settled ? pack : next;
      writeFileSync(file, `${JSON.stringify({ ...next, lesson, quiz }, null, 2)}\n`);
      written.push(file);
    }
    if (written.length > 0)
      execFileSync('npx', ['prettier', '--write', '--log-level', 'warn', ...written], {
        stdio: 'inherit',
      });
    console.log(`${written.length} quizzes written`);
  }
}
