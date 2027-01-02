// submit-attempt: a kid hands in an attempt. For an exam every answer comes in this call and is
// marked here; it counts as submitted until EXAM_GRACE_S after the deadline. Later the answers the
// phone saved in time are handed in instead (adr 0204), and without any it is stored as expired
// (marked, but it counts for neither grade nor completion). A quiz closes by
// its answers in answer-question; here it is closed only when every question of its draw that
// still exists has an answer (the way out when an editor removed the last unanswered one), and
// otherwise refused (adr 0050, addendum of 20 December). A closed attempt answers with its stored
// result, so a repeated call changes nothing. An answer to a question that is no longer in the
// exam is left out, and so is one whose key cannot be marked: score_attempt() counts neither in
// the score or in max_score (adr 0047), and the unmarkable question is logged for staff to repair.
import type { z } from 'zod';
import { AppError, SUBMIT_ATTEMPT_MAX_BODY_BYTES } from '@ig-skool/shared';
import { completeByQuiz, requireKidAttempt, toSummary, withinTime } from '../_shared/attempts.ts';
import { attemptQuestions, everyAnswered } from '../_shared/attempt_questions.ts';
import { closeFromDraft, closeWith } from '../_shared/exam_close.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import { input, type output } from './schema.ts';

export const spec: FunctionSpec<typeof input, z.infer<typeof output>> = {
  name: 'submit-attempt',
  guard: { roles: ['kid'] },
  input,
  rateLimit: [
    { max: 20, windowS: 60 },
    { max: 200, windowS: 3600 },
  ],
  // Every body the schema accepts fits: 100 answers of 1,000 characters (adr 0054).
  maxBodyBytes: SUBMIT_ATTEMPT_MAX_BODY_BYTES,
  async run(ctx, body) {
    const { learning, caller } = ctx;
    const now = ctx.now();
    const { attempt, assessment } = await requireKidAttempt(learning, caller.id, body.attempt_id);
    const answers = body.answers ?? [];
    if (assessment.kind === 'quiz' && answers.length > 0)
      throw new AppError('bad_request', 'Quiz answers are sent with answer-question.');
    if (attempt.status !== 'in_progress') {
      await completeByQuiz(learning, attempt, assessment, now);
      return { attempt: toSummary(attempt, assessment) };
    }

    // Only the questions drawn for this attempt count (adr 0115); any other answer is left out.
    const questions = await attemptQuestions(learning, attempt);
    if (
      assessment.kind === 'quiz' &&
      !everyAnswered(questions, await learning.listAnswers(attempt.id))
    )
      throw new AppError('bad_request', 'A quiz is closed by answering every question.');
    // Too late: what the phone saved in time is handed in instead, when there is any (adr 0204).
    const inTime = withinTime(attempt, now);
    const fromDraft = inTime ? null : await closeFromDraft(ctx, 'submit-attempt', attempt);
    const closed =
      fromDraft ??
      (await closeWith(ctx, 'submit-attempt', attempt, questions, answers, {
        status: inTime ? 'submitted' : 'expired',
        at: now,
      }));
    await completeByQuiz(learning, closed, assessment, now);
    return { attempt: toSummary(closed, assessment) };
  },
};
