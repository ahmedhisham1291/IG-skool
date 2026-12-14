import { QueryClient, QueryClientProvider, useQuery } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { useRefreshOnFocus } from '../refreshOnFocus';

let mockFocusEffect: (() => void) | null = null;
jest.mock('expo-router', () => {
  const { useEffect } = jest.requireActual<typeof import('react')>('react');
  return {
    // Runs the effect at mount, like a screen that opens focused; the test calls it again.
    useFocusEffect: (effect: () => void) => {
      mockFocusEffect = effect;
      useEffect(effect, [effect]);
    },
  };
});

describe('useRefreshOnFocus', () => {
  it('refetches stale queries when a screen that stayed mounted is focused again', async () => {
    const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const kids = jest.fn(async () => ['a kid']);
    const start = jest.fn(async () => 'one attempt');
    await renderHook(
      () => {
        useRefreshOnFocus();
        useQuery({ queryKey: ['kids'], queryFn: kids, staleTime: 0 });
        useQuery({
          queryKey: ['start'],
          queryFn: start,
          staleTime: Infinity,
          refetchOnWindowFocus: false,
        });
      },
      { wrapper },
    );
    await act(async () => undefined);
    expect(kids).toHaveBeenCalledTimes(1);

    await act(async () => mockFocusEffect?.());
    expect(kids).toHaveBeenCalledTimes(2);
    expect(start).toHaveBeenCalledTimes(1);
    client.clear();
  });
});
