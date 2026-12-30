// practice-mistakes and kid_mistakes() (docs/adr/0160).
import {
  AppError,
  PROGRESS_RPC,
  lessonMistakesRow,
  practiceDrawn,
  practiceMarked,
  practiceRequest,
  type AnswerInput,
  type LessonMistakesRow,
  type PracticeDrawn,
} from '@ig-skool/shared';
import { z } from 'zod';
import { db, parseResult } from '@/lib/db';
import { callFunction } from '@/lib/functions';

function parser<S extends z.ZodType>(schema: S) {
  return (data: unknown): z.infer<S> => {
    const parsed = schema.safeParse(data);
    if (!parsed.success) throw new AppError('internal', 'unexpected practice-mistakes answer');
    return parsed.data;
  };
}

/** The next round of questions the signed-in kid last got wrong. */
export function drawRound(): Promise<PracticeDrawn> {
  const body = practiceRequest.parse({ action: 'draw' });
  return callFunction('practice-mistakes', body, { parse: parser(practiceDrawn) });
}

/** Marks one practice answer. */
export function markPractice(questionId: string, answer: AnswerInput) {
  const body = practiceRequest.parse({ action: 'answer', question_id: questionId, answer });
  return callFunction('practice-mistakes', body, { parse: parser(practiceMarked) });
}

/** The open mistakes of a kid by lesson, most first. */
export async function fetchMistakes(kidId: string): Promise<LessonMistakesRow[]> {
  const result = await db().rpc(PROGRESS_RPC.kidMistakes, { p_kid: kidId });
  return parseResult(z.array(lessonMistakesRow), result, 'kid mistakes');
}
