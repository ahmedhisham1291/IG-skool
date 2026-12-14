// The end-of-unit test of a section in the kid's outline (W66c, docs/adr/0067). Pure.
import { type UnitTestProgressRow, unitTestAttemptsLeft } from '@ig-skool/shared';

export type UnitTestState = 'locked' | 'not_started' | 'in_progress' | 'done' | 'no_attempts_left';

export interface OutlineUnitTest {
  id: string;
  title: string;
  state: UnitTestState;
  /** Best submitted attempt (0 to 100); null until one is submitted in time. */
  bestPct: number | null;
  attemptsUsed: number;
  /** Null when unlimited. */
  attemptsLeft: number | null;
  timeLimitS: number | null;
}

export function unitTestState(row: UnitTestProgressRow, open: boolean): UnitTestState {
  if (!open) return 'locked';
  if (row.status === 'in_progress') return 'in_progress';
  if (unitTestAttemptsLeft(row) === 0) return 'no_attempts_left';
  return row.status === 'done' ? 'done' : 'not_started';
}

export function toUnitTest(row: UnitTestProgressRow, open: boolean): OutlineUnitTest {
  return {
    id: row.assessment_id,
    title: row.title,
    state: unitTestState(row, open),
    bestPct: row.best_pct,
    attemptsUsed: row.attempts_used,
    attemptsLeft: unitTestAttemptsLeft(row),
    timeLimitS: row.time_limit_s,
  };
}

/** True when the kid should see the gentle note: lessons of the unit are not all done yet. */
export function lessonsUnfinished(section: { lessonsCompleted: number; lessonsTotal: number }) {
  return section.lessonsCompleted < section.lessonsTotal;
}
