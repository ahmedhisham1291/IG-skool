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

/** A unit as the book list reads it: its book (null: none) and its place. */
export interface ShelfUnit {
  book?: string | null;
  position: number;
  title: string;
}

/**
 * The books of an outline, each once, with its units in order (docs/adr/0118). This is the one
 * rule for what the top level of the kid's Learn page and the parent's page of a child shows:
 * books only. Units are grouped by their book's name across subjects, so a book is never drawn
 * twice, whatever the order the units arrive in. A unit with no book is not shown: every unit of
 * the content names its book (`books.json`), and the server already leaves out a unit with no
 * live lesson (kid_section_progress). Books come in the order of their first unit's book number
 * (a subject's main book first, docs/adr/0108), then by name with numbers read as numbers
 * ("Learner 7", "Learner 8", "Learner 9"); a book's units by position, then title.
 */
export function booksOf<T>(
  units: readonly T[],
  read: (unit: T) => ShelfUnit,
): { book: string; units: T[] }[] {
  const byBook = new Map<string, T[]>();
  for (const unit of units) {
    const book = read(unit).book;
    if (!book) continue;
    const list = byBook.get(book);
    if (list) list.push(unit);
    else byBook.set(book, [unit]);
  }
  const inOrder = (a: T, b: T) => {
    const x = read(a);
    const y = read(b);
    return x.position - y.position || x.title.localeCompare(y.title, 'en');
  };
  const rank = (list: T[]) => Math.min(...list.map((u) => bookNumber(read(u).position)));
  return [...byBook.entries()]
    .map(([book, list]) => ({ book, units: [...list].sort(inOrder) }))
    .sort(
      (a, b) =>
        rank(a.units) - rank(b.units) ||
        a.book.localeCompare(b.book, 'en', { numeric: true, sensitivity: 'base' }),
    );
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
