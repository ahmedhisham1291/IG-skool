// Answers kept for resuming an exam leave the phone once the attempt is closed for it: with the
// queued submission, when it is delivered or dropped as final, and after a week when the attempt
// was never submitted (docs/adr/0095).
import { AppError } from '@ig-skool/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { keptKeys, readSavedIndex } from '@/lib/keptKeys';
import { secureStorage } from '@/lib/secureStorage';
import { submitAttempt } from '../api/attempts';
import { deliverSubmit } from '../api/deliverSubmit';
import {
  forgetSavedExam,
  loadSavedExam,
  pruneSavedExams,
  SAVED_EXAM_KEEP_MS,
  saveExam,
} from '../api/savedExam';
import { clearSubmit, queuedSubmits, queueSubmit } from '../api/submitOutbox';
import { useSubmitOutbox } from '../hooks/useSubmitOutbox';
import type { SavedExam } from '../model/exam';

jest.mock('../api/attempts', () => ({ submitAttempt: jest.fn() }));
jest.mock('expo-router', () => ({ router: { push: jest.fn(), replace: jest.fn() } }));

const submit = jest.mocked(submitAttempt);
const A = '70000000-0000-4000-8000-000000000001';
const B = '70000000-0000-4000-8000-000000000002';
const Q = '70000000-0000-4000-8000-0000000000aa';
const saved: SavedExam = { v: 1, index: 0, answers: { [Q]: { choice: 'b' } }, flagged: [] };
const queued = (attempt_id: string) => ({
  v: 1 as const,
  attempt_id,
  answers: [{ question_id: Q, answer: { choice: 'b' } }],
  queued_at: '2026-12-13T10:00:00.000Z',
});
const quick = { baseMs: 1, capMs: 1, maxTries: 2, sleep: async () => undefined };
const indexIds = async () =>
  readSavedIndex(await secureStorage.getItem(keptKeys.examAnswersIndex)).map((e) => e.id);

beforeEach(async () => {
  for (const q of await queuedSubmits()) await clearSubmit(q.attempt_id);
  for (const id of await indexIds()) await forgetSavedExam(id);
  submit.mockReset();
});

describe('saved exam answers', () => {
  it('are listed in an index while kept, and leave it when forgotten', async () => {
    await saveExam(A, saved);
    await saveExam(A, { ...saved, index: 1 });
    expect(await indexIds()).toEqual([A]);
    expect((await loadSavedExam(A))?.index).toBe(1);
    await forgetSavedExam(A);
    expect(await indexIds()).toEqual([]);
    expect(await loadSavedExam(A)).toBeNull();
  });

  it('go with the submission once the server has it', async () => {
    await saveExam(A, saved);
    await queueSubmit(queued(A));
    submit.mockResolvedValueOnce(null as never);
    expect(await deliverSubmit(queued(A), quick)).toMatchObject({ status: 'done' });
    expect(await loadSavedExam(A)).toBeNull();
    expect(await indexIds()).toEqual([]);
  });

  it('go when the attempt is already closed or can never take the submission', async () => {
    await saveExam(A, saved);
    await saveExam(B, saved);
    submit.mockRejectedValueOnce(new AppError('conflict'));
    expect(await deliverSubmit(queued(A), quick)).toMatchObject({ status: 'done' });
    submit.mockRejectedValueOnce(new AppError('not_found'));
    expect(await deliverSubmit(queued(B), quick)).toMatchObject({ dropped: true });
    expect(await loadSavedExam(A)).toBeNull();
    expect(await loadSavedExam(B)).toBeNull();
  });

  it('stay while the submission is still queued', async () => {
    await saveExam(A, saved);
    await queueSubmit(queued(A));
    submit.mockRejectedValue(new AppError('network'));
    expect(await deliverSubmit(queued(A), quick)).toMatchObject({ dropped: false });
    expect(await loadSavedExam(A)).toEqual(saved);
  });

  it('are pruned a week after they were first kept, and kept before that', async () => {
    await saveExam(A, saved);
    await pruneSavedExams(Date.now() + SAVED_EXAM_KEEP_MS - 60_000);
    expect(await loadSavedExam(A)).toEqual(saved);
    await pruneSavedExams(Date.now() + SAVED_EXAM_KEEP_MS + 60_000);
    expect(await loadSavedExam(A)).toBeNull();
    expect(await indexIds()).toEqual([]);
  });

  it('are pruned when the kid area opens', async () => {
    await secureStorage.setItem(keptKeys.examAnswers(A), JSON.stringify(saved));
    await secureStorage.setItem(
      keptKeys.examAnswersIndex,
      JSON.stringify([{ id: A, at: '2026-01-01T00:00:00.000Z' }]),
    );
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>
    );
    const hook = await renderHook(() => useSubmitOutbox(), { wrapper });
    await act(async () => {
      await new Promise((r) => setTimeout(r, 50));
    });
    expect(await loadSavedExam(A)).toBeNull();
    hook.unmount();
  });
});
