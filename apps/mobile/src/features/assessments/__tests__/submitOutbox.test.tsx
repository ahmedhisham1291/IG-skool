import { AppError, EXAM_GRACE_S } from '@ig-skool/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react-native';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { submitAttempt } from '../api/attempts';
import { deliverSubmit } from '../api/deliverSubmit';
import { clearSubmit, queuedSubmit, queuedSubmits, queueSubmit } from '../api/submitOutbox';
import { emptyQueueBeforeSignOut, useSubmitOutbox } from '../hooks/useSubmitOutbox';
import {
  autoSubmitDelayMs,
  AUTO_SUBMIT_SPREAD_MS,
  isFinal,
  isRetryable,
  readIndex,
  readQueued,
} from '../model/submit';

jest.mock('../api/attempts', () => ({ submitAttempt: jest.fn() }));
jest.mock('expo-router', () => ({ router: { push: jest.fn(), replace: jest.fn() } }));

const submit = jest.mocked(submitAttempt);
const A = '70000000-0000-4000-8000-000000000001';
const B = '70000000-0000-4000-8000-000000000002';
const Q = '70000000-0000-4000-8000-0000000000aa';
const queued = (attempt_id: string) => ({
  v: 1 as const,
  attempt_id,
  answers: [{ question_id: Q, answer: { text: '4' } }],
  queued_at: '2026-12-13T10:00:00.000Z',
});
const now = { baseMs: 1, capMs: 1, maxTries: 3, sleep: async () => undefined };

beforeEach(async () => {
  for (const q of await queuedSubmits()) await clearSubmit(q.attempt_id);
  submit.mockReset();
  jest.mocked(router.push).mockReset();
});

describe('the submit rules', () => {
  it('spreads auto-submits well inside the grace', () => {
    expect(autoSubmitDelayMs(() => 0)).toBe(0);
    expect(autoSubmitDelayMs(() => 0.999)).toBeLessThan(AUTO_SUBMIT_SPREAD_MS);
    expect(AUTO_SUBMIT_SPREAD_MS * 4).toBeLessThanOrEqual(EXAM_GRACE_S * 1000);
  });

  it('retries the network, a failing server and a rate limit; drops only hopeless ones', () => {
    for (const code of ['network', 'internal', 'rate_limited'] as const)
      expect(isRetryable(new AppError(code))).toBe(true);
    for (const code of ['not_found', 'forbidden', 'bad_request'] as const) {
      expect(isRetryable(new AppError(code))).toBe(false);
      expect(isFinal(new AppError(code))).toBe(true);
    }
    expect(isFinal(new AppError('unauthenticated'))).toBe(false);
  });

  it('reads back only well-formed entries', () => {
    expect(readQueued(JSON.stringify(queued(A)))).toEqual(queued(A));
    expect(readQueued('{"v":2}')).toBeNull();
    expect(readQueued('not json')).toBeNull();
    expect(readIndex(JSON.stringify([A, 'x']))).toEqual([]);
    expect(readIndex(JSON.stringify([A]))).toEqual([A]);
  });
});

describe('the queue', () => {
  it('keeps submissions in order, one per attempt, until they are cleared', async () => {
    await queueSubmit(queued(A));
    await queueSubmit(queued(B));
    await queueSubmit({ ...queued(A), queued_at: 'later' });
    expect((await queuedSubmits()).map((q) => [q.attempt_id, q.queued_at])).toEqual([
      [B, queued(B).queued_at],
      [A, 'later'],
    ]);
    await clearSubmit(B);
    expect((await queuedSubmits()).map((q) => q.attempt_id)).toEqual([A]);
  });

  it('keeps a submission after retries fail and drops one the server can never take', async () => {
    await queueSubmit(queued(A));
    submit.mockRejectedValue(new AppError('network'));
    expect(await deliverSubmit(queued(A), now)).toMatchObject({ status: 'failed', dropped: false });
    expect(submit).toHaveBeenCalledTimes(3);
    expect(await queuedSubmit(A)).not.toBeNull();
    submit.mockReset();
    submit.mockRejectedValueOnce(new AppError('not_found'));
    expect(await deliverSubmit(queued(A), now)).toMatchObject({ status: 'failed', dropped: true });
    expect(await queuedSubmit(A)).toBeNull();
  });

  it('runs one delivery per attempt at a time', async () => {
    let resolve: (v: never) => void = () => undefined;
    submit.mockReturnValueOnce(new Promise((r) => (resolve = r)));
    const first = deliverSubmit(queued(A), now);
    expect(await deliverSubmit(queued(A), now)).toEqual({ status: 'busy' });
    resolve(null as never);
    expect((await first).status).toBe('done');
  });
});

describe('after an app restart', () => {
  function wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>;
  }

  it('sends the unsent submission on opening and shows its results', async () => {
    await queueSubmit(queued(A));
    submit
      .mockRejectedValueOnce(new AppError('network', 'timed out'))
      .mockResolvedValueOnce(null as never);
    const hook = await renderHook(() => useSubmitOutbox(), { wrapper });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 1_500));
    });
    expect(submit).toHaveBeenCalledTimes(2);
    expect(submit).toHaveBeenLastCalledWith(A, queued(A).answers);
    expect(router.push).toHaveBeenCalledWith(`/kid/results/${A}`);
    expect(await queuedSubmits()).toEqual([]);
    hook.unmount();
  });

  it('gives the queue one last try before a sign-out, then empties it', async () => {
    await queueSubmit(queued(A));
    await queueSubmit(queued(B));
    submit.mockResolvedValueOnce(null as never).mockRejectedValueOnce(new AppError('network'));
    await emptyQueueBeforeSignOut();
    expect(submit).toHaveBeenCalledTimes(2);
    expect(await queuedSubmits()).toEqual([]);
  });
});
