// The class grid's completeness rule, for the panel and the phone (docs/adr/0056, 0076, 0079):
// a grid drawn from rows that did not all arrive shows "Not started" for cells it never got, so
// both apps check the rows before they draw them, and show their error state when they fail.
import type { KidSummaryRow, LessonProgressRow } from './progress.ts';

/**
 * Whether the lesson rows hold exactly one cell for every kid and live lesson. Every kid that
 * has rows has one for each lesson, no pair comes twice, and every kid the summary counts
 * lessons for has rows. A kid with no lesson of the subject in their school year has neither.
 */
export function isCompleteGrid(
  summary: ReadonlyArray<Pick<KidSummaryRow, 'kid_id' | 'lessons_total'>>,
  rows: ReadonlyArray<Pick<LessonProgressRow, 'kid_id' | 'lesson_id'>>,
): boolean {
  const kids = new Set(rows.map((row) => row.kid_id));
  const lessons = new Set(rows.map((row) => row.lesson_id));
  const pairs = new Set(rows.map((row) => `${row.kid_id}/${row.lesson_id}`));
  return (
    pairs.size === rows.length &&
    pairs.size === kids.size * lessons.size &&
    summary.every((kid) => kid.lessons_total === 0 || kids.has(kid.kid_id))
  );
}
