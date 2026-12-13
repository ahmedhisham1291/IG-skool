// TanStack Query hooks over the attempts API.
import { useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query';
import type { AnswerInput } from '@ig-skool/shared';
import { resultsChanged } from '@/lib/resultsChanged';
import { answerQuestion, getAttemptReview, startAttempt, submitAttempt } from '../api/attempts';
import { fetchExamIntro } from '../api/examIntro';
import { assessmentKeys } from '../api/keys';
import { loadSavedExam } from '../api/savedExam';
import { deviceTime, syncClock, type ServerClock } from '../model/clock';
import { introAction, type IntroAction } from '../model/intro';
import type { ExamIntro, StartAttemptResponse, SubmittedAnswerInput } from '../model/types';

/** An attempt as start-attempt returned it, with the server clock synced on arrival. */
export interface StartedAttempt extends StartAttemptResponse {
  clock: ServerClock;
}

/**
 * Starts or resumes an attempt. start-attempt is safe to repeat, but each call to an exam whose
 * attempt has closed opens a new one, so the answer is never refetched by itself.
 */
export function useStartAttempt(assessmentId: string, enabled = true) {
  return useQuery({
    queryKey: assessmentKeys.start(assessmentId),
    queryFn: async (): Promise<StartedAttempt> => {
      const answer = await startAttempt(assessmentId);
      return { ...answer, clock: syncClock(answer.server_now, deviceTime()) };
    },
    enabled,
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
    refetchOnMount: 'always',
    refetchOnReconnect: false,
    refetchOnWindowFocus: false,
  });
}

/** Refreshes this feature's queries and every feature that shows the kid's results. */
function refreshAfterSubmit(queryClient: QueryClient): Promise<unknown> {
  return Promise.all([
    queryClient.invalidateQueries({ queryKey: assessmentKeys.all }),
    resultsChanged(queryClient),
  ]);
}

export function useAnswerQuestion(attemptId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (v: { questionId: string; answer: AnswerInput }) => {
      if (!attemptId) throw new Error('no attempt');
      return answerQuestion(attemptId, v.questionId, v.answer);
    },
    // The last quiz answer closes the attempt on the server. Not awaited: the feedback shows at once.
    onSuccess: (r) => {
      if (r.attempt.status !== 'in_progress') void refreshAfterSubmit(queryClient);
    },
  });
}

export function useSubmitAttempt() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (v: { attemptId: string; answers?: SubmittedAnswerInput[] }) =>
      submitAttempt(v.attemptId, v.answers),
    onSuccess: () => refreshAfterSubmit(queryClient),
  });
}

export function useAttemptReview(attemptId: string) {
  return useQuery({
    queryKey: assessmentKeys.review(attemptId),
    queryFn: () => getAttemptReview(attemptId),
    staleTime: 5 * 60_000,
  });
}

/** The exam start screen, and what its button does as of the moment it was read. */
export function useExamIntro(assessmentId: string) {
  return useQuery({
    queryKey: assessmentKeys.examIntro(assessmentId),
    queryFn: async (): Promise<{ intro: ExamIntro; action: IntroAction }> => {
      const intro = await fetchExamIntro(assessmentId);
      return { intro, action: introAction(intro, Date.now()) };
    },
    refetchOnMount: 'always',
  });
}

/** Answers of an exam attempt kept on the phone, read once before the exam shows. */
export function useSavedExam(attemptId: string | undefined) {
  return useQuery({
    queryKey: assessmentKeys.saved(attemptId ?? ''),
    queryFn: async () => (attemptId ? await loadSavedExam(attemptId) : null),
    enabled: attemptId !== undefined,
    staleTime: Infinity,
    gcTime: 0,
  });
}
