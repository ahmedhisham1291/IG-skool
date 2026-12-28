import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { router } from 'expo-router';
import { AppError } from '@ig-skool/shared';
import { onResultsChanged } from '@/lib/resultsChanged';
import { submitAttempt } from '../api/attempts';
import { clearSubmit, queuedSubmit, queuedSubmits, queueSubmit } from '../api/submitOutbox';
import { useExamPlayer } from '../hooks/useExamPlayer';
import type { StartedAttempt } from '../hooks/useAttempts';
import { deviceTime, syncClock } from '../model/clock';
import { SUBMIT_RETRY } from '../model/submit';
import { SAMPLE_IDS, SAMPLE_QUESTIONS } from '../screens/samples';

jest.mock('../api/attempts', () => ({ submitAttempt: jest.fn() }));
jest.mock('expo-router', () => ({
  router: { replace: jest.fn() },
  useIsFocused: () => true,
}));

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

beforeEach(async () => {
  for (const q of await queuedSubmits()) await clearSubmit(q.attempt_id);
  jest.useFakeTimers();
  submit.mockReset();
  jest.mocked(router.replace).mockReset();
  jest.spyOn(Math, 'random').mockReturnValue(0.5);
});
afterEach(() => {
  jest.useRealTimers();
  jest.mocked(Math.random).mockRestore();
});

async function wait(ms: number) {
  await act(async () => {
    await jest.advanceTimersByTimeAsync(ms);
  });
}

it('submits by itself at the deadline, spread by a random wait, once, with the answers kept so far', async () => {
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
  await wait(1_500);
  expect(result.current.phase).toBe('timeUp');
  expect(submit).not.toHaveBeenCalled();
  expect((await queuedSubmit(SAMPLE_IDS.attempt))?.answers).toHaveLength(1);
  await wait(5_000);
  expect(submit).toHaveBeenCalledTimes(1);
  expect(submit).toHaveBeenCalledWith(
    SAMPLE_IDS.attempt,
    [{ question_id: first, answer: { choice: 'b' } }],
    SUBMIT_RETRY.totalMs,
  );
  await act(async () => {
    await jest.advanceTimersByTimeAsync(2_000);
  });
  expect(submit).toHaveBeenCalledTimes(1);
  expect(router.replace).toHaveBeenCalledWith(`/kid/results/${SAMPLE_IDS.attempt}`);
});

it('shows the saving state at once and sends once however often submit is pressed', async () => {
  let resolve: (v: ReturnType<typeof started>['attempt']) => void = () => undefined;
  submit.mockReturnValue(new Promise((r) => (resolve = r)));
  const { result } = await renderHook(() => useExamPlayer(started(600_000), null), { wrapper });
  await act(async () => {
    result.current.send();
    result.current.send();
  });
  expect(result.current.phase).toBe('submitting');
  await act(async () => result.current.send());
  await wait(10);
  expect(submit).toHaveBeenCalledTimes(1);
  await act(async () => resolve(started(0).attempt));
  expect(router.replace).toHaveBeenCalledWith(`/kid/results/${SAMPLE_IDS.attempt}`);
});

it('opens the results of a hand-in the server took without waiting for other lists (D-39)', async () => {
  // A list of another screen that hangs on a bad connection.
  const remove = onResultsChanged(() => new Promise(() => undefined));
  submit.mockResolvedValueOnce(started(0).attempt);
  const { result } = await renderHook(() => useExamPlayer(started(600_000), null), { wrapper });
  await act(async () => result.current.send());
  await wait(10);
  remove();
  expect(router.replace).toHaveBeenCalledWith(`/kid/results/${SAMPLE_IDS.attempt}`);
});

