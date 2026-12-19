// How the panel names a unit when a year has two books (docs/adr/0108): "Learner 9 › Fractions".
// A unit without a book keeps its plain title.

import { pathText } from '@/lib/utils';
import type { UnitRef } from './types';

/** The unit's book and title as a path, or its title alone when it has no book. */
export function unitName(unit: Pick<UnitRef, 'title' | 'book'>): string {
  return pathText(unit.book ?? '', unit.title);
}

/** Units for a sentence: "Learner 9 › Fractions and Learner 9 › Graphs". */
export function unitList(units: Pick<UnitRef, 'title' | 'book'>[]): string {
  return new Intl.ListFormat('en-GB', { type: 'conjunction' }).format(units.map(unitName));
}

/**
 * Units in their stored order with each book's units kept together, books in the order they first
 * appear. Only the order on screen changes, never a stored position.
 */
export function groupByBook<T extends { book: string | null }>(units: T[]): T[] {
  const books: Array<string | null> = [];
  for (const unit of units) if (!books.includes(unit.book)) books.push(unit.book);
  return books.flatMap((book) => units.filter((unit) => unit.book === book));
}

/** The other units a set of lessons is also shown in, each once, in the order they come. */
export function unitsShowing(lessons: { alsoIn: UnitRef[] }[]): UnitRef[] {
  const seen = new Map<string, UnitRef>();
  for (const lesson of lessons) for (const unit of lesson.alsoIn) seen.set(unit.id, unit);
  return [...seen.values()];
}

/** How many of the lessons are also shown in another unit. */
export function placedCount(lessons: { alsoIn: UnitRef[] }[]): number {
  return lessons.filter((lesson) => lesson.alsoIn.length > 0).length;
}
