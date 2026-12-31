// daily-challenge and my_daily_challenge() (docs/adr/0172).
import {
  AppError,
  CHALLENGE_RPC,
  challengeDrawn,
  challengeRequest,
  challengeStateSchema,
  practiceMarked,
  type AnswerInput,
  type ChallengeDrawn,
  type ChallengeState,
} from '@ig-skool/shared';
import type { z } from 'zod';
import { db, parseResult } from '@/lib/db';
import { callFunction } from '@/lib/functions';

function parser<S extends z.ZodType>(schema: S) {
  return (data: unknown): z.infer<S> => {
    const parsed = schema.safeParse(data);
    if (!parsed.success) throw new AppError('internal', 'unexpected daily-challenge answer');
    return parsed.data;
  };
}

/** How far today's challenge is; a total of 0 means there is none yet. */
export async function fetchChallenge(): Promise<ChallengeState> {
  return parseResult(challengeStateSchema, await db().rpc(CHALLENGE_RPC), 'daily challenge');
}

/** Today's questions that wait for an answer. */
export function drawChallenge(): Promise<ChallengeDrawn> {
  const body = challengeRequest.parse({ action: 'draw' });
  return callFunction('daily-challenge', body, { parse: parser(challengeDrawn) });
}

export function markChallenge(questionId: string, answer: AnswerInput) {
  const body = challengeRequest.parse({ action: 'answer', question_id: questionId, answer });
  return callFunction('daily-challenge', body, { parse: parser(practiceMarked) });
}
