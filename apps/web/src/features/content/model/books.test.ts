// The content list and the subject screen by book (docs/adr/0108).
import { describe, expect, it } from 'vitest';

import { countBooks, knownBook, orderWithin, subjectName, subjectRows } from './books';
import { mockBooksTree, mockSubjects } from './gallery-mocks';
import type { SubjectSummary } from './types';

const year7 = mockSubjects[0]!;
const year8 = mockSubjects[1]!;
const plain = mockSubjects[2]!;

it('counts the chapters and lessons of each book, in the order the apps show them', () => {
  expect(
    countBooks([
      { title: 'Fractions', position: 101, book: 'Level 9', lessons: [1] },
      { title: 'Number', position: 1, book: null, lessons: [1, 2] },
      { title: 'Integers', position: 2, book: 'Level 8', lessons: [] },
      { title: 'Graphs', position: 102, book: 'Level 9', lessons: [1, 2] },
    ]),
  ).toEqual([
    { title: 'Level 8', sectionCount: 1, lessonCount: 0 },
    { title: 'Level 9', sectionCount: 2, lessonCount: 3 },
  ]);
});

describe('subjectRows', () => {
  const shown = (subject: SubjectSummary) =>
    subjectRows(subject).map((r) => [
      r.title,
      r.line.replace('\u00a0', ' '),
      r.counts,
      r.href.split('?')[1] ?? '',
    ]);

  it('gives each book a row that opens that book', () => {
    expect(shown(year7)).toEqual([
      ['Level 7', 'Mathematics, Year 7, 16 chapters', '118 lessons', 'book=Level%207'],
    ]);
    expect(shown(year8)).toEqual([
      ['Level 8', 'Mathematics, Year 8, 16 chapters', '122 lessons', 'book=Level%208'],
      ['Level 9', 'Mathematics, Year 8, 15 chapters', '109 lessons', 'book=Level%209'],
    ]);
  });

  it('keeps one row for a subject without books', () => {
    expect(shown(plain)).toEqual([
      ['Statistics', 'Year 12, /statistics', '2 sections, 9 lessons', ''],
    ]);
  });

  it('never hides sections that have no book in a subject that has books', () => {
    const rows = shown({ ...year8, sectionCount: 32, lessonCount: 234 });
    expect(rows).toHaveLength(3);
    expect(rows[2]).toEqual(['Mathematics', 'Year 8, 1 chapter without a book', '3 lessons', '']);
  });
});

it('names the whole subject with its year and books', () => {
  expect(subjectName(year8)).toBe('Mathematics, Year 8 (Level 8 and Level 9)');
  expect(subjectName(year7)).toBe('Mathematics, Year 7 (Level 7)');
  expect(subjectName(plain)).toBe('Statistics');
});

it.each([
  ['Level 9', 'Level 9'],
  ['Level 7', null],
  ['', null],
  [undefined, null],
  [['Level 9', 'Level 8'], null],
])('accepts only a book of the subject from the address: %j', (asked, book) => {
  expect(knownBook(mockBooksTree, asked)).toBe(book);
});

it("puts a book's new order back into the whole subject's order", () => {
  const sections = [
    { id: 'a', book: 'Level 8' },
    { id: 'b', book: 'Level 8' },
    { id: 'c', book: 'Level 9' },
    { id: 'd', book: 'Level 9' },
  ];
  expect(orderWithin(sections, 'Level 9', ['d', 'c'])).toEqual(['a', 'b', 'd', 'c']);
  expect(orderWithin(sections, null, ['d', 'c', 'b', 'a'])).toEqual(['d', 'c', 'b', 'a']);
});
