import { describe, expect, it } from 'vitest';
import { bookNumber, chapterNumber } from './placements.ts';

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
