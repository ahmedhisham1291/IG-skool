// Words and order for the kid page: sections, lessons and attempts, from the W13 rows.
import type { AttemptHistoryRow, LessonProgressRow, SectionProgressRow } from '@ig-skool/shared';
import { formatDay, formatDayTime, formatPercent } from '@/lib/format';
import { strings } from '@/strings';

const words = strings.family;

export function sortSections(rows: SectionProgressRow[]): SectionProgressRow[] {
  return [...rows].sort((a, b) => a.section_position - b.section_position);
}

export function lessonsOf(rows: LessonProgressRow[], sectionId: string): LessonProgressRow[] {
  return rows
    .filter((row) => row.section_id === sectionId)
    .sort((a, b) => a.lesson_position - b.lesson_position);
}

/** "Completed 6 Dec", "Video 40% watched" or "Not started". */
export function lessonStatus(row: LessonProgressRow): string {
  if (row.status === 'completed' && row.completed_at) {
    return words.lesson.completed(formatDay(row.completed_at));
  }
  if (row.status === 'not_started') return words.lesson.notStarted;
  return words.lesson.watched(formatPercent(row.watched_pct));
}

/** The grade at the end of a lesson row, or nothing. */
export function lessonGrade(row: LessonProgressRow): string | undefined {
  return row.best_exam_pct === null ? undefined : formatPercent(row.best_exam_pct);
}

/** "Exam, try 1 of 2, 6 Dec, 18:00". */
export function attemptSubtitle(row: AttemptHistoryRow): string {
  const kind = row.kind === 'exam' ? words.attempt.exam : words.attempt.quiz;
  const when = formatDayTime(row.submitted_at ?? row.started_at);
  return `${kind}, ${words.attempt.number(row.attempt_number, row.max_attempts)}, ${when}`;
}

export type AttemptOutcome =
  { kind: 'score'; text: string } | { kind: 'open' } | { kind: 'expired' };

export function attemptOutcome(row: AttemptHistoryRow): AttemptOutcome {
  if (row.status === 'in_progress') return { kind: 'open' };
  if (row.status === 'expired') return { kind: 'expired' };
  return { kind: 'score', text: row.percent === null ? '' : formatPercent(row.percent) };
}

/** Only a closed attempt has a review (get-attempt-review refuses an open one). */
export function canReview(row: AttemptHistoryRow): boolean {
  return row.status !== 'in_progress';
}
