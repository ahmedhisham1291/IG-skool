import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { examUnitsOf, parseYearBooks } from '../lesson-pack/books.ts';
import { isImportantChapter, isImportantLesson, isTrainingBook, TRAINING_BOOK } from './index.ts';
import { IMPORTANT } from './important.generated.ts';

const ROOT = new URL('../../../../', import.meta.url);

describe('the training book', () => {
  it('is the exam book of books.json, with every exam', () => {
    const parsed = parseYearBooks(readFileSync(new URL('content/year-8/books.json', ROOT), 'utf8'));
    if (!parsed.ok) throw new Error(parsed.issues.join('; '));
    expect(parsed.books.exams.map((b) => b.title)).toEqual([TRAINING_BOOK]);
    const units = [...examUnitsOf(parsed.books).values()];
    expect(units).toHaveLength(26);
    expect(units[0]).toEqual({ title: `${TRAINING_BOOK} 1`, position: 201, book: TRAINING_BOOK });
    expect(isTrainingBook('Level 8')).toBe(false);
  });

  it('holds what the question bank makes', () => {
    for (const script of ['build.mjs', 'important.mjs'])
      expect(() =>
        execFileSync(process.execPath, [`tooling/exam-bank/${script}`, '--check'], { cwd: ROOT }),
      ).not.toThrow();
  });
});

describe('important chapters and lessons', () => {
  it('are named by book, chapter and title', () => {
    expect(isImportantChapter('Level 9', 4)).toBe(true);
    expect(isImportantChapter('Level 9', 6)).toBe(false);
    expect(isImportantChapter(null, 4)).toBe(false);
    expect(isImportantLesson('Level 9', 4, 'Simultaneous equations')).toBe(true);
    expect(isImportantLesson('Level 8', 4, 'Simultaneous equations')).toBe(false);
  });

  it('hold what the second count of the papers added', () => {
    expect(isImportantChapter('Level 8', 15)).toBe(true);
    expect(isImportantLesson('Level 8', 1, 'Highest common factor')).toBe(true);
    expect(isImportantLesson('Level 8', 15, 'Volume of a triangular prism')).toBe(true);
    expect(isImportantLesson('Level 9', 4, 'Solving inequalities')).toBe(true);
    expect(isImportantLesson('Level 9', 15, 'Statistics for grouped data')).toBe(true);
  });

  it('are the smaller part of each book', () => {
    for (const { chapters, lessons } of IMPORTANT) {
      expect(chapters.length).toBeGreaterThan(0);
      expect(chapters.length).toBeLessThan(8);
      expect(lessons.length).toBeGreaterThan(5);
    }
  });
});
