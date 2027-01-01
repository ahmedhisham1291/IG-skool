// practice-mistakes (docs/adr/0160): a kid tries again the quiz and exam questions they did not solve. And
// kid_mistakes() in SQL: how many each lesson has.
import { z } from 'zod';
import { answerInputSchema, attemptQuestion, markedAnswer } from './attempts.ts';

/** Most questions of one round. */
export const PRACTICE_ROUND = 10;

export const practiceRequest = z.discriminatedUnion('action', [
  z.strictObject({ action: z.literal('draw') }),
  z.strictObject({ action: z.literal('answer'), question_id: z.uuid(), answer: answerInputSchema }),
]);

export const practiceQuestion = attemptQuestion.extend({
  lesson_id: z.uuid(),
  lesson_title: z.string(),
  /** The attempt it was missed in: image-url renews its picture through it. */
  attempt_id: z.uuid(),
  /** False while kids cannot open the lesson yet: a question of a training exam (docs/adr/0192). */
  lesson_open: z.boolean().optional(),
});
/** The answer of `draw`. */
export const practiceDrawn = z.object({
  /** Every open mistake; the round holds at most PRACTICE_ROUND of them. */
  total: z.number().int(),
  questions: z.array(practiceQuestion),
});
/** The answer of `answer`. */
export const practiceMarked = z.object({ result: markedAnswer });
export const practiceResponse = z.union([practiceDrawn, practiceMarked]);

export type PracticeQuestion = z.infer<typeof practiceQuestion>;
export type PracticeDrawn = z.infer<typeof practiceDrawn>;

/** A row of kid_mistakes(p_kid), most mistakes first. */
export const lessonMistakesRow = z.object({
  lesson_id: z.uuid(),
  lesson_title: z.string(),
  mistakes: z.number().int().positive(),
});
export type LessonMistakesRow = z.infer<typeof lessonMistakesRow>;
