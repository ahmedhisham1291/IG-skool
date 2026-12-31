import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { strings } from '@/strings';
import { fetchRewards, giveGift, removeGift, saveGift } from '../api/rewards';
import { GiftRow } from '../components/GiftRow';
import { giftLine } from '../components/PointsRow';
import { fewestPoints, giftProgress, readGift } from '../model/gift';
import { rewardSamples } from '../model/samples';
import { PointsScreen } from '../screens/PointsScreen';

jest.mock('../api/rewards', () => ({
  fetchRewards: jest.fn(),
  saveGift: jest.fn(() => Promise.resolve()),
  removeGift: jest.fn(() => Promise.resolve()),
  giveGift: jest.fn(() => Promise.resolve()),
}));
jest.mock('@/features/auth', () => ({ useCurrentUserId: () => 'kid-1' }));
jest.mock('@/lib/refreshOnFocus', () => ({ useRefreshOnFocus: () => undefined }));
jest.mock('expo-router', () => ({
  useRouter: () => ({ push: jest.fn(), canGoBack: () => false, replace: jest.fn() }),
}));

const words = strings.rewards.gift;

function wrapper({ children }: { children: ReactNode }) {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false, gcTime: Infinity }, mutations: { gcTime: 0 } },
  });
  return <QueryClientProvider client={client}>{children}</QueryClientProvider>;
}

async function openSheet(rewards: keyof typeof rewardSamples) {
  jest.mocked(fetchRewards).mockResolvedValue(rewardSamples[rewards]);
  await render(<GiftRow kidId="kid-2" name="Omar" />, { wrapper });
  await fireEvent.press(await screen.findByTestId('gift-row'));
}

describe('what a parent types', () => {
  it('is a gift only with a name and more points than the child has', () => {
    expect(readGift(' 100 EGP ', '500', 340)).toEqual({ title: '100 EGP', points: 500 });
    for (const [title, points] of [
      ['', '500'],
      ['Football', '340'],
      ['Football', '20001'],
      ['Football', '4.5'],
      ['Football', ''],
    ] as const)
      expect(readGift(title, points, 340)).toBeNull();
    expect([fewestPoints(0), fewestPoints(340)]).toEqual([50, 341]);
  });
});

it('says how far the gift is', () => {
  expect(giftLine(rewardSamples.onTheWay)).toBe(strings.rewards.points.toGo(160, '100 EGP'));
  expect(giftLine(rewardSamples.reached)).toBe(strings.rewards.points.reached('100 EGP'));
  expect(giftLine(rewardSamples.noGift)).toBeNull();
  expect([giftProgress(340, 500), giftProgress(900, 500), giftProgress(-5, 500)]).toEqual([
    0.68, 1, 0,
  ]);
});

describe('the parent', () => {
  it('promises a gift, and is told what is missing first', async () => {
    await openSheet('noGift');
    await fireEvent.press(screen.getByText(words.save));
    expect(screen.getByText(words.titleMissing)).toBeTruthy();
    expect(saveGift).not.toHaveBeenCalled();
    await fireEvent.changeText(screen.getByLabelText(words.titleLabel), 'Football');
    await fireEvent.changeText(screen.getByLabelText(words.pointsLabel), '60');
    await fireEvent.press(screen.getByText(words.save));
    expect(screen.getByText(words.pointsWrong(81))).toBeTruthy();
    await fireEvent.changeText(screen.getByLabelText(words.pointsLabel), '400');
    await fireEvent.press(screen.getByText(words.save));
    await waitFor(() =>
      expect(saveGift).toHaveBeenCalledWith('kid-2', { title: 'Football', points: 400 }),
    );
  });

  it('takes a gift back before it is reached', async () => {
    await openSheet('onTheWay');
    await fireEvent.press(screen.getByText(words.remove));
    await waitFor(() => expect(removeGift).toHaveBeenCalledWith('kid-2'));
  });

  it('only gives a gift that is reached', async () => {
    await openSheet('reached');
    expect(screen.queryByText(words.save)).toBeNull();
    await fireEvent.press(screen.getByText(words.given));
    await waitFor(() => expect(giveGift).toHaveBeenCalledWith('kid-2'));
  });
});

it('shows a kid the points, how to earn them and the gifts so far', async () => {
  jest.mocked(fetchRewards).mockResolvedValue(rewardSamples.onTheWay);
  await render(<PointsScreen />, { wrapper });
  expect(await screen.findByText('340')).toBeTruthy();
  expect(screen.getByText('A trip to the cinema')).toBeTruthy();
  expect(screen.getByText(strings.rewards.points.limits)).toBeTruthy();
});
