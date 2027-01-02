// The labs of a kid: what the server keeps, and what was done since in this app.
import type { LabProgress } from '@ig-skool/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { resultsChanged } from '@/lib/resultsChanged';
import { useCurrentUserId } from '@/lib/session';
import { labKeys } from '../api/keys';
import { fetchKidLabs, fetchQuizLab, saveLab } from '../api/labs';
import { labState, type LabState } from '../model/state';
import { useLabProgress } from './useLabProgress';

/** The labs begun: the signed-in kid's, or those of `kid` for a parent. */
export function useKidLabs(kid?: string) {
  const me = useCurrentUserId();
  const kidId = kid ?? me ?? '';
  return useQuery({
    queryKey: labKeys.kid(kidId),
    queryFn: () => fetchKidLabs(kidId),
    enabled: kidId !== '',
  });
}

/** How far the signed-in kid is in a lab; null before the first question is done. */
export function useLabState(slug: string): LabState | null {
  const { data } = useKidLabs();
  const live = useLabProgress(slug);
  return labState(
    data?.find((row) => row.lab_slug === slug),
    live,
  );
}

/** Keeps what was done. A failed save costs nothing here: the next question sends everything again. */
export function useSaveLab(slug: string) {
  const queryClient = useQueryClient();
  const kidId = useCurrentUserId() ?? '';
  return useMutation({
    mutationFn: (progress: LabProgress) => saveLab(slug, progress),
    onSuccess: (_, progress) => {
      void queryClient.invalidateQueries({ queryKey: labKeys.kid(kidId) });
      // A finished lab pays points, which other pages show.
      if (progress.done === progress.total) void resultsChanged(queryClient);
    },
  });
}

/** The slug of the lab beside a quiz, for a page that knows only the quiz. */
export function useQuizLab(assessmentId: string) {
  return useQuery({
    queryKey: labKeys.ofQuiz(assessmentId),
    queryFn: () => fetchQuizLab(assessmentId),
  });
}
