// A failed background refresh never replaces a review already on screen (D-5b).
import { AppError } from '@ig-skool/shared';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, render, screen } from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { strings } from '@/strings';
import { getAttemptReview } from '../api/attempts';
import { assessmentKeys } from '../api/keys';
import { ResultsScreen } from '../screens/ResultsScreen';
import { ReviewScreen } from '../screens/ReviewScreen';
import { SAMPLE_REVIEW } from '../screens/samples';

jest.mock('../api/attempts', () => ({
  startAttempt: jest.fn(),
  submitAttempt: jest.fn(),
  answerQuestion: jest.fn(),
  getAttemptReview: jest.fn(),
}));
jest.mock('expo-router', () => ({
  router: { push: jest.fn(), replace: jest.fn(), back: jest.fn(), canGoBack: () => true },
  useIsFocused: () => true,
}));

const ATTEMPT = '00000000-0000-4000-8000-000000000100';
const review = jest.mocked(getAttemptReview);

function answer() {
  return {
    attempt: {
      id: ATTEMPT,
      assessment_id: '00000000-0000-4000-8000-000000000200',
      kind: 'exam' as const,
      title: 'Fractions exam',
      status: 'submitted' as const,
      started_at: '2026-12-07T10:00:00Z',
      deadline_at: '2026-12-07T10:20:00Z',
      submitted_at: '2026-12-07T10:12:22Z',
      score: 5,
      max_score: 6,
      percent: 83.33,
    },
    kid_id: ATTEMPT,
    solutions_open: true,
    attempts_left: 0,
    questions: SAMPLE_REVIEW,
  };
}

async function shownThenRefreshFails(ui: ReactElement) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  review.mockReset();
  review.mockResolvedValueOnce(answer()).mockRejectedValue(new AppError('network', 'offline'));
  await render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
  expect(await screen.findAllByText('Fractions exam')).not.toHaveLength(0);
  await act(async () => {
    await client.refetchQueries({ queryKey: assessmentKeys.review(ATTEMPT) });
  });
  // Let the query's batched notification reach the screen.
  await act(async () => {
    await new Promise((r) => setTimeout(r, 0));
  });
  expect(review).toHaveBeenCalledTimes(2);
  expect(screen.queryByText(strings.kit.errorState.offlineTitle)).toBeNull();
  expect(screen.getAllByText('Fractions exam')).not.toHaveLength(0);
  client.clear();
}

it('ResultsScreen keeps the results when a refresh fails', async () => {
  await shownThenRefreshFails(<ResultsScreen attemptId={ATTEMPT} />);
});

it('ReviewScreen keeps the review when a refresh fails', async () => {
  await shownThenRefreshFails(<ReviewScreen attemptId={ATTEMPT} />);
});
