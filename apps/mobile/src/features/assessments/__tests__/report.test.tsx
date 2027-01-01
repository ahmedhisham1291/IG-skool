import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { pageCount, pageOf, pageWith } from '../model/pages';
import { ReviewView } from '../screens/ReviewScreen';
import { SAMPLE_REPORT, SAMPLE_REPORT_SUMMARY, SAMPLE_REVIEW } from '../screens/samples';

const mockTarget = jest.fn();
jest.mock('@/ui', () => {
  const ui = jest.requireActual('@/ui');
  return {
    ...ui,
    ScrollTarget: (props: {
      request?: number;
      children: React.ReactElement<{ number: number }>;
    }) => {
      mockTarget(props.children.props.number, props.request);
      return props.children;
    },
  };
});

const words = strings.assessments;
const report = { student: 'Omar', date: '2026-12-31T12:00:00Z', summary: SAMPLE_REPORT_SUMMARY };
const base = {
  title: 'Exam 1',
  questions: SAMPLE_REPORT,
  filter: 'all' as const,
  onFilter: jest.fn(),
  onBack: jest.fn(),
  report,
};

beforeEach(() => mockTarget.mockClear());

describe('the pages of a review', () => {
  it('holds five questions on a page', () => {
    const list = Array.from({ length: 12 }, (_, i) => i);
    expect(pageCount(12)).toBe(3);
    expect(pageOf(list, 0)).toEqual([0, 1, 2, 3, 4]);
    expect(pageOf(list, 2)).toEqual([10, 11]);
    expect(pageOf(list, 9)).toEqual([10, 11]);
    expect(pageOf([], 0)).toEqual([]);
    expect(pageWith(9)).toBe(1);
  });
});

describe('the report of an exam', () => {
  it('starts with the name, the grade and each mistake', async () => {
    await render(<ReviewView {...base} />);
    expect(screen.getByText('Omar')).toBeTruthy();
    expect(screen.getByText('72%')).toBeTruthy();
    expect(screen.getByText(words.results.score(13, 18))).toBeTruthy();
    expect(screen.getAllByTestId(/^report-mistake-/)).toHaveLength(3);
    expect(screen.getByText(words.report.mistake(3, 'Adding fractions'))).toBeTruthy();
  });

  it('shows the correct answer of a typed question that was wrong, and only there', async () => {
    await render(<ReviewView {...base} />);
    expect(screen.getByTestId('review-correct-3')).toBeTruthy();
    expect(screen.queryByTestId('review-correct-2')).toBeNull();
  });

  it('turns the pages, and a mistake opens the page of its question', async () => {
    await render(<ReviewView {...base} />);
    expect(screen.queryByTestId('review-6')).toBeNull();
    await fireEvent.press(screen.getByText(words.review.pages.next));
    expect(screen.getByTestId('review-6')).toBeTruthy();
    expect(screen.queryByTestId('report-head')).toBeNull();
    await fireEvent.press(screen.getByText(words.review.pages.previous));
    await fireEvent.press(screen.getByTestId('report-mistake-10'));
    expect(screen.getByTestId('review-10')).toBeTruthy();
    expect(base.onFilter).toHaveBeenCalledWith('all');
    await act(async () => undefined);
  });

  it('asks for the tapped question itself, on any page, and again on a second tap', async () => {
    const requests = () =>
      mockTarget.mock.calls.filter(([id, request]) => id && request !== undefined);
    await render(<ReviewView {...base} />);
    expect(requests()).toHaveLength(0);
    await fireEvent.press(screen.getByTestId('report-mistake-3'));
    expect(requests().at(-1)).toEqual([3, 1]);
    await fireEvent.press(screen.getByTestId('report-mistake-3'));
    expect(requests().at(-1)).toEqual([3, 2]);
    await fireEvent.press(screen.getByTestId('report-mistake-10'));
    expect(requests().at(-1)).toEqual([10, 3]);
    mockTarget.mockClear();
    await fireEvent.press(screen.getByText(words.review.pages.previous));
    expect(requests()).toHaveLength(0);
  });

  it('leaves a quiz as it was: no report, no pages', async () => {
    await render(<ReviewView {...base} questions={SAMPLE_REVIEW} report={undefined} />);
    expect(screen.queryByTestId('report-head')).toBeNull();
    expect(screen.queryByTestId('review-pages')).toBeNull();
    expect(screen.getByText(words.review.title)).toBeTruthy();
  });
});
