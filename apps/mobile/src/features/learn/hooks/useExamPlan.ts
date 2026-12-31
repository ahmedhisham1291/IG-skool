import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useCurrentUserId } from '@/features/auth';
import { learnKeys } from '../api/keys';
import { fetchExam, saveExam } from '../api/plan';
import { examPlan, type ExamDate } from '../model/examPlan';
import type { Outline } from '../model/outline';

/** The school exam of the signed-in kid, or of `kid` for a parent. */
export function useExam(kid?: string) {
  const me = useCurrentUserId();
  const kidId = kid ?? me ?? '';
  return useQuery({
    queryKey: learnKeys.exam(kidId),
    queryFn: () => fetchExam(kidId),
    enabled: kidId !== '',
    staleTime: 5 * 60_000,
  });
}

/** Undefined until the exam and the lessons are known; null with no exam ahead. */
export function useExamPlan(outline: Outline | undefined) {
  const { data: exam } = useExam();
  return useMemo(
    () => (outline && exam !== undefined ? examPlan(outline, exam, new Date()) : undefined),
    [outline, exam],
  );
}

export function useSaveExam() {
  const queryClient = useQueryClient();
  const key = learnKeys.exam(useCurrentUserId() ?? '');
  return useMutation({
    mutationFn: (exam: ExamDate | null) => saveExam(exam),
    onSuccess: (_done, exam) => queryClient.setQueryData(key, exam),
  });
}
