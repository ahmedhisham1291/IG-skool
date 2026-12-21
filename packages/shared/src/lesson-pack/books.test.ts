import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import {
  foldersOfBooks,
  mainUnitTitle,
  parseYearBooks,
  placeLessons,
  type FolderLesson,
} from './books.ts';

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

  it('reads a year with its main book only: every lesson stays in its own unit of that book', () => {
    const parsed = parseYearBooks(
      JSON.stringify({ ...minimal, main: { title: 'Learner 7' }, books: [] }),
    );
    if (!parsed.ok) throw new Error(parsed.issues.join('; '));
    const places = placeLessons(parsed.books, [
      { folder: 'perimeter', unit: { title: 'Shapes area and volume', position: 15 }, position: 0 },
    ]);
    expect(places.get('perimeter')?.section).toEqual({
      title: 'Shapes area and volume',
      position: 15,
      book: 'Learner 7',
    });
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

  it('places every Year 8 folder under content/ in one book, the Learner 9 folders under Learner 9', () => {
    const parsed = parseYearBooks(readFileSync(new URL('books.json', YEAR_8), 'utf8'));
    if (!parsed.ok) throw new Error(parsed.issues.join('; '));
    const lessons = year8Lessons();
    const places = placeLessons(parsed.books, lessons);
    // docs/adr/0112: one home per lesson, no lesson in two books (mixed videos are Learner 9 recaps).
    expect([...places.values()].filter((p) => p.also.length > 0)).toEqual([]);
    for (const [folder, place] of places) {
      const unit = lessons.find((l) => l.folder === folder)?.unit.position ?? 0;
      if (unit > 100) expect(place.section.book).toBe('Learner 9');
    }
  });
});

describe('a unit folder of another book (docs/adr/0112)', () => {
  it('names the book unit of a whole folder, for its unit test', () => {
    const parsed = parseYearBooks(
      JSON.stringify({
        format: 'ig-skool/year-books',
        version: 1,
        main: { title: 'Learner 8' },
        books: [
          {
            title: 'Learner 9',
            position: 100,
            units: [
              {
                number: 7,
                title: 'Shapes and measurements',
                folder: '107-shapes-and-measurements',
                lessons: [{ lesson: 'a' }],
              },
              { number: 8, title: 'Fractions', lessons: [{ lesson: 'b' }] },
            ],
          },
        ],
      }),
    );
    expect(parsed.ok).toBe(true);
    const folders = parsed.ok ? foldersOfBooks(parsed.books) : new Map();
    expect([...folders.entries()]).toEqual([
      [
        '107-shapes-and-measurements',
        { title: 'Shapes and measurements', position: 107, book: 'Learner 9' },
      ],
    ]);
  });
});

describe('the main book names its own chapters (docs/adr/0117)', () => {
  it('reads unit titles with their commas, and none by default', () => {
    const titled = {
      ...minimal,
      main: {
        title: 'Learner 8',
        units: [
          {
            folder: '02-expressions-formulae-and-equations',
            title: 'Expressions, formulae and equations',
          },
        ],
      },
    };
    const parsed = parseYearBooks(JSON.stringify(titled));
    if (!parsed.ok) throw new Error(parsed.issues.join('; '));
    expect(mainUnitTitle(parsed.books, '02-expressions-formulae-and-equations')).toBe(
      'Expressions, formulae and equations',
    );
    expect(mainUnitTitle(parsed.books, '01-integers')).toBeNull();
    const plain = parseYearBooks(JSON.stringify(minimal));
    expect(plain.ok && plain.books.main.units).toEqual([]);
    const bad = {
      ...titled,
      main: { ...titled.main, units: [{ folder: 'Not A Slug', title: 'x' }] },
    };
    expect(parseYearBooks(JSON.stringify(bad))).toMatchObject({ ok: false });
  });
});
