// D-21: a phone clock change must never end an exam early, and a kid who submits never loses
// answers. The device's two clocks are driven by hand: the wall clock (Date.now) can be moved and
// runs through a sleep; the monotonic one (performance.now) cannot be moved and stops in a sleep.
// The server's clock runs on the time that really passed.
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { AppState } from 'react-native';
import { router } from 'expo-router';
import { AppError, type StartAttemptResponse } from '@ig-skool/shared';
import { startAttempt, submitAttempt } from '../api/attempts';
import { clearSubmit, queuedSubmits } from '../api/submitOutbox';
import { useExamPlayer } from '../hooks/useExamPlayer';
import type { StartedAttempt } from '../hooks/useAttempts';
import { deviceTime, syncClock } from '../model/clock';
import { SAMPLE_IDS, SAMPLE_QUESTIONS } from '../screens/samples';

jest.mock('../api/attempts', () => ({ submitAttempt: jest.fn(), startAttempt: jest.fn() }));
jest.mock('expo-router', () => ({
  router: { replace: jest.fn() },
  useIsFocused: () => true,
}));

const submit = jest.mocked(submitAttempt);
const start = jest.mocked(startAttempt);
const MIN = 60_000;
const START = Date.parse('2026-12-16T09:00:00.000Z');

const T0 = START + 3 * 60 * MIN;
/** Moves of the wall clock by hand, and time the phone slept (its monotonic clock stood still). */
let wallShift = 0;
let slept = 0;
/** Time that really passed since the exam started. */
const real = () => Date.now() - T0 - wallShift;
const serverNow = () => START + real();

/** Time really passes with the phone awake: the app's timers run. */
async function pass(ms: number) {
  await act(async () => {
    await jest.advanceTimersByTimeAsync(ms);
  });
}

/** Someone moves the phone's wall clock; nothing else changes. */
function moveWallClock(ms: number) {
  wallShift += ms;
  jest.setSystemTime(Date.now() + ms);
}

/** The phone sleeps: the wall clock and the server run on, the monotonic clock and timers stop. */
function sleep(ms: number) {
  slept += ms;
  jest.setSystemTime(Date.now() + ms);
}

function attempt(status: 'in_progress' | 'submitted' = 'in_progress') {
  return {
    id: SAMPLE_IDS.attempt,
    assessment_id: SAMPLE_IDS.assessment,
    kind: 'exam' as const,
    title: 'Exam',
    status,
    started_at: new Date(START).toISOString(),
    deadline_at: new Date(START + 20 * MIN).toISOString(),
    submitted_at: null,
    score: null,
    max_score: 6,
    percent: null,
  };
}

function answer(): StartAttemptResponse {
  return {
    attempt: attempt(),
    resumed: true,
    server_now: new Date(serverNow()).toISOString(),
    attempt_number: 1,
    max_attempts: 2,
    questions: SAMPLE_QUESTIONS,
    answered: [],
  };
}

function started(): StartedAttempt {
  return { ...answer(), resumed: false, clock: syncClock(answer().server_now, deviceTime()) };
}

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({ defaultOptions: { mutations: { retry: false } } });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

/** The app goes to the background and comes back, as the AppState listener reports it. */
async function backAndForth(whileAway: () => void) {
  const listener = jest
    .mocked(AppState.addEventListener)
    .mock.calls.filter(([event]) => event === 'change')
    .at(-1)?.[1];
  await act(async () => listener?.('background'));
  whileAway();
  await act(async () => listener?.('active'));
  await pass(10);
}

beforeEach(async () => {
  for (const q of await queuedSubmits()) await clearSubmit(q.attempt_id);
  jest.useFakeTimers({ now: T0 });
  wallShift = 0;
  slept = 0;
  jest.spyOn(performance, 'now').mockImplementation(() => 1_000 + real() - slept);
  jest.spyOn(Math, 'random').mockReturnValue(0);
  submit.mockReset();
  submit.mockResolvedValue(attempt('submitted'));
  start.mockReset();
  start.mockImplementation(() => Promise.resolve(answer()));
  jest.mocked(router.replace).mockReset();
});
afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

const first = SAMPLE_QUESTIONS[0]!.question_id;
const second = SAMPLE_QUESTIONS[1]!.question_id;

it('reproduces D-21: a wall clock set 15 minutes forward does not end the exam', async () => {
  const { result } = await renderHook(() => useExamPlayer(started(), null), { wrapper });
  await pass(2 * MIN);
  moveWallClock(15 * MIN);
  await pass(1_000);
  // The server was asked, and it says 18 minutes are left (2 minutes and a second passed).
  expect(start).toHaveBeenCalledWith(SAMPLE_IDS.assessment, {
    resumeOnly: true,
    timeoutMs: 8_000,
  });
  expect(result.current.phase).toBe('running');
  expect(result.current.leftMs).toBeGreaterThan(17.9 * MIN);
  expect(result.current.leftMs).toBeLessThanOrEqual(18 * MIN);
  await pass(10 * MIN);
  expect(submit).not.toHaveBeenCalled();
  expect(result.current.leftMs).toBeGreaterThan(6.9 * MIN);
  // At the real deadline it hands itself in, once.
  await pass(8 * MIN - 2_000);
  expect(submit).not.toHaveBeenCalled();
  await pass(2_000);
  expect(submit).toHaveBeenCalledTimes(1);
});

