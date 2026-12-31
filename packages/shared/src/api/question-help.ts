// question-help (docs/adr/0173): a kid asks for help on a quiz question before answering it.
import { z } from 'zod';

export const questionHelpRequest = z.strictObject({
  attempt_id: z.uuid(),
  question_id: z.uuid(),
  /** 1: how to begin, or fewer options. 2: the method up to the answer. */
  step: z.union([z.literal(1), z.literal(2)]),
});
export const questionHelpResponse = z.object({
  /** The text of this step; null when there is none. */
  text_md: z.string().nullable(),
  /** Options to cross out. */
  removed: z.array(z.string()),
  /** A second step can be asked for. */
  more: z.boolean(),
});
export type QuestionHelpAnswer = z.infer<typeof questionHelpResponse>;
