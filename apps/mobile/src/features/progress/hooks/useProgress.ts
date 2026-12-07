import { useInfiniteQuery } from '@tanstack/react-query';
import { useCurrentUserId } from '@/features/auth';
import { fetchAttemptHistory, HISTORY_PAGE } from '../api/history';
import { progressKeys } from '../api/keys';
import { nextCursor } from '../model/summary';

/** The attempt history, a page at a time. */
export function useAttemptHistory() {
  const kidId = useCurrentUserId() ?? '';
  return useInfiniteQuery({
    queryKey: progressKeys.history(kidId),
    queryFn: ({ pageParam }) => fetchAttemptHistory(kidId, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => nextCursor(last, HISTORY_PAGE),
    enabled: kidId !== '',
  });
}
