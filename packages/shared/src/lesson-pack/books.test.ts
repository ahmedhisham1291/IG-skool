import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import { parseYearBooks, placeLessons, type FolderLesson } from './books.ts';

const YEAR_8 = new URL('../../../../content/year-8/', import.meta.url);

/** The lesson folders of content/year-8, as the publishing tool finds them. */
function year8Lessons(): FolderLesson[] {
  const lessons: FolderLesson[] = [];
  const dirs = (url: URL) =>
    readdirSync(url)
      .filter((n) => statSync(new URL(n, url)).isDirectory())
      .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
  for (const unit of dirs(YEAR_8)) {
    const unitUrl = new URL(`${unit}/`, YEAR_8);
    const match = /^(\d+)-(.+)$/.exec(unit);
    const folders = dirs(unitUrl).filter((n) => existsSync(new URL(`${n}/pack.json`, unitUrl)));
    folders.forEach((folder, position) =>
      lessons.push({
        folder,
        unit: { title: match?.[2] ?? unit, position: Number(match?.[1] ?? 0) },
        position,
      }),
    );
  }
  return lessons;
}

const minimal = {
  format: 'ig-skool/year-books',
  version: 1,
  main: { title: 'Learner 8' },
  books: [
    {
      title: 'Learner 9',
      position: 100,
      units: [
        {
          number: 4,
          title: 'Equations and inequalities',
          lessons: [
            { lesson: 'eq', also: true },
            { lesson: 'ineq-2', also: false },
          ],
        },
      ],
    },
  ],
};

describe('books.json (W181)', () => {
  it('reads a valid file and refuses a lesson twice, a book twice or a unit twice', () => {
    expect(parseYearBooks(JSON.stringify(minimal)).ok).toBe(true);
    const unit = minimal.books[0]?.units[0];
    if (!unit) throw new Error('fixture');
    const withUnits = (units: (typeof unit)[]) => ({
      ...minimal,
      books: [{ ...minimal.books[0], units }],
    });
    const twice = withUnits([
      { ...unit, lessons: [...unit.lessons, { lesson: 'eq', also: false }] },
    ]);
    expect(parseYearBooks(JSON.stringify(twice))).toMatchObject({ ok: false });
    const sameBook = { ...minimal, main: { title: 'Learner 9' } };
    expect(parseYearBooks(JSON.stringify(sameBook))).toMatchObject({ ok: false });
    const unitTwice = withUnits([unit, { ...unit, lessons: [{ lesson: 'x', also: false }] }]);
    expect(parseYearBooks(JSON.stringify(unitTwice))).toMatchObject({ ok: false });
    expect(parseYearBooks('{')).toEqual({ ok: false, issues: ['not JSON'] });
  });

  it('moves a lesson to the other book, or shows it there too', () => {
    const parsed = parseYearBooks(JSON.stringify(minimal));
    if (!parsed.ok) throw new Error('books');
    const places = placeLessons(parsed.books, [
      { folder: 'eq', unit: { title: 'Expressions', position: 2 }, position: 1 },
      { folder: 'ineq-2', unit: { title: 'Expressions', position: 2 }, position: 3 },
      { folder: 'other', unit: { title: 'Integers', position: 1 }, position: 0 },
    ]);
    const unit = { title: 'Equations and inequalities', position: 104, book: 'Learner 9' };
    expect(places.get('eq')).toEqual({
      section: { title: 'Expressions', position: 2, book: 'Learner 8' },
      position: 1,
      also: [{ section: unit, position: 0 }],
    });
    expect(places.get('ineq-2')).toEqual({ section: unit, position: 1, also: [] });
    expect(places.get('other')?.section.book).toBe('Learner 8');
    expect(() => placeLessons(parsed.books, [])).toThrow(/no lesson folder eq/);
  });

  it('places every Year 8 lesson under content/: 11 Learner 8, 6 Learner 9, 20 in both', () => {
    const parsed = parseYearBooks(readFileSync(new URL('books.json', YEAR_8), 'utf8'));
    if (!parsed.ok) throw new Error(parsed.issues.join('; '));
    const lessons = year8Lessons();
    // 37 with the pilot lesson 1-1-1-factors (W183, Learner 8).
    expect(lessons).toHaveLength(37);
    const places = [...placeLessons(parsed.books, lessons).values()];
    const both = places.filter((p) => p.also.length > 0);
    const learner9 = places.filter((p) => p.section.book === 'Learner 9');
    expect([places.length - both.length - learner9.length, learner9.length, both.length]).toEqual([
      11, 6, 20,
    ]);
    for (const p of both) {
      expect(p.section.book).toBe('Learner 8');
      expect(p.also.map((a) => a.section.book)).toEqual(['Learner 9']);
    }
  });
});
