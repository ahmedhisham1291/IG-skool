import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { usePlayback, usePlaybackAhead } from '../hooks/usePlayback';

const mockFetchPlayback = jest.fn(async (_id: string) => ({
  stream_url: 'https://stream.example',
}));
jest.mock('../api/video', () => ({ fetchPlayback: (id: string) => mockFetchPlayback(id) }));
jest.mock('@/features/auth', () => ({ useCurrentUserId: () => 'kid-under-test' }));

it('has the token at hand when the player asks, from one call (docs/adr/0151)', async () => {
  const client = new QueryClient();
  const wrapper = ({ children }: { children: ReactNode }) => (
    <QueryClientProvider client={client}>{children}</QueryClientProvider>
  );
  const { result, rerender, unmount } = await renderHook(
    ({ lessonLoaded }: { lessonLoaded: boolean }) => {
      usePlaybackAhead('a lesson', true);
      return usePlayback('a lesson', lessonLoaded);
    },
    { wrapper, initialProps: { lessonLoaded: false } },
  );
  await act(async () => undefined);
  expect(mockFetchPlayback).toHaveBeenCalledTimes(1);
  await rerender({ lessonLoaded: true });
  expect(result.current.data).toBeDefined();
  expect(mockFetchPlayback).toHaveBeenCalledTimes(1);
  await unmount();
  client.clear();
});
