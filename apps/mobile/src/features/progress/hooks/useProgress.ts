import { useInfiniteQuery } from '@tanstack/react-query';
import { useCurrentUserId } from '@/features/auth';
import { fetchAttemptHistory, fetchExamReports, HISTORY_PAGE } from '../api/history';
import { progressKeys } from '../api/keys';
import { nextCursor } from '../model/summary';

/** The attempt history of the signed-in kid, or of `kid` for a parent or teacher. */
export function useAttemptHistory(kid?: string) {
  const me = useCurrentUserId();
  const kidId = kid ?? me ?? '';
  return useInfiniteQuery({
    queryKey: progressKeys.history(kidId),
    queryFn: ({ pageParam }) => fetchAttemptHistory(kidId, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => nextCursor(last, HISTORY_PAGE),
    enabled: kidId !== '',
  });
}

/** The finished exams of the signed-in kid, or of `kid` for a parent. */
export function useExamReports(kid?: string) {
  const me = useCurrentUserId();
  const kidId = kid ?? me ?? '';
  return useInfiniteQuery({
    queryKey: progressKeys.reports(kidId),
    queryFn: ({ pageParam }) => fetchExamReports(kidId, pageParam),
    initialPageParam: undefined as string | undefined,
    getNextPageParam: (last) => nextCursor(last, HISTORY_PAGE),
    enabled: kidId !== '',
  });
}
