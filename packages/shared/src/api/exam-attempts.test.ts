import { describe, expect, it } from 'vitest';
import {
  attemptsLeft,
  canStartAttempt,
  examFinished,
  type AttemptOutcome,
} from './exam-attempts.ts';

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

describe('canStartAttempt', () => {
  it('allows a start while an attempt is left, and always without a limit', () => {
    expect(canStartAttempt(0, 2)).toBe(true);
    expect(canStartAttempt(1, 2)).toBe(true);
    expect(canStartAttempt(2, 2)).toBe(false);
    expect(canStartAttempt(3, 2)).toBe(false);
    expect(canStartAttempt(50, null)).toBe(true);
  });
});
