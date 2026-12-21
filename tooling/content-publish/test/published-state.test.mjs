import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compareStates } from '../src/published-state.mjs';

const L = 'year-8/14-u/14-1-a';
const quiz = { kind: 'quiz', id: `${L}:quiz`, file: `content/${L}/pack.json`, lesson: L };
const lessonExam = { kind: 'exam', id: `${L}:exam`, file: `content/${L}/pack.json`, lesson: L };
const unitTest = (reuse = false) => ({
  kind: 'exam',
  id: 'year-8/14-u:unit-test',
  file: 'content/year-8/14-u/unit-test.json',
  lesson: null,
  reuse,
});
const state = (places) => ({ lessons: 1, units: 1, members: new Map(Object.entries(places)) });
const keys = (base, head) => compareStates(state(base), state(head)).problems.map((p) => p.key);
const Q = `${L}#e01`;

test('a question of the published chapter exam that enters a quiz fails (#343)', () => {
  const { problems } = compareStates(state({ [Q]: [unitTest()] }), state({ [Q]: [quiz] }));
  assert.deepEqual(
    problems.map((p) => p.key),
    [`exam_to_quiz:${Q}`],
  );
  assert.match(
    problems[0].text,
    /^content\/year-8\/14-u\/14-1-a\/pack\.json: the quiz takes e01, /,
  );
  assert.match(problems[0].text, /unit-test\.json/);
});

test('a published quiz question that enters an exam fails', () => {
  assert.deepEqual(keys({ [Q]: [quiz] }, { [Q]: [unitTest()] }), [
    `quiz_to_exam:${Q}:year-8/14-u:unit-test`,
  ]);
  assert.deepEqual(keys({ [Q]: [quiz] }, { [Q]: [lessonExam] }), [`quiz_to_exam:${Q}:${L}:exam`]);
});

test('a question in a quiz and an exam at once fails', () => {
  assert.deepEqual(keys({}, { [Q]: [quiz, unitTest()] }), [`both:${Q}`]);
});

test('a lesson exam question taken by the chapter exam fails unless marked reuse', () => {
  assert.deepEqual(keys({ [Q]: [lessonExam] }, { [Q]: [unitTest()] }), [
    `exam_to_exam:${Q}:year-8/14-u:unit-test`,
  ]);
  const reused = compareStates(state({ [Q]: [lessonExam] }), state({ [Q]: [unitTest(true)] }));
  assert.deepEqual(reused.problems, []);
  assert.equal(reused.notes.length, 1);
});

test('what stays on its side, new questions and the own lesson exam into its quiz pass', () => {
  assert.deepEqual(keys({ [Q]: [unitTest()] }, { [Q]: [unitTest()] }), []);
  assert.deepEqual(keys({ [Q]: [quiz] }, { [Q]: [quiz] }), []);
  assert.deepEqual(keys({}, { [Q]: [quiz], [`${L}#e02`]: [unitTest()] }), []);
  // The lesson's own exam is emptied before its quiz is saved (save_pack_assessments).
  assert.deepEqual(keys({ [Q]: [lessonExam] }, { [Q]: [quiz] }), []);
});
