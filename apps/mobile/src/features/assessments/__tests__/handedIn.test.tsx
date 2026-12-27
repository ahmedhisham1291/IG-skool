// D-37: a kid may finish an exam whose chapter was taken back meanwhile (docs/adr/0137), but its
// review follows the chapter. Right after the hand-in that is said as it is, never as an error.
import { AppError } from '@ig-skool/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { strings } from '@/strings';
import { getAttemptReview, submitAttempt } from '../api/attempts';
import { deliverSubmit } from '../api/deliverSubmit';
import { ResultsScreen } from '../screens/ResultsScreen';

jest.mock('../api/attempts', () => ({ submitAttempt: jest.fn(), getAttemptReview: jest.fn() }));
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true },
}));

const words = strings.assessments.handedIn;
const once = { baseMs: 1, capMs: 1, maxTries: 1 };
const id = (n: number) => `80000000-0000-4000-8000-00000000000${n}`;
const entry = (n: number) => ({ v: 1 as const, attempt_id: id(n), answers: [], queued_at: 'now' });

let client = new QueryClient();

async function results(n: number) {
  client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  await render(
    <QueryClientProvider client={client}>
      <ResultsScreen attemptId={id(n)} />
    </QueryClientProvider>,
  );
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
}

beforeEach(() => {
  jest.mocked(getAttemptReview).mockReset().mockRejectedValue(new AppError('not_found'));
  jest.mocked(submitAttempt).mockReset();
});
afterEach(() => client.clear());

it('says that the answers are handed in, with a way back', async () => {
  jest.mocked(submitAttempt).mockResolvedValue({ id: id(1) } as never);
  await deliverSubmit(entry(1), once);
  await results(1);
  expect(screen.getByText(words.title)).toBeTruthy();
  expect(screen.getByText(words.body)).toBeTruthy();
  expect(screen.queryByText(strings.errors.not_found)).toBeNull();
  await fireEvent.press(screen.getByRole('button', { name: words.done }));
  expect(router.back).toHaveBeenCalled();
});

it('stays an error for an attempt this phone has not just handed in', async () => {
  await results(2);
  expect(screen.getByText(strings.errors.not_found)).toBeTruthy();
  // Closed on the server before: whether these answers arrived is not known.
  jest.mocked(submitAttempt).mockRejectedValue(new AppError('conflict'));
  await deliverSubmit(entry(3), once);
  await results(3);
  expect(screen.queryByText(words.title)).toBeNull();
});

it('stays an error, with Retry, for any other failure after a hand-in', async () => {
  jest.mocked(submitAttempt).mockResolvedValue({ id: id(4) } as never);
  await deliverSubmit(entry(4), once);
  jest.mocked(getAttemptReview).mockRejectedValue(new AppError('network'));
  await results(4);
  expect(screen.getByRole('button', { name: strings.kit.errorState.retry })).toBeTruthy();
});
