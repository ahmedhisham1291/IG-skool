// Requests and answers of the attempts and progress Edge Functions (W11): start-attempt,
// answer-question, save-exam-answers, submit-attempt, get-attempt-review and save-progress. Request objects are
// strict: unknown fields are refused. Times are ISO 8601 strings in UTC.
import { z } from 'zod';
import { clientFigureSchema } from '../figures/client.ts';
import { MARK_FEEDBACK } from '../marking/verdict.ts';
import { QUESTION_TYPES } from '../marking/schemas.ts';
import { MAX_WATCH_RANGES } from './coverage.ts';

// Rules -----------------------------------------------------------------------------------------

/**
 * Seconds after an exam's deadline in which a submission still counts: network, queueing under
 * load, the phone's spread of auto-submits and its retries (docs/adr/0031).
 */
export const EXAM_GRACE_S = 75;
/** Share of the video that counts as watched for completion. */
export const COMPLETION_WATCHED_PCT = 90;
/** Longest answer text a request may carry. The engine marks text over MAX_ANSWER_LENGTH `too_long`. */
export const MAX_ANSWER_INPUT_LENGTH = 1000;
/** Most answers one submit-attempt may carry. */
export const MAX_ANSWERS_PER_SUBMIT = 100;
/** Longest option id a multiple-choice answer may carry, before and after trimming. */
export const MAX_CHOICE_INPUT_LENGTH = 20;
/**
 * The body size submit-attempt accepts, derived from the schema's limits so that every request
 * it allows fits (docs/adr/0054). A character of answer text takes at most 6 bytes in a JSON body
 * (an escape such as \u0001; UTF-8 needs at most 3 per UTF-16 unit), and the JSON around one text
 * answer ({"question_id":"<uuid>","answer":{"text":""}}, and a comma) takes under 80. The 1 KB is
 * the attempt id and the brackets around the answers.
 */
export const SUBMIT_ATTEMPT_MAX_BODY_BYTES =
  1024 +
  MAX_ANSWERS_PER_SUBMIT * (80 + 6 * Math.max(MAX_ANSWER_INPUT_LENGTH, MAX_CHOICE_INPUT_LENGTH));
/** Longest video position or watched range save-progress accepts, in seconds (12 hours). */
export const MAX_VIDEO_SECONDS = 43_200;

// Fields ----------------------------------------------------------------------------------------

/** An answer as sent: `{ choice }` for multiple choice, `{ text }` for numeric and exact. */
export const answerInputSchema = z.union([
  // The length is checked before the trim too, so padding cannot make a body of any size.
  z.strictObject({ choice: z.string().max(MAX_CHOICE_INPUT_LENGTH).trim().min(1) }),
  z.strictObject({ text: z.string().max(MAX_ANSWER_INPUT_LENGTH) }),
]);
export const markFeedbackSchema = z.enum(MARK_FEEDBACK);
export const attemptStatusSchema = z.enum(['in_progress', 'submitted', 'expired']);
export const assessmentKindSchema = z.enum(['quiz', 'exam']);

/** A question as a kid sees it during an attempt: no key, no solution. */
export const attemptQuestion = z.object({
  question_id: z.uuid(),
  position: z.number().int(),
  type: z.enum(QUESTION_TYPES),
  stem_md: z.string(),
  /** Multiple choice only; null otherwise. */
  options: z.array(z.object({ id: z.string(), text_md: z.string() })).nullable(),
  marks: z.number(),
  calculator: z.boolean(),
  image_path: z.string().nullable(),
  /** A signed link to the picture, null without one. Ask image-url again once it has expired. */
  image_url: z.url().nullable(),
  /** When image_url stops working. */
  image_expires_at: z.string().nullable(),
  /** The figure in its drawn form (docs/adr/0135): what its picture shows, never the answer. Absent without one. */
  figure: clientFigureSchema.optional(),
});

/** The marked result of one answer. */
export const markedAnswer = z.object({
  question_id: z.uuid(),
  answer: answerInputSchema.nullable(),
  is_correct: z.boolean(),
  feedback: markFeedbackSchema,
  marks_awarded: z.number(),
  max_marks: z.number(),
  /** The id of the right option for multiple choice; null for other types. */
  correct_choice: z.string().nullable(),
  solution_md: z.string(),
  /** The figure of the worked solution; absent without one. */
  solution_figure: clientFigureSchema.optional(),
});

export const attemptSummary = z.object({
  id: z.uuid(),
  assessment_id: z.uuid(),
  kind: assessmentKindSchema,
  title: z.string(),
  status: attemptStatusSchema,
  started_at: z.string(),
  /** Exams only: the server deadline. Submissions count until EXAM_GRACE_S after it. */
  deadline_at: z.string().nullable(),
  submitted_at: z.string().nullable(),
  score: z.number().nullable(),
  max_score: z.number().nullable(),
  /** score / max_score in percent with 2 decimals; null while there is no score. */
  percent: z.number().nullable(),
});

// start-attempt --------------------------------------------------------------------------------

export const startAttemptRequest = z.strictObject({
  assessment_id: z.uuid(),
  /**
   * Only resume the open attempt; never start a new one (`conflict` when none is open after an
   * overdue one is settled). The phone sends it whenever the kid did not press Start (adr 0054).
   */
  resume_only: z.boolean().optional(),
});
export const startAttemptResponse = z.object({
  attempt: attemptSummary,
  /** True when an open attempt was returned instead of a new one. */
  resumed: z.boolean(),
  /** The server's clock, so the app can run the exam countdown without trusting the device clock. */
  server_now: z.string(),
  /** 1 for the first attempt at this assessment. */
  attempt_number: z.number().int(),
  /** Exams only; null for quizzes, which are unlimited. */
  max_attempts: z.number().int().nullable(),
  questions: z.array(attemptQuestion),
  /** Quiz answers already given in this attempt, so a resumed quiz shows them. Empty for exams. */
  answered: z.array(markedAnswer),
});

