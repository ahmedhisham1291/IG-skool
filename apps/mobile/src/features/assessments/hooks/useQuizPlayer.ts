// One quiz attempt: answer one question at a time, feedback after each, then the results.
import { isAppError, type ShownError } from '@ig-skool/shared';
import { router } from 'expo-router';
import { showError } from '@/lib/errors';
import { strings } from '@/strings';
import { assessmentRoutes } from '../model/routes';
import type { StartAttemptResponse } from '../model/types';
import { useAnswerQuestion } from './useAttempts';
import { useQuestionRound } from './useQuestionRound';

/** A refused answer says why when the quiz's lesson is no longer open to the kid. */
function answerMessage(error: unknown): ShownError {
  if (isAppError(error) && error.code === 'forbidden') {
    return showError(error, { message: strings.assessments.quiz.noAccess });
  }
  return showError(error);
}

/** Mount once per attempt (keyed by its id): a resumed quiz starts from its answers. */
export function useQuizPlayer(data: StartAttemptResponse) {
  const attemptId = data.attempt.id;
  const answer = useAnswerQuestion(attemptId);
  const round = useQuestionRound(data.questions, data.answered, answer, answerMessage);
  return { ...round, finish: () => router.replace(assessmentRoutes.results(attemptId)) };
}
