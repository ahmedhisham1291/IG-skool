import { QueryClient } from '@tanstack/react-query';
import { isAppError } from '@ig-skool/shared';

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

export const queryClient = makeQueryClient();
