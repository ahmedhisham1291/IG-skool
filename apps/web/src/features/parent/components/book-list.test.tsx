// @vitest-environment jsdom
import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';

import { mockId, mockLesson, mockSection } from '../model/gallery-mocks';
import { childBooks } from '../model/progress';
import { BookList } from './book-list';

afterEach(cleanup);

const empty = {
  lessons_total: 0,
  lessons_completed: 0,
  completed_pct: 0,
  avg_best_exam_pct: null,
} as const;
const recap = mockLesson({
  lesson_id: mockId(31),
  lesson_title: 'Recap: Integers',
  kind: 'recap',
  status: 'not_started',
  best_quiz_pct: null,
  completable: false,
});
const show = (...args: Parameters<typeof childBooks>) =>
  render(<BookList books={childBooks(...args)} />);

// E-24: docs/adr/0137, a chapter can show recap videos and no lesson.
describe('a chapter of the parent page', () => {
  it('with recap videos only says so and lists them', () => {
    show([mockSection(empty)], [recap], []);
    expect(screen.getByText('Recap videos')).toBeTruthy();
    expect(screen.queryByText('Coming soon')).toBeNull();
    const items = within(screen.getByRole('list')).getAllByRole('listitem');
    expect(items.map((item) => item.textContent)).toEqual(['Recap: IntegersNot started']);
  });

  it('with lessons keeps its count and its lessons, without the recap videos', () => {
    show([mockSection({ lessons_total: 1, lessons_completed: 1 })], [mockLesson(), recap], []);
    expect(screen.getByText('1 of 1 lessons, chapter exam 90%')).toBeTruthy();
    expect(screen.queryByText('Recap: Integers')).toBeNull();
  });

  it('with nothing in it is still coming soon', () => {
    show([mockSection(empty)], [], []);
    expect(screen.getByText('Coming soon')).toBeTruthy();
  });
});
