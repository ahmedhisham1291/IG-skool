import type { AnswerInput } from '@ig-skool/shared';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCurrentUserId } from '@/features/auth';
import { practiceKeys } from '../api/keys';
import { drawPlacement, fetchPlacement, markPlacement } from '../api/placement';

/** The chapters of the latest placement test; off, nothing is asked of the server. */
export function usePlacement(enabled = true) {
  const kidId = useCurrentUserId() ?? '';
  return useQuery({
    queryKey: practiceKeys.placement(kidId),
    queryFn: fetchPlacement,
    enabled: enabled && kidId !== '',
  });
}

function usePlacementChanged() {
  const queryClient = useQueryClient();
  const kidId = useCurrentUserId() ?? '';
  return () => queryClient.invalidateQueries({ queryKey: practiceKeys.placement(kidId) });
}

/** Begins a test of a book, or goes on with the open one (null). */
export function useOpenPlacement() {
  const changed = usePlacementChanged();
  return useMutation({
    mutationFn: (book: string | null) => drawPlacement(book),
    onSuccess: () => void changed(),
  });
}

export function useMarkPlacement() {
  const changed = usePlacementChanged();
  return useMutation({
    mutationFn: (v: { questionId: string; answer: AnswerInput }) =>
      markPlacement(v.questionId, v.answer),
    onSuccess: () => void changed(),
  });
}
