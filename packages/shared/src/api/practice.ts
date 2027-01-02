// practice-mistakes (docs/adr/0160): a kid tries again the quiz and exam questions they did not solve. And
// kid_mistakes() in SQL: how many each lesson has.
import { z } from 'zod';
import { answerInputSchema, attemptQuestion, markedAnswer } from './attempts.ts';

/** Most questions of one round. */
export const PRACTICE_ROUND = 10;

export const practiceRequest = z.discriminatedUnion('action', [
  /** A round of every open mistake, or of those of one chapter (docs/adr/0195). */
  z.strictObject({ action: z.literal('draw'), section_id: z.uuid().optional() }),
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
  /** Every open mistake, or every one of the chapter; the round holds at most PRACTICE_ROUND of them. */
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

/** A row of kid_mistake_chapters(p_kid), in the order of the books (docs/adr/0195). */
export const chapterMistakesRow = z.object({
  section_id: z.uuid(),
  section_title: z.string(),
  section_position: z.number().int(),
  book: z.string().nullable(),
  mistakes: z.number().int().positive(),
});
export type ChapterMistakesRow = z.infer<typeof chapterMistakesRow>;
