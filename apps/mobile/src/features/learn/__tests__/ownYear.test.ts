// A kid starts in the book of their own year (docs/adr/0203), and the placement test offers it first.
import { buildOutline } from '../model/outline';
import { placementBooks } from '../model/placementBooks';
import { sampleId, sampleLessonRows, sampleSectionRows, sampleSubjectRows } from '../model/samples';

/** Level 7 with one open lesson, and Levels 8 and 9 with one in each of `chapters` chapters. */
function outline(
  schoolYear: number | null | undefined,
  chapters = 5,
  done: string[] = [],
  /** Chapters finished, the first one first. */
  finished: string[] = [],
) {
  const shelf = [
    { book: 'Level 7', from: 0, n: 1, subject: 0 },
    { book: 'Level 8', from: 0, n: chapters, subject: 1 },
    { book: 'Level 9', from: 100, n: chapters, subject: 1 },
  ].flatMap(({ book, from, n, subject }) =>
    Array.from({ length: n }, (_, i) => ({
      book,
      subject,
      position: from + i + 1,
      id: sampleId(5000 + Number(book.slice(-1)) * 100 + i),
      title: `${book} chapter ${i + 1}`,
    })),
  );
  const subjects = [0, 1].map((n) => ({
    ...sampleSubjectRows[0]!,
    subject_id: sampleId(7000 + n),
    subject_position: n,
  }));
  return buildOutline({
    subjects,
    sections: shelf.map((s) => ({
      ...sampleSectionRows[0]!,
      section_id: s.id,
      section_title: s.title,
      section_position: s.position,
      subject_id: sampleId(7000 + s.subject),
      book: s.book,
    })),
    lessons: shelf.map((s, i) => ({
      ...sampleLessonRows[0]!,
      lesson_id: sampleId(6000 + i),
      lesson_title: s.title,
      section_id: s.id,
      section_position: s.position,
      subject_id: sampleId(7000 + s.subject),
      subject_position: s.subject,
      status:
        done.includes(s.book) || finished.includes(s.title)
          ? ('completed' as const)
          : ('not_started' as const),
      completed_at: finished.includes(s.title)
        ? `2027-01-0${finished.indexOf(s.title) + 1}T10:00:00Z`
        : null,
      last_activity_at: null,
    })),
    open: true,
    schoolYear,
  });
}
const first = (...args: Parameters<typeof outline>) => outline(...args).next?.lessonTitle;

it('starts each kid in their own year', () => {
  expect([7, 8, 9].map((year) => first(year))).toEqual([
    'Level 7 chapter 1',
    'Level 8 chapter 1',
    'Level 9 chapter 1',
  ]);
});

it('goes on with the next year, then the earlier ones, once the own year is done', () => {
  expect(first(8, 5, ['Level 8'])).toBe('Level 9 chapter 1');
  expect(first(8, 5, ['Level 8', 'Level 9'])).toBe('Level 7 chapter 1');
  expect(first(9, 5, ['Level 9'])).toBe('Level 8 chapter 1');
});

it('stays in another book once the last two finished lessons are of it', () => {
  const nine = ['Level 9 chapter 1', 'Level 9 chapter 2'];
  expect(first(8, 5, [], nine)).toBe('Level 9 chapter 3');
  expect(first(8, 5, [], nine.slice(0, 1))).toBe('Level 8 chapter 1');
  expect(first(8, 5, [], ['Level 7 chapter 1'])).toBe('Level 8 chapter 1');
  expect(first(8, 5, [], [...nine, 'Level 8 chapter 1'])).toBe('Level 8 chapter 2');
});

it('keeps the order of the course when the year is not known, and takes the nearest book when it has none', () => {
  expect(first(null)).toBe('Level 7 chapter 1');
  expect(first(undefined)).toBe('Level 7 chapter 1');
  expect(first(12)).toBe('Level 9 chapter 1');
});

it('offers a placement test of books with enough chapters, the own year first', () => {
  expect(placementBooks(outline(9))).toEqual([
    { title: 'Level 9', chapters: 5 },
    { title: 'Level 8', chapters: 5 },
  ]);
  expect(placementBooks(outline(8)).map((b) => b.title)).toEqual(['Level 8', 'Level 9']);
  expect(placementBooks(outline(8, 4))).toEqual([]);
});
