import { describe, expect, it } from 'vitest';
import { attemptsLeft, examFinished, plainFeedback, type AttemptOutcome } from './solutions.ts';

const done = (score: number, status: AttemptOutcome['status'] = 'submitted'): AttemptOutcome => ({
  status,
  score,
  max_score: 6,
});
const open: AttemptOutcome = { status: 'in_progress', score: null, max_score: 6 };

describe('examFinished', () => {
  it('stays closed while attempts are left', () => {
    expect(examFinished([], 2)).toBe(false);
    expect(examFinished([done(0)], 2)).toBe(false);
  });
  it('opens when every allowed attempt is closed, expired ones included', () => {
    expect(examFinished([done(0), done(3, 'expired')], 2)).toBe(true);
    expect(examFinished([done(0)], 1)).toBe(true);
  });
  it('does not count an attempt in progress', () => {
    expect(examFinished([done(0), open], 2)).toBe(false);
  });
  it('opens after full marks', () => {
    expect(examFinished([done(6)], 2)).toBe(true);
    expect(examFinished([{ status: 'submitted', score: 0, max_score: 0 }], 2)).toBe(false);
  });
  it('closes again when more attempts are allowed', () => {
    expect(examFinished([done(1), done(2)], 3)).toBe(false);
  });
});

describe('attemptsLeft', () => {
  it('counts down and never goes below zero', () => {
    expect(attemptsLeft(1, 2)).toBe(1);
    expect(attemptsLeft(3, 2)).toBe(0);
    expect(attemptsLeft(4, null)).toBeNull();
  });
});

describe('plainFeedback', () => {
  it('keeps only right, wrong or not answered', () => {
    expect(plainFeedback(false, 'precision')).toBe('incorrect');
    expect(plainFeedback(false, 'missing_unit')).toBe('incorrect');
    expect(plainFeedback(true, 'correct')).toBe('correct');
    expect(plainFeedback(false, 'no_answer')).toBe('no_answer');
  });
});
