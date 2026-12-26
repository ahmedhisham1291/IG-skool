// A subject whose units follow books, such as Learner 8 and Learner 9, is shown by book
// (docs/adr/0108): one row per book in the content list, and one screen per book. A book is only a
// view: every subject action still acts on the whole subject.

import { booksOf } from '@ig-skool/shared';

import { strings } from '@/strings';
import { contentPaths } from './paths';
import type { SectionWithLessons, SubjectBook, SubjectSummary, SubjectTree } from './types';

const t = strings.content;

interface CountedSection {
  book: string | null;
  position: number;
  title: string;
  lessons: unknown[];
}

/** A subject's books in the order the apps show them (booksOf, docs/adr/0118), each counted. */
export function countBooks(sections: CountedSection[]): SubjectBook[] {
  return booksOf(sections, (section) => section).map(({ book, units }) => ({
    title: book,
    sectionCount: units.length,
    lessonCount: units.reduce((sum, unit) => sum + unit.lessons.length, 0),
  }));
}

/** The whole subject in words: "Mathematics, Year 8 (Learner 8 and Learner 9)". */
export function subjectName(
  subject: Pick<SubjectSummary, 'title' | 'schoolYear' | 'books'>,
): string {
  if (subject.books.length === 0) return subject.title;
  const books = new Intl.ListFormat('en-GB', { type: 'conjunction' }).format(
    subject.books.map((book) => book.title),
  );
  return t.subjects.wholeName(subject.title, t.forms.year(subject.schoolYear), books);
}

export interface SubjectRow {
  key: string;
  title: string;
  href: string;
  line: string;
  /** What the row holds, shown where there is room for it. */
  counts: string;
}

/**
 * The rows of a subject in the content list: one per book, and one more for sections that have no
 * book yet. A subject without books is one row.
 */
export function subjectRows(subject: SubjectSummary): SubjectRow[] {
  const year = t.forms.year(subject.schoolYear);
  const whole = { key: 'whole', title: subject.title, href: contentPaths.subject(subject.id) };
  if (subject.books.length === 0) {
    const counts = `${t.counts.sections(subject.sectionCount)}, ${t.counts.lessons(subject.lessonCount)}`;
    return [{ ...whole, line: `${year}, /${subject.slug}`, counts }];
  }
  const rows = subject.books.map((book) => ({
    key: `book:${book.title}`,
    title: book.title,
    href: contentPaths.subject(subject.id, book.title),
    line: t.subjects.bookLine(subject.title, year, t.counts.chapters(book.sectionCount)),
    counts: t.counts.lessons(book.lessonCount),
  }));
  const sections = subject.books.reduce((left, b) => left - b.sectionCount, subject.sectionCount);
  const lessons = subject.books.reduce((left, b) => left - b.lessonCount, subject.lessonCount);
  if (sections === 0) return rows;
  const line = t.subjects.noBookLine(year, t.counts.chapters(sections));
  return [...rows, { ...whole, line, counts: t.counts.lessons(lessons) }];
}

/** The book a page address asks for, or null (the whole subject) when the subject has no such book. */
export function knownBook(
  subject: Pick<SubjectTree, 'books'>,
  asked: string | string[] | undefined,
): string | null {
  return subject.books.find((book) => book.title === asked)?.title ?? null;
}

/** The subject's full order after one book's sections were reordered; the others keep their places. */
export function orderWithin(
  sections: Pick<SectionWithLessons, 'id' | 'book'>[],
  book: string | null,
  ids: string[],
): string[] {
  if (book === null) return ids;
  const next = [...ids];
  return sections.map((s) => (s.book === book ? (next.shift() ?? s.id) : s.id));
}
