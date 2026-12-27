// Rules shared by the attempts and progress functions (W11): ownership of an attempt, the exam
// deadline with its grace period, marking one answer, the shapes sent to clients, and completion.
import {
  type AnswerInput,
  AppError,
  type AttemptQuestion,
  type AttemptSummary,
  COMPLETION_WATCHED_PCT,
  EXAM_GRACE_S,
  IMAGE_LINK_SECONDS,
  QUESTION_IMAGES_BUCKET,
  type MarkedAnswer,
  type MarkFeedback,
  mark,
  MarkingError,
  readDrawnFigure,
  UNKNOWN_FIGURE,
  type ClientFigure,
} from '@ig-skool/shared';
import { everyAnswered } from './attempt_questions.ts';
import type { Ctx } from './handler.ts';
import type {
  Assessment,
  AssessmentQuestion,
  Attempt,
  LearningStore,
  QuestionKey,
  StoredAnswer,
} from './learning_ports.ts';

export function percent(score: number | null, max: number | null): number | null {
  if (score === null || max === null || max <= 0) return null;
  return Math.round((10_000 * score) / max) / 100;
}

export function toSummary(attempt: Attempt, assessment: Assessment): AttemptSummary {
  return {
    id: attempt.id,
    assessment_id: attempt.assessment_id,
    kind: assessment.kind,
    title: assessment.title,
    status: attempt.status,
    started_at: attempt.started_at,
    deadline_at: attempt.deadline_at,
    submitted_at: attempt.submitted_at,
    score: attempt.score,
    max_score: attempt.max_score,
    percent: percent(attempt.score, attempt.max_score),
  };
}

function mcqOptions(options: unknown): { id: string; text_md: string }[] {
  if (!Array.isArray(options)) return [];
  return options.flatMap((o) =>
    o && typeof o === 'object' && typeof o.id === 'string' && typeof o.text_md === 'string'
      ? [{ id: o.id, text_md: o.text_md }]
      : [],
  );
}

/**
 * A stored figure as a client may see it, null without one. Only a drawn form passes, read again
 * by its strict schema (adr 0135): an author's form or an unknown field in the row is not sent, and
 * the app shows that it cannot draw the picture.
 */
export function publicFigure(stored: unknown): ClientFigure | null {
  if (stored === null || stored === undefined) return null;
  return readDrawnFigure(stored) ?? UNKNOWN_FIGURE;
}

/** The worked solution, with its picture when it has one: they are always sent together. */
export function solutionOf(key: QuestionKey): {
  solution_md: string;
  solution_figure?: ClientFigure;
} {
  const figure = publicFigure(key.solution_figure);
  return { solution_md: key.solution_md, ...(figure ? { solution_figure: figure } : {}) };
}

/** A question as a kid may see it: only the fields below, and mcq options without extras. */
export function toPublicQuestion(q: AssessmentQuestion): AttemptQuestion {
  const figure = publicFigure(q.figure);
  return {
    question_id: q.question_id,
    position: q.position,
    type: q.type,
    stem_md: q.stem_md,
    options: q.type === 'mcq' ? mcqOptions(q.options) : null,
    marks: q.marks,
    calculator: q.calculator,
    image_path: q.image_path,
    image_url: null,
    image_expires_at: null,
    ...(figure ? { figure } : {}),
  };
}

/**
 * Signed links of IMAGE_LINK_SECONDS to the pictures of these questions (the caller has checked
 * that they belong to an attempt it may see), keyed by question id.
 */
export async function questionImageLinks(
  learning: LearningStore,
  questions: Pick<AssessmentQuestion, 'question_id' | 'image_path'>[],
): Promise<Map<string, string>> {
  const paths = [...new Set(questions.flatMap((q) => (q.image_path ? [q.image_path] : [])))];
  const signed = await learning.signImages(QUESTION_IMAGES_BUCKET, paths, IMAGE_LINK_SECONDS);
  return new Map(
    questions.flatMap((q) => {
      const url = q.image_path ? signed.get(q.image_path) : undefined;
      return url ? [[q.question_id, url] as const] : [];
    }),
  );
}

