import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { router } from 'expo-router';
import { submitAttempt } from '../api/attempts';
import { useExamPlayer } from '../hooks/useExamPlayer';
import type { StartedAttempt } from '../hooks/useAttempts';
import { deviceTime, syncClock } from '../model/clock';
import { SAMPLE_IDS, SAMPLE_QUESTIONS } from '../screens/samples';

jest.mock('../api/attempts', () => ({ submitAttempt: jest.fn() }));
jest.mock('expo-router', () => ({ router: { replace: jest.fn() } }));

const submit = jest.mocked(submitAttempt);

function started(limitMs: number): StartedAttempt {
  const now = new Date().toISOString();
  return {
    attempt: {
      id: SAMPLE_IDS.attempt,
      assessment_id: SAMPLE_IDS.assessment,
      kind: 'exam',
      title: 'Exam',
      status: 'in_progress',
      started_at: now,
      deadline_at: new Date(Date.now() + limitMs).toISOString(),
      submitted_at: null,
      score: null,
      max_score: 6,
      percent: null,
    },
    resumed: false,
    server_now: now,
    attempt_number: 1,
    max_attempts: 2,
    questions: SAMPLE_QUESTIONS,
    answered: [],
    clock: syncClock(now, deviceTime()),
  };
}

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

beforeEach(() => {
  jest.useFakeTimers();
  submit.mockReset();
  jest.mocked(router.replace).mockReset();
});
afterEach(() => jest.useRealTimers());

it('submits by itself at the deadline, once, with the answers kept so far', async () => {
  submit.mockResolvedValue(started(0).attempt);
  const first = SAMPLE_QUESTIONS[0]!.question_id;
  const saved = { v: 1 as const, index: 1, answers: { [first]: { choice: 'b' } }, flagged: [] };
  const data = started(3_000);
  const { result } = await renderHook(() => useExamPlayer(data, saved), { wrapper });
  expect(result.current.state.index).toBe(1);
  expect(result.current.phase).toBe('running');
  await act(async () => {
    await jest.advanceTimersByTimeAsync(2_000);
  });
  expect(submit).not.toHaveBeenCalled();
  await act(async () => {
    await jest.advanceTimersByTimeAsync(1_500);
  });
  expect(submit).toHaveBeenCalledTimes(1);
  expect(submit).toHaveBeenCalledWith(SAMPLE_IDS.attempt, [
    { question_id: first, answer: { choice: 'b' } },
  ]);
  await act(async () => {
    await jest.advanceTimersByTimeAsync(2_000);
  });
  expect(submit).toHaveBeenCalledTimes(1);
  expect(router.replace).toHaveBeenCalledWith(`/kid/results/${SAMPLE_IDS.attempt}`);
});

it('keeps the answers and offers to send again when the send fails', async () => {
  submit.mockRejectedValueOnce(new Error('offline'));
  const data = started(600_000);
  const { result } = await renderHook(() => useExamPlayer(data, null), { wrapper });
  await act(async () => {
    result.current.send();
  });
  expect(result.current.phase).toBe('failed');
  submit.mockResolvedValueOnce(started(0).attempt);
  await act(async () => {
    result.current.send();
  });
  expect(submit).toHaveBeenCalledTimes(2);
  expect(router.replace).toHaveBeenCalled();
});
