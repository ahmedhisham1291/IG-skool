import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, renderHook, screen, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { AppError } from '@ig-skool/shared';
import { strings } from '@/strings';
import { answerQuestion, startAttempt } from '../api/attempts';
import { useQuizPlayer } from '../hooks/useQuizPlayer';
import type { StartAttemptResponse } from '../model/types';
import { QuizScreen } from '../screens/QuizScreen';
import { SAMPLE_IDS, SAMPLE_MARKED, SAMPLE_QUESTIONS } from '../screens/samples';

jest.mock('../api/attempts', () => ({ answerQuestion: jest.fn(), startAttempt: jest.fn() }));
jest.mock('expo-router', () => ({ router: { replace: jest.fn() } }));

const answer = jest.mocked(answerQuestion);

const data = {
  attempt: {
    id: SAMPLE_IDS.attempt,
    assessment_id: SAMPLE_IDS.assessment,
    kind: 'quiz',
    title: 'Quiz',
    status: 'in_progress',
    started_at: '2026-12-20T08:00:00.000Z',
    deadline_at: null,
    submitted_at: null,
    score: null,
    max_score: 6,
    percent: null,
  },
  resumed: true,
  server_now: '2026-12-20T08:00:00.000Z',
  attempt_number: 1,
  max_attempts: null,
  questions: SAMPLE_QUESTIONS,
  answered: [],
} as StartAttemptResponse;

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

afterEach(() => jest.useRealTimers());

async function checkWith(error: AppError) {
  answer.mockReset().mockRejectedValue(error);
  const { result } = await renderHook(() => useQuizPlayer(data), { wrapper });
  await act(() => result.current.onSelect('b'));
  await act(() => result.current.check());
  await waitFor(() => expect(result.current.error).not.toBeNull());
  return result.current;
}

it('says the quiz is no longer open when the lesson was closed to the kid', async () => {
  const q = await checkWith(new AppError('forbidden', 'No access to this lesson.'));
  expect(q.error).toEqual({ message: strings.assessments.quiz.noAccess, code: 'GE-104' });
  expect(q.result).toBeUndefined();
});

it('keeps the usual message for other refusals', async () => {
  const q = await checkWith(new AppError('conflict', 'This attempt is closed.'));
  expect(q.error).toEqual({ message: strings.errors.conflict, code: 'GE-103' });
});

it('shows the stored first answer when a lost Check had reached the server (F-2)', async () => {
  const words = strings.assessments;
  const stored = SAMPLE_MARKED[0]!;
  jest.useFakeTimers();
  jest.mocked(startAttempt).mockResolvedValue(data);
  answer.mockReset().mockRejectedValue(new AppError('network'));
  await render(<QuizScreen assessmentId={SAMPLE_IDS.assessment} />, { wrapper });
  await fireEvent.press(await screen.findByRole('radio', { name: words.choice('B') }));
  await fireEvent.press(screen.getByRole('button', { name: words.quiz.check }));
  await act(async () => {
    await jest.advanceTimersByTimeAsync(60_000);
  });
  expect(screen.getByText(strings.errors.network)).toBeTruthy();

  answer.mockResolvedValue({
    attempt: data.attempt,
    result: stored,
    answered_count: 1,
    question_count: SAMPLE_QUESTIONS.length,
  });
  await fireEvent.press(screen.getByRole('radio', { name: words.choice('A') }));
  await fireEvent.press(screen.getByRole('button', { name: words.quiz.check }));
  expect(await screen.findByText(words.feedback.correct)).toBeTruthy();
  expect(answer.mock.lastCall).toContainEqual({ choice: 'a' });
  expect(screen.getByRole('radio', { name: words.choice('B') })).toBeSelected();
  expect(screen.getByRole('radio', { name: words.choice('A') })).not.toBeSelected();
  expect(screen.queryByText(strings.errors.network)).toBeNull();
  expect(screen.getByRole('button', { name: words.quiz.next })).toBeEnabled();
});
