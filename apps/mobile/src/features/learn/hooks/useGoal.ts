import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useCurrentUserId } from '@/features/auth';
import { learnKeys } from '../api/keys';
import { fetchWeeklyGoal, saveWeeklyGoal } from '../api/plan';
import { finishedAt, goalState, type GoalState } from '../model/goal';
import type { Outline } from '../model/outline';

export function useWeeklyGoal() {
  const kidId = useCurrentUserId() ?? '';
  return useQuery({
    queryKey: learnKeys.goal(kidId),
    queryFn: () => fetchWeeklyGoal(kidId),
    enabled: kidId !== '',
    staleTime: 5 * 60_000,
  });
}

/** Where the week stands; null until the goal and the lessons are known. */
export function useGoalState(outline: Outline | undefined): GoalState | null {
  const { data: goal } = useWeeklyGoal();
  return useMemo(
    () => (outline && goal !== undefined ? goalState(finishedAt(outline), goal, new Date()) : null),
    [outline, goal],
  );
}

/** The choice shows at once and goes back on a failure. */
export function useSaveGoal() {
  const queryClient = useQueryClient();
  const key = learnKeys.goal(useCurrentUserId() ?? '');
  return useMutation({
    mutationFn: saveWeeklyGoal,
    onMutate: async (goal) => {
      await queryClient.cancelQueries({ queryKey: key });
      const before = queryClient.getQueryData<number>(key);
      queryClient.setQueryData(key, goal);
      return { before };
    },
    onError: (_error, _goal, context) => queryClient.setQueryData(key, context?.before),
    onSettled: () => queryClient.invalidateQueries({ queryKey: key }),
  });
}
