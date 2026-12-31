import { fireEvent, render, screen } from '@testing-library/react-native';
import { strings } from '@/strings';
import { ReviewView } from '../screens/ReviewScreen';
import { SAMPLE_REVIEW, SAMPLE_REVIEW_LOCKED } from '../screens/samples';

const words = strings.assessments;
const base = { title: 'Exam', filter: 'all' as const, onFilter: jest.fn(), onBack: jest.fn() };

describe('ReviewView', () => {
  it('shows the worked solutions once they are open', async () => {
    await render(<ReviewView {...base} questions={SAMPLE_REVIEW} />);
    expect(screen.getAllByText(words.solution).length).toBe(SAMPLE_REVIEW.length);
    expect(screen.queryByText(words.review.locked.kid)).toBeNull();
    expect(screen.queryByRole('button', { name: words.review.locked.tryAgain })).toBeNull();
  });

  it('says why solutions are missing and offers the exam again to the kid', async () => {
    const onTryAgain = jest.fn();
    await render(
      <ReviewView
        {...base}
        questions={SAMPLE_REVIEW_LOCKED}
        solutionsOpen={false}
        onTryAgain={onTryAgain}
      />,
    );
    expect(screen.queryByText(words.solution)).toBeNull();
    expect(screen.getByText(words.review.locked.kid)).toBeTruthy();
    expect(screen.getAllByText(words.review.wrongBadge).length).toBe(1);
    await fireEvent.press(screen.getByRole('button', { name: words.review.locked.tryAgain }));
    expect(onTryAgain).toHaveBeenCalledTimes(1);
  });

  it('leads the kid from a question to its lesson, and a parent not', async () => {
    const onOpenLesson = jest.fn();
    const lesson = { id: '10000000-0000-4000-8000-000000000001', title: 'Back bearings' };
    const questions = SAMPLE_REVIEW.map((q, i) => (i === 0 ? { ...q, lesson } : q));
    await render(<ReviewView {...base} questions={questions} onOpenLesson={onOpenLesson} />);
    await fireEvent.press(screen.getByText(words.review.lesson(lesson.title)));
    expect(onOpenLesson).toHaveBeenCalledWith(lesson.id);
    expect(screen.getAllByTestId(/^review-lesson-/)).toHaveLength(1);
    await render(<ReviewView {...base} questions={questions} />);
    expect(screen.queryByTestId('review-lesson-1')).toBeNull();
  });

  it('gives a parent the reason without a button', async () => {
    await render(<ReviewView {...base} questions={SAMPLE_REVIEW_LOCKED} solutionsOpen={false} />);
    expect(screen.getByText(words.review.locked.other)).toBeTruthy();
    expect(screen.queryByRole('button', { name: words.review.locked.tryAgain })).toBeNull();
  });
});
