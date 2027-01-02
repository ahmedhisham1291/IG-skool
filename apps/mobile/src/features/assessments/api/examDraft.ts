// The answers of an open exam kept on the server (save-exam-answers, docs/adr/0204).
import { AppError, saveExamAnswersRequest, saveExamAnswersResponse } from '@ig-skool/shared';
import { callFunction } from '@/lib/functions';
import type { SubmittedAnswerInput } from '../model/types';

const DRAFT_TIMEOUT_MS = 10_000;

/** False when the exam is closed or out of time on the server: nothing more can be saved. */
export async function saveExamDraft(
  attemptId: string,
  answers: SubmittedAnswerInput[],
): Promise<boolean> {
  const body = saveExamAnswersRequest.parse({ attempt_id: attemptId, answers });
  const result = await callFunction('save-exam-answers', body, {
    parse: (data) => {
      const parsed = saveExamAnswersResponse.safeParse(data);
      if (!parsed.success) throw new AppError('internal', 'unexpected save-exam-answers answer');
      return parsed.data;
    },
    timeoutMs: DRAFT_TIMEOUT_MS,
  });
  return result.saved;
}
