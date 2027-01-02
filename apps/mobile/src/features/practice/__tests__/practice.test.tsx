import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import { AppError, type PracticeDrawn } from '@ig-skool/shared';
import type { ReactNode } from 'react';
import { assessmentSamples } from '@/features/assessments';
import { strings } from '@/strings';
import { drawRound, fetchMistakeChapters, fetchMistakes, markPractice } from '../api/practice';
import { askForHelp } from '@/features/assessments/api/help';
import { PracticeCard } from '../components/PracticeCard';
import { byBook } from '../model/chapters';
import { mistakeChaptersSample } from '../model/samples';
import { PracticeScreen } from '../screens/PracticeScreen';

const mockPush = jest.fn();
const mockBack = jest.fn();
jest.mock('../api/practice', () => ({
  drawRound: jest.fn(),
  fetchMistakes: jest.fn(),
  fetchMistakeChapters: jest.fn(),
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
  jest.mocked(fetchMistakeChapters).mockResolvedValue(mistakeChaptersSample);
});

/** Opens the page and begins a round of every chapter. */
async function begin() {
  await render(<PracticeScreen onOpenLesson={openLesson} />, { wrapper });
  await fireEvent.press(await screen.findByTestId('practice-all'));
}

it('says what it is and lists the chapters under their books', async () => {
  await render(<PracticeScreen onOpenLesson={openLesson} />, { wrapper });
  expect(await screen.findByText(words.start.intro)).toBeTruthy();
  expect(screen.getByText(words.waiting(12))).toBeTruthy();
  expect(screen.getByText('Level 7')).toBeTruthy();
  expect(screen.getByText(strings.learn.chapter(5, 'Angles and constructions'))).toBeTruthy();
  expect(byBook(mistakeChaptersSample).map((b) => [b.book, b.chapters.length])).toEqual([
    ['Level 7', 1],
    ['Level 8', 2],
  ]);
  expect(drawRound).not.toHaveBeenCalled();
});

it('asks the questions of the chapter that was chosen, and comes back to the list', async () => {
  jest.mocked(markPractice).mockResolvedValue(marked(true));
  await render(<PracticeScreen onOpenLesson={openLesson} />, { wrapper });
  await fireEvent.press(await screen.findByText(strings.learn.chapter(1, 'Integers')));
  await fireEvent.press(
    await screen.findByRole('radio', { name: strings.assessments.choice('B') }),
  );
  expect(drawRound).toHaveBeenCalledWith(mistakeChaptersSample[1]!.section_id);
  await press(strings.assessments.quiz.check);
  await fireEvent.press(await screen.findByRole('button', { name: words.finish }));
  await press(words.done.back);
  expect(await screen.findByTestId('practice-start')).toBeTruthy();
  // The counts are read again after the answer.
  expect(fetchMistakeChapters).toHaveBeenCalledTimes(2);
  expect(mockBack).not.toHaveBeenCalled();
});

it('asks a missed question, marks it and counts what was put right', async () => {
  jest.mocked(markPractice).mockResolvedValue(marked(true));
  await begin();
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
  expect(drawRound).toHaveBeenCalledWith(null);
  // Two of the three mistakes are still open.
  await press(words.done.another);
  expect(drawRound).toHaveBeenCalledTimes(2);
});

it('names the lesson of an exam question without a link while it cannot be opened', async () => {
  jest.mocked(drawRound).mockResolvedValue({
    ...drawn,
    questions: [{ ...drawn.questions[0]!, lesson_open: false }],
  });
  await begin();
  expect(await screen.findByTestId('practice-lesson-name')).toBeTruthy();
  expect(screen.queryByRole('button', { name: words.lesson('Circles') })).toBeNull();
});

it('does not count a question as put right when a hint was used', async () => {
  jest.mocked(markPractice).mockResolvedValue(marked(true));
  jest.mocked(askForHelp).mockResolvedValue({ text_md: null, removed: ['a'], more: false });
  await begin();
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
  await begin();
  await fireEvent.press(
    await screen.findByRole('radio', { name: strings.assessments.choice('B') }),
  );
  await press(strings.assessments.quiz.check);
  expect(await screen.findByText(words.gone)).toBeTruthy();
});

it('is calm when nothing is left, and offers Retry when it cannot load', async () => {
  jest.mocked(fetchMistakeChapters).mockResolvedValue([]);
  const { unmount } = await render(<PracticeScreen onOpenLesson={openLesson} />, { wrapper });
  expect(await screen.findByText(words.empty.title)).toBeTruthy();
  await unmount();
  jest.mocked(fetchMistakeChapters).mockRejectedValue(new AppError('network'));
  const failed = await render(<PracticeScreen onOpenLesson={openLesson} />, { wrapper });
  expect(await screen.findByTestId('player-error')).toBeTruthy();
  await failed.unmount();
  jest.mocked(fetchMistakeChapters).mockResolvedValue(mistakeChaptersSample);
  jest.mocked(drawRound).mockRejectedValue(new AppError('network'));
  await begin();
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
