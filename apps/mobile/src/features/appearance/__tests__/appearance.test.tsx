import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Appearance, AppState } from 'react-native';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { reloadAsync } from 'expo-updates';
import type { ReactNode } from 'react';
import { keepAppearance, readAppearance, themeOf } from '@/lib/appearance';
import { strings } from '@/strings';
import { useFollowPhone } from '../hooks/useFollowPhone';
import { AppearanceSection } from '../components/AppearanceSection';

let mockPath = '/kid';
jest.mock('expo-router', () => ({ usePathname: () => mockPath }));
let mockKept: string | null = null;
let mockFull = false;
jest.mock('expo-updates', () => ({ reloadAsync: jest.fn(() => Promise.resolve()) }));
jest.mock('expo-file-system', () => ({
  Paths: { document: '/doc' },
  File: class {
    get exists() {
      return mockKept !== null;
    }
    textSync() {
      return mockKept;
    }
    create() {
      if (mockFull) throw new Error('no room');
      mockKept = '';
    }
    writeSync(text: string) {
      mockKept = text;
    }
  },
}));

function wrapper({ children }: { children: ReactNode }) {
  return <QueryClientProvider client={new QueryClient()}>{children}</QueryClientProvider>;
}
const words = strings.appearance;

beforeEach(() => {
  mockKept = null;
  mockFull = false;
  jest.clearAllMocks();
});

it('is light until the person chooses, and for anything it cannot read', () => {
  expect(readAppearance()).toBe('light');
  keepAppearance('dark');
  expect(readAppearance()).toBe('dark');
  mockKept = 'something else';
  expect(readAppearance()).toBe('light');
});

it('keeps the choice, then starts the app again', async () => {
  await render(<AppearanceSection />, { wrapper });
  await fireEvent.press(screen.getByRole('tab', { name: words.dark }));
  await waitFor(() => expect(reloadAsync).toHaveBeenCalledTimes(1));
  expect(mockKept).toBe('dark');
});

it('says so and does not start again when the phone cannot keep it', async () => {
  mockFull = true;
  await render(<AppearanceSection />, { wrapper });
  await fireEvent.press(screen.getByRole('tab', { name: words.dark }));
  expect(await screen.findByText(words.failed)).toBeTruthy();
  expect(reloadAsync).not.toHaveBeenCalled();
  expect(screen.getByRole('tab', { name: words.light })).toBeSelected();
});

const phone = (scheme: 'light' | 'dark') =>
  jest.spyOn(Appearance, 'getColorScheme').mockReturnValue(scheme);

it('follows the phone with System, and does not start again for the same look', async () => {
  phone('dark');
  expect([themeOf('system'), themeOf('light')]).toEqual(['dark', 'light']);
  phone('light');
  await render(<AppearanceSection />, { wrapper });
  await fireEvent.press(screen.getByRole('tab', { name: words.system }));
  await waitFor(() => expect(mockKept).toBe('system'));
  expect(reloadAsync).not.toHaveBeenCalled();
});

describe('when the phone changes its look', () => {
  function Follower() {
    useFollowPhone();
    return null;
  }
  const settle = () => act(() => jest.advanceTimersByTime(1000));
  beforeEach(() => {
    jest.useFakeTimers();
    AppState.currentState = 'active';
    phone('dark');
  });
  afterEach(() => jest.useRealTimers());

  it.each([
    ['system', '/kid', 1],
    ['system', '/parent/settings', 1],
    // Never in the middle of an exam or a form, and never against the person's own choice.
    ['system', '/kid/exam/e1', 0],
    ['system', '/parent/kids/new', 0],
    ['light', '/kid', 0],
  ])('with %s on %s it starts again %i times', async (kept, path, times) => {
    mockKept = kept;
    mockPath = path;
    await render(<Follower />);
    await settle();
    expect(reloadAsync).toHaveBeenCalledTimes(times);
  });
});
