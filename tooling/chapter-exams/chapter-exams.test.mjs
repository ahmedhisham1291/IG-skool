import assert from 'node:assert/strict';
import { test } from 'node:test';
import { PACK_QUESTIONS_MAX } from '../../packages/shared/src/lesson-pack/pack.ts';
import { arrange } from './arrange.mjs';
import { chapters, extraKinds, face, missing, wanted } from './fill.mjs';

const kind = (name, marks, n, lesson) =>
  Array.from({ length: n }, (_, i) => ({ ref: `${name}-${i + 1}`, marks, lesson }));
const extra = await extraKinds();
const all = chapters();
const slotsOf = (exam) => {
  const slots = new Map();
  for (const i of exam.items) slots.set(i.slot, [...(slots.get(i.slot) ?? []), i]);
  return [...slots.values()];
};

test('every question of the bank is in the exam of its chapter, as its lesson has it', () => {
  assert.equal(all.length, 31);
  for (const c of all) assert.deepEqual(missing(c, wanted(c, extra)), [], c.folder);
});

test('every exam has the same size', () => {
  const sizes = all.map(({ exam }) => {
    const slots = slotsOf(exam);
    const marks = slots.reduce((n, s) => n + s[0].marks, 0);
    return [slots.length, marks, exam.time_limit_s, exam.max_attempts].join(' ');
  });
  assert.deepEqual([...new Set(sizes)], ['24 40 2700 4']);
});

test('no exam holds more questions of its own than can be published', () => {
  for (const { exam, folder } of all)
    assert.ok(exam.questions.length <= PACK_QUESTIONS_MAX, `${folder}: ${exam.questions.length}`);
});

test('a template stays in one slot, so an attempt never asks it twice', () => {
  for (const { exam, folder } of all) {
    const home = new Map();
    slotsOf(exam).forEach((slot, n) => {
      assert.ok(slot.length >= 4, `${folder} slot ${n + 1}`);
      for (const { ref, lesson } of slot) {
        const template = lesson ? undefined : ref.replace(/-\d+$/, '');
        if (!template) continue;
        assert.equal(home.get(template) ?? n, n, `${folder}: ${template}`);
        home.set(template, n);
      }
    });
  }
});

test('every attempt asks about every lesson of the chapter', () => {
  for (const { exam, folder, lessons } of all) {
    const lessonOf = (i) => i.teaches ?? `year-8/${folder}/${i.lesson}`;
    const asked = new Set(
      slotsOf(exam)
        .map((slot) => new Set(slot.map(lessonOf)))
        .filter((of) => of.size === 1)
        .flatMap((of) => [...of]),
    );
    for (const { key } of lessons) assert.ok(asked.has(key), key);
  }
});

test('the slots follow the mix, and a lesson with a larger share keeps more of them', () => {
  const kinds = ['a', 'b', 'c', 'd', 'e', 'f'].map((n) => kind(n, 1, 4, n < 'd' ? 'x' : 'y'));
  kinds.push(kind('g', 2, 1, 'x'), kind('h', 2, 1, 'y'), kind('i', 2, 4, 'x'));
  const mix = new Map([
    [1, 4],
    [2, 2],
  ]);
  const shareOf = (lesson) => (lesson === 'x' ? 0.8 : 0.2);
  const slots = arrange(kinds, mix, (k) => k.lesson, shareOf, 2);
  assert.equal(slots.flat().length, 30);
  assert.deepEqual(
    slots.map((s) => s[0].marks),
    [1, 1, 1, 1, 2, 2],
  );
  const ones = slots.filter((s) => s[0].marks === 1);
  assert.equal(ones.filter((s) => s.every((k) => k.lesson === 'x')).length, 3);
  assert.ok(slots.every((s) => s.length >= 2));
  assert.throws(
    () => arrange(kinds, new Map([[1, 9]]), (k) => k.lesson, shareOf, 2),
    /the exam needs/,
  );
});

test('no exam asks the same question twice', () => {
  for (const { exam, folder, lessons } of all) {
    const texts = exam.items.map((i) => {
      const from = i.lesson
        ? lessons.find((l) => l.key.endsWith(`/${i.lesson}`)).pack.questions
        : exam.questions;
      return face(from.find((x) => x.ref === i.ref));
    });
    const twice = texts.filter((t, n) => texts.indexOf(t) !== n);
    assert.deepEqual(twice, [], folder);
  }
});

test('an exam of a complete chapter has two questions in each slot that no quiz holds', () => {
  const inQuiz = new Set(
    all.flatMap(({ lessons }) =>
      lessons.flatMap(({ pack }) => {
        const refs = new Set((pack.quiz?.questions ?? []).map((i) => i.ref));
        return pack.questions.filter((q) => refs.has(q.ref)).map(face);
      }),
    ),
  );
  // docs/adr/0191: add a chapter here once its slots are filled (tooling/chapter-exams/more-sets.mjs).
  // An exam holds at most 240 questions: where that is too few for two in every slot, one is asked.
  // Level 8 Chapters 5 and 11 (5, 11) are full with fewer and are not listed.
  const least = new Map([[105, 1]]);
  const numbers = [
    1, 2, 3, 4, 6, 7, 8, 9, 10, 12, 13, 14, 15, 16, 101, 102, 103, 104, 105, 106, 107, 108, 109,
    110, 111, 112, 113, 114, 115,
  ];
  for (const number of numbers) {
    const { exam, folder, lessons } = all.find((c) => c.number === number);
    const own = new Map(exam.questions.map((q) => [q.ref, q]));
    const read = (i) =>
      i.lesson
        ? lessons
            .find((l) => l.key.endsWith(`/${i.lesson}`))
            .pack.questions.find((q) => q.ref === i.ref)
        : own.get(i.ref);
    slotsOf(exam).forEach((slot, n) => {
      const only = slot.filter((i) => !inQuiz.has(face(read(i))));
      assert.ok(only.length >= (least.get(number) ?? 2), `${folder} slot ${n + 1}: ${only.length}`);
    });
  }
});
