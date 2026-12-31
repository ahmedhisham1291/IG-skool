// The books of a school year in content/ (W181, docs/adr/0108). Year 8 kids study from two books,
// so `content/year-<n>/books.json` names the book of the year's unit folders (`main`) and lists the
// units of every other book with their lessons, in that book's own order. A lesson listed there
// moves to that book's unit; a lesson listed with `also` stays in its own unit and is shown in the
// other book's unit too (one lesson, never a copy). Folders never move, so a lesson's key
// (`year-<n>/<unit>/<lesson>`) and everything keyed on it stay the same.
import { z } from 'zod';
import { formatPath } from './pack.ts';

export const YEAR_BOOKS_FILE = 'books.json';
export const YEAR_BOOKS_FORMAT = 'ig-skool/year-books';

const slug = z
  .string()
  .max(120)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/);
const bookTitle = z.string().trim().min(1).max(60);

const bookUnitSchema = z.strictObject({
  /** The unit's number in its book; its place among the book's units. */
  number: z.number().int().min(1).max(99),
  title: z.string().trim().min(1).max(120),
  /**
   * A unit folder of this year that belongs wholly to this book's unit (docs/adr/0112): its
   * end-of-unit test is this unit's. Its lessons are listed below like any other.
   */
  folder: slug.optional(),
  /** Lesson folders of this year, in the book's section order. */
  lessons: z
    .array(z.strictObject({ lesson: slug, also: z.boolean().default(false) }))
    .min(1)
    .max(50),
});

/** A book of exams (docs/adr/0183): each unit is a folder with a unit-test.json and no lessons. */
const examBookSchema = z.strictObject({
  title: bookTitle,
  position: z.number().int().min(100).max(9_000),
  units: z
    .array(
      z.strictObject({
        number: z.number().int().min(1).max(99),
        title: z.string().trim().min(1).max(120),
        folder: slug,
      }),
    )
    .min(1)
    .max(50),
});

const bookSchema = z.strictObject({
  title: bookTitle,
  /** Where the book's units sort among the year's units: a unit is at position + number. */
  position: z.number().int().min(100).max(9_000),
  units: z.array(bookUnitSchema).min(1).max(50),
});

export const yearBooksSchema = z
  .strictObject({
    format: z.literal(YEAR_BOOKS_FORMAT),
    version: z.literal(1),
    /** The book of every unit folder of the year. */
    main: z.strictObject({
      title: bookTitle,
      /**
       * The book's own chapter titles by unit folder, commas included (docs/adr/0117); a folder
       * not listed takes its title from its name ("01-integers": "Integers").
       */
      units: z
        .array(z.strictObject({ folder: slug, title: z.string().trim().min(1).max(120) }))
        .max(50)
        .default([]),
    }),
    books: z.array(bookSchema).max(4),
    exams: z.array(examBookSchema).max(2).default([]),
  })
  .superRefine((value, ctx) => {
    const titles = new Set([value.main.title]);
    const folders = new Set<string>();
    value.exams.forEach((book, i) => {
      if (titles.has(book.title))
        ctx.addIssue({ code: 'custom', path: ['exams', i, 'title'], message: 'book twice' });
      titles.add(book.title);
      book.units.forEach((unit, j) => {
        if (folders.has(unit.folder))
          ctx.addIssue({ code: 'custom', path: ['exams', i, 'units', j], message: 'folder twice' });
        folders.add(unit.folder);
      });
    });
    const lessons = new Set<string>();
    value.books.forEach((book, i) => {
      if (titles.has(book.title))
        ctx.addIssue({ code: 'custom', path: ['books', i, 'title'], message: 'book twice' });
      titles.add(book.title);
      const numbers = new Set<number>();
      book.units.forEach((unit, j) => {
        if (numbers.has(unit.number))
          ctx.addIssue({ code: 'custom', path: ['books', i, 'units', j], message: 'unit twice' });
        numbers.add(unit.number);
        unit.lessons.forEach(({ lesson }, k) => {
          if (lessons.has(lesson))
            ctx.addIssue({
              code: 'custom',
              path: ['books', i, 'units', j, 'lessons', k],
              message: 'lesson listed twice',
            });
          lessons.add(lesson);
        });
      });
    });
  });

export type YearBooks = z.output<typeof yearBooksSchema>;
export type YearBooksParse = { ok: true; books: YearBooks } | { ok: false; issues: string[] };

/** Reads a `books.json` text; the issues name the path of each problem. */
export function parseYearBooks(text: string): YearBooksParse {
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, issues: ['not JSON'] };
  }
  const parsed = yearBooksSchema.safeParse(json);
  if (parsed.success) return { ok: true, books: parsed.data };
  return {
    ok: false,
    issues: parsed.error.issues
      .slice(0, 10)
      .map((issue) => `${formatPath(issue.path) || '(file)'}: ${issue.message}`),
  };
}

/** The main book's own title of a unit folder, or null when books.json names none. */
export function mainUnitTitle(books: YearBooks, folder: string): string | null {
  return books.main.units.find((u) => u.folder === folder)?.title ?? null;
}

/** The book unit a unit folder belongs to wholly (`folder`), by folder name. */
export function foldersOfBooks(books: YearBooks): Map<string, BookSection> {
  const out = new Map<string, BookSection>();
  for (const book of books.books)
    for (const unit of book.units)
      if (unit.folder)
        out.set(unit.folder, {
          title: unit.title,
          position: book.position + unit.number,
          book: book.title,
        });
  return out;
}

/** The exam-only units of a year, by folder name (docs/adr/0183). */
export function examUnitsOf(books: YearBooks): Map<string, BookSection> {
  return new Map(
    books.exams.flatMap((book) =>
      book.units.map((unit): [string, BookSection] => [
        unit.folder,
        { title: unit.title, position: book.position + unit.number, book: book.title },
      ]),
    ),
  );
}

export interface BookSection {
  title: string;
  position: number;
  book: string;
}

/** A lesson folder as found in its unit folder. */
export interface FolderLesson {
  folder: string;
  unit: { title: string; position: number };
  position: number;
}

/** Where a lesson goes: its home unit and the other units it is also shown in. */
export interface LessonPlace {
  section: BookSection;
  position: number;
  also: { section: BookSection; position: number }[];
}

/**
 * The place of every lesson folder of a year with books. Throws when books.json names a lesson
 * folder that the year does not have.
 */
export function placeLessons(books: YearBooks, lessons: FolderLesson[]): Map<string, LessonPlace> {
  const places = new Map<string, LessonPlace>();
  for (const l of lessons)
    places.set(l.folder, {
      section: { ...l.unit, book: books.main.title },
      position: l.position,
      also: [],
    });
  for (const book of books.books)
    for (const unit of book.units)
      unit.lessons.forEach(({ lesson, also }, index) => {
        const place = places.get(lesson);
        if (!place) throw new Error(`books_invalid: no lesson folder ${lesson}`);
        const section = {
          title: unit.title,
          position: book.position + unit.number,
          book: book.title,
        };
        if (also) place.also.push({ section, position: index });
        else {
          place.section = section;
          place.position = index;
        }
      });
  return places;
}
