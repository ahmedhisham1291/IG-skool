import { describe, expect, it } from 'vitest';
import { bookNumber, booksOf, chapterNumber } from './placements.ts';

describe('chapters and books (docs/adr/0108)', () => {
  it("numbers a unit in its own book, another book's at 100 plus its number", () => {
    expect(chapterNumber(3)).toBe(3);
    expect(chapterNumber(104)).toBe(4);
  });

  it('tells the main book from the next one by position', () => {
    expect(bookNumber(3)).toBe(0);
    expect(bookNumber(104)).toBe(1);
  });
});

describe('booksOf (docs/adr/0118)', () => {
  // The test project's shape on 21 Dec: two subjects both titled "Mathematics"; Year 7 holds
  // Level 7 and an old demo unit "Number" with no book at the same position as chapter 1;
  // Year 8 holds Level 8 (1 to 16) and Level 9 (101 to 115). Rows arrive ordered by
  // position, then title, across subjects, as kid_section_progress orders them.
  const unit = (book: string | null, position: number, title: string) => ({
    book,
    position,
    title,
  });
  const rows = [
    unit('Level 7', 1, 'Integers'),
    unit('Level 8', 1, 'Integers'),
    unit(null, 1, 'Number'),
    unit('Level 7', 2, 'Expressions, formulae and equations'),
    unit('Level 8', 2, 'Expressions, formulae and equations'),
    unit('Level 9', 101, 'Number and calculation'),
    unit('Level 9', 102, 'Expressions and formulae'),
  ];

  it('lists each book once, in order, and no unit without a book', () => {
    const books = booksOf(rows, (u) => u);
    expect(books.map((b) => [b.book, b.units.map((u) => u.title)])).toEqual([
      ['Level 7', ['Integers', 'Expressions, formulae and equations']],
      ['Level 8', ['Integers', 'Expressions, formulae and equations']],
      ['Level 9', ['Number and calculation', 'Expressions and formulae']],
    ]);
  });

  it('keeps that order whatever order the units arrive in', () => {
    const books = booksOf([...rows].reverse(), (u) => u);
    expect(books.map((b) => b.book)).toEqual(['Level 7', 'Level 8', 'Level 9']);
    expect(books[2]?.units.map((u) => u.position)).toEqual([101, 102]);
  });

  it('reads book numbers as numbers', () => {
    const books = booksOf([unit('Level 10', 1, 'A'), unit('Level 9', 1, 'B')], (u) => u);
    expect(books.map((b) => b.book)).toEqual(['Level 9', 'Level 10']);
  });

  it('shows nothing when no unit names a book', () => {
    expect(booksOf([unit(null, 1, 'Number')], (u) => u)).toEqual([]);
  });
});
