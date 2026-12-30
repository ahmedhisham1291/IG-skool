// Server state of the learn screens: the outline and one lesson, both under the kid's id.
import { queryOptions, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { useCurrentUserId } from '@/features/auth';
import { useSessionStore } from '@/lib/session';
import { readKeptOutline } from '../api/keptOutline';
import { learnKeys } from '../api/keys';
import { fetchLesson } from '../api/lesson';
import { fetchOutline, outlineFrom } from '../api/outline';

/**
 * A kid's own outline begins with the list kept on this phone (docs/adr/0153). It counts as old, so
 * the fresh one is asked for at once and takes its place; without a connection it stays.
 */
function outlineQuery(kidId: string, own: boolean) {
  return queryOptions({
    queryKey: learnKeys.outline(kidId),
    queryFn: () => fetchOutline(kidId, own),
    enabled: kidId !== '',
    initialData: () => {
      const kept = own && kidId !== '' ? readKeptOutline(kidId) : null;
      return kept ? outlineFrom(kept.answer, kept.open) : undefined;
    },
    initialDataUpdatedAt: 0,
  });
}

/** The outline of the signed-in kid, or of `kid` for a parent or teacher. */
export function useOutline(kid?: string) {
  const me = useCurrentUserId();
  const kidId = kid ?? me ?? '';
  return useQuery(outlineQuery(kidId, kidId === me));
}

/** Asks for a kid's outline as soon as the app has read the session, beside the session's checks. */
export function useOutlineAhead(): void {
  const queryClient = useQueryClient();
  const kidId = useSessionStore((s) => (s.session?.kid ? s.session.userId : null));
  useEffect(() => {
    if (kidId) void queryClient.prefetchQuery(outlineQuery(kidId, true));
  }, [kidId, queryClient]);
}

export function useLesson(lessonId: string) {
  const kidId = useCurrentUserId() ?? '';
  return useQuery({
    queryKey: learnKeys.lesson(kidId, lessonId),
    queryFn: () => fetchLesson(kidId, lessonId),
    enabled: kidId !== '' && lessonId !== '',
  });
}
