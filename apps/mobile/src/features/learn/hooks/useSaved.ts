import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useCurrentUserId } from '@/features/auth';
import { learnKeys } from '../api/keys';
import { fetchSaved, setSaved } from '../api/saved';
import type { Outline } from '../model/outline';
import { savedHits, withSaved } from '../model/saved';

/** The ids of the signed-in kid's saved lessons. */
export function useSavedIds() {
  const kidId = useCurrentUserId() ?? '';
  return useQuery({
    queryKey: learnKeys.saved(kidId),
    queryFn: fetchSaved,
    enabled: kidId !== '',
    staleTime: 5 * 60_000,
  });
}

/** The saved lessons of this outline, the newest first; none until both are known. */
export function useSavedLessons(outline: Outline | undefined) {
  const { data } = useSavedIds();
  return useMemo(() => savedHits(outline, data ?? []), [outline, data]);
}

/** Saves a lesson or takes it off the list. The bookmark changes at once and back on a failure. */
export function useSaveLesson(lessonId: string) {
  const queryClient = useQueryClient();
  const kidId = useCurrentUserId() ?? '';
  const key = learnKeys.saved(kidId);
  return useMutation({
    mutationFn: (on: boolean) => setSaved(kidId, lessonId, on),
    onMutate: async (on) => {
      await queryClient.cancelQueries({ queryKey: key });
      const before = queryClient.getQueryData<string[]>(key);
      if (before) queryClient.setQueryData(key, withSaved(before, lessonId, on));
      return { before };
    },
    onError: (_error, _on, context) => {
      if (context?.before) queryClient.setQueryData(key, context.before);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  });
}
