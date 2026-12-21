// Words and order for the kid page: sections and lessons, from the W13 rows.
import {
  type LessonPlacementRow,
  type LessonProgressRow,
  type SectionProgressRow,
  type UnitTestProgressRow,
  chapterNumber,
  countedLessons,
  lessonGradePct,
  lessonsOfSection,
} from '@ig-skool/shared';
import { formatDay, formatPercent, formatWatched } from '@/lib/format';
import { strings } from '@/strings';

const words = strings.family;

/** A chapter's place for its own page's title: "Learner 8 · Chapter 1: Integers". */
export function chapterPlace(row: SectionProgressRow): string {
  return row.book
    ? strings.learn.chapterInBook(row.book, chapterNumber(row.section_position), row.section_title)
    : row.section_title;
}

/**
 * The lessons a unit shows the parent: its own and those of the other book placed in it (W181).
 * Recap items are left out: they have no status or grade to report, and the unit's "X of Y"
 * does not count them (docs/adr/0112).
 */
export function lessonsOf(
  rows: LessonProgressRow[],
  sectionId: string,
  placements: LessonPlacementRow[] = [],
): LessonProgressRow[] {
  return lessonsOfSection(countedLessons(rows), placements, sectionId);
}

/** "Completed 6 Dec", "Video 40% watched" or "Not started". */
export function lessonStatus(row: LessonProgressRow): string {
  if (row.status === 'completed' && row.completed_at) {
    return words.lesson.completed(formatDay(row.completed_at));
  }
  if (row.status === 'not_started') return words.lesson.notStarted;
  return words.lesson.watched(formatWatched(row.watched_pct));
}

/** The lesson grade at the end of a lesson row (the best quiz, docs/adr/0112), or nothing. */
export function lessonGrade(row: LessonProgressRow): string | undefined {
  const pct = lessonGradePct(row);
  return pct === null ? undefined : formatPercent(pct);
}

/** The unit test's best result (W66c); undefined until one is submitted in time. */
export function unitTestGrade(row: UnitTestProgressRow): string | undefined {
  return row.best_pct === null ? undefined : formatPercent(row.best_pct);
}
