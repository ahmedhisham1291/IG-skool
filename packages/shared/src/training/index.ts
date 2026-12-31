// Getting ready for the big test (docs/adr/0183): the book of training exams, and the chapters and
// lessons that such exams ask about most.
import { IMPORTANT } from './important.generated.ts';

/** The book whose units are exams without lessons, as `exams` of content/year-8/books.json. */
export const TRAINING_BOOK = 'Year 8 Final Exam Training';

/** Its units are exams: no lesson, no chapter number, nothing to count as learnt. */
export function isTrainingBook(book: string | null | undefined): boolean {
  return book === TRAINING_BOOK;
}

export function isImportantChapter(book: string | null, chapter: number): boolean {
  return IMPORTANT.some((b) => b.book === book && b.chapters.some((c) => c === chapter));
}

export function isImportantLesson(book: string | null, chapter: number, title: string): boolean {
  return IMPORTANT.some(
    (b) => b.book === book && b.lessons.some((l) => l.chapter === chapter && l.title === title),
  );
}
