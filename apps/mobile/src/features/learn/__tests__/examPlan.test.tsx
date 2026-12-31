import { fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { ExamRow } from '../components/ExamRow';
import { daysUntil, examBooks, examPlan, revisionDays } from '../model/examPlan';
import type { Outline, OutlineLesson } from '../model/outline';
import { sampleExamPlan, sampleOutline } from '../model/samples';
import { ExamPlanView } from '../screens/ExamPlanScreen';

const words = strings.learn.exam;
const now = new Date(2026, 11, 31, 18, 0);
const on = (days: number) => {
  const d = new Date(2026, 11, 31 + days);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

/** One book with `left` lessons to do and `today` finished today. */
function outline(left: number, today = 0): Outline {
  const base = sampleOutline();
  const book = base.books[0]!;
  const model = book.sections[0]!.lessons.find((l) => l.kind === 'lesson')!;
  const lessons = Array.from({ length: left + today }, (_, i): OutlineLesson => ({
    ...model,
    id: `l${i}`,
    title: `Lesson ${i}`,
    comingSoon: false,
    completedAt: i < today ? now.toISOString() : null,
  }));
  return {
    ...base,
    books: [{ ...book, title: 'B', sections: [{ ...book.sections[0]!, lessons }] }],
  };
}
const plan = (left: number, days: number, today = 0) =>
  examPlan(outline(left, today), { on: on(days), book: 'B' }, now)!;

describe('the plan', () => {
  it('counts whole days, across a new year and a change of the clock', () => {
    expect([daysUntil(on(0), now), daysUntil(on(1), now), daysUntil(on(150), now)]).toEqual([
      0, 1, 150,
    ]);
  });

  it('shares the lessons out and keeps the last days free', () => {
    expect([revisionDays(3), revisionDays(20), revisionDays(100)]).toEqual([1, 4, 7]);
    // 20 days, 4 for revision: 30 lessons over 16 days.
    expect(plan(30, 20)).toMatchObject({ daysLeft: 20, lessonsLeft: 30, perDay: 2, tight: false });
    expect(plan(30, 20).today.map((l) => l.id)).toEqual(['l0', 'l1']);
  });

  it('asks for no more today once the day is done', () => {
    const half = plan(29, 20, 1);
    expect([half.perDay, half.doneToday, half.today.length]).toEqual([2, 1, 1]);
    expect(plan(28, 20, 2).today).toEqual([]);
  });

  it('never asks for more than three lessons, and says that it is tight', () => {
    expect(plan(90, 20)).toMatchObject({ perDay: 3, tight: true });
    expect(plan(5, 1)).toMatchObject({ perDay: 0, tight: true, today: [] });
  });

  it('is calm when every lesson is done, and gone after the exam', () => {
    expect(plan(0, 9, 2)).toMatchObject({ lessonsLeft: 0, perDay: 0, today: [], tight: false });
    expect(examPlan(outline(3), { on: on(-1), book: 'B' }, now)).toBeNull();
    expect(examPlan(outline(3), null, now)).toBeNull();
  });

  it('offers the books that have lessons', () => {
    expect(examBooks(outline(1))).toEqual(['B']);
    expect(examBooks({ ...outline(1), books: [] })).toEqual([]);
  });
});

it('has a line on the home with and without an exam', async () => {
  await render(<ExamRow plan={null} onOpen={jest.fn()} />);
  expect(screen.getByText(words.start)).toBeTruthy();
  await screen.rerender(<ExamRow plan={sampleExamPlan} onOpen={jest.fn()} />);
  expect(screen.getByText(words.countdown(42))).toBeTruthy();
  expect(screen.getByText(words.today(sampleExamPlan.today.length))).toBeTruthy();
});

describe('the screen', () => {
  const props = {
    now,
    saving: false,
    error: null,
    onSave: jest.fn(),
    onOpenLesson: jest.fn(),
    onRetry: jest.fn(),
    onBack: jest.fn(),
  };

  it('takes a day from the calendar and saves it', async () => {
    const data = { plan: null, books: ['Learner 7', 'Learner 8'] };
    await render(<ExamPlanView {...props} state={{ status: 'ready', data }} />);
    const calendar = strings.kit.calendar;
    await fireEvent.press(screen.getByRole('tab', { name: 'Learner 8' }));
    await fireEvent.press(screen.getByRole('button', { name: calendar.next }));
    await fireEvent.press(screen.getByRole('button', { name: calendar.day(9, 'February') }));
    await fireEvent.press(screen.getByRole('button', { name: words.save }));
    expect(props.onSave).toHaveBeenCalledWith({ on: '2027-02-09', book: 'Learner 8' });
  });

  it('lists the lessons of today, and lets the exam go', async () => {
    const data = { plan: sampleExamPlan, books: [] };
    await render(<ExamPlanView {...props} state={{ status: 'ready', data }} />);
    const [first] = sampleExamPlan.today;
    await fireEvent.press(screen.getByText(first!.title));
    expect(props.onOpenLesson).toHaveBeenCalledWith(first!.id);
    await fireEvent.press(screen.getByRole('button', { name: words.remove }));
    expect(props.onSave).toHaveBeenCalledWith(null);
  });
});
