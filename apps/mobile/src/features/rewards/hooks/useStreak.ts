import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useCurrentUserId } from '@/features/auth';
import { rewardKeys } from '../api/keys';
import { fetchStudyDays } from '../api/studyDays';
import { streakState } from '../model/streak';

/** The daily streak of the signed-in kid, or of `kid` for a parent. */
export function useStreak(kid?: string) {
  const me = useCurrentUserId();
  const kidId = kid ?? me ?? '';
  const query = useQuery({
    queryKey: rewardKeys.days(kidId),
    queryFn: () => fetchStudyDays(kidId),
    enabled: kidId !== '',
  });
  const { data } = query;
  const streak = useMemo(() => (data ? streakState(data, new Date()) : undefined), [data]);
  return { ...query, data: streak };
}
