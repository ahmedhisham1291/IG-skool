// start-attempt: a kid starts a quiz or an exam of a lesson they can access, or the end-of-unit
// test (an exam of a section, W66c) of a section they can access. An open attempt is
// returned again (resumed), so the call is safe to repeat; an exam past its deadline and grace is
// closed as expired first. Exams get a server deadline and count against max_attempts. With
// `resume_only` the call never starts an attempt: the phone sends it whenever the kid did not
// press Start, so a resume that comes too late cannot use up an attempt (docs/adr/0054).
// A unit test stays locked until the kid has completed every published lesson of its section
// (W81, docs/adr/0070): only a new attempt is refused, so an attempt already open may finish.
import type { z } from 'zod';
import { AppError, canStartAttempt } from '@ig-skool/shared';
import {
  settleOverdue,
  toMarkedAnswer,
  toPublicQuestion,
  toSummary,
  withImageLinks,
} from '../_shared/attempts.ts';
import type { FunctionSpec } from '../_shared/handler.ts';
import type {
  Assessment,
  AssessmentQuestion,
  Attempt,
  LearningStore,
} from '../_shared/learning_ports.ts';
import { input, type output } from './schema.ts';

type Output = z.infer<typeof output>;

async function openOrNew(
  learning: LearningStore,
  assessment: Assessment,
  kidId: string,
  questions: AssessmentQuestion[],
  now: Date,
  resumeOnly: boolean,
): Promise<{ attempt: Attempt; resumed: boolean }> {
  const open = await learning.openAttempt(assessment.id, kidId);
  if (open) {
    const settled = await settleOverdue(learning, open, now);
    if (settled.status === 'in_progress') return { attempt: settled, resumed: true };
  }
  if (resumeOnly) throw new AppError('conflict', 'No open attempt to resume.');
  if (!assessment.lesson_id && (await learning.unitTestLocked(kidId, assessment.id)))
    throw new AppError('unit_test_locked', 'Lessons of the unit are not completed yet.');
  if (assessment.kind === 'exam') {
    const used = await learning.countAttempts(assessment.id, kidId);
    // The exam_limits constraint keeps max_attempts set on exams; unset counts as closed.
    if (!canStartAttempt(used, assessment.max_attempts ?? 0))
      throw new AppError('conflict', 'No attempts left at this exam.');
  }
  const deadline =
    assessment.kind === 'exam'
      ? new Date(now.getTime() + (assessment.time_limit_s ?? 0) * 1000).toISOString()
      : null;
  const created = await learning.insertAttempt({
    assessment_id: assessment.id,
    kid_id: kidId,
    started_at: now.toISOString(),
    deadline_at: deadline,
    max_score: questions.reduce((sum, q) => sum + q.marks, 0),
    question_ids: questions.map((q) => q.question_id),
  });
  if (created) return { attempt: created, resumed: false };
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
    // A lesson's quiz or exam follows the lesson; a unit test (a section exam) its section (W66c).
    const open = assessment.lesson_id
      ? await learning.canAccessLesson(caller.id, assessment.lesson_id)
      : assessment.section_id && assessment.kind === 'exam'
        ? await learning.canAccessSection(caller.id, assessment.section_id)
        : null;
    if (open === null) throw new AppError('not_found');
    if (!open) throw new AppError('forbidden', 'No access to this lesson.');
    const questions = await learning.listQuestions(assessment.id);
    if (questions.length === 0) throw new AppError('not_found', 'The assessment has no questions.');

    const { attempt, resumed } = await openOrNew(
      learning,
      assessment,
      caller.id,
      questions,
      now,
      body.resume_only === true,
    );

    let answered: Output['answered'] = [];
    if (assessment.kind === 'quiz' && resumed) {
      const stored = await learning.listAnswers(attempt.id);
      const keys = await learning.getKeys(stored.map((a) => a.question_id));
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
      attempt_number: await learning.countAttempts(assessment.id, caller.id),
      max_attempts: assessment.kind === 'exam' ? assessment.max_attempts : null,
      questions: await withImageLinks(learning, questions.map(toPublicQuestion), now),
      answered,
    };
  },
};
