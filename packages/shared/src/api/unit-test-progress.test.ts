import { describe, expect, it } from 'vitest';
import { unitTestAttemptsLeft, unitTestProgressRow } from './unit-test-progress.ts';

const row = {
  kid_id: '10000000-0000-4000-8000-000000000007',
  subject_id: '20000000-0000-4000-8000-000000000001',
  subject_position: 1,
  section_id: '20000000-0000-4000-8000-000000000002',
  section_position: 1,
  assessment_id: '30000000-0000-4000-8000-0000000066c1',
  title: 'Integers: end-of-unit test',
  time_limit_s: 1800,
  max_attempts: 2,
  attempts_used: 1,
  best_pct: 70,
  last_attempt_at: '2026-12-14T10:00:00Z',
  status: 'done',
  lessons_done: 4,
  lessons_total: 4,
  locked: false,
};

describe('unit test progress rows', () => {
  it('reads a row and counts the attempts left', () => {
    const parsed = unitTestProgressRow.parse(row);
    expect(unitTestAttemptsLeft(parsed)).toBe(1);
    expect(unitTestAttemptsLeft({ attempts_used: 3, max_attempts: 2 })).toBe(0);
  });

  it('refuses an unknown status or a percentage over 100', () => {
    expect(unitTestProgressRow.safeParse({ ...row, status: 'passed' }).success).toBe(false);
    expect(unitTestProgressRow.safeParse({ ...row, best_pct: 101 }).success).toBe(false);
    expect(unitTestProgressRow.safeParse({ ...row, locked: undefined }).success).toBe(false);
  });
});