it('a wall clock moved forward past the deadline: the server is asked before handing in', async () => {
  let reply: (value: StartAttemptResponse) => void = () => undefined;
  start.mockImplementationOnce(() => new Promise((resolve) => (reply = resolve)));
  const { result } = await renderHook(() => useExamPlayer(started(), null), { wrapper });
  await pass(MIN);
  moveWallClock(30 * MIN);
  await pass(500);
  // The countdown shows zero, but nothing is handed in while the server is asked.
  expect(result.current.leftMs).toBeLessThanOrEqual(0);
  expect(result.current.phase).toBe('running');
  await act(async () => result.current.onSelect('a'));
  await act(async () => reply(answer()));
  await pass(500);
  expect(result.current.phase).toBe('running');
  expect(result.current.leftMs).toBeGreaterThan(18.9 * MIN);
  expect(submit).not.toHaveBeenCalled();
  expect(result.current.state.answers[first]).toEqual({ choice: 'a' });
});

it('without the server, a clock that looks past the deadline hands in with every answer', async () => {
  let fail: (error: unknown) => void = () => undefined;
  start.mockImplementation(() => new Promise((_, reject) => (fail = reject)));
  const { result } = await renderHook(() => useExamPlayer(started(), null), { wrapper });
  await act(async () => result.current.onSelect('b'));
  await pass(MIN);
  moveWallClock(30 * MIN);
  await pass(500);
  // An answer given while the server is being asked is handed in too.
  await act(async () => result.current.next());
  await act(async () => result.current.onSelect('c'));
  await act(async () => fail(new AppError('network', 'offline')));
  await pass(10);
  expect(result.current.phase).toBe('timeUp');
  await pass(1_000);
  expect(submit).toHaveBeenCalledTimes(1);
  expect(submit.mock.calls[0]![1]).toEqual([
    { question_id: first, answer: { choice: 'b' } },
    { question_id: second, answer: { choice: 'c' } },
  ]);
});

it('a wall clock set back changes nothing: the exam ends at the real deadline', async () => {
  const { result } = await renderHook(() => useExamPlayer(started(), null), { wrapper });
  await pass(5 * MIN);
  moveWallClock(-60 * MIN);
  await pass(1_000);
  expect(result.current.leftMs).toBeLessThanOrEqual(15 * MIN - 1_000);
  expect(result.current.leftMs).toBeGreaterThan(14.9 * MIN);
  await pass(15 * MIN - 2_000);
  expect(submit).not.toHaveBeenCalled();
  await pass(2_000);
  expect(result.current.phase).not.toBe('running');
  await pass(1_000);
  expect(submit).toHaveBeenCalledTimes(1);
});

it('back from the background after the phone slept: the server time counts, not the stopped clock', async () => {
  const { result } = await renderHook(() => useExamPlayer(started(), null), { wrapper });
  await pass(2 * MIN);
  const asked = start.mock.calls.length;
  // Asleep for 5 minutes: the monotonic clock stopped, the wall clock and the server ran on.
  await backAndForth(() => sleep(5 * MIN));
  expect(start.mock.calls.length).toBe(asked + 1);
  expect(result.current.leftMs).toBeGreaterThan(12.9 * MIN);
  expect(result.current.leftMs).toBeLessThanOrEqual(13 * MIN);
  expect(result.current.phase).toBe('running');
});

it('back after the deadline passed in the background: hands in at once with the answers', async () => {
  const { result } = await renderHook(() => useExamPlayer(started(), null), { wrapper });
  await act(async () => result.current.onSelect('d'));
  await pass(2 * MIN);
  // Asleep for 25 minutes, and the wall clock was also set back an hour meanwhile.
  await backAndForth(() => {
    sleep(25 * MIN);
    moveWallClock(-60 * MIN);
  });
  await pass(1_000);
  expect(submit).toHaveBeenCalledTimes(1);
  expect(submit.mock.calls[0]![1]).toEqual([{ question_id: first, answer: { choice: 'd' } }]);
});

it('the kid presses Submit while the clocks disagree: it is sent at once, never held back', async () => {
  start.mockImplementation(() => new Promise(() => undefined));
  const { result } = await renderHook(() => useExamPlayer(started(), null), { wrapper });
  await act(async () => result.current.onSelect('a'));
  moveWallClock(40 * MIN);
  await pass(500);
  await act(async () => result.current.send());
  await pass(10);
  expect(submit).toHaveBeenCalledTimes(1);
  expect(submit.mock.calls[0]![1]).toEqual([{ question_id: first, answer: { choice: 'a' } }]);
  expect(router.replace).toHaveBeenCalledWith(`/kid/results/${SAMPLE_IDS.attempt}`);
});

it('an attempt the server already closed is handed in (the server keeps its result)', async () => {
  start.mockRejectedValue(new AppError('conflict'));
  const { result } = await renderHook(() => useExamPlayer(started(), null), { wrapper });
  moveWallClock(40 * MIN);
  await pass(1_000);
  expect(result.current.phase).not.toBe('running');
  await pass(1_000);
  expect(submit).toHaveBeenCalledTimes(1);
});
