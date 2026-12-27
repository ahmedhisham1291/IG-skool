// Proves the marking engine in packages/shared runs under Deno, and that every answer key in
// supabase/seed.sql has the shape the engine expects and marks its model answer correct.

import assert from 'node:assert/strict';
import {
  keySchemaFor,
  mark,
  MarkingError,
  type QuestionType,
} from '../../../packages/shared/src/marking/index.ts';

Deno.test('marks each question type under Deno', () => {
  const mcq = {
    type: 'mcq',
    marks: 1,
    options: [
      { id: 'a', text_md: '1' },
      { id: 'b', text_md: '2' },
    ],
  };
  assert.equal(mark(mcq, { correct: 'b' }, { choice: 'b' }).marksAwarded, 1);
  assert.equal(mark({ type: 'numeric', marks: 2 }, { value: 0.4 }, { text: '.4' }).marksAwarded, 2);
  assert.equal(
    mark({ type: 'exact', marks: 2 }, { accepted: ['25pi'] }, { text: '25 × π' }).marksAwarded,
    2,
  );
  assert.equal(
    mark({ type: 'exact', marks: 2 }, { accepted: ['25pi'] }, { text: '78.5' }).marksAwarded,
    0,
  );
  // A name or a label before a right exact answer (docs/adr/0139).
  assert.equal(
    mark({ type: 'exact', marks: 2 }, { accepted: ['25pi'] }, { text: 'A = 25π' }).marksAwarded,
    2,
  );
  const point = { accepted: ['(3,2)'] };
  assert.equal(
    mark({ type: 'exact', marks: 1 }, point, { text: 'centre (3, 2)' }).feedback,
    'correct',
  );
  assert.equal(mark({ type: 'exact', marks: 1 }, point, { text: '(2, 3)' }).feedback, 'incorrect');
});

Deno.test('asks for three figures under a bearing key (W134)', () => {
  const question = { type: 'numeric', marks: 1 } as const;
  const key = { value: 45, kind: 'bearing', units: ['°'] };
  assert.equal(mark(question, key, { text: '045°' }).feedback, 'correct');
  assert.equal(mark(question, key, { text: '45' }).feedback, 'wrong_form');
  assert.equal(mark(question, key, { text: '٠٤٥°' }).feedback, 'correct');
  assert.equal(mark(question, key, { text: '045.' }).feedback, 'correct');
  assert.equal(mark(question, key, { text: '45.' }).feedback, 'wrong_form');
});

Deno.test('reads a multiplier and a position typed in Arabic-Indic digits', () => {
  const question = { type: 'numeric', marks: 1 } as const;
  assert.equal(
    mark(question, { value: 3, kind: 'multiplier' }, { text: '٣x' }).feedback,
    'correct',
  );
  assert.equal(mark(question, { value: 8, kind: 'position' }, { text: '٨th' }).feedback, 'correct');
});

Deno.test('refuses a malformed key', () => {
  assert.throws(
    () => mark({ type: 'numeric', marks: 1 }, { value: 'x' }, { text: '1' }),
    MarkingError,
  );
});

/** A model answer for each seeded question, keyed by question id. */
const SEED_ANSWERS: Record<string, unknown> = {
  '00000000-0000-4000-8400-000000000001': { choice: 'b' },
  '00000000-0000-4000-8400-000000000002': { text: '0.4' },
  '00000000-0000-4000-8400-000000000003': { text: '25π cm²' },
  '00000000-0000-4000-8400-000000000004': { text: '84' },
  '00000000-0000-4000-8400-000000000005': { text: '7' },
};

Deno.test('the seed keys fit the engine', async () => {
  const sql = await Deno.readTextFile(new URL('../../seed.sql', import.meta.url));
  const questions = new Map<string, { type: QuestionType; options: unknown }>();
  const questionRe =
    /\('([0-9a-f-]{36})', '(mcq|numeric|exact)', '(?:[^']|'')*',\s*(null|'(\[.*?\])')/g;
  for (const m of sql.matchAll(questionRe)) {
    questions.set(m[1]!, { type: m[2] as QuestionType, options: m[4] ? JSON.parse(m[4]) : null });
  }
  const keyRe = /\('([0-9a-f-]{36})', '(\{.*?\})', '/g;
  const keys = [...sql.matchAll(keyRe)].filter((m) => questions.has(m[1]!));
  assert.equal(keys.length, Object.keys(SEED_ANSWERS).length);
  for (const [, id, json] of keys) {
    const question = questions.get(id!)!;
    const key: unknown = JSON.parse(json!);
    assert(keySchemaFor(question.type).safeParse(key).success, `key of ${id}`);
    const result = mark({ ...question, marks: 1 }, key, SEED_ANSWERS[id!]);
    assert(result.isCorrect, `model answer of ${id}: ${result.feedback}`);
  }
});
