import { describe, expect, it } from 'vitest';

import { mockAttempt, mockId, mockLesson, mockSection } from './gallery-mocks';
import { childBooks, lessonGradeText, lessonStatusText, percentText, scoreText } from './progress';
import { PARENT_ROUTES, readChildQuery } from './routes';

describe('childBooks', () => {
  it('groups chapters by book in order, with placed lessons and without recap items', () => {
    const books = childBooks(
      [
        mockSection({ section_id: mockId(22), section_position: 101, book: 'Bridge' }),
        mockSection({ section_id: mockId(21), section_position: 2, section_title: 'Algebra' }),
        mockSection(),
      ],
      [mockLesson(), mockLesson({ lesson_id: mockId(31), kind: 'recap' })],
      [{ lesson_id: mockId(30), section_id: mockId(22), position: 1 }],
    );
    expect(books.map((b) => b.title)).toEqual(['Year 9 maths', 'Bridge']);
    expect(books[0]?.chapters.map((c) => c.section.section_title)).toEqual(['Integers', 'Algebra']);
    expect(books[0]?.chapters[0]?.lessons.map((l) => l.lesson_id)).toEqual([mockId(30)]);
    expect(books[1]?.chapters[0]?.lessons.map((l) => l.lesson_id)).toEqual([mockId(30)]);
  });
});

describe('the words of a row', () => {
  it('says where a lesson stands', () => {
    expect(lessonStatusText(mockLesson())).toBe('Completed');
    expect(lessonStatusText(mockLesson({ status: 'in_progress', watched_pct: 89.6 }))).toBe(
      'Video 89% watched',
    );
    expect(lessonStatusText(mockLesson({ status: 'not_started' }))).toBe('Not started');
    expect(lessonStatusText(mockLesson({ status: 'not_started', completable: false }))).toBe(
      'Coming soon',
    );
  });

  it('shows a grade only when there is one', () => {
    expect(lessonGradeText(mockLesson())).toBe('Quiz 80%');
    expect(lessonGradeText(mockLesson({ best_quiz_pct: null }))).toBeNull();
    expect(percentText(null)).toBe('No grade yet');
    expect(scoreText(mockAttempt({ score: 7.54 }))).toBe('7.5 of 10');
    expect(scoreText(mockAttempt({ score: null }))).toBeNull();
  });
});

describe('the address of a child page', () => {
  it('reads the part and the page, and falls back on anything else', () => {
    expect(readChildQuery({})).toEqual({ tab: 'lessons', page: 1 });
    expect(readChildQuery({ show: 'attempts', page: '3' })).toEqual({ tab: 'attempts', page: 3 });
    for (const page of ['0', '-1', '1e9', '99999999999', 'x'.repeat(100_000), ['2', '3']]) {
      expect(readChildQuery({ show: 'attempts', page }).page).toBe(1);
    }
    expect(readChildQuery({ show: ['attempts'] }).tab).toBe('lessons');
  });

  it('writes the same addresses', () => {
    expect(PARENT_ROUTES.child('k')).toBe('/family/k');
    expect(PARENT_ROUTES.child('k', 'attempts')).toBe('/family/k?show=attempts');
    expect(PARENT_ROUTES.child('k', 'attempts', 2)).toBe('/family/k?show=attempts&page=2');
  });
});
