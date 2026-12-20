// A lesson shown in a second unit (W181, docs/adr/0108): kid_lesson_placements gives where each
// live lesson is also shown, besides its home unit (lesson progress rows carry the home unit).
// One lesson, one set of progress: a unit lists its own lessons and the ones placed in it, each
// with the same progress row. The phone's outline and the parent's kid page both use this.
import { z } from 'zod';
import type { LessonProgressRow } from './progress.ts';

/** kid_lesson_placements: one row per lesson and other unit it is shown in. */
export const lessonPlacementRow = z.object({
  lesson_id: z.uuid(),
  section_id: z.uuid(),
  position: z.number().int().min(0),
});
export type LessonPlacementRow = z.infer<typeof lessonPlacementRow>;

/** The lessons a unit shows, in order: its own by lesson position, placed ones by their place. */
export function lessonsOfSection<T extends LessonProgressRow>(
  lessons: readonly T[],
  placements: readonly LessonPlacementRow[],
  sectionId: string,
): T[] {
  const byId = new Map(lessons.map((l) => [l.lesson_id, l]));
  const shown: { row: T; position: number }[] = lessons
    .filter((l) => l.section_id === sectionId)
    .map((row) => ({ row, position: row.lesson_position }));
  for (const p of placements) {
    const row = byId.get(p.lesson_id);
    if (p.section_id === sectionId && row && !shown.some((s) => s.row === row))
      shown.push({ row, position: p.position });
  }
  return shown
    .sort(
      (a, b) =>
        a.position - b.position || a.row.lesson_title.localeCompare(b.row.lesson_title, 'en'),
    )
    .map((s) => s.row);
}

/** Units in runs of the same book, in the order given, for one heading per book (W181). */
export function groupByBook<T extends { book?: string | null }>(
  units: readonly T[],
): { book: string | null; units: T[] }[] {
  const groups: { book: string | null; units: T[] }[] = [];
  for (const unit of units) {
    const book = unit.book ?? null;
    const last = groups.at(-1);
    if (last && last.book === book) last.units.push(unit);
    else groups.push({ book, units: [unit] });
  }
  return groups;
}

/**
 * A unit's chapter number in its book: the main book's units sit at their own number, another
 * book's at 100 plus its number (docs/adr/0108). "Chapter 3: Integers".
 */
export function chapterNumber(sectionPosition: number): number {
  return sectionPosition % 100;
}

/** Which book of its subject a unit follows: 0 for the main book, 1 for the next (docs/adr/0108). */
export function bookNumber(sectionPosition: number): number {
  return Math.floor(sectionPosition / 100);
}