/** The questions with their picture links filled in. */
export async function withImageLinks<Q extends AttemptQuestion>(
  learning: LearningStore,
  questions: Q[],
  now: Date,
): Promise<Q[]> {
  const links = await questionImageLinks(learning, questions);
  const expires = new Date(now.getTime() + IMAGE_LINK_SECONDS * 1000).toISOString();
  return questions.map((q) => {
    const url = links.get(q.question_id) ?? null;
    return { ...q, image_url: url, image_expires_at: url ? expires : null };
  });
}

/** Who may see an attempt: the kid, their parent, a teacher of the kid, and admins. */
export async function maySeeAttempt(ctx: Ctx, attempt: Attempt): Promise<boolean> {
  const { caller } = ctx;
  switch (caller.role) {
    case 'kid':
      return attempt.kid_id === caller.id;
    case 'parent': {
      const kid = await ctx.store.getProfile(attempt.kid_id);
      return kid?.role === 'kid' && kid.parent_id === caller.id;
    }
    case 'teacher':
      return await ctx.learning.teachesKid(caller.id, attempt.kid_id);
    case 'admin':
      return true;
    default:
      return false;
  }
}

/**
 * Whether the caller may open the content of an assessment: a lesson's quiz or exam follows the
 * lesson, a unit test (a section exam) its section (W66c). Null: nobody opens it from anywhere.
 */
export async function canOpenAssessment(
  learning: LearningStore,
  userId: string,
  assessment: Assessment,
): Promise<boolean | null> {
  if (assessment.lesson_id) return await learning.canAccessLesson(userId, assessment.lesson_id);
  if (assessment.section_id && assessment.kind === 'exam')
    return await learning.canAccessSection(userId, assessment.section_id);
  return null;
}

/**
 * Whether a closed attempt may be read again: a kid and a parent read it only while they may open
 * its lesson or chapter, so one that is hidden until it is complete (adr 0137) shows nothing.
 * Nothing is lost: the attempt and its grade are back with the lesson. Staff read it always.
 */
export async function mayReadClosed(ctx: Ctx, assessment: Assessment): Promise<boolean> {
  if (ctx.caller.role !== 'kid' && ctx.caller.role !== 'parent') return true;
  return (await canOpenAssessment(ctx.learning, ctx.caller.id, assessment)) === true;
}

export interface Marked {
  is_correct: boolean;
  feedback: MarkFeedback;
  marks_awarded: number;
}

function requireKey(keys: Map<string, QuestionKey>, questionId: string): QuestionKey {
  const key = keys.get(questionId);
  if (!key) throw new MarkingError('Missing key');
  return key;
}

/**
 * Marks one answer (null: not answered) with the engine of packages/shared. A missing or
 * malformed key throws a MarkingError: a content fault, not the kid's.
 */
export function markOne(
  q: AssessmentQuestion,
  keys: Map<string, QuestionKey>,
  answer: AnswerInput | null,
): Marked {
  const key = requireKey(keys, q.question_id);
  const question = { type: q.type, marks: q.marks, options: q.type === 'mcq' ? q.options : null };
  const result = mark(question, key.answer_key, answer);
  return {
    is_correct: result.isCorrect,
    feedback: result.feedback,
    marks_awarded: result.marksAwarded,
  };
}

export function correctChoice(q: AssessmentQuestion, key: QuestionKey): string | null {
  if (q.type !== 'mcq') return null;
  const k = key.answer_key as { correct?: unknown };
  return typeof k.correct === 'string' ? k.correct : null;
}

/** The marked result of a stored answer, with the solution; for after the answer is given. */
export function toMarkedAnswer(
  q: AssessmentQuestion,
  keys: Map<string, QuestionKey>,
  stored: StoredAnswer,
): MarkedAnswer {
  const key = requireKey(keys, q.question_id);
  const marked: Marked =
    stored.is_correct === null || stored.feedback === null
      ? markOne(q, keys, stored.answer)
      : {
          is_correct: stored.is_correct,
          feedback: stored.feedback as MarkFeedback,
          marks_awarded: stored.marks_awarded ?? 0,
        };
  return {
    question_id: q.question_id,
    answer: stored.answer,
    ...marked,
    max_marks: q.marks,
    correct_choice: correctChoice(q, key),
    ...solutionOf(key),
  };
}

export function newAnswer(
  attemptId: string,
  questionId: string,
  answer: AnswerInput,
  marked: Marked,
  at: Date,
): StoredAnswer {
  return {
    attempt_id: attemptId,
    question_id: questionId,
    answer,
    is_correct: marked.is_correct,
    marks_awarded: marked.marks_awarded,
    feedback: marked.feedback,
    answered_at: at.toISOString(),
  };
}

