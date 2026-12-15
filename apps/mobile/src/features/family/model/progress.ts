// Words and order for the kid page: sections and lessons, from the W13 rows.
import type { LessonProgressRow, SectionProgressRow, UnitTestProgressRow } from '@ig-skool/shared';
import { formatDay, formatPercent, formatWatched } from '@/lib/format';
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
  return words.lesson.watched(formatWatched(row.watched_pct));
}

/** The grade at the end of a lesson row, or nothing. */
export function lessonGrade(row: LessonProgressRow): string | undefined {
  return row.best_exam_pct === null ? undefined : formatPercent(row.best_exam_pct);
}

/** The unit test's best result (W66c); undefined until one is submitted in time. */
export function unitTestGrade(row: UnitTestProgressRow): string | undefined {
  return row.best_pct === null ? undefined : formatPercent(row.best_pct);
}
