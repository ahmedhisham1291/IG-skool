import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { AppError } from '@ig-skool/shared';
import { strings } from '@/strings';
import { answerQuestion } from '../api/attempts';
import { useQuizPlayer } from '../hooks/useQuizPlayer';
import type { StartAttemptResponse } from '../model/types';
import { SAMPLE_IDS, SAMPLE_QUESTIONS } from '../screens/samples';

jest.mock('../api/attempts', () => ({ answerQuestion: jest.fn() }));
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
