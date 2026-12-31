import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { AnswerInput } from '@ig-skool/shared';
import { useCurrentUserId } from '@/features/auth';
import { drawChallenge, fetchChallenge, markChallenge } from '../api/challenge';
import { practiceKeys } from '../api/keys';

export function useChallenge() {
  const kidId = useCurrentUserId() ?? '';
  return useQuery({
    queryKey: practiceKeys.challenge(kidId),
    queryFn: fetchChallenge,
    enabled: kidId !== '',
  });
}

/** Read once when the screen opens: what is answered later stays on screen until it closes. */
export function useChallengeQuestions() {
  const kidId = useCurrentUserId() ?? '';
  return useQuery({
    queryKey: [...practiceKeys.round(kidId), 'challenge'],
    queryFn: drawChallenge,
    enabled: kidId !== '',
    staleTime: Infinity,
    gcTime: 0,
    refetchOnMount: 'always',
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });
}

export function useMarkChallenge() {
  const queryClient = useQueryClient();
  const kidId = useCurrentUserId() ?? '';
  return useMutation({
    mutationFn: (v: { questionId: string; answer: AnswerInput }) =>
      markChallenge(v.questionId, v.answer),
    onSuccess: () =>
      void queryClient.invalidateQueries({ queryKey: practiceKeys.challenge(kidId) }),
  });
}
