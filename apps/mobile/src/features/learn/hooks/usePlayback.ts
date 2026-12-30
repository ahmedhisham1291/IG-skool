// Signed playback tokens for one lesson, renewed before they expire: on a timer while the app is
// open, and at once when the app comes back after the timer would have fired.
import { isAppError } from '@ig-skool/shared';
import { queryOptions, useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { AppState } from 'react-native';
import { useCurrentUserId } from '@/features/auth';
import { learnKeys } from '../api/keys';
import { fetchPlayback } from '../api/video';
import { needsRefresh, refreshDelayMs } from '../model/playback';

/** Answers a retry cannot change: no access, no ready video, Mux not set up. */
const FINAL = new Set(['forbidden', 'conflict', 'not_configured', 'not_found', 'weak_session']);

/**
 * True when the token query failed so that the video cannot play: no token yet, or the server
 * refused for good. A renewal that failed for a passing reason keeps the video on screen: the
 * token in hand still works for TOKEN_REFRESH_MARGIN_MS, and the timer asks again (adr 0055).
 */
export function playbackBlocked(query: { data: unknown; error: unknown }): boolean {
  if (!query.error) return false;
  return query.data === undefined || (isAppError(query.error) && FINAL.has(query.error.code));
}

function playbackQuery(kidId: string, lessonId: string, enabled: boolean) {
  return queryOptions({
    queryKey: learnKeys.playback(kidId, lessonId),
    queryFn: () => fetchPlayback(lessonId),
    enabled: enabled && kidId !== '',
    staleTime: Infinity,
    gcTime: 0,
    retry: (count, error) => !(isAppError(error) && FINAL.has(error.code)) && count < 2,
  });
}

/**
 * Asks for the lesson's token beside the lesson itself, so the player finds it there instead of
 * asking after the page has loaded (docs/adr/0151). The player's own `usePlayback` renews it.
 */
export function usePlaybackAhead(lessonId: string, enabled: boolean): void {
  const kidId = useCurrentUserId() ?? '';
  useQuery({ ...playbackQuery(kidId, lessonId, enabled), notifyOnChangeProps: [] });
}

export function usePlayback(lessonId: string, enabled: boolean) {
  const kidId = useCurrentUserId() ?? '';
  const query = useQuery({
    ...playbackQuery(kidId, lessonId, enabled),
    refetchInterval: ({ state }) =>
      state.data ? Math.max(1000, refreshDelayMs(state.dataUpdatedAt, Date.now())) : false,
  });

  const { dataUpdatedAt, refetch } = query;
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active' && dataUpdatedAt && needsRefresh(dataUpdatedAt, Date.now())) {
        void refetch();
      }
    });
    return () => sub.remove();
  }, [dataUpdatedAt, refetch]);

  return query;
}
