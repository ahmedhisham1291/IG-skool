// save-exam-answers: the phone keeps the answers of an open exam on the server while the kid works
// (docs/adr/0204). Nothing is marked and nothing is told about the answers. They are handed in when
// time runs out and the kid does not come back in time (_shared/exam_close.ts); a submit-attempt in
// time replaces them. A call after the deadline and grace, or for a closed attempt, saves nothing.
import type { z } from 'zod';
import { AppError, SUBMIT_ATTEMPT_MAX_BODY_BYTES } from '@ig-skool/shared';
import { requireKidAttempt, withinTime } from '../_shared/attempts.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'save-exam-answers',
  guard: { roles: ['kid'] },
  input,
  // The phone saves at most every few seconds, and once more when it is put away.
  rateLimit: [
    { max: 40, windowS: 60 },
    { max: 1200, windowS: 3600 },
  ],
  maxBodyBytes: SUBMIT_ATTEMPT_MAX_BODY_BYTES,
  async run(ctx, body) {
    const { learning, caller } = ctx;
    const now = ctx.now();
    const { attempt, assessment } = await requireKidAttempt(learning, caller.id, body.attempt_id);
    if (assessment.kind !== 'exam')
      throw new AppError('bad_request', 'Quiz answers are sent with answer-question.');
    if (attempt.status !== 'in_progress' || !withinTime(attempt, now)) return { saved: false };
    return { saved: await learning.saveExamDraft(attempt.id, body.answers, now.toISOString()) };
  },
};
