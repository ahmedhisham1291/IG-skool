// Types and zod schemas for questions, answer keys and answers.
// Field names inside jsonb use snake_case, like the rest of the database (`text_md`).

import { COMPARATIVE_WORDS } from './comparative.ts';
import { z } from 'zod';

/** Longest answer the engine reads. Longer answers are marked wrong as invalid. */
export const MAX_ANSWER_LENGTH = 200;

export const QUESTION_TYPES = ['mcq', 'numeric', 'exact'] as const;
export const questionTypeSchema = z.enum(QUESTION_TYPES);
export type QuestionType = z.infer<typeof questionTypeSchema>;

const optionId = z.string().trim().min(1).max(20);
const marks = z.number().int().min(0).max(100);

/**
 * The question's text. A sum the question shows is not an answer to it, and the words may ask for
 * a form (wanted-form.ts); without the text neither can be told.
 */
const stem_md = z.string().optional();

/** One choice of a multiple-choice question, as stored in `questions.options`. */
export const mcqOptionSchema = z.object({
  id: optionId,
  text_md: z.string(),
});
export type McqOption = z.infer<typeof mcqOptionSchema>;

// Questions: what the engine needs from a `questions` row. `marks` is the mark for this
// question in its assessment (`assessment_questions.marks` when set, else `questions.marks`).

export const mcqQuestionSchema = z.object({
  type: z.literal('mcq'),
  marks,
  options: z
    .array(mcqOptionSchema)
    .min(2)
    .refine((opts) => new Set(opts.map((o) => o.id)).size === opts.length, {
      message: 'Option ids must be unique',
    }),
});
export const numericQuestionSchema = z.object({
  type: z.literal('numeric'),
  marks,
  options: z.null().optional(),
  stem_md,
});
export const exactQuestionSchema = z.object({
  type: z.literal('exact'),
  marks,
  options: z.null().optional(),
  stem_md,
});
export const markingQuestionSchema = z.discriminatedUnion('type', [
  mcqQuestionSchema,
  numericQuestionSchema,
  exactQuestionSchema,
]);
export type McqQuestion = z.infer<typeof mcqQuestionSchema>;
export type NumericQuestion = z.infer<typeof numericQuestionSchema>;
export type ExactQuestion = z.infer<typeof exactQuestionSchema>;
export type MarkingQuestion = z.infer<typeof markingQuestionSchema>;

// Answer keys: the jsonb in `question_keys.answer_key`.

/** `{ "correct": "b" }`: the id of the one correct option. */
export const mcqKeySchema = z.strictObject({
  correct: optionId,
});

/** What a numeric answer counts, when its words may stand around the number (labels.ts). */
/** `bearing` (W134) asks for three figures before any decimal point: `045`, not `45`. */
export const NUMBER_KINDS = ['position', 'multiplier', 'bearing'] as const;

/**
 * The form an answer must have when the question asks for one in words (docs/adr/0145,
 * wanted-form.ts). It holds back sums and other equal expressions: `in_terms_of_pi` and `formula`
 * take every one equal to the key, the others none, so a right one is then `wrong_form`. It says
 * nothing about one plain number: a decimal under `fraction` is right as before, and a fraction
 * under `decimal` is right where the key has `allow_fraction`.
 */
export const ANSWER_FORMS = [
  'in_terms_of_pi',
  'formula',
  'simplest',
  'expanded',
  'factorised',
  'power',
  'calculation',
  'fraction',
  'decimal',
  'number',
  'ratio',
  'standard_form',
] as const;
export type AnswerForm = (typeof ANSWER_FORMS)[number];

/** How a plain number may be written where the lesson teaches that form (docs/adr/0147). */
export const WRITTEN_FORMS = ['fraction', 'simplest_fraction', 'mixed_number', 'decimal'] as const;
export type WrittenForm = (typeof WRITTEN_FORMS)[number];

const unitList = z.array(z.string().trim().min(1).max(20)).min(1);

/**
 * `{ "value": 0.4 }` plus optional rules:
 * - `tolerance`: `{ "abs": 0.01 }` or `{ "rel": 0.001 }` (0.1%). Without it the answer must equal the value.
 * - `sig_figs` or `decimal_places`: the answer must be the value rounded to that precision and
 *   written with exactly that precision (`0.40` for 2 decimal places).
 * - `units`: accepted spellings of the unit, such as `["cm^2"]`; `cm2`, `cm²` and `CM^2` match too.
 *   With `unit_required` an answer without a unit is wrong; otherwise the unit may be left out.
 * - `form`: the form the question asks for in words, such as `decimal` (docs/adr/0145). Without it
 *   any calculation equal to the value is right: `10 x 10 x 3.14` for 314, `2/5` for 0.4.
 * - `written_as`: the only ways the number may be written, for a lesson that teaches the form
 *   (docs/adr/0147): `["mixed_number"]` takes `17 1/2`, not `17.5` or `35/2`.
 * - `unit_asked`: the question names the unit of its answer ("in metres"), so an equal amount in
 *   another unit is not one (docs/adr/0148). Without it `45 mg` is right for 0.045 g.
 * - `units_strict`: the lesson teaches the prefixes, so `ML` is a megalitre, not millilitres.
 * - `allow_fraction`: accept `2/5` for 0.4 whatever the form or the rounding asked for.
 * - `comparatives`: the comparative words of the stem (`["more"]` for "how many more…?"). With it,
 *   `4 more` and `4 more players` are read as `4` and `4 players`; an opposite word, such as
 *   `4 fewer`, is `incorrect` (docs/adr/0119). Without it a word after the number is not read.
 * - `kind`: `position` also reads `8th`, `position 8`, `22nd term`; `multiplier` also reads `×3`,
 *   `x3`, `scale factor 3`, `3 times` (labels.ts). A name and `=` (`x = 4`) is always read.
 *   `bearing` reads no extra words but needs three figures before any decimal point (`045`, `045°`);
 *   `45` is then the right value in the wrong form. Its value must be from 0 up to 360.
 */
