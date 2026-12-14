// The end-of-unit test of a section in the kid's outline (W66c, docs/adr/0067). Pure.
import { type UnitTestProgressRow, unitTestAttemptsLeft } from '@ig-skool/shared';

/**
 * `locked`: the lessons are closed (no plan). `lessons_left`: the kid has not completed every
 * lesson of the unit yet, so the test does not open (W81, docs/adr/0070).
 */
export type UnitTestState =
  'locked' | 'lessons_left' | 'not_started' | 'in_progress' | 'done' | 'no_attempts_left';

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
  lessonsDone: number;
  lessonsTotal: number;
}

export function unitTestState(row: UnitTestProgressRow, open: boolean): UnitTestState {
  if (!open) return 'locked';
  // An attempt already open may finish; the server lets it (W81).
  if (row.status === 'in_progress') return 'in_progress';
  if (unitTestAttemptsLeft(row) === 0) return 'no_attempts_left';
  if (row.locked) return 'lessons_left';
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
    lessonsDone: row.lessons_done,
    lessonsTotal: row.lessons_total,
  };
}
