// The attempts Edge Functions of W11 (docs/adr/0007), with their shared schemas.
import {
  AppError,
  answerQuestionRequest,
  answerQuestionResponse,
  attemptReviewRequest,
  attemptReviewResponse,
  startAttemptRequest,
  startAttemptResponse,
  submitAttemptRequest,
  submitAttemptResponse,
  type AnswerInput,
  type AnswerQuestionResponse,
  type AttemptReviewResponse,
  type AttemptSummary,
  type StartAttemptResponse,
} from '@ig-skool/shared';
import type { z } from 'zod';
import { callFunction } from '@/lib/functions';
import { ANSWER_TIMEOUT_MS, SUBMIT_TIMEOUT_MS } from '../model/submit';
import type { SubmittedAnswerInput } from '../model/types';

function parser<S extends z.ZodType>(schema: S, name: string) {
  return (data: unknown): z.infer<S> => {
    const parsed = schema.safeParse(data);
    if (!parsed.success) throw new AppError('internal', `unexpected ${name} answer`);
    return parsed.data;
  };
}

/**
 * Starts an attempt, or returns the open one (safe to repeat). With `resumeOnly` it never starts
 * one: no open attempt answers `conflict` (docs/adr/0054).
 */
export function startAttempt(
  assessmentId: string,
  { resumeOnly, timeoutMs }: { resumeOnly: boolean; timeoutMs?: number },
): Promise<StartAttemptResponse> {
  const body = startAttemptRequest.parse({ assessment_id: assessmentId, resume_only: resumeOnly });
  return callFunction('start-attempt', body, {
    parse: parser(startAttemptResponse, 'start-attempt'),
    ...(timeoutMs ? { timeoutMs } : {}),
  });
}

/** Marks one quiz answer. Sending the same answer again returns the same result. */
export function answerQuestion(
  attemptId: string,
  questionId: string,
  answer: AnswerInput,
): Promise<AnswerQuestionResponse> {
  const body = answerQuestionRequest.parse({
    attempt_id: attemptId,
    question_id: questionId,
    answer,
  });
  return callFunction('answer-question', body, {
    parse: parser(answerQuestionResponse, 'answer-question'),
    timeoutMs: ANSWER_TIMEOUT_MS,
  });
}

/**
 * Sends every exam answer at once. A quiz closes by its answers (answerQuestion), and the server
 * refuses to close one here while a question is unanswered. Safe to repeat: a closed attempt
 * answers with its stored result.
 */
export async function submitAttempt(
  attemptId: string,
  answers?: SubmittedAnswerInput[],
  /** A shorter time limit than SUBMIT_TIMEOUT_MS: what is left of the delivery's budget. */
  timeLeftMs?: number,
): Promise<AttemptSummary> {
  const body = submitAttemptRequest.parse({
    attempt_id: attemptId,
    ...(answers ? { answers } : {}),
  });
  const result = await callFunction('submit-attempt', body, {
    parse: parser(submitAttemptResponse, 'submit-attempt'),
    timeoutMs: Math.max(1, Math.min(SUBMIT_TIMEOUT_MS, timeLeftMs ?? SUBMIT_TIMEOUT_MS)),
  });
  return result.attempt;
}

/** A closed attempt with its answers and worked solutions. */
export function getAttemptReview(attemptId: string): Promise<AttemptReviewResponse> {
  const body = attemptReviewRequest.parse({ attempt_id: attemptId });
  return callFunction('get-attempt-review', body, {
    parse: parser(attemptReviewResponse, 'get-attempt-review'),
  });
}
