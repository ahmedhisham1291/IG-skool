import { QueryClientProvider, useQuery } from '@tanstack/react-query';
import { act, renderHook } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { makeQueryClient } from '../queryClient';

/** The latest AppState listener: the one the query client's focus follows. */
function appStateListener(): (state: AppStateStatus) => void {
  const calls = jest.mocked(AppState.addEventListener).mock.calls;
  const last = calls.filter(([event]) => event === 'change').at(-1);
  if (!last) throw new Error('nothing follows AppState');
  return last[1];
}

describe('the query client and the app state', () => {
  it('refetches stale active queries when the app returns, but not the exam start', async () => {
    const client = makeQueryClient();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );
    const kids = jest.fn(async () => ['a kid']);
    const start = jest.fn(async () => ({ attempt: 'one attempt' }));
    await renderHook(
      () => {
        useQuery({ queryKey: ['family', 'kids'], queryFn: kids, staleTime: 0 });
        // The options of useStartAttempt (assessments): a refetch would open a new attempt.
        useQuery({
          queryKey: ['assessments', 'start', 'exam'],
          queryFn: start,
          staleTime: Infinity,
          gcTime: 0,
          retry: false,
          refetchOnMount: 'always',
          refetchOnReconnect: false,
          refetchOnWindowFocus: false,
        });
      },
      { wrapper },
    );
    await act(async () => undefined);
    expect(kids).toHaveBeenCalledTimes(1);
    expect(start).toHaveBeenCalledTimes(1);

    const listener = appStateListener();
    await act(async () => listener('background'));
    await act(async () => listener('active'));
    expect(kids).toHaveBeenCalledTimes(2);
    expect(start).toHaveBeenCalledTimes(1);
    client.clear();
  });
});
