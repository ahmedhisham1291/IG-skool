// The open mistakes by chapter, under the book of each (docs/adr/0195). Pure.
import type { ChapterMistakesRow } from '@ig-skool/shared';

export interface BookMistakes {
  book: string | null;
  chapters: ChapterMistakesRow[];
}

/** The rows under their books, in the order they came in. */
export function byBook(rows: readonly ChapterMistakesRow[]): BookMistakes[] {
  const books = new Map<string | null, ChapterMistakesRow[]>();
  for (const row of rows) books.set(row.book, [...(books.get(row.book) ?? []), row]);
  return [...books].map(([book, chapters]) => ({ book, chapters }));
}

export function countMistakes(rows: readonly { mistakes: number }[]): number {
  return rows.reduce((sum, row) => sum + row.mistakes, 0);
}
