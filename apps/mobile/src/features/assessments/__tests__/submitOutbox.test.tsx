import { AppError, EXAM_GRACE_S } from '@ig-skool/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react-native';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { useSessionStore } from '@/lib/session';
import { submitAttempt } from '../api/attempts';
import { deliverQueued, deliverSubmit } from '../api/deliverSubmit';
import { loadSavedExam, saveExam } from '../api/savedExam';
import { clearSubmit, queuedSubmit, queuedSubmits, queueSubmit } from '../api/submitOutbox';
import { lastTryBeforeSignOut, useSubmitOutbox } from '../hooks/useSubmitOutbox';
import {
  autoSubmitDelayMs,
  AUTO_SUBMIT_SPREAD_MS,
  EXAM_KEEP_MS,
  isFinal,
  isRetryable,
  queuedOf,
  readIndex,
  readQueued,
  SUBMIT_RETRY,
  SUBMIT_TIMEOUT_MS,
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
    const ofKid = queuedOf(A, B, queued(A).answers, new Date(queued(A).queued_at));
    expect(ofKid).toEqual({ ...queued(A), v: 2, kid_id: B });
    expect(readQueued(JSON.stringify(ofKid))).toEqual(ofKid);
    expect(readQueued(JSON.stringify({ ...ofKid, kid_id: 'x' }))).toBeNull();
    expect(queuedOf(A, null, queued(A).answers, new Date(queued(A).queued_at))).toEqual(queued(A));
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
    // Without a time budget each send keeps its own limit.
    expect(submit).toHaveBeenLastCalledWith(A, queued(A).answers, undefined);
    expect(router.push).toHaveBeenCalledWith(`/kid/results/${A}`);
    expect(await queuedSubmits()).toEqual([]);
    hook.unmount();
  });

  it('gives the queue one last try before a sign-out and keeps what was not delivered', async () => {
    const C = '70000000-0000-4000-8000-000000000003';
    const D = '70000000-0000-4000-8000-000000000004';
    for (const id of [A, B, C, D]) await queueSubmit(queued(id));
    submit
      .mockResolvedValueOnce(null as never)
      .mockRejectedValueOnce(new AppError('network'))
      .mockRejectedValueOnce(new AppError('weak_session'))
      .mockRejectedValueOnce(new AppError('not_found'));
    await lastTryBeforeSignOut();
    expect(submit).toHaveBeenCalledTimes(4);
    // Delivered (A) and refused for good (D) leave the queue; the rest waits for the next sign-in.
    expect((await queuedSubmits()).map((q) => q.attempt_id)).toEqual([B, C]);
  });
});

describe('a phone shared by two kids (docs/adr/0054, addendum)', () => {
  const KID_A = '7a000000-0000-4000-8000-00000000000a';
  const KID_B = '7b000000-0000-4000-8000-00000000000b';
  // Queued a minute ago: well inside the time an entry may wait.
  const queuedAt = new Date(Date.now() - 60_000).toISOString();
  const ofKid = (attempt_id: string, kid_id: string) => ({
    ...queued(attempt_id),
    v: 2 as const,
    kid_id,
    queued_at: queuedAt,
  });
  const saved = { v: 1 as const, index: 0, answers: { [Q]: { text: '4' } }, flagged: [] };
  const signIn = (kid: string | null) =>
    useSessionStore.setState({ ready: true, session: kid ? { userId: kid } : null });
  function wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>;
  }
  async function openKidArea() {
    const hook = await renderHook(() => useSubmitOutbox(), { wrapper });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });
    hook.unmount();
  }

  afterEach(() => signIn(null));

  it("neither sends nor removes kid A's entry while kid B is signed in", async () => {
    await queueSubmit(ofKid(A, KID_A));
    await saveExam(A, saved, '2026-12-13T10:45:00.000Z');
    submit.mockRejectedValue(new AppError('not_found'));
    signIn(KID_B);
    await openKidArea();
    await lastTryBeforeSignOut();
    expect(submit).not.toHaveBeenCalled();
    expect(await queuedSubmit(A)).toEqual(ofKid(A, KID_A));
    expect(await loadSavedExam(A)).toEqual(saved);
    expect(router.push).not.toHaveBeenCalled();
  });

  it('sends it when kid A signs in again', async () => {
    await queueSubmit(ofKid(A, KID_A));
    await queueSubmit(ofKid(B, KID_B));
    submit.mockResolvedValue(null as never);
    signIn(KID_A);
    await openKidArea();
    expect(submit).toHaveBeenCalledTimes(1);
    expect(submit).toHaveBeenCalledWith(A, queued(A).answers, undefined);
    expect(router.push).toHaveBeenCalledWith(`/kid/results/${A}`);
    expect((await queuedSubmits()).map((q) => q.attempt_id)).toEqual([B]);
  });

  it('treats an entry written by an older build (version 1) as before', async () => {
    await queueSubmit(queued(A));
    await saveExam(A, saved, '2026-12-13T10:45:00.000Z');
    submit.mockRejectedValueOnce(new AppError('not_found'));
    signIn(KID_B);
    await lastTryBeforeSignOut();
    expect(submit).toHaveBeenCalledWith(A, queued(A).answers, undefined);
    expect(await queuedSubmit(A)).toBeNull();
    expect(await loadSavedExam(A)).toBeNull();
  });

  it("drops another kid's entry, with its saved answers, once it can no longer count", async () => {
    await queueSubmit(ofKid(A, KID_A));
    await saveExam(A, saved, '2026-12-13T10:45:00.000Z');
    await deliverQueued(now, KID_B, Date.parse(queuedAt) + EXAM_KEEP_MS - 60_000);
    expect(await queuedSubmit(A)).not.toBeNull();
    await deliverQueued(now, KID_B, Date.parse(queuedAt) + EXAM_KEEP_MS + 60_000);
    expect(submit).not.toHaveBeenCalled();
    expect(await queuedSubmit(A)).toBeNull();
    expect(await loadSavedExam(A)).toBeNull();
  });
});

describe('the time budget of a delivery', () => {
  afterEach(() => jest.useRealTimers());

  it('gives up within about a minute when every send hangs, and keeps the submission', async () => {
    jest.useFakeTimers();
    // Each send fails as a lost connection after its time limit, as callFunction does.
    submit.mockImplementation(
      (...args: unknown[]) =>
        new Promise<never>((_, reject) => {
          const limit = typeof args[2] === 'number' ? args[2] : SUBMIT_TIMEOUT_MS;
          setTimeout(() => reject(new AppError('network', 'timed out')), limit);
        }),
    );
    await queueSubmit(queued(A));
    let result: unknown = null;
    void deliverSubmit(queued(A), { ...SUBMIT_RETRY, random: () => 0.5 }).then((r) => {
      result = r;
    });
    await jest.advanceTimersByTimeAsync(60_000);
    expect(result).toMatchObject({ status: 'failed', dropped: false });
    expect(EXAM_GRACE_S * 1000 - 60_000).toBeGreaterThanOrEqual(AUTO_SUBMIT_SPREAD_MS);
    expect(await queuedSubmit(A)).not.toBeNull();
  });
});
