import assert from 'node:assert/strict';
import { test } from 'node:test';
import { build } from '../exam-bank/build.mjs';
import { bankKinds, filled, isBank, lessonPacks, missing } from './fill.mjs';
import { share, withCompany } from './slots.mjs';

const kind = (name, marks, n) =>
  Array.from({ length: n }, (_, i) => ({ ref: `${name}-${i + 1}`, marks }));
const bank = await bankKinds();
const packs = lessonPacks();

test('every question of the bank is in the quiz of its lesson, as the bank writes it', () => {
  const keys = new Set(packs.map((p) => p.key));
  for (const key of bank.keys()) assert.ok(keys.has(key), key);
  for (const { key, pack } of packs) assert.deepEqual(missing(pack, bank.get(key) ?? []), [], key);
});

test('a question with other options or another solution is written again', () => {
  const { key, pack } = packs.find((p) => bank.has(p.key));
  const [[first]] = bank.get(key);
  for (const change of [{ solution_md: 'Another way.' }, { options: [{ text_md: '$1$' }] }])
    assert.deepEqual(missing(pack, [[{ ...first, ...change }]]), [first.ref]);
});

test('a quiz shows 10 questions, or all it has', () => {
  const slots = share([kind('a', 1, 30), kind('b', 2, 9), kind('c', 1, 3)], 10);
  assert.equal(slots.length, 10);
  assert.equal(slots.flat().length, 42);
  for (const slot of slots) {
    assert.ok(slot.length >= 2);
    assert.equal(new Set(slot.map((q) => q.marks)).size, 1);
  }
  assert.equal(share([kind('a', 1, 4), kind('b', 2, 3)], 10).length, 7);
  assert.equal(share([kind('a', 1, 4), kind('b', 2, 8)], 10).length, 10);
});

test('a question alone in its slot gets an added one beside it, for the same marks', () => {
  const old = [{ ref: 'old-1', marks: 3 }];
  const slots = withCompany([old, kind('bank-t001', 1, 4)], isBank);
  assert.deepEqual(
    slots.map((slot) => slot.map((q) => q.marks)),
    [
      [3, 3],
      [1, 1, 1],
    ],
  );
  assert.deepEqual(slots[0][0], old[0]);
  assert.deepEqual(withCompany([old, kind('mine', 1, 4)], isBank)[0], old);
});

test('every lesson that kids can have holds 20 questions or more, and shows 10', () => {
  // Year 7 has no written lessons yet.
  for (const { key, pack } of packs.filter((p) => p.key.startsWith('year-8/'))) {
    if (pack.lesson.withdrawn || pack.lesson.kind === 'recap') continue;
    const items = pack.quiz?.questions ?? [];
    assert.ok(items.length >= 20, `${key}: ${items.length} questions`);
    assert.equal(new Set(items.map((i) => i.slot)).size, 10, key);
  }
});

test('no question of a quiz is the same as another one of its lesson', () => {
  for (const { key, pack } of packs.filter((p) => bank.has(p.key))) {
    const inQuiz = new Set(pack.quiz.questions.map((i) => i.ref));
    const asked = pack.questions
      .filter((q) => inQuiz.has(q.ref))
      .map((q) => JSON.stringify([q.stem_md, q.figure, q.options, q.image]));
    assert.equal(new Set(asked).size, asked.length, key);
  }
});

test('adding the bank keeps the old questions, and adding it twice changes nothing', () => {
  for (const { key, pack } of packs.filter((p) => bank.has(p.key)).slice(0, 40)) {
    const kinds = bank.get(key);
    const own = pack.questions.filter((q) => !isBank(q.ref));
    const again = filled(pack, key, kinds);
    assert.deepEqual(again.questions.slice(0, own.length), own, key);
    const refs = (p) => p.quiz.questions.map((i) => i.ref).sort();
    assert.deepEqual(refs(again), refs(pack), key);
  }
});

test('every link of a training exam goes to a lesson that kids can have', async () => {
  const lessons = new Map(packs.map((p) => [p.key, p.pack.lesson]));
  const links = (await build()).flatMap((exam) => exam.items);
  assert.equal(links.length, 1794);
  for (const { ref, teaches } of links) {
    assert.ok(lessons.has(teaches), `${ref}: no lesson ${teaches}`);
    assert.equal(lessons.get(teaches).withdrawn, undefined, `${ref}: ${teaches} is withdrawn`);
  }
});