export const numericKeySchema = z
  .strictObject({
    value: z.number(),
    tolerance: z
      .union([
        z.strictObject({ abs: z.number().min(0) }),
        z.strictObject({ rel: z.number().min(0).max(1) }),
      ])
      .optional(),
    sig_figs: z.number().int().min(1).max(15).optional(),
    decimal_places: z.number().int().min(0).max(10).optional(),
    units: unitList.optional(),
    unit_required: z.boolean().optional(),
    unit_asked: z.boolean().optional(),
    units_strict: z.boolean().optional(),
    allow_fraction: z.boolean().optional(),
    kind: z.enum(NUMBER_KINDS).optional(),
    written_as: z.array(z.enum(WRITTEN_FORMS)).min(1).max(WRITTEN_FORMS.length).optional(),
    form: z.enum(ANSWER_FORMS).optional(),
    comparatives: z
      .array(z.enum(COMPARATIVE_WORDS))
      .min(1)
      .max(COMPARATIVE_WORDS.length)
      .optional(),
  })
  .refine((k) => !(k.sig_figs !== undefined && k.decimal_places !== undefined), {
    message: 'Use sig_figs or decimal_places, not both',
  })
  .refine((k) => !k.unit_required || k.units !== undefined, {
    message: 'unit_required needs units',
  })
  .refine((k) => !k.written_as?.some((as) => as !== 'decimal') || k.allow_fraction, {
    message: 'written_as with a fraction or a mixed number needs allow_fraction',
  })
  .refine((k) => k.kind !== 'bearing' || (k.value >= 0 && k.value < 360), {
    message: 'A bearing is from 0 up to 360',
  });

/**
 * `{ "accepted": ["25pi"] }`: every accepted form. Answers and accepted forms are both normalised
 * (spaces, `×`, `*`, `π`/`pi`, fractions, powers, roots, order of terms and factors) before comparing,
 * so one accepted form covers `25π`, `25 pi`, `25*pi` and `\pi \times 25`.
 * Any other expression equal to an accepted form is right too, unless the question asks for a form
 * (`form`) or shows that expression itself (docs/adr/0145).
 * - `case_sensitive`: letters are compared ignoring case unless this is true.
 * - `units` and `unit_required`: as for numeric keys.
 */
export const exactKeySchema = z
  .strictObject({
    accepted: z.array(z.string().trim().min(1).max(MAX_ANSWER_LENGTH)).min(1),
    case_sensitive: z.boolean().optional(),
    form: z.enum(ANSWER_FORMS).optional(),
    units: unitList.optional(),
    unit_required: z.boolean().optional(),
    unit_asked: z.boolean().optional(),
    units_strict: z.boolean().optional(),
  })
  .refine((k) => !k.unit_required || k.units !== undefined, {
    message: 'unit_required needs units',
  });

export type McqKey = z.infer<typeof mcqKeySchema>;
export type NumericKey = z.infer<typeof numericKeySchema>;
export type ExactKey = z.infer<typeof exactKeySchema>;
export type AnswerKey = McqKey | NumericKey | ExactKey;

// Answers: the jsonb in `attempt_answers.answer`.

/** `{ "choice": "b" }` */
export const mcqAnswerSchema = z.strictObject({ choice: optionId });
/** Any `{ "text": ... }` answer, of any length; the engine reports a long one as `too_long`. */
export const anyTextAnswerSchema = z.strictObject({ text: z.string() });
/** `{ "text": "0.4" }`: the text as typed, so precision can be checked. */
export const numericAnswerSchema = z.strictObject({ text: z.string().max(MAX_ANSWER_LENGTH) });
/** `{ "text": "25π" }` */
export const exactAnswerSchema = z.strictObject({ text: z.string().max(MAX_ANSWER_LENGTH) });

export type McqAnswer = z.infer<typeof mcqAnswerSchema>;
export type NumericAnswer = z.infer<typeof numericAnswerSchema>;
export type ExactAnswer = z.infer<typeof exactAnswerSchema>;
export type Answer = McqAnswer | NumericAnswer | ExactAnswer;

const keySchemas = { mcq: mcqKeySchema, numeric: numericKeySchema, exact: exactKeySchema } as const;
const answerSchemas = {
  mcq: mcqAnswerSchema,
  numeric: numericAnswerSchema,
  exact: exactAnswerSchema,
} as const;

/** The schema of an answer key for a question type, for editors and Edge Functions. */
export function keySchemaFor<T extends QuestionType>(type: T): (typeof keySchemas)[T] {
  return keySchemas[type];
}

/** The schema of an answer for a question type, for clients and Edge Functions. */
export function answerSchemaFor<T extends QuestionType>(type: T): (typeof answerSchemas)[T] {
  return answerSchemas[type];
}
