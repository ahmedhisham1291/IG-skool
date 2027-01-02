// start-attempt: a kid starts a quiz or an exam of a lesson they can access, or the end-of-unit
// test (an exam of a section, W66c) of a section they can access. An open attempt is
// returned again (resumed), so the call is safe to repeat; an exam past its deadline and grace is
// closed first (handed in with the answers saved in time, else expired, adr 0204), and a quiz with every question answered is handed in (its close was cut
// short) and a new one opened; a quiz with no drawn question left is closed as expired (no try). Exams get a server deadline and count against max_attempts. With
// `resume_only` the call never starts an attempt: the phone sends it whenever the kid did not
// press Start, so a resume that comes too late cannot use up an attempt (docs/adr/0054).
// A unit test stays locked until the kid has completed every published lesson of its section
// (W81, docs/adr/0070): only a new attempt is refused, so an attempt already open may finish.
// Each new attempt draws its own questions from the assessment's pool, one per slot, preferring
// those the kid has not seen in earlier attempts (docs/adr/0115), and in an exam those not met in a
// quiz or another exam either (docs/adr/0191). The draw is stored with the
// attempt in the same insert, so two calls at once make one attempt and one draw, and a resumed
// attempt shows exactly the questions it was given.
import type { z } from 'zod';
import { AppError, canStartAttempt } from '@ig-skool/shared';
import {
  canOpenAssessment,
  closeAnsweredQuiz,
  completeByQuiz,
  toMarkedAnswer,
  toPublicQuestion,
  toSummary,
  withImageLinks,
} from '../_shared/attempts.ts';
import { cryptoRandom, drawFor, questionsOf } from '../_shared/attempt_questions.ts';
import { withSendableFigures, withSendableSolutions } from '../_shared/figures.ts';
import { settleOverdue } from '../_shared/exam_close.ts';
import type { Ctx, FunctionSpec } from '../_shared/handler.ts';
import type {
  Assessment,
  AssessmentQuestion,
  Attempt,
  StoredAnswer,
} from '../_shared/learning_ports.ts';
import { input, type output } from './schema.ts';

type Output = z.infer<typeof output>;

interface Opened {
  attempt: Attempt;
  resumed: boolean;
  answers?: StoredAnswer[];
  /** Which attempt of the kid's it is, when the list of the earlier ones was read. */
  number?: number;
}

async function openOrNew(
  ctx: Ctx,
  assessment: Assessment,
  kidId: string,
  pool: AssessmentQuestion[],
  now: Date,
  resumeOnly: boolean,
): Promise<Opened> {
  const { learning } = ctx;
  const open = await learning.openAttempt(assessment.id, kidId);
  if (open) {
    const settled = await settleOverdue(ctx, 'start-attempt', open, now);
    // A quiz whose every question is answered is handed in, not resumed: its close was cut short
    // after the last answer (adr 0050, addendum of 21 December). One with no drawn question left
    // closes as expired and counts for nothing (addendum of 21 December, night). A new attempt
    // follows.
    const answers =
      assessment.kind === 'quiz' && settled.status === 'in_progress'
        ? await learning.listAnswers(settled.id)
        : [];
    const current = await closeAnsweredQuiz(
      learning,
      settled,
      assessment,
      questionsOf(pool, settled.question_ids),
      answers,
      now,
    );
    if (current.status === 'in_progress') return { attempt: current, resumed: true, answers };
    await completeByQuiz(learning, current, assessment, now);
  }
  if (resumeOnly) throw new AppError('conflict', 'No open attempt to resume.');
  if (!assessment.lesson_id && (await learning.unitTestLocked(kidId, assessment.id)))
    throw new AppError('unit_test_locked', 'Lessons of the unit are not completed yet.');
  const earlier = await learning.listAttempts(assessment.id, kidId);
  // The exam_limits constraint keeps max_attempts set on exams; unset counts as closed. The database
  // holds the limit when starts and hand-ins are timed against each other (insertAttempt).
  if (assessment.kind === 'exam' && !canStartAttempt(earlier.length, assessment.max_attempts ?? 0))
    throw new AppError('conflict', 'No attempts left at this exam.');
  const deadline =
    assessment.kind === 'exam'
      ? new Date(now.getTime() + (assessment.time_limit_s ?? 0) * 1000).toISOString()
      : null;
  // A completion cut short after an earlier quiz closed is done before the kid takes it again.
  const handedIn = earlier.find((a) => a.status === 'submitted');
  if (handedIn) await completeByQuiz(learning, handedIn, assessment, now);
  // An exam leaves the questions the kid met in a quiz or another exam for last (adr 0191).
  const met =
    assessment.kind === 'exam' ? await learning.questionsMet(assessment.id, kidId) : undefined;
  const drawn = drawFor(pool, earlier, cryptoRandom, met);
  const created = await learning.insertAttempt({
    assessment_id: assessment.id,
    kid_id: kidId,
    started_at: now.toISOString(),
    deadline_at: deadline,
    max_score: drawn.reduce((sum, q) => sum + q.marks, 0),
    question_ids: drawn.map((q) => q.question_id),
  });
  if (created) return { attempt: created, resumed: false, number: earlier.length + 1 };
  // A call at the same moment opened one first: return that one.
  const raced = await learning.openAttempt(assessment.id, kidId);
  if (!raced) throw new AppError('conflict', 'Try again.');
  return { attempt: raced, resumed: true };
}

