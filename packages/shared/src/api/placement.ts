// placement-test (docs/adr/0176): one question of each chapter of a book. And my_placement() in SQL, the
// chapters of the latest test with what came out.
import { z } from 'zod';
import { answerInputSchema, attemptQuestion } from './attempts.ts';
import { practiceMarked } from './practice.ts';

export const PLACEMENT_RPC = 'my_placement';

export const placementRequest = z.discriminatedUnion('action', [
  /** A new test of the book, in place of the older one. */
  z.strictObject({ action: z.literal('begin'), book: z.string().trim().min(1).max(80) }),
  /** The questions of the test that wait for an answer. */
  z.strictObject({ action: z.literal('draw') }),
  z.strictObject({ action: z.literal('answer'), question_id: z.uuid(), answer: answerInputSchema }),
]);

export const placementQuestion = attemptQuestion.extend({
  lesson_id: z.uuid(),
  lesson_title: z.string(),
});
export const placementDrawn = z.object({
  total: z.number().int(),
  answered: z.number().int(),
  questions: z.array(placementQuestion),
});
export const placementResponse = z.union([placementDrawn, practiceMarked]);
export type PlacementDrawn = z.infer<typeof placementDrawn>;

/** A row of my_placement(), in the order of the book. */
export const placementChapterRow = z.object({
  section_id: z.uuid(),
  section_title: z.string(),
  section_position: z.number().int(),
  book: z.string().nullable(),
  /** Null until its question is answered. */
  is_correct: z.boolean().nullable(),
});
export type PlacementChapterRow = z.infer<typeof placementChapterRow>;
