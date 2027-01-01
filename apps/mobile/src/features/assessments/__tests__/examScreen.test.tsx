// The exam screen resumes an attempt on its own only from an intro read after it opened, and
// always with resume_only, so it never opens a new attempt the kid did not start (docs/adr/0054).
import { AppError } from '@ig-skool/shared';
import { focusManager, QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { AppState } from 'react-native';
import { followAppState } from '@/lib/queryClient';
import { strings } from '@/strings';
import { startAttempt } from '../api/attempts';
import { fetchExamIntro } from '../api/examIntro';
import { forgetSavedExam, loadSavedExam } from '../api/savedExam';
import { assessmentKeys } from '../api/keys';
import type { ExamIntro } from '../model/types';
import { ExamScreen } from '../screens/ExamScreen';
import { SAMPLE_QUESTIONS } from '../screens/samples';

jest.mock('../api/attempts', () => ({
  startAttempt: jest.fn(),
  submitAttempt: jest.fn(),
  answerQuestion: jest.fn(),
  getAttemptReview: jest.fn(),
}));
jest.mock('../api/examIntro', () => ({ fetchExamIntro: jest.fn() }));
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true },
  useIsFocused: () => true,
}));

const ID = '80000000-0000-4000-8000-000000000001';
const OPEN = '80000000-0000-4000-8000-0000000000a1';
const words = strings.assessments.exam;
const start = jest.mocked(startAttempt);
const fetchIntro = jest.mocked(fetchExamIntro);

function intro(open: boolean, used = 1): ExamIntro {
  return {
    assessmentId: ID,
    title: 'Fractions exam',
    timeLimitS: 1200,
    maxAttempts: 2,
    grades: [],
    attemptsUsed: used,
    openAttempt: open
      ? { id: OPEN, deadlineAt: new Date(Date.now() + 5 * 60_000).toISOString() }
      : null,
    lastClosedAttemptId: null,
  };
}

let client = new QueryClient();

function setup() {
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  // What an earlier visit left in the cache: an open attempt with time left, as of then.
  client.setQueryData(assessmentKeys.examIntro(ID), { intro: intro(true), action: 'resume' });
  function wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
  }
  return wrapper;
}

async function flush() {
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
}

beforeEach(() => {
  start.mockReset();
  fetchIntro.mockReset();
});
afterEach(() => {
  client.clear();
});

it('does not resume from a cached intro, only from the one read after opening', async () => {
  let answer: (v: ExamIntro) => void = () => undefined;
  fetchIntro.mockReturnValueOnce(new Promise((r) => (answer = r)));
  start.mockReturnValue(new Promise(() => undefined));
  await render(<ExamScreen assessmentId={ID} />, { wrapper: setup() });
  await flush();
  expect(start).not.toHaveBeenCalled();
  await act(async () => answer(intro(true)));
  await flush();
  expect(start).toHaveBeenCalledTimes(1);
  expect(start).toHaveBeenCalledWith(ID, { resumeOnly: true });
});

it('shows the start screen, not an error, when the server has nothing to resume', async () => {
  fetchIntro.mockResolvedValueOnce(intro(true)).mockResolvedValueOnce(intro(false));
  start.mockRejectedValueOnce(new AppError('conflict'));
  await render(<ExamScreen assessmentId={ID} />, { wrapper: setup() });
  await flush();
  await flush();
  expect(start).toHaveBeenCalledWith(ID, { resumeOnly: true });
  expect(fetchIntro).toHaveBeenCalledTimes(2);
  expect(await screen.findByTestId('exam-intro')).toBeTruthy();
  expect(screen.getByText(words.start)).toBeTruthy();
  expect(start).toHaveBeenCalledTimes(1);
});

it('starts a new attempt only when the kid presses Start', async () => {
  fetchIntro.mockResolvedValueOnce(intro(false));
  start.mockReturnValue(new Promise(() => undefined));
  await render(<ExamScreen assessmentId={ID} />, { wrapper: setup() });
  await flush();
  expect(start).not.toHaveBeenCalled();
  await act(async () => fireEvent.press(screen.getByText(words.start)));
  await flush();
  expect(start).toHaveBeenCalledWith(ID, { resumeOnly: false });
});

