// The numbers at the top of "My progress", and how one attempt reads in the history. Pure; the
// grades themselves are computed in SQL (docs/adr/0008).
import type { AttemptHistoryRow } from '@ig-skool/shared';

export interface SubjectNumbers {
  lessonsTotal: number;
  lessonsCompleted: number;
  avgGradePct: number | null;
}

export interface Summary {
  lessonsTotal: number;
  lessonsCompleted: number;
  /** Average grade over the subjects that have one, weighted by their lessons. */
  gradePct: number | null;
}

export function summarize(subjects: readonly SubjectNumbers[]): Summary {
  let weight = 0;
  let sum = 0;
  for (const s of subjects) {
    if (s.avgGradePct === null) continue;
    const w = Math.max(1, s.lessonsTotal);
    weight += w;
    sum += s.avgGradePct * w;
  }
  return {
    lessonsTotal: subjects.reduce((n, s) => n + s.lessonsTotal, 0),
    lessonsCompleted: subjects.reduce((n, s) => n + s.lessonsCompleted, 0),
    gradePct: weight === 0 ? null : sum / weight,
  };
}

export type AttemptMark =
  { kind: 'percent'; pct: number } | { kind: 'open' } | { kind: 'late' } | { kind: 'none' };

/** What the end of an attempt row shows. Late and open attempts count for nothing. */
export function attemptMark(row: AttemptHistoryRow): AttemptMark {
  if (row.status === 'in_progress') return { kind: 'open' };
  if (row.status === 'expired') return { kind: 'late' };
  return row.percent === null ? { kind: 'none' } : { kind: 'percent', pct: row.percent };
}

/** When the attempt happened: submitted, else started. */
export function attemptTime(row: AttemptHistoryRow): string {
  return row.submitted_at ?? row.started_at;
}

/** The cursor for the next page: the start time of the last row, or undefined at the end. */
export function nextCursor(
  page: readonly AttemptHistoryRow[],
  pageSize: number,
): string | undefined {
  if (page.length < pageSize) return undefined;
  return page[page.length - 1]?.started_at;
}
