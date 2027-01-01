// The sign-in code is counted from its arrival, not by the phone's own date and time: a phone set
// 11 minutes ahead showed no code at all (D-33, docs/adr/0142).
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, fireEvent, render, screen } from '@testing-library/react-native';
import { Share } from 'react-native';
import { strings } from '@/strings';
import { fetchKidDevice, fetchKids, requestDeviceCode } from '../api/kids';
import { KidCodeRow } from '../components/KidCodeRow';
import { SAMPLE_KID_ID, sampleKids } from '../model/samples';
import { kidName } from '../model/summary';
import { DeviceCodeScreen } from '../screens/DeviceCodeScreen';

jest.mock('../api/kids', () => ({
  fetchKids: jest.fn(),
  requestDeviceCode: jest.fn(),
  fetchKidDevice: jest.fn(),
}));
jest.mock('expo-router', () => ({
  useRouter: () => ({
    push: jest.fn(),
    replace: jest.fn(),
    back: jest.fn(),
    canGoBack: () => true,
  }),
}));

const words = strings.family.device;
const name = kidName(sampleKids.find((kid) => kid.kid_id === SAMPLE_KID_ID)!);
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

beforeEach(() => {
  jest.useFakeTimers();
  jest.mocked(fetchKidDevice).mockReset().mockResolvedValue(null);
});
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
  expect(screen.getByText('10:00')).toBeTruthy();
  await wait(LIFE - 5_000);
  expect(screen.getByText('4820 7153')).toBeTruthy();
  await wait(6_000);
  expect(screen.queryByText('4820 7153')).toBeNull();
  expect(screen.getByText(words.expired(name))).toBeTruthy();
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

const signedInAt = (ms: number) => ({ startedAt: new Date(ms).toISOString() });

it('tells the parent when the child signs in, and stops the countdown', async () => {
  // A phone that was signed in before the code does not count.
  jest.mocked(fetchKidDevice).mockResolvedValue(signedInAt(Date.now() - MINUTE));
  await askFor(0);
  await wait(2 * MINUTE);
  expect(screen.getByText(words.waiting(name))).toBeTruthy();
  jest.mocked(fetchKidDevice).mockResolvedValue(signedInAt(Date.now()));
  await wait(5_000);
  expect(screen.getByText(words.signedIn(name))).toBeTruthy();
  expect(screen.queryByText('4820 7153')).toBeNull();
  expect(screen.queryByText(words.waiting(name))).toBeNull();
  expect(screen.queryByText(words.share)).toBeNull();
  expect(screen.getByText(words.done)).toBeTruthy();
  const asked = jest.mocked(fetchKidDevice).mock.calls.length;
  // Signing that phone out later does not bring the code back.
  jest.mocked(fetchKidDevice).mockResolvedValue(null);
  await wait(10 * MINUTE);
  expect(screen.getByText(words.signedIn(name))).toBeTruthy();
  expect(jest.mocked(fetchKidDevice).mock.calls.length).toBe(asked);
});

it('stops asking once the time is up, and a new code starts the ten minutes again', async () => {
  await askFor(0);
  await wait(LIFE + 20_000);
  expect(screen.getByText(words.expired(name))).toBeTruthy();
  const asked = jest.mocked(fetchKidDevice).mock.calls.length;
  await wait(MINUTE);
  expect(jest.mocked(fetchKidDevice).mock.calls.length).toBe(asked);
  await fireEvent.press(screen.getByText(words.again));
  await wait(10);
  expect(screen.getByText('10:00')).toBeTruthy();
  expect(screen.queryByText(words.expired(name))).toBeNull();
  await wait(5_000);
  expect(jest.mocked(fetchKidDevice).mock.calls.length).toBeGreaterThan(asked);
});

it("counts down on the child's page too, after the code screen is left", async () => {
  await askFor(0);
  await wait(MINUTE);
  await screen.rerender(
    <QueryClientProvider client={client}>
      <KidCodeRow kidId={SAMPLE_KID_ID} name={name} onOpen={jest.fn()} />
    </QueryClientProvider>,
  );
  await wait(10);
  expect(screen.getByText('9:00')).toBeTruthy();
  jest.mocked(fetchKidDevice).mockResolvedValue(signedInAt(Date.now()));
  await wait(5_000);
  expect(screen.getByText(words.signedIn(name))).toBeTruthy();
});
