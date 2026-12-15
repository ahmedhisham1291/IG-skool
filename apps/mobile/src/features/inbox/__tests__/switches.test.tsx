// The `notifications` and `weekly_email` feature switches: a feature that is off shows no entry
// point (the Inbox tab, the push offer, the push and weekly email rows of the settings).
import { render, renderHook, screen } from '@testing-library/react-native';
import type { FeatureName } from '@ig-skool/shared';
import { strings } from '@/strings';
import { NotificationSettingsSection } from '../screens/NotificationSettingsSection';
import { PushHost, useInboxTabOptions } from '../screens/PushHost';

const switches: Record<string, boolean> = {};
jest.mock('@/lib/featureSwitches', () => ({
  useFeature: (name: FeatureName) => switches[name] ?? true,
  useFeatureConfirmed: (name: FeatureName) => switches[name] ?? true,
}));

const unreadEnabled: boolean[] = [];
jest.mock('../hooks/useInbox', () => ({
  usePrefs: () => ({
    status: 'success',
    data: { push: true, weekly_email: true },
    isPending: false,
    isError: false,
    isFetching: false,
    error: null,
    refetch: jest.fn(),
  }),
  useSetPrefs: () => ({ mutate: jest.fn(), error: null }),
  useUnreadCount: (enabled: boolean) => {
    unreadEnabled.push(enabled);
    return { data: enabled ? 3 : undefined };
  },
}));
jest.mock('../hooks/usePushPermission', () => ({
  usePushPermission: () => ({ data: 'granted' }),
  useRequestPermission: () => ({ mutate: jest.fn(), isPending: false }),
}));
jest.mock('../hooks/usePushOffer', () => ({
  usePushOffer: () => ({
    reason: { kind: 'kid_added', name: 'Nour' },
    dismiss: jest.fn(),
    close: jest.fn(),
  }),
}));
jest.mock('../hooks/usePushOpen', () => ({ usePushOpen: jest.fn() }));
jest.mock('../hooks/usePushToken', () => ({ usePushToken: jest.fn() }));
jest.mock('@tanstack/react-query', () => ({
  useQueryClient: () => ({ invalidateQueries: jest.fn() }),
}));

const words = strings.inbox.prefs;

beforeEach(() => {
  for (const key of Object.keys(switches)) delete switches[key];
  unreadEnabled.length = 0;
});

describe('the notifications switch', () => {
  it('shows the Inbox tab with its count while on', async () => {
    const { result } = await renderHook(() => useInboxTabOptions());
    expect(result.current).not.toHaveProperty('href');
    expect(result.current).toMatchObject({ tabBarBadge: strings.inbox.tabBadge(3) });
  });

  it('hides the Inbox tab and does not read the count while off', async () => {
    switches.notifications = false;
    const { result } = await renderHook(() => useInboxTabOptions());
    expect(result.current).toEqual({ href: null });
    expect(unreadEnabled).not.toContain(true);
  });

  it('offers push while on and shows nothing while off', async () => {
    await render(<PushHost role="parent" />);
    expect(screen.getByText(/Nour/)).toBeTruthy();
    switches.notifications = false;
    await render(<PushHost role="parent" />);
    expect(screen.toJSON()).toBeNull();
  });

  it('hides the push row of the settings while off', async () => {
    switches.notifications = false;
    await render(<NotificationSettingsSection role="parent" />);
    expect(screen.queryByRole('switch', { name: words.push })).toBeNull();
    expect(screen.getByRole('switch', { name: words.weeklyEmail })).toBeTruthy();
  });

  it('hides the whole section of a kid while off', async () => {
    switches.notifications = false;
    await render(<NotificationSettingsSection role="kid" />);
    expect(screen.toJSON()).toBeNull();
  });
});

describe('the weekly_email switch', () => {
  it('shows a parent the weekly email while on', async () => {
    await render(<NotificationSettingsSection role="parent" />);
    expect(screen.getByRole('switch', { name: words.push })).toBeTruthy();
    expect(screen.getByRole('switch', { name: words.weeklyEmail })).toBeTruthy();
  });

  it('hides the weekly email toggle while off and keeps push', async () => {
    switches.weekly_email = false;
    await render(<NotificationSettingsSection role="parent" />);
    expect(screen.queryByRole('switch', { name: words.weeklyEmail })).toBeNull();
    expect(screen.getByRole('switch', { name: words.push })).toBeTruthy();
  });

  it('hides the section when both are off', async () => {
    switches.notifications = false;
    switches.weekly_email = false;
    await render(<NotificationSettingsSection role="parent" />);
    expect(screen.toJSON()).toBeNull();
  });
});
