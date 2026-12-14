// The exam screen resumes an attempt on its own only from an intro read after it opened, and
// always with resume_only, so it never opens a new attempt the kid did not start (docs/adr/0054).
import { AppError } from '@ig-skool/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { strings } from '@/strings';
import { startAttempt } from '../api/attempts';
import { fetchExamIntro } from '../api/examIntro';
import { assessmentKeys } from '../api/keys';
import type { ExamIntro } from '../model/types';
import { ExamScreen } from '../screens/ExamScreen';

jest.mock('../api/attempts', () => ({
  startAttempt: jest.fn(),
  submitAttempt: jest.fn(),
  answerQuestion: jest.fn(),
  getAttemptReview: jest.fn(),
}));
jest.mock('../api/examIntro', () => ({ fetchExamIntro: jest.fn() }));
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true },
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
