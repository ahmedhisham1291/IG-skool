// A question as an editor writes it: the `questions` row and its `question_keys` row together.
// The web panel's question form and the lesson pack both validate with this schema, so the rules
// for what a complete question is live here once. The key shapes come from the marking engine.

import { z } from 'zod';

import {
  exactKeySchema,
  mcqKeySchema,
  numericKeySchema,
  roundedKeyNeedsTolerance,
} from '../marking/index.ts';

export const STEM_MAX = 10_000;
export const SOLUTION_MAX = 10_000;
export const OPTION_TEXT_MAX = 2_000;
export const MCQ_OPTIONS_MIN = 2;
export const MCQ_OPTIONS_MAX = 8;
export const TAGS_MAX = 12;
export const TAG_MAX_LENGTH = 40;
export const QUESTION_MARKS_MAX = 100;

/** A tag: trimmed, lower case, letters, digits, spaces and hyphens. */
export const tagSchema = z
  .string()
  .trim()
  .toLowerCase()
  .min(1)
  .max(TAG_MAX_LENGTH)
  .regex(/^[a-z0-9][a-z0-9 -]*$/, { message: 'Use letters, digits, spaces and hyphens' });

const tagsSchema = z
  .array(tagSchema)
  .max(TAGS_MAX)
  .transform((tags) => [...new Set(tags)]);

const authoredOptionSchema = z.strictObject({
  id: z.string().trim().min(1).max(20),
  text_md: z.string().trim().min(1).max(OPTION_TEXT_MAX),
});

const common = {
  stem_md: z.string().trim().min(1).max(STEM_MAX),
  solution_md: z.string().trim().max(SOLUTION_MAX).default(''),
  marks: z.number().int().min(1).max(QUESTION_MARKS_MAX).default(1),
  calculator: z.boolean().default(true),
  tags: tagsSchema.default([]),
};

const mcqSchema = z
  .strictObject({
    type: z.literal('mcq'),
    ...common,
    options: z.array(authoredOptionSchema).min(MCQ_OPTIONS_MIN).max(MCQ_OPTIONS_MAX),
    answer_key: mcqKeySchema,
  })
  .superRefine((q, ctx) => {
    const ids = q.options.map((o) => o.id);
    if (new Set(ids).size !== ids.length) {
      ctx.addIssue({ code: 'custom', path: ['options'], message: 'Option ids must be unique' });
    }
    if (!ids.includes(q.answer_key.correct)) {
      ctx.addIssue({
        code: 'custom',
        path: ['answer_key', 'correct'],
        message: 'The correct option must be one of the options',
      });
    }
  });

const numericSchema = z
  .strictObject({
    type: z.literal('numeric'),
    ...common,
    options: z.null().default(null),
    answer_key: numericKeySchema,
  })
  .superRefine((q, ctx) => {
    if (roundedKeyNeedsTolerance(q.answer_key)) {
      ctx.addIssue({
        code: 'custom',
        path: ['answer_key', 'tolerance'],
        message: 'The value looks rounded and fractions are allowed: add a tolerance',
      });
    }
  });

const exactSchema = z.strictObject({
  type: z.literal('exact'),
  ...common,
  options: z.null().default(null),
  answer_key: exactKeySchema,
});

export const authoredQuestionSchema = z.discriminatedUnion('type', [
  mcqSchema,
  numericSchema,
  exactSchema,
]);

/** What a client sends: defaults may be left out. */
export type AuthoredQuestionInput = z.input<typeof authoredQuestionSchema>;
/** After parsing: every field present, tags cleaned. */
export type AuthoredQuestion = z.output<typeof authoredQuestionSchema>;
