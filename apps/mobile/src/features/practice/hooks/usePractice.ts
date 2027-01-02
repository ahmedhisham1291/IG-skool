import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AnswerInput } from '@ig-skool/shared';
import { useCurrentUserId } from '@/features/auth';
import { practiceKeys } from '../api/keys';
import { drawRound, fetchMistakeChapters, fetchMistakes, markPractice } from '../api/practice';

/** The open mistakes by lesson: the signed-in kid's, or those of `kid` for a parent. */
export function useMistakes(kid?: string) {
  const me = useCurrentUserId();
  const kidId = kid ?? me ?? '';
  return useQuery({
    queryKey: practiceKeys.mistakes(kidId),
    queryFn: () => fetchMistakes(kidId),
    enabled: kidId !== '',
  });
}

/** The open mistakes by chapter: the signed-in kid's, or those of `kid` for a parent. */
export function useMistakeChapters(kid?: string) {
  const me = useCurrentUserId();
  const kidId = kid ?? me ?? '';
  return useQuery({
    queryKey: practiceKeys.chapters(kidId),
    queryFn: () => fetchMistakeChapters(kidId),
    enabled: kidId !== '',
  });
}

/** A round is drawn once and stays as it is until the kid asks for another. */
export function usePracticeRound(sectionId: string | null) {
  const kidId = useCurrentUserId() ?? '';
  return useQuery({
    queryKey: practiceKeys.round(kidId, sectionId ?? 'all'),
    queryFn: () => drawRound(sectionId),
    enabled: kidId !== '',
    staleTime: Infinity,
    gcTime: 0,
    refetchOnMount: 'always',
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });
}

export function useMarkPractice() {
  const queryClient = useQueryClient();
  const kidId = useCurrentUserId() ?? '';
  return useMutation({
    mutationFn: (v: { questionId: string; answer: AnswerInput }) =>
      markPractice(v.questionId, v.answer),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: practiceKeys.mistakes(kidId) });
      void queryClient.invalidateQueries({ queryKey: practiceKeys.chapters(kidId) });
    },
  });
}
