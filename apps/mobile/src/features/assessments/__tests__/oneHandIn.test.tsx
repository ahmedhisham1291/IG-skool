// 15-D1: an exam is opened to its results once, whoever delivers it. The exam screen and the
// outbox run together here as in the app; only the router and the server call are mocked.
import { AppError } from '@ig-skool/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react-native';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { AppState } from 'react-native';
import { useSessionStore } from '@/lib/session';
import { submitAttempt } from '../api/attempts';
import { clearSubmit, queuedSubmits, queueSubmit } from '../api/submitOutbox';
import type { StartedAttempt } from '../hooks/useAttempts';
import { useExamPlayer } from '../hooks/useExamPlayer';
import { useSubmitOutbox } from '../hooks/useSubmitOutbox';
import { deviceTime, syncClock } from '../model/clock';
import { SAMPLE_IDS, SAMPLE_QUESTIONS } from '../screens/samples';

let mockFocused = true;
jest.mock('../api/attempts', () => ({ submitAttempt: jest.fn() }));
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn() },
  useIsFocused: () => mockFocused,
}));

const KID = '7a000000-0000-4000-8000-00000000000a';
const SIBLING = '7b000000-0000-4000-8000-00000000000b';
const OTHER = '70000000-0000-4000-8000-000000000009';
const RESULTS = `/kid/results/${SAMPLE_IDS.attempt}`;
const submit = jest.mocked(submitAttempt);
const signIn = (userId: string | null) =>
  useSessionStore.setState({ ready: true, session: userId ? { userId } : null });

function started(): StartedAttempt {
  const now = new Date().toISOString();
  return {
    attempt: {
      id: SAMPLE_IDS.attempt,
      assessment_id: SAMPLE_IDS.assessment,
      kind: 'exam',
      title: 'Exam',
      status: 'in_progress',
      started_at: now,
      deadline_at: new Date(Date.now() + 600_000).toISOString(),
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

const queued = (attempt_id: string) => ({
  v: 1 as const,
  attempt_id,
  answers: [],
  queued_at: new Date().toISOString(),
});

let toForeground: () => void = () => undefined;

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}
const openApp = () => renderHook(() => useSubmitOutbox(), { wrapper });
function openExam() {
  const data = started();
  return renderHook(() => useExamPlayer(data, null), { wrapper });
}
async function wait(ms: number) {
  await act(async () => {
    await jest.advanceTimersByTimeAsync(ms);
  });
}
/** A server call that stays open until it is answered. */
function heldSubmit() {
  let answer: () => void = () => undefined;
  submit.mockReturnValueOnce(new Promise((r) => (answer = () => r(null as never))));
  return () => act(async () => answer());
}
const calls = () => [
  ...jest.mocked(router.push).mock.calls.map(([to]) => ['push', to]),
  ...jest.mocked(router.replace).mock.calls.map(([to]) => ['replace', to]),
];

beforeEach(async () => {
  for (const q of await queuedSubmits()) await clearSubmit(q.attempt_id);
  jest.useFakeTimers();
  submit.mockReset();
  jest.mocked(router.push).mockReset();
  jest.mocked(router.replace).mockReset();
  mockFocused = true;
  signIn(KID);
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, listener) => {
    toForeground = () => listener('active');
    return { remove: () => undefined } as never;
  });
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
  signIn(null);
});

/** Hands in offline until the failure screen shows, with the outbox running beside it. */
async function failedHandIn() {
  const app = await openApp();
  const outboxComesBack = toForeground;
  const exam = await openExam();
  submit.mockRejectedValue(new AppError('network', 'offline'));
  await act(async () => exam.result.current.send());
  await wait(120_000);
  expect(exam.result.current.phase).toBe('failed');
  submit.mockReset();
  return { app, exam, comeBack: () => act(async () => outboxComesBack()) };
}

it('A: the failed exam screen gives way when the outbox delivers on return to the app', async () => {
  const { exam, comeBack } = await failedHandIn();
  submit.mockResolvedValue(null as never);
  await comeBack();
  await wait(5_000);
  expect(calls()).toEqual([['replace', RESULTS]]);
  expect(exam.result.current.phase).not.toBe('failed');
  expect(exam.result.current.submitError).toBeNull();
  expect(await queuedSubmits()).toEqual([]);
});

it('A: with another screen on top, it gives way when it shows again', async () => {
  const { exam, comeBack } = await failedHandIn();
  submit.mockResolvedValue(null as never);
  mockFocused = false;
  await exam.rerender(undefined);
  await comeBack();
  await wait(5_000);
  expect(calls()).toEqual([]);
  mockFocused = true;
  await exam.rerender(undefined);
  expect(calls()).toEqual([['replace', RESULTS]]);
});

it('B: the exam opened while the outbox still sends it opens the results once', async () => {
  await queueSubmit(queued(SAMPLE_IDS.attempt), KID);
  const answer = heldSubmit();
  await openApp();
  await wait(10);
  const exam = await openExam();
  await wait(10);
  expect(exam.result.current.phase).toBe('submitting');
  // Sent again it would be a `conflict`: the server has it already.
  submit.mockRejectedValue(new AppError('conflict'));
  await answer();
  await wait(5_000);
  expect(calls()).toEqual([['replace', RESULTS]]);
  expect(submit).toHaveBeenCalledTimes(1);
});

it('B: left again before the outbox is done, the results open once, on top', async () => {
  await queueSubmit(queued(SAMPLE_IDS.attempt), KID);
  const answer = heldSubmit();
  await openApp();
  await wait(10);
  const exam = await openExam();
  await wait(10);
  await exam.unmount();
  submit.mockRejectedValue(new AppError('conflict'));
  await answer();
  await wait(5_000);
  expect(calls()).toEqual([['push', RESULTS]]);
});

it('opens the results of a hand-in once when the app comes back while the screen sends', async () => {
  await openApp();
  const outboxComesBack = toForeground;
  const exam = await openExam();
  const answer = heldSubmit();
  await act(async () => exam.result.current.send());
  await act(async () => outboxComesBack());
  await answer();
  await wait(5_000);
  expect(calls()).toEqual([['replace', RESULTS]]);
});

it('adds nothing on top when a later one of the queue is delivered too', async () => {
  const { comeBack } = await failedHandIn();
  await queueSubmit(queued(OTHER), KID);
  submit.mockResolvedValue(null as never);
  await comeBack();
  await wait(5_000);
  expect(submit).toHaveBeenCalledTimes(2);
  expect(calls()).toEqual([['replace', RESULTS]]);
});

it('shows the results to nobody but the kid the send started with', async () => {
  const { comeBack } = await failedHandIn();
  submit.mockImplementationOnce(async () => {
    signIn(SIBLING);
    return null as never;
  });
  await comeBack();
  await wait(5_000);
  expect(submit).toHaveBeenCalledTimes(1);
  expect(calls()).toEqual([]);
});