it('tries again after a timed-out first request and lands on the results', async () => {
  submit
    .mockRejectedValueOnce(new AppError('network', 'timed out'))
    .mockResolvedValueOnce(started(0).attempt);
  const { result } = await renderHook(() => useExamPlayer(started(600_000), null), { wrapper });
  await act(async () => result.current.send());
  expect(result.current.phase).toBe('submitting');
  await wait(1_000);
  expect(submit).toHaveBeenCalledTimes(2);
  expect(router.replace).toHaveBeenCalledWith(`/kid/results/${SAMPLE_IDS.attempt}`);
  expect(await queuedSubmits()).toEqual([]);
});

it('treats an attempt the server already closed as delivered', async () => {
  submit.mockRejectedValueOnce(new AppError('conflict'));
  const { result } = await renderHook(() => useExamPlayer(started(600_000), null), { wrapper });
  await act(async () => result.current.send());
  await wait(10);
  expect(router.replace).toHaveBeenCalledWith(`/kid/results/${SAMPLE_IDS.attempt}`);
  expect(await queuedSubmits()).toEqual([]);
});

it('keeps the answers queued after every retry failed, and sends them on the next press', async () => {
  submit.mockRejectedValue(new AppError('network', 'offline'));
  const { result } = await renderHook(() => useExamPlayer(started(600_000), null), { wrapper });
  await act(async () => result.current.send());
  await wait(120_000);
  expect(submit).toHaveBeenCalledTimes(6);
  expect(result.current.phase).toBe('failed');
  expect(result.current.submitError?.code).toBe('network');
  expect(await queuedSubmit(SAMPLE_IDS.attempt)).not.toBeNull();
  submit.mockReset();
  submit.mockResolvedValueOnce(started(0).attempt);
  await act(async () => result.current.send());
  await wait(10);
  expect(submit).toHaveBeenCalledTimes(1);
  expect(router.replace).toHaveBeenCalled();
});

it('sends a submission left queued when the app closed, as soon as the exam opens again', async () => {
  const first = SAMPLE_QUESTIONS[0]!.question_id;
  const answers = [{ question_id: first, answer: { choice: 'c' } }];
  await queueSubmit({ v: 1, attempt_id: SAMPLE_IDS.attempt, answers, queued_at: 'earlier' });
  submit.mockResolvedValueOnce(started(0).attempt);
  const { result } = await renderHook(() => useExamPlayer(started(600_000), null), { wrapper });
  await wait(10);
  expect(submit).toHaveBeenCalledWith(SAMPLE_IDS.attempt, answers, SUBMIT_RETRY.totalMs);
  expect(result.current.phase).toBe('submitting');
  expect(router.replace).toHaveBeenCalledWith(`/kid/results/${SAMPLE_IDS.attempt}`);
  expect(await queuedSubmits()).toEqual([]);
});

it('tells a refusal for good, which drops the entry, from a send that failed (D-41)', async () => {
  submit
    .mockRejectedValueOnce(new AppError('network'))
    .mockRejectedValue(new AppError('forbidden'));
  const { result } = await renderHook(() => useExamPlayer(started(600_000), null), { wrapper });
  await act(async () => result.current.send());
  expect(result.current.refused).toBe(false);
  await wait(10_000);
  expect(result.current.phase).toBe('failed');
  expect(result.current.refused).toBe(true);
  expect(await queuedSubmits()).toEqual([]);
  submit.mockReset();
  submit.mockRejectedValue(new AppError('unauthenticated'));
  await act(async () => result.current.send());
  await wait(10);
  expect(result.current.phase).toBe('failed');
  expect(result.current.refused).toBe(false);
});

it('keeps the answers and offers to send again when the send fails', async () => {
  submit.mockRejectedValueOnce(new AppError('unauthenticated'));
  const data = started(600_000);
  const { result } = await renderHook(() => useExamPlayer(data, null), { wrapper });
  await act(async () => {
    result.current.send();
  });
  await wait(10);
  expect(result.current.phase).toBe('failed');
  submit.mockResolvedValueOnce(started(0).attempt);
  await act(async () => {
    result.current.send();
  });
  await wait(10);
  expect(submit).toHaveBeenCalledTimes(2);
  expect(router.replace).toHaveBeenCalled();
});
