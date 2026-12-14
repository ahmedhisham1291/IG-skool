import { focusManager, QueryClient } from '@tanstack/react-query';
import { isAppError } from '@ig-skool/shared';
import { AppState, Platform } from 'react-native';

const NO_RETRY = new Set([
  'unauthenticated',
  'forbidden',
  'weak_session',
  'not_found',
  'bad_request',
]);

/** One query client for the app. Failures that a retry cannot fix are not retried. */
export function makeQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000,
        retry: (count, error) => !(isAppError(error) && NO_RETRY.has(error.code)) && count < 2,
      },
      mutations: { retry: false },
    },
  });
}

/**
 * On a phone, TanStack Query's focus is the app being in front. When the app returns, stale
 * queries on screen refetch and failed ones retry; a query that must not repeat (an exam start)
 * opts out with `refetchOnWindowFocus: false` and `staleTime: Infinity`. There is no network
 * listener: the app has no package that reports the connection, so the online state stays on.
 */
export function followAppState(): void {
  if (Platform.OS === 'web') return;
  focusManager.setEventListener((setFocused) => {
    const sub = AppState.addEventListener('change', (state) => setFocused(state === 'active'));
    return () => sub.remove();
  });
}

followAppState();

export const queryClient = makeQueryClient();
