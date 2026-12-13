import { describe, expect, it } from 'vitest';
import {
  answerInputSchema,
  answerQuestionRequest,
  MAX_ANSWERS_PER_SUBMIT,
  saveProgressRequest,
  startAttemptRequest,
  submitAttemptRequest,
} from './attempts.ts';
import { MAX_WATCH_RANGES } from './coverage.ts';

const ID = '50000000-0000-4000-8000-000000000001';
const Q = '50000000-0000-4000-8000-000000000021';

describe('answers', () => {
  it('take a choice or a text, not both and nothing else', () => {
    expect(answerInputSchema.parse({ choice: ' b ' })).toEqual({ choice: 'b' });
    expect(answerInputSchema.safeParse({ text: '25π' }).success).toBe(true);
    expect(answerInputSchema.safeParse({ choice: 'b', text: 'b' }).success).toBe(false);
    expect(answerInputSchema.safeParse({ choice: '' }).success).toBe(false);
    expect(answerInputSchema.safeParse({ text: 4 }).success).toBe(false);
    expect(answerInputSchema.safeParse({ text: 'x'.repeat(1001) }).success).toBe(false);
  });
});

describe('requests', () => {
  it('refuse unknown fields', () => {
    expect(startAttemptRequest.safeParse({ assessment_id: ID, kid_id: ID }).success).toBe(false);
    expect(
      answerQuestionRequest.safeParse({
        attempt_id: ID,
        question_id: Q,
        answer: { choice: 'b' },
        is_correct: true,
      }).success,
    ).toBe(false);
  });

  it('submit-attempt takes each question once and a bounded list', () => {
    const one = { question_id: Q, answer: { text: '1' } };
    expect(submitAttemptRequest.safeParse({ attempt_id: ID }).success).toBe(true);
    expect(submitAttemptRequest.safeParse({ attempt_id: ID, answers: [one] }).success).toBe(true);
    expect(submitAttemptRequest.safeParse({ attempt_id: ID, answers: [one, one] }).success).toBe(
      false,
    );
    const many = Array.from({ length: MAX_ANSWERS_PER_SUBMIT + 1 }, (_, i) => ({
      question_id: `50000000-0000-4000-8000-${String(i).padStart(12, '0')}`,
      answer: { text: '1' },
    }));
    expect(submitAttemptRequest.safeParse({ attempt_id: ID, answers: many }).success).toBe(false);
  });

  it('save-progress takes whole seconds within 12 hours', () => {
    const ok = { lesson_id: ID, position_s: 12, ranges: [[0, 12]] };
    expect(saveProgressRequest.safeParse(ok).success).toBe(true);
    for (const position_s of [-1, 1.5, 43_201])
      expect(saveProgressRequest.safeParse({ ...ok, position_s }).success).toBe(false);
    for (const range of [
      [-1, 2],
      [0, 1.5],
      [0, 43_201],
      [5, 5],
      [6, 5],
      [1, 2, 3],
    ])
      expect(saveProgressRequest.safeParse({ ...ok, ranges: [range] }).success).toBe(false);
    expect(saveProgressRequest.safeParse({ ...ok, watched_s: 10 }).success).toBe(false);
    const many = Array.from({ length: MAX_WATCH_RANGES + 1 }, (_, i) => [2 * i, 2 * i + 1]);
    expect(saveProgressRequest.safeParse({ ...ok, ranges: many }).success).toBe(false);
  });
});
