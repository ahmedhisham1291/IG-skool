import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { compileFigure, repeatable } from '../../packages/shared/src/figures/compile/index.ts';
import { figureSchema } from '../../packages/shared/src/figures/schema/index.ts';

const root = fileURLToPath(new URL('../../', import.meta.url));
const packs = readdirSync(`${root}content`, { recursive: true, encoding: 'utf8' });
const read = (path) => JSON.parse(readFileSync(`${root}content/${path}`, 'utf8'));
// What a kid sees of a question, as questions_met() compares it (docs/adr/0191).
const face = (q) =>
  JSON.stringify([
    q.type,
    q.stem_md,
    (q.options ?? []).map((o) => o.text_md).sort(),
    q.figure ?? null,
  ]);
const exams = packs
  .filter((path) => /final-exam-training-\d+\/unit-test\.json$/.test(path))
  .map((path) => ({ path, exam: read(path) }));

test('the training exams are what the bank makes', () => {
  execFileSync(process.execPath, [`${root}tooling/exam-bank/build.mjs`, '--check'], { cwd: root });
});

test('every slot of a training exam has a question that stands in no lesson quiz', () => {
  const inQuiz = new Set(
    packs
      .filter((path) => /\/pack\.json$/.test(path))
      .flatMap((path) => read(path).questions)
      .map(face),
  );
  assert.ok(inQuiz.size > 1000);
  assert.equal(exams.length, 26);
  for (const { path, exam } of exams) {
    const byRef = new Map(exam.questions.map((q) => [q.ref, q]));
    const slots = new Map();
    for (const i of exam.items) slots.set(i.slot, [...(slots.get(i.slot) ?? []), byRef.get(i.ref)]);
    for (const [slot, questions] of slots) {
      assert.ok(
        questions.some((q) => !inQuiz.has(face(q))),
        `${path} slot ${slot}`,
      );
    }
  }
});

test('a new question (-c) is like no other question of the training exams', () => {
  const asked = exams.flatMap(({ exam }) => exam.questions);
  const count = new Map();
  for (const q of asked) count.set(face(q), (count.get(face(q)) ?? 0) + 1);
  const added = asked.filter((q) => /-c\d$/.test(q.ref));
  assert.ok(added.length > 500);
  for (const q of added) assert.equal(count.get(face(q)), 1, q.ref);
});

test('every picture of the training exams can be drawn', () => {
  for (const { path, exam } of exams)
    for (const q of exam.questions.filter((each) => each.figure))
      assert.doesNotThrow(
        () => compileFigure(figureSchema.parse(q.figure), repeatable()),
        `${path} ${q.ref}`,
      );
});
