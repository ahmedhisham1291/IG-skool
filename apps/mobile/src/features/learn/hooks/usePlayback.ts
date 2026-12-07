// Signed playback tokens for one lesson, renewed before they expire: on a timer while the app is
// open, and at once when the app comes back after the timer would have fired.
import { isAppError } from '@ig-skool/shared';
import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useCurrentUserId } from '@/features/auth';
import { learnKeys } from '../api/keys';
import { fetchPlayback } from '../api/video';
import { needsRefresh, refreshDelayMs } from '../model/playback';

/** Answers a retry cannot change: no access, no ready video, Mux not set up. */
const FINAL = new Set(['forbidden', 'conflict', 'not_configured', 'not_found', 'weak_session']);

export function usePlayback(lessonId: string, enabled: boolean) {
  const kidId = useCurrentUserId() ?? '';
  const query = useQuery({
    queryKey: learnKeys.playback(kidId, lessonId),
    queryFn: () => fetchPlayback(lessonId),
    enabled: enabled && kidId !== '',
    staleTime: Infinity,
    gcTime: 0,
    retry: (count, error) => !(isAppError(error) && FINAL.has(error.code)) && count < 2,
    refetchInterval: (q) => {
      const data = q.state.data;
      return data ? Math.max(1000, refreshDelayMs(data.expires_at, Date.now())) : false;
    },
  });

  const { data, refetch } = query;
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && data && needsRefresh(data.expires_at, Date.now())) {
        void refetch();
      }
    });
    return () => sub.remove();
  }, [data, refetch]);

  return query;
}
