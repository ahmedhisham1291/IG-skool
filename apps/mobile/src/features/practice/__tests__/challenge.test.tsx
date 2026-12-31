import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ChallengeDrawn } from '@ig-skool/shared';
import type { ReactNode } from 'react';
import { assessmentSamples } from '@/features/assessments';
import { strings } from '@/strings';
import { drawChallenge, fetchChallenge, markChallenge } from '../api/challenge';
import { ChallengeRow } from '../components/ChallengeRow';
import { ChallengeScreen } from '../screens/ChallengeScreen';

const mockPush = jest.fn();
jest.mock('../api/challenge', () => ({
  drawChallenge: jest.fn(),
  fetchChallenge: jest.fn(),
  markChallenge: jest.fn(),
}));
jest.mock('expo-router', () => ({
  router: { canGoBack: () => true, back: jest.fn() },
  useRouter: () => ({ push: mockPush }),
}));
jest.mock('@/features/auth', () => ({ useCurrentUserId: () => 'kid-1' }));

const words = strings.challenge;
const { SAMPLE_QUESTIONS, SAMPLE_MARKED } = assessmentSamples;
const drawn: ChallengeDrawn = {
  total: 5,
  answered: 4,
  right: 3,
  questions: [
    {
      ...SAMPLE_QUESTIONS[0]!,
      lesson_id: '00000000-0000-4000-8000-0000000000c1',
      lesson_title: 'Circles',
      attempt_id: '00000000-0000-4000-8000-0000000000d1',
    },
  ],
};

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false }, mutations: { retry: false } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

it('goes on with what is left and counts the whole challenge', async () => {
  jest.mocked(drawChallenge).mockResolvedValue(drawn);
  jest
    .mocked(markChallenge)
    .mockResolvedValue({ result: { ...SAMPLE_MARKED[0]!, is_correct: true } });
  await render(<ChallengeScreen onOpenLesson={jest.fn()} />, { wrapper });
  await fireEvent.press(
    await screen.findByRole('radio', { name: strings.assessments.choice('B') }),
  );
  await fireEvent.press(screen.getByRole('button', { name: strings.assessments.quiz.check }));
  await fireEvent.press(await screen.findByRole('button', { name: strings.practice.finish }));
  expect(screen.getByText(words.result(4, 5))).toBeTruthy();
});

it('shows the result again when it is done, and says so when there is none yet', async () => {
  jest.mocked(drawChallenge).mockResolvedValue({ total: 5, answered: 5, right: 2, questions: [] });
  const { unmount } = await render(<ChallengeScreen onOpenLesson={jest.fn()} />, { wrapper });
  expect(await screen.findByText(words.result(2, 5))).toBeTruthy();
  await unmount();
  jest.mocked(drawChallenge).mockResolvedValue({ total: 0, answered: 0, right: 0, questions: [] });
  await render(<ChallengeScreen onOpenLesson={jest.fn()} />, { wrapper });
  expect(await screen.findByText(words.empty.title)).toBeTruthy();
});

it('has a line on the home only when there is a challenge', async () => {
  jest.mocked(fetchChallenge).mockResolvedValue({ total: 0, answered: 0, right: 0 });
  const { unmount } = await render(<ChallengeRow />, { wrapper });
  expect(screen.queryByTestId('challenge-row')).toBeNull();
  await unmount();
  jest.mocked(fetchChallenge).mockResolvedValue({ total: 5, answered: 0, right: 0 });
  await render(<ChallengeRow />, { wrapper });
  await fireEvent.press(await screen.findByTestId('challenge-row'));
  expect(screen.getByText(words.offer)).toBeTruthy();
  expect(mockPush).toHaveBeenCalledWith('/kid/challenge');
});