export const spec: FunctionSpec<typeof input, Output> = {
  name: 'start-attempt',
  guard: { roles: ['kid'] },
  input,
  rateLimit: [
    { max: 30, windowS: 60 },
    { max: 300, windowS: 3600 },
  ],
  async run(ctx, body) {
    const { learning, caller } = ctx;
    const now = ctx.now();
    const assessment = await learning.getAssessment(body.assessment_id);
    if (!assessment?.published) throw new AppError('not_found');
    const open = await canOpenAssessment(learning, caller.id, assessment);
    if (open === null) throw new AppError('not_found');
    // Content hidden because a part is missing starts nothing new, but an attempt already open is
    // given back, so that it can be finished (adr 0137).
    if (!open) {
      const begun = await learning.openAttempt(assessment.id, caller.id);
      if (!begun || !(await learning.canFinishAttempt(caller.id, begun.id)))
        throw new AppError('forbidden', 'No access to this lesson.');
    }
    const pool = await learning.listQuestions(assessment.id);
    if (pool.length === 0) throw new AppError('not_found', 'The assessment has no questions.');

    const { attempt, resumed, answers, number } = await openOrNew(
      ctx,
      assessment,
      caller.id,
      pool,
      now,
      body.resume_only === true || !open,
    );
    const drawn = questionsOf(pool, attempt.question_ids);
    const questions = await withSendableFigures(ctx, 'start-attempt', drawn);

    let answered: Output['answered'] = [];
    if (assessment.kind === 'quiz' && resumed) {
      const stored = answers ?? (await learning.listAnswers(attempt.id));
      const keys = await withSendableSolutions(
        ctx,
        'start-attempt',
        await learning.getKeys(stored.map((a) => a.question_id)),
      );
      const byId = new Map(questions.map((q) => [q.question_id, q]));
      answered = stored.flatMap((a) => {
        const q = byId.get(a.question_id);
        return q ? [toMarkedAnswer(q, keys, a)] : [];
      });
    }
    return {
      attempt: toSummary(attempt, assessment),
      resumed,
      server_now: now.toISOString(),
      attempt_number: number ?? (await learning.countAttempts(assessment.id, caller.id)),
      max_attempts: assessment.kind === 'exam' ? assessment.max_attempts : null,
      questions: await withImageLinks(learning, questions.map(toPublicQuestion), now),
      answered,
    };
  },
};
