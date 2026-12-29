// The push token follows the host and the sign-out, whatever the `notifications` switch says: a
// token is released when the host stops and before every sign-out, and nothing is registered
// before the switches have been read (docs/adr/0082).
import { render, waitFor } from '@testing-library/react-native';
import type { FeatureName } from '@ig-skool/shared';
import { logger } from '@/lib/logger';
import { runBeforeSignOut } from '@/lib/signOutTasks';
import { PushHost } from '../screens/PushHost';

const TOKEN = 'one phone push token';
const switches = { read: false, on: true };
const mockCalls: string[] = [];
const mockSystem = { asked: 0, listener: null as ((system: unknown) => void) | null };
/** A session is kept on the phone until the sign-out ends it. */
const mockSession = { live: true };

jest.mock('@/lib/featureSwitches', () => ({
  // The default (on) until read, as the real hook answers.
  useFeature: (_name: FeatureName) => (switches.read ? switches.on : true),
  useFeatureConfirmed: (_name: FeatureName) => switches.read && switches.on,
}));
jest.mock('../api/device', () => ({
  pushDevice: {
    platform: 'ios',
    // As on an iPhone: asking the system for its token tells the listener, each time.
    getToken: async (system?: unknown) => {
      if (!system) mockSystem.asked += 1;
      if (!system && mockSystem.asked < 20) mockSystem.listener?.({ type: 'ios', data: 'x' });
      return TOKEN;
    },
    onTokenChange: (listener: (system: unknown) => void) => {
      mockSystem.listener = listener;
      return () => (mockSystem.listener = null);
    },
  },
}));
jest.mock('../api/inbox', () => ({
  registerToken: async (token: string) => {
    mockCalls.push(`register ${token}`);
  },
  hasKeptSession: async () => mockSession.live,
  unregisterToken: async (token: string) => {
    if (!mockSession.live) throw new Error('no session');
    mockCalls.push(`unregister ${token}`);
  },
}));
jest.mock('../hooks/useInbox', () => ({ useUnreadCount: () => ({ data: undefined }) }));
jest.mock('../hooks/usePushPermission', () => ({
  usePushPermission: () => ({ data: 'granted' }),
  useRequestPermission: () => ({ mutate: jest.fn(), isPending: false }),
}));
jest.mock('../hooks/usePushOffer', () => ({
  usePushOffer: () => ({ reason: null, dismiss: jest.fn(), close: jest.fn() }),
}));
jest.mock('../hooks/usePushOpen', () => ({ usePushOpen: jest.fn() }));
jest.mock('../components/PushOfferSheet', () => ({ PushOfferSheet: () => null }));
jest.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({ invalidateQueries: jest.fn() }),
}));

const flush = () => new Promise((resolve) => setTimeout(resolve, 0));

beforeEach(async () => {
  mockSession.live = true;
  await runBeforeSignOut();
  mockCalls.length = 0;
  mockSystem.asked = 0;
  switches.read = false;
  switches.on = true;
});

describe('the push token', () => {
  it('registers nothing before the switches have been read', async () => {
    await render(<PushHost role="parent" />);
    await flush();
    expect(mockCalls).toEqual([]);
  });

  it('asks the system once and registers once, although asking calls the listener', async () => {
    switches.read = true;
    await render(<PushHost role="parent" />);
    await waitFor(() => expect(mockCalls).toEqual([`register ${TOKEN}`]));
    for (let i = 0; i < 5; i++) await flush();
    expect(mockCalls).toEqual([`register ${TOKEN}`]);
    expect(mockSystem.asked).toBe(1);
  });

  it('is released when the switch goes off, so the next person registers it again', async () => {
    switches.read = true;
    const view = await render(<PushHost role="parent" />);
    await waitFor(() => expect(mockCalls).toEqual([`register ${TOKEN}`]));
    switches.on = false;
    await view.rerender(<PushHost role="parent" />);
    await runBeforeSignOut();
    switches.on = true;
    await view.rerender(<PushHost role="kid" />);
    await waitFor(() =>
      // Off: removed with the host. Sign-out: removed again, as at every sign-out.
      expect(mockCalls).toEqual([
        `register ${TOKEN}`,
        `unregister ${TOKEN}`,
        `unregister ${TOKEN}`,
        `register ${TOKEN}`,
      ]),
    );
  });

  it('is released at sign-out while the host runs', async () => {
    switches.read = true;
    await render(<PushHost role="parent" />);
    await waitFor(() => expect(mockCalls).toEqual([`register ${TOKEN}`]));
    await runBeforeSignOut();
    expect(mockCalls).toEqual([`register ${TOKEN}`, `unregister ${TOKEN}`]);
  });

  it('is released when the host unmounts while signed in', async () => {
    switches.read = true;
    const view = await render(<PushHost role="parent" />);
    await waitFor(() => expect(mockCalls).toEqual([`register ${TOKEN}`]));
    await view.unmount();
    await waitFor(() => expect(mockCalls).toEqual([`register ${TOKEN}`, `unregister ${TOKEN}`]));
  });

  it('asks nothing, and logs nothing, when the host unmounts after a sign-out', async () => {
    const errors = jest.spyOn(logger, 'error').mockImplementation(() => undefined);
    switches.read = true;
    const view = await render(<PushHost role="parent" />);
    await waitFor(() => expect(mockCalls).toEqual([`register ${TOKEN}`]));
    await runBeforeSignOut();
    mockSession.live = false;
    await view.unmount();
    await flush();
    expect(mockCalls).toEqual([`register ${TOKEN}`, `unregister ${TOKEN}`]);
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });
});