describe('a phone clock that is an hour ahead (docs/adr/0142)', () => {
  afterEach(() => jest.mocked(Date.now).mockRestore());

  /** The last of two attempts is open with 40 minutes left; the phone believes it is over. */
  function lastAttemptOpen(): ExamIntro {
    const now = Date.now();
    jest.spyOn(Date, 'now').mockImplementation(() => now + 60 * 60_000);
    const deadlineAt = new Date(now + 40 * 60_000).toISOString();
    return { ...intro(true, 2), openAttempt: { id: OPEN, deadlineAt } };
  }

  it('still asks the server for the open last attempt', async () => {
    fetchIntro.mockResolvedValue(lastAttemptOpen());
    start.mockReturnValue(new Promise(() => undefined));
    await render(<ExamScreen assessmentId={ID} />, { wrapper: setup() });
    await flush();
    expect(start.mock.calls).toEqual([[ID, { resumeOnly: true }]]);
    expect(screen.queryByText(words.noneLeft)).toBeNull();
  });

  it('says no attempts are left once the server has closed it, with the way to its result', async () => {
    fetchIntro
      .mockResolvedValueOnce(lastAttemptOpen())
      .mockResolvedValue({ ...intro(false, 2), lastClosedAttemptId: OPEN });
    start.mockRejectedValue(new AppError('conflict'));
    await render(<ExamScreen assessmentId={ID} />, { wrapper: setup() });
    await flush();
    await flush();
    expect(start.mock.calls).toEqual([[ID, { resumeOnly: true }]]);
    expect(screen.getByText(words.noneLeft)).toBeTruthy();
    expect(screen.getByText(words.seeResults)).toBeTruthy();
  });
});

describe('a running exam when the app comes back', () => {
  const ATTEMPT = '80000000-0000-4000-8000-0000000000b2';

  function opened() {
    const now = new Date().toISOString();
    return {
      attempt: {
        id: ATTEMPT,
        assessment_id: ID,
        kind: 'exam' as const,
        title: 'Fractions exam',
        status: 'in_progress' as const,
        started_at: now,
        deadline_at: new Date(Date.now() + 20 * 60_000).toISOString(),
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
    };
  }

  /** The app goes to the background and returns, as the AppState listener reports it. */
  async function backAndForth() {
    followAppState();
    const listener = jest
      .mocked(AppState.addEventListener)
      .mock.calls.filter(([event]) => event === 'change')
      .at(-1)?.[1];
    await act(async () => listener?.('background'));
    await act(async () => listener?.('active'));
    await flush();
  }

  afterEach(() => {
    focusManager.setFocused(undefined);
    void forgetSavedExam(ATTEMPT);
  });

  it('keeps the exam on screen when the intro refresh fails, and never writes older answers', async () => {
    fetchIntro.mockResolvedValueOnce(intro(false, 0));
    start.mockResolvedValue(opened());
    await render(<ExamScreen assessmentId={ID} />, { wrapper: setup() });
    await flush();
    await act(async () => fireEvent.press(screen.getByText(words.start)));
    await flush();
    expect(await screen.findByTestId('exam')).toBeTruthy();
    await act(async () => fireEvent.press(screen.getAllByRole('radio')[1]!));
    await flush();
    const first = SAMPLE_QUESTIONS[0]!.question_id;
    expect((await loadSavedExam(ATTEMPT))?.answers[first]).toEqual({ choice: 'b' });

    // The intro is now stale: the phone was locked a while, and the network is weak.
    await act(async () => {
      await client.invalidateQueries({
        queryKey: assessmentKeys.examIntro(ID),
        refetchType: 'none',
      });
    });
    fetchIntro.mockRejectedValue(new AppError('network', 'offline'));
    await backAndForth();
    expect(screen.queryByTestId('player-error')).toBeNull();
    expect(screen.getByTestId('exam')).toBeTruthy();

    // The network is back: whatever refreshes, the answers typed stay saved.
    fetchIntro.mockResolvedValue(intro(true));
    await backAndForth();
    expect(screen.getByTestId('exam')).toBeTruthy();
    expect((await loadSavedExam(ATTEMPT))?.answers[first]).toEqual({ choice: 'b' });
    expect(start).toHaveBeenCalledTimes(1);
  });
});
