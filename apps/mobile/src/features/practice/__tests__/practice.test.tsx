import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { AppError, type PracticeDrawn } from '@ig-skool/shared';
import type { ReactNode } from 'react';
import { assessmentSamples } from '@/features/assessments';
import { strings } from '@/strings';
import { drawRound, fetchMistakes, markPractice } from '../api/practice';
import { askForHelp } from '@/features/assessments/api/help';
import { PracticeCard } from '../components/PracticeCard';
import { PracticeScreen } from '../screens/PracticeScreen';

const mockPush = jest.fn();
const mockBack = jest.fn();
jest.mock('../api/practice', () => ({
  drawRound: jest.fn(),
  fetchMistakes: jest.fn(),
  markPractice: jest.fn(),
}));
jest.mock('@/features/assessments/api/help', () => ({ askForHelp: jest.fn() }));
jest.mock('expo-router', () => ({
  router: { canGoBack: () => true, back: () => mockBack() },
  useRouter: () => ({ push: mockPush }),
}));
jest.mock('@/features/auth', () => ({ useCurrentUserId: () => 'kid-1' }));

const words = strings.practice;
const openLesson = jest.fn();
const { SAMPLE_QUESTIONS, SAMPLE_MARKED } = assessmentSamples;
const question = SAMPLE_QUESTIONS[0]!;
const drawn: PracticeDrawn = {
  total: 3,
  questions: [
    {
      ...question,
      lesson_id: '00000000-0000-4000-8000-0000000000c1',
      lesson_title: 'Circles',
      attempt_id: '00000000-0000-4000-8000-0000000000d1',
    },
  ],
};

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
const press = (name: string) => fireEvent.press(screen.getByRole('button', { name }));
const marked = (is_correct: boolean) => ({ result: { ...SAMPLE_MARKED[0]!, is_correct } });

beforeEach(() => {
  jest.clearAllMocks();
  jest.mocked(drawRound).mockResolvedValue(drawn);
  jest.mocked(fetchMistakes).mockResolvedValue([]);
});

it('asks a missed question, marks it and counts what was put right', async () => {
  jest.mocked(markPractice).mockResolvedValue(marked(true));
  await render(<PracticeScreen onOpenLesson={openLesson} />, { wrapper });
  await fireEvent.press(
    await screen.findByRole('radio', { name: strings.assessments.choice('B') }),
  );
  // The way to the lesson of this question; the round stays as it is.
  await press(words.lesson('Circles'));
  expect(openLesson).toHaveBeenCalledWith(drawn.questions[0]!.lesson_id);
  await press(strings.assessments.quiz.check);
  await fireEvent.press(await screen.findByRole('button', { name: words.finish }));
  expect(markPractice).toHaveBeenCalledWith(question.question_id, { choice: 'b' });
  expect(screen.getByText(words.done.title(1, 1))).toBeTruthy();
  // Two of the three mistakes are still open.
  await press(words.done.another);
  expect(drawRound).toHaveBeenCalledTimes(2);
});

it('names the lesson of an exam question without a link while it cannot be opened', async () => {
  jest.mocked(drawRound).mockResolvedValue({
    ...drawn,
    questions: [{ ...drawn.questions[0]!, lesson_open: false }],
  });
  await render(<PracticeScreen onOpenLesson={openLesson} />, { wrapper });
  expect(await screen.findByTestId('practice-lesson-name')).toBeTruthy();
  expect(screen.queryByRole('button', { name: words.lesson('Circles') })).toBeNull();
});

it('does not count a question as put right when a hint was used', async () => {
  jest.mocked(markPractice).mockResolvedValue(marked(true));
  jest.mocked(askForHelp).mockResolvedValue({ text_md: null, removed: ['a'], more: false });
  await render(<PracticeScreen onOpenLesson={openLesson} />, { wrapper });
  await fireEvent.press(await screen.findByTestId('help-button'));
  await screen.findByText(strings.assessments.help.removed(1));
  await fireEvent.press(screen.getByRole('radio', { name: strings.assessments.choice('B') }));
  await press(strings.assessments.quiz.check);
  expect(await screen.findByText(words.helped)).toBeTruthy();
  await press(words.finish);
  expect(screen.getByText(words.done.title(0, 1))).toBeTruthy();
  expect(screen.getByText(words.done.someLeft)).toBeTruthy();
});

it('says when a question is no longer on the list', async () => {
  jest.mocked(markPractice).mockRejectedValue(new AppError('not_found'));
  await render(<PracticeScreen onOpenLesson={openLesson} />, { wrapper });
  await fireEvent.press(
    await screen.findByRole('radio', { name: strings.assessments.choice('B') }),
  );
  await press(strings.assessments.quiz.check);
  expect(await screen.findByText(words.gone)).toBeTruthy();
});

it('is calm when nothing is left, and offers Retry when it cannot load', async () => {
  jest.mocked(drawRound).mockResolvedValue({ total: 0, questions: [] });
  const { unmount } = await render(<PracticeScreen onOpenLesson={openLesson} />, { wrapper });
  expect(await screen.findByText(words.empty.title)).toBeTruthy();
  await unmount();
  jest.mocked(drawRound).mockRejectedValue(new AppError('network'));
  await render(<PracticeScreen onOpenLesson={openLesson} />, { wrapper });
  expect(await screen.findByTestId('player-error')).toBeTruthy();
});

it('shows the home card only with something to put right, and opens the round', async () => {
  const { unmount } = await render(<PracticeCard />, { wrapper });
  expect(screen.queryByTestId('practice-card')).toBeNull();
  await unmount();
  jest.mocked(fetchMistakes).mockResolvedValue([
    { lesson_id: 'l1', lesson_title: 'Circles', mistakes: 2 },
    { lesson_id: 'l2', lesson_title: 'Ratio', mistakes: 1 },
  ]);
  await render(<PracticeCard />, { wrapper });
  expect(await screen.findByText(words.waiting(3))).toBeTruthy();
  await fireEvent.press(screen.getByTestId('practice-card'));
  expect(mockPush).toHaveBeenCalledWith('/kid/practice');
});
