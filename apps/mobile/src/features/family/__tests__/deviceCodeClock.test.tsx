// The sign-in code is counted from its arrival, not by the phone's own date and time: a phone set
// 11 minutes ahead showed no code at all (D-33, docs/adr/0142).
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Share } from 'react-native';
import { strings } from '@/strings';
import { fetchKids, requestDeviceCode } from '../api/kids';
import { SAMPLE_KID_ID, sampleKids } from '../model/samples';
import { DeviceCodeScreen } from '../screens/DeviceCodeScreen';

jest.mock('../api/kids', () => ({ fetchKids: jest.fn(), requestDeviceCode: jest.fn() }));
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    canGoBack: () => true,
  }),
}));

const words = strings.family.device;
const MINUTE = 60_000;
const LIFE = 10 * MINUTE;

const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });

const wait = (ms: number) =>
  act(async () => {
    await jest.advanceTimersByTimeAsync(ms);
  });

/** Asks for a code on a phone whose clock is `aheadMs` before or behind the server's. */
async function askFor(aheadMs: number, withLife = true) {
  jest.mocked(fetchKids).mockResolvedValue(sampleKids);
  jest.mocked(requestDeviceCode).mockImplementation(async () => ({
    code: '48207153',
    expires_at: new Date(Date.now() - aheadMs + LIFE).toISOString(),
    ...(withLife ? { expires_in_s: LIFE / 1000 } : {}),
  }));
  await render(
    <QueryClientProvider client={client}>
      <DeviceCodeScreen kidId={SAMPLE_KID_ID} />
    </QueryClientProvider>,
  );
  await wait(10);
  await fireEvent.press(screen.getByText(words.get));
  await wait(10);
}

beforeEach(() => jest.useFakeTimers());
afterEach(() => {
  client.clear();
  jest.useRealTimers();
});

it.each([
  ['11 minutes ahead', 11 * MINUTE],
  ['11 minutes behind', -11 * MINUTE],
  ['right', 0],
])('shows the code for its ten minutes on a clock that is %s', async (_, ahead) => {
  await askFor(ahead);
  expect(screen.getByText('4820 7153')).toBeTruthy();
  expect(screen.getByText(words.left('10:00'))).toBeTruthy();
  await wait(LIFE - 5_000);
  expect(screen.getByText('4820 7153')).toBeTruthy();
  await wait(6_000);
  expect(screen.queryByText('4820 7153')).toBeNull();
  expect(screen.getByText(words.expired)).toBeTruthy();
});

it('shares the eight digits and nothing else, so that a copy can be pasted', async () => {
  const share = jest
    .spyOn(Share, 'share')
    .mockResolvedValue({ action: 'sharedAction', activityType: undefined });
  await askFor(0);
  await fireEvent.press(screen.getByText(words.share));
  expect(share).toHaveBeenCalledWith({ message: '48207153' });
  share.mockRestore();
});

it('has let the code go when the app comes back after its time, its timers asleep', async () => {
  await askFor(11 * MINUTE);
  expect(screen.getByText('4820 7153')).toBeTruthy();
  // Asleep: no timer ran and the monotonic clock may have stopped; the date moved on.
  jest.setSystemTime(Date.now() + LIFE);
  await wait(1_000);
  expect(screen.queryByText('4820 7153')).toBeNull();
});

it('uses the time of the answer, as before, with a server that names no lifetime yet', async () => {
  await askFor(0, false);
  expect(screen.getByText('4820 7153')).toBeTruthy();
  await wait(LIFE);
  expect(screen.queryByText('4820 7153')).toBeNull();
});
