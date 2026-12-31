import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { strings } from '@/strings';
import { fetchStudyDays } from '../api/studyDays';
import { KidStreakRow, StreakCell } from '../components/Streak';
import { dayKey, streakState, type StreakState } from '../model/streak';
import { nextReward } from '../components/StreakRewards';
import { openGift } from '../model/gift';
import { rewardSamples, streakSamples } from '../model/samples';
import { StreakScreen, StreakView } from '../screens/StreakScreen';

jest.mock('../api/studyDays', () => ({ fetchStudyDays: jest.fn() }));
jest.mock('@/features/auth', () => ({ useCurrentUserId: () => 'kid-1' }));
jest.mock('@/lib/refreshOnFocus', () => ({ useRefreshOnFocus: () => undefined }));
const mockPush = jest.fn();
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: mockPush, canGoBack: () => false, replace: jest.fn() }),
}));

const words = strings.rewards.streak;
// Wednesday 30 December 2026; its week began on Sunday 27 December.
const now = new Date(2026, 11, 30, 18, 0);
const december = (...days: number[]) => days.map((d) => dayKey(new Date(2026, 11, d)));

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

describe('the streak', () => {
  it('counts the days in a row, and today never ends it', () => {
    expect(streakState(december(27, 28, 29), now)).toMatchObject({ days: 3, studiedToday: false });
    expect(streakState(december(27, 28, 29, 30), now)).toMatchObject({
      days: 4,
      studiedToday: true,
    });
  });

  it('lets two days of a week be rest days, and no more', () => {
    // Sunday and Monday missed: Tuesday goes on from Saturday.
    const kept = streakState(december(25, 26, 29), now);
    expect(kept).toMatchObject({ days: 3, restLeft: 0 });
    expect(kept.week).toEqual(['rest', 'rest', 'studied', 'today', 'ahead', 'ahead', 'ahead']);
    // Sunday, Monday and Tuesday missed: it is over.
    expect(streakState(december(25, 26), now)).toMatchObject({ days: 0, best: 2, restLeft: 2 });
    // Two at the end of one week and two at the start of the next are four rest days.
    expect(streakState(december(24, 29), now).days).toBe(2);
  });

  it('takes no rest day from before the first day', () => {
    expect(streakState(december(29), now)).toMatchObject({ days: 1, restLeft: 2 });
  });

  it('keeps the longest one, and goes across a new year', () => {
    expect(streakState(december(1, 2, 3, 4, 5, 29), now)).toMatchObject({ days: 1, best: 5 });
    const newYear = new Date(2027, 0, 2);
    expect(streakState([...december(31), '2027-01-01'], newYear).days).toBe(2);
  });

  it('is nought with nothing studied', () => {
    expect(streakState([], now)).toMatchObject({ days: 0, best: 0, restLeft: 2 });
  });
});

describe('on the screens', () => {
  const today = dayKey(new Date());

  it('leads from the home to the streak', async () => {
    jest.mocked(fetchStudyDays).mockResolvedValue([today]);
    await render(<StreakCell />, { wrapper });
    await fireEvent.press(await screen.findByTestId('streak-cell'));
    expect(screen.getByLabelText(`${words.days(1)}. ${words.doneToday}`)).toBeTruthy();
    expect(mockPush).toHaveBeenCalledWith('/kid/streak');
  });

  it('shows the week and the rule', async () => {
    jest.mocked(fetchStudyDays).mockResolvedValue([today]);
    await render(<StreakScreen />, { wrapper });
    expect(await screen.findByText(words.restLeft(2))).toBeTruthy();
    expect(screen.getByText(words.rules[0]!)).toBeTruthy();
  });

  it('names the next reward and marks the ones a best streak has reached', async () => {
    const back = (n: number) => dayKey(new Date(Date.now() - n * 24 * 3600 * 1000));
    jest.mocked(fetchStudyDays).mockResolvedValue([0, 1, 2, 3].map(back));
    await render(<StreakScreen />, { wrapper });
    expect(await screen.findByText(words.nextReward(3, 50))).toBeTruthy();
    expect(screen.getByLabelText(words.spoken(words.names[3], 3, 20, true))).toBeTruthy();
    expect(screen.getByLabelText(words.spoken(words.names[7], 7, 50, false))).toBeTruthy();
    expect(nextReward(100)).toBeNull();
  });

  it('shows what is left to the gift of the parent, and keeps a reached one', async () => {
    const view = (state: StreakState, sample: 'onTheWay' | 'reached') => (
      <StreakView
        state={{ status: 'ready', data: state }}
        gift={openGift(rewardSamples[sample], 'streak')}
        onRetry={jest.fn()}
        onBack={jest.fn()}
      />
    );
    const shown = await render(view(streakSamples.running, 'onTheWay'));
    expect(screen.getByText(words.gift(18, 'A football'))).toBeTruthy();
    await shown.rerender(view(streakSamples.none, 'reached'));
    expect(screen.getByText(strings.rewards.points.reached('A football'))).toBeTruthy();
  });

  it('shows a parent nothing before there is a streak', async () => {
    jest.mocked(fetchStudyDays).mockResolvedValue([]);
    await render(<KidStreakRow kidId="kid-2" />, { wrapper });
    expect(screen.queryByTestId('kid-streak')).toBeNull();
  });
});
