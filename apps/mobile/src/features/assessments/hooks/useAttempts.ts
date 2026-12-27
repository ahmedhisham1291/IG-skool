// TanStack Query hooks over the attempts API.
import { type QueryClient, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { isAppError, type AnswerInput } from '@ig-skool/shared';
import { resultsChanged } from '@/lib/resultsChanged';
import { backoffMs } from '@/lib/retry';
import { answerQuestion, getAttemptReview, startAttempt } from '../api/attempts';
import {
  deliverSubmit,
  wasHandedIn,
  type DeliverOptions,
  type Delivery,
} from '../api/deliverSubmit';
import { fetchExamIntro } from '../api/examIntro';
import { assessmentKeys } from '../api/keys';
import { loadSavedExam } from '../api/savedExam';
import { deviceTime, syncClock, type ServerClock } from '../model/clock';
import { introAction, type IntroAction } from '../model/intro';
import { ANSWER_RETRY, isRetryable, type QueuedSubmit } from '../model/submit';
import type { ExamIntro, StartAttemptResponse } from '../model/types';

/** An attempt as start-attempt returned it, with the server clock synced on arrival. */
export interface StartedAttempt extends StartAttemptResponse {
  clock: ServerClock;
}

export interface StartOptions {
  enabled?: boolean;
  /** Only resume the open attempt; the server never starts one (docs/adr/0054). */
  resumeOnly?: boolean;
}

/**
 * Starts or resumes an attempt. start-attempt is safe to repeat, but each call to an exam whose
 * attempt has closed opens a new one, so the answer is never refetched by itself, and a call the
 * kid did not ask for by pressing Start is sent with `resumeOnly`. Its `conflict` (nothing left to
 * resume) answers null once the exam intro has been read again, so the screen shows Start.
 */
export function useStartAttempt(
  assessmentId: string,
  { enabled = true, resumeOnly = false }: StartOptions = {},
) {
  const queryClient = useQueryClient();
  return useQuery({
    queryKey: assessmentKeys.start(assessmentId, resumeOnly ? 'resume' : 'start'),
    queryFn: async (): Promise<StartedAttempt | null> => {
      try {
        const answer = await startAttempt(assessmentId, { resumeOnly });
        return { ...answer, clock: syncClock(answer.server_now, deviceTime()) };
      } catch (error) {
        if (!resumeOnly || !isAppError(error) || error.code !== 'conflict') throw error;
        await queryClient.invalidateQueries({ queryKey: assessmentKeys.examIntro(assessmentId) });
        return null;
      }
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

/**
 * Refreshes this feature's queries and every feature that shows the kid's results. The start
 * query is left alone: refetching it would open a new exam attempt. Never waited for: it asks for
 * every list on screen, and an attempt the server has taken must not look unsent (review D-39).
 */
export function refreshAfterSubmit(queryClient: QueryClient): Promise<unknown> {
  return Promise.all([
    queryClient.invalidateQueries({
      queryKey: assessmentKeys.all,
      predicate: (q) => q.queryKey[1] !== 'start',
    }),
    resultsChanged(queryClient),
  ]);
}

/** A quiz answer; sending it again returns the same result, so a lost answer is tried again. */
export function useAnswerQuestion(attemptId: string | undefined) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (v: { questionId: string; answer: AnswerInput }) => {
      if (!attemptId) throw new Error('no attempt');
      return answerQuestion(attemptId, v.questionId, v.answer);
    },
    retry: (failures, error) => failures < ANSWER_RETRY.maxTries - 1 && isRetryable(error),
    retryDelay: (failures) => backoffMs(failures + 1, ANSWER_RETRY),
    // The last quiz answer closes the attempt on the server. Not awaited: the feedback shows at once.
    onSuccess: (r) => {
      if (r.attempt.status !== 'in_progress') void refreshAfterSubmit(queryClient);
    },
  });
}

/**
 * Sends a queued exam submission with retries, and refreshes what the assessments show once it is
 * in. The start query is left alone: refetching it would open a new attempt.
 */
export function useDeliverSubmit() {
  const queryClient = useQueryClient();
  return async (queued: QueuedSubmit, options: DeliverOptions): Promise<Delivery> => {
    const result = await deliverSubmit(queued, options);
    if (result.status === 'done') void refreshAfterSubmit(queryClient);
    return result;
  };
}

export function useAttemptReview(attemptId: string) {
  return useQuery({
    queryKey: assessmentKeys.review(attemptId),
    queryFn: () => getAttemptReview(attemptId),
    staleTime: 5 * 60_000,
  });
}

/**
 * Whether this phone has just handed the attempt in and only its result cannot be seen: a kid may
 * finish an exam whose chapter was taken back, but the review follows the chapter (docs/adr/0137).
 */
export function handedInUnseen(attemptId: string, error: unknown): boolean {
  return isAppError(error) && error.code === 'not_found' && wasHandedIn(attemptId);
}

/**
 * The exam start screen, and what its button does. A cached value shows first; only one with
 * `isFetchedAfterMount` may resume an attempt by itself (adr 0054).
 */
export function useExamIntro(assessmentId: string) {
  return useQuery({
    queryKey: assessmentKeys.examIntro(assessmentId),
    queryFn: async (): Promise<{ intro: ExamIntro; action: IntroAction }> => {
      const intro = await fetchExamIntro(assessmentId);
      return { intro, action: introAction(intro) };
    },
    refetchOnMount: 'always',
    // Read when the screen opens; while an exam runs on it, coming back to the app must not
    // read it again (docs/adr/0055).
    refetchOnWindowFocus: false,
  });
}

/**
 * Answers of an exam attempt kept on the phone, read once before the exam shows. The player keeps
 * this cache in step with every save, so a session mounted again restores the latest answers.
 */
export function useSavedExam(attemptId: string | undefined) {
  return useQuery({
    queryKey: assessmentKeys.saved(attemptId ?? ''),
    queryFn: async () => (attemptId ? await loadSavedExam(attemptId) : null),
    enabled: attemptId !== undefined,
    staleTime: Infinity,
    gcTime: 0,
  });
}
