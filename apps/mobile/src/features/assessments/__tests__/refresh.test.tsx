import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { assessmentKeys } from '../api/keys';
import { useAnswerQuestion, useDeliverSubmit } from '../hooks/useAttempts';

const mockResultsChanged = jest.fn(() => Promise.resolve());
jest.mock('@/lib/resultsChanged', () => ({
  resultsChanged: () => mockResultsChanged(),
}));
const mockAnswer = jest.fn();
jest.mock('../api/attempts', () => ({
  answerQuestion: () => mockAnswer(),
  submitAttempt: () => Promise.resolve({ id: 'attempt one', status: 'submitted' }),
  startAttempt: jest.fn(),
  getAttemptReview: jest.fn(),
}));

const ATTEMPT = '00000000-0000-4000-8000-0000000000a1';
const QUESTION = '00000000-0000-4000-8000-0000000000b1';

const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });

function wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

function answered(status: 'in_progress' | 'submitted') {
  return { result: {}, attempt: { status }, answered_count: 1, question_count: 2 };
}

beforeEach(() => {
  mockResultsChanged.mockClear();
  mockAnswer.mockReset();
});

describe('results refresh after an attempt', () => {
  it('tells the result screens when an exam is submitted, and leaves the start query alone', async () => {
    const start = assessmentKeys.start('exam one');
    client.setQueryData(start, { started: true });
    const { result } = await renderHook(() => useDeliverSubmit(), { wrapper });
    const queued = { v: 1 as const, attempt_id: ATTEMPT, answers: [], queued_at: 'now' };
    await act(async () => {
      await result.current(queued, { baseMs: 1, capMs: 1, maxTries: 1 });
    });
    expect(mockResultsChanged).toHaveBeenCalledTimes(1);
    expect(client.getQueryState(start)?.isInvalidated).toBe(false);
  });

  it('tells them when the last quiz answer closes the attempt, and not before', async () => {
    const { result } = await renderHook(() => useAnswerQuestion(ATTEMPT), { wrapper });
    mockAnswer.mockResolvedValueOnce(answered('in_progress'));
    await act(() => result.current.mutateAsync({ questionId: QUESTION, answer: { choice: 'a' } }));
    expect(mockResultsChanged).not.toHaveBeenCalled();
    mockAnswer.mockResolvedValueOnce(answered('submitted'));
    await act(() => result.current.mutateAsync({ questionId: QUESTION, answer: { choice: 'a' } }));
    await waitFor(() => expect(mockResultsChanged).toHaveBeenCalledTimes(1));
  });
});