/** The attempt and its assessment, when the attempt is the kid's. Otherwise not_found. */
export async function requireKidAttempt(
  learning: LearningStore,
  kidId: string,
  attemptId: string,
): Promise<{ attempt: Attempt; assessment: Assessment }> {
  const attempt = await learning.getAttempt(attemptId);
  if (!attempt || attempt.kid_id !== kidId) throw new AppError('not_found');
  const assessment = await learning.getAssessment(attempt.assessment_id);
  if (!assessment) throw new AppError('not_found');
  return { attempt, assessment };
}

/** True while a submission of the attempt still counts: before the deadline plus the grace. */
export function withinTime(attempt: Attempt, now: Date): boolean {
  if (!attempt.deadline_at) return true;
  return now.getTime() <= new Date(attempt.deadline_at).getTime() + EXAM_GRACE_S * 1000;
}

/** Closes an open exam past its deadline and grace as expired, with the answers it has. */
export async function settleOverdue(
  learning: LearningStore,
  attempt: Attempt,
  now: Date,
): Promise<Attempt> {
  if (attempt.status !== 'in_progress' || withinTime(attempt, now)) return attempt;
  return await learning.scoreAttempt(attempt.id, { status: 'expired', at: null });
}

/**
 * Sets completion by the rule of adr 0112: a one-topic lesson's own video, when it has a ready
 * one, watched to 90%, and its quiz, when it has a published one, submitted once. A lesson with
 * neither cannot complete, and a recap item never does (lesson_completable() in SQL agrees).
 */
export async function completeIfDone(
  learning: LearningStore,
  kidId: string,
  lessonId: string,
  now: Date,
): Promise<void> {
  const progress = await learning.getProgress(kidId, lessonId);
  if (progress?.completed_at) return;
  if (await learning.isRecap(lessonId)) return;
  const video = await learning.getVideo(lessonId);
  const hasVideo = video?.status === 'ready' && (video.duration_s ?? 0) > 0;
  if (hasVideo && (progress?.watched_pct ?? 0) < COMPLETION_WATCHED_PCT) return;
  const quiz = await learning.getLessonQuiz(lessonId);
  if (quiz && !(await learning.hasSubmittedAttempt(quiz.id, kidId))) return;
  if (!hasVideo && !quiz) return;
  await learning.recordProgress({
    kid_id: kidId,
    lesson_id: lessonId,
    completed_at: now.toISOString(),
  });
}

/**
 * A submitted quiz may complete its lesson (adr 0112). Run on every call that sees the quiz
 * submitted, a repeated one too, in case an earlier call was cut short.
 */
export async function completeByQuiz(
  learning: LearningStore,
  attempt: Attempt,
  assessment: Assessment,
  now: Date,
): Promise<void> {
  if (attempt.status === 'submitted' && assessment.kind === 'quiz' && assessment.lesson_id)
    await completeIfDone(learning, attempt.kid_id, assessment.lesson_id, now);
}

/**
 * Closes an open quiz as submitted when every question of its draw that still exists has an
 * answer (everyAnswered()), wherever a function meets it: the close is a second write after the
 * last answer is stored, and a cut between the two must not leave the quiz open for good (adr
 * 0050, addendum of 21 December). score_attempt() takes the attempt's lock and returns a closed
 * attempt unchanged, so two calls at once, or a second run, close it once with one score.
 *
 * A quiz of whose draw no question exists any more (a publish replaced them all) was never
 * taken: it closes as expired, which counts as no try, no grade and no completion (adr 0050,
 * addendum of 21 December, night).
 */
export async function closeAnsweredQuiz(
  learning: LearningStore,
  attempt: Attempt,
  assessment: Assessment,
  questions: readonly AssessmentQuestion[],
  stored: readonly StoredAnswer[],
  now: Date,
): Promise<Attempt> {
  if (assessment.kind !== 'quiz' || attempt.status !== 'in_progress') return attempt;
  if (!everyAnswered(questions, stored)) return attempt;
  const status = questions.length === 0 ? 'expired' : 'submitted';
  return await learning.scoreAttempt(attempt.id, { status, at: now.toISOString() });
}
