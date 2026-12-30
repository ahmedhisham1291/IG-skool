import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';
import { reloadAsync } from 'expo-updates';
import type { ReactNode } from 'react';
import { keepAppearance, readAppearance } from '@/lib/appearance';
import { strings } from '@/strings';
import { AppearanceSection } from '../components/AppearanceSection';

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