// answer-question (quizzes) --------------------------------------------------------------------

export const answerQuestionRequest = z.strictObject({
  attempt_id: z.uuid(),
  question_id: z.uuid(),
  answer: answerInputSchema,
});
export const answerQuestionResponse = z.object({
  result: markedAnswer,
  /** The attempt after this answer; `submitted` once every question is answered. */
  attempt: attemptSummary,
  answered_count: z.number().int(),
  question_count: z.number().int(),
});

// submit-attempt -------------------------------------------------------------------------------

export const submittedAnswer = z.strictObject({ question_id: z.uuid(), answer: answerInputSchema });
export const submittedAnswers = z
  .array(submittedAnswer)
  .max(MAX_ANSWERS_PER_SUBMIT)
  .refine((v) => new Set(v.map((a) => a.question_id)).size === v.length, {
    message: 'Each question at most once.',
  });
export const submitAttemptRequest = z.strictObject({
  attempt_id: z.uuid(),
  /** Exams: every answer given. Quizzes: leave out; their answers came through answer-question. */
  answers: submittedAnswers.optional(),
});
export const submitAttemptResponse = z.object({
  /** `submitted`, or `expired` when it came after the deadline and the grace period. */
  attempt: attemptSummary,
});

// save-exam-answers ---------------------------------------------------------------------------

/** Every answer given so far in an open exam: each save replaces the one before (docs/adr/0204). */
export const saveExamAnswersRequest = z.strictObject({
  attempt_id: z.uuid(),
  answers: submittedAnswers,
});
export const saveExamAnswersResponse = z.object({
  /** False when the exam is closed or out of time: there is nothing more to save. */
  saved: z.boolean(),
});

// get-attempt-review ---------------------------------------------------------------------------

export const attemptReviewRequest = z.strictObject({ attempt_id: z.uuid() });
export const reviewQuestion = attemptQuestion.extend({
  /** Null when the question was not answered. */
  answer: answerInputSchema.nullable(),
  is_correct: z.boolean(),
  feedback: markFeedbackSchema,
  marks_awarded: z.number(),
  /** Absent until the solutions are open (see `solutions_open`). */
  correct_choice: z.string().nullable().optional(),
  /** The right answer to a typed question, in words a kid would type; absent like the solution. */
  correct_answer: z.string().optional(),
  /** Absent until the solutions are open (see `solutions_open`). */
  solution_md: z.string().optional(),
  /** Only ever beside solution_md; absent without a figure. */
  solution_figure: clientFigureSchema.optional(),
  /** The lesson that teaches a training exam's question, while kids can see it (docs/adr/0183). */
  lesson: z.object({ id: z.uuid(), title: z.string() }).optional(),
});
export const attemptReviewResponse = z.object({
  attempt: attemptSummary,
  kid_id: z.uuid(),
  /**
   * False for a kid or parent while the exam is not finished (examFinished): then every question
   * has only the answer, whether it was right and its marks, with feedback reduced to
   * correct, incorrect or no_answer.
   */
  solutions_open: z.boolean(),
  /** Exams: attempts the kid may still start. Null for quizzes. */
  attempts_left: z.number().int().nullable(),
  questions: z.array(reviewQuestion),
});

// save-progress --------------------------------------------------------------------------------

const seconds = z.number().int().min(0).max(MAX_VIDEO_SECONDS);
export const saveProgressRequest = z.strictObject({
  lesson_id: z.uuid(),
  /** Where the player is now, to resume from. */
  position_s: seconds,
  /** The parts watched as merged [start, end) seconds; the server unions them (docs/adr/0031). */
  ranges: z
    .array(z.tuple([seconds, seconds]).refine(([a, b]) => a < b, 'empty range'))
    .max(MAX_WATCH_RANGES),
});
export const saveProgressResponse = z.object({
  watched_s: z.number().int(),
  watched_pct: z.number(),
  last_position_s: z.number().int(),
  completed_at: z.string().nullable(),
});

export type AnswerInput = z.infer<typeof answerInputSchema>;
export type AttemptStatus = z.infer<typeof attemptStatusSchema>;
export type AttemptQuestion = z.infer<typeof attemptQuestion>;
export type MarkedAnswer = z.infer<typeof markedAnswer>;
export type AttemptSummary = z.infer<typeof attemptSummary>;
export type StartAttemptRequest = z.infer<typeof startAttemptRequest>;
export type StartAttemptResponse = z.infer<typeof startAttemptResponse>;
export type AnswerQuestionRequest = z.infer<typeof answerQuestionRequest>;
export type AnswerQuestionResponse = z.infer<typeof answerQuestionResponse>;
export type SubmitAttemptRequest = z.infer<typeof submitAttemptRequest>;
export type SubmitAttemptResponse = z.infer<typeof submitAttemptResponse>;
export type AttemptReviewRequest = z.infer<typeof attemptReviewRequest>;
export type ReviewQuestion = z.infer<typeof reviewQuestion>;
export type AttemptReviewResponse = z.infer<typeof attemptReviewResponse>;
export type SaveProgressRequest = z.infer<typeof saveProgressRequest>;
export type SaveProgressResponse = z.infer<typeof saveProgressResponse>;
