// The lesson pack: one lesson, its questions with keys and solutions, its quiz and its exam, as
// one JSON file, so lessons can be prepared as files and moved between projects.
// docs/LESSON_PACK.md documents it with a complete example.

import { z } from 'zod';

import {
  FIGURE_FIELDS,
  figureFieldProblems,
  type PackFigureFields,
  packFigureFieldsSchema,
} from '../figures/pack-fields.ts';
import { labSlugSchema } from '../labs/index.ts';
import { POOL_SLOT_MAX, unevenSlots } from '../pools/index.ts';
import { lessonMistakesSchema } from './mistakes.ts';
import { authoredQuestionSchema } from './question.ts';
import { withdrawnSchema } from './withdrawn.ts';

export const LESSON_PACK_FORMAT = 'ig-skool/lesson-pack';
export const LESSON_PACK_VERSION = 1;
/** Largest pack file the panel reads, in bytes. */
export const LESSON_PACK_MAX_BYTES = 1_000_000;
export const PACK_QUESTIONS_MAX = 200;
/** A quiz or an exam shows one question per slot; its bank may hold all of a pack's (docs/adr/0188). */
export const ASSESSMENT_QUESTIONS_MAX = 240;
export const TIME_LIMIT_MIN_S = 60;
export const TIME_LIMIT_MAX_S = 4 * 60 * 60;
export const MAX_ATTEMPTS_MAX = 10;
/**
 * The product's exam defaults (CLAUDE.md, "Product rules"): what the database falls back to when
 * the admin has not set `exam.default_*`. Packs and the builder send no limits of their own when
 * left empty, so the database trigger set_exam_defaults applies the admin's settings (W37).
 */
export const EXAM_DEFAULTS = { time_limit_s: 1800, max_attempts: 2 } as const;

export const refSchema = z.string().regex(/^[a-z0-9][a-z0-9_-]{0,39}$/, {
  message: 'Use 1 to 40 lower-case letters, digits, - and _',
});

/** What a lesson may teach that changes how its answers are marked (docs/adr/0147). */
export const LESSON_SKILLS = ['arithmetic', 'number_form', 'units'] as const;
export type LessonSkill = (typeof LESSON_SKILLS)[number];

const itemSchema = z.strictObject({
  ref: refSchema,
  /** The mark in this quiz or exam; the question's own marks when left out. */
  marks: z.number().int().min(1).max(100).optional(),
  /**
   * The slot the question fills (docs/adr/0115): questions with the same slot are alternatives of
   * equal marks on one skill, and each attempt shows one of them. Left out: a slot of its own.
   */
  slot: z.number().int().min(1).max(POOL_SLOT_MAX).optional(),
});

const itemsSchema = z.array(itemSchema).min(1).max(ASSESSMENT_QUESTIONS_MAX);

const title = z.string().trim().min(1).max(160);

export const packQuizSchema = z.strictObject({ title, questions: itemsSchema });

export const packExamSchema = z.strictObject({
  title,
  /** Left out: the admin's default from the settings, applied by the database. */
  time_limit_s: z.number().int().min(TIME_LIMIT_MIN_S).max(TIME_LIMIT_MAX_S).optional(),
  /** Left out: the admin's default from the settings, applied by the database. */
  max_attempts: z.number().int().min(1).max(MAX_ATTEMPTS_MAX).optional(),
  questions: itemsSchema,
});

/** Each question is its `ref` plus an authored question; issues keep their place in the file. */
export const packQuestionsSchema = z
  .array(z.unknown())
  .max(PACK_QUESTIONS_MAX)
  .transform((items, ctx) => {
    const out: PackQuestion[] = [];
    items.forEach((item, index) => {
      const ref = z.object({ ref: refSchema }).safeParse(item);
      const isFigure = (k: string) => (FIGURE_FIELDS as readonly string[]).includes(k);
      const fields = item !== null && typeof item === 'object' ? Object.entries(item) : null;
      const body = fields
        ? Object.fromEntries(fields.filter(([k]) => k !== 'ref' && !isFigure(k)))
        : item;
      const question = authoredQuestionSchema.safeParse(body);
      const figures = packFigureFieldsSchema.safeParse(
        Object.fromEntries((fields ?? []).filter(([k]) => isFigure(k))),
      );
      for (const part of [ref, question, figures]) {
        for (const issue of part.error?.issues ?? []) {
          ctx.addIssue({ code: 'custom', path: [index, ...issue.path], message: issue.message });
        }
      }
      if (question.success && figures.success) {
        for (const p of figureFieldProblems(question.data, figures.data)) {
          ctx.addIssue({ code: 'custom', path: [index, p.field], message: p.message });
        }
      }
      if (ref.success && question.success && figures.success)
        out.push({ ref: ref.data.ref, ...question.data, ...figures.data });
    });
    return out;
  });

/** Every recap item's title starts with this (the owner, 20 Dec 2026; docs/adr/0112). */
export const RECAP_TITLE_PREFIX = 'Recap: ';

// A lesson's key under content/: `year-<n>/<unit folder>/<lesson folder>`.
export const coverKeySchema = z
  .string()
  .regex(/^year-(7|8|9|1[0-2])\/[a-z0-9-]{1,80}\/[a-z0-9-]{1,120}$/);

export const lessonPackSchema = z
  .strictObject({
    format: z.literal(LESSON_PACK_FORMAT),
    version: z.literal(LESSON_PACK_VERSION),
    lesson: z.strictObject({
      title,
      summary: z.string().trim().max(500).default(''),
      notes_md: z.string().max(100_000).default(''),
      /** The lab bundled with the apps for this lesson (docs/adr/0034). */
      lab_slug: labSlugSchema.optional(),
      /** A one-topic lesson, or a recap item over several lessons (docs/adr/0112). */
      kind: z.enum(['lesson', 'recap']).default('lesson'),
      /** A recap item's lessons, by their content keys (`year-8/<unit>/<lesson>`). */
      covers: z.array(coverKeySchema).min(1).max(20).optional(),
      /** The common mistakes of a one-topic lesson (docs/adr/0112). */
      mistakes: lessonMistakesSchema.default([]),
      /**
       * A one-topic lesson of the map shown before it has a quiz (docs/adr/0117): it may have no
       * questions, and it has no quiz or exam until the flag is removed.
       */
      coming_soon: z.boolean().optional(),
      /**
       * What the lesson teaches, where that changes the marking (docs/adr/0147): with `arithmetic`
       * a typed sum is not an answer, with `number_form` a number must be written as asked; an
       * empty list where neither is the skill. The key check asks every pack with typed questions
       * for it. Read by that check only, which asks each question's key to say so; it is not stored.
       */
      skill: z.array(z.enum(LESSON_SKILLS)).max(LESSON_SKILLS.length).optional(),
      /** Taken out of what kids see, by the books (docs/adr/0129). */
      withdrawn: withdrawnSchema.optional(),
    }),
    questions: packQuestionsSchema,
    quiz: packQuizSchema.optional(),
    exam: packExamSchema.optional(),
  })
  .superRefine((pack, ctx) => {
    // A one-topic lesson has questions; a recap item may have none left (docs/adr/0112), and a
    // coming-soon lesson none yet (docs/adr/0117).
    const soon = pack.lesson.coming_soon === true;
    if (soon && pack.lesson.kind === 'recap') {
      ctx.addIssue({
        code: 'custom',
        path: ['lesson', 'coming_soon'],
        message: 'Only a one-topic lesson is coming soon',
      });
    }
    for (const kind of ['quiz', 'exam'] as const)
      if (soon && pack[kind]) {
        ctx.addIssue({
          code: 'custom',
          path: [kind],
          message: `A coming-soon lesson has no ${kind}; remove coming_soon once its quiz is ready`,
        });
      }
    if (pack.lesson.kind !== 'recap' && !soon && pack.questions.length === 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['questions'],
        message: 'A lesson needs at least one question',
      });
    }
    if (pack.lesson.covers && pack.lesson.kind !== 'recap') {
      ctx.addIssue({
        code: 'custom',
        path: ['lesson', 'covers'],
        message: 'Only a recap item covers lessons',
      });
    }
    if (pack.lesson.kind === 'recap' && !pack.lesson.title.startsWith(RECAP_TITLE_PREFIX)) {
      ctx.addIssue({
        code: 'custom',
        path: ['lesson', 'title'],
        message: `A recap item's title starts with "${RECAP_TITLE_PREFIX}"`,
      });
    }
    if (pack.lesson.kind === 'recap' && pack.lesson.mistakes.length > 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['lesson', 'mistakes'],
        message: 'A recap item has no common mistakes',
      });
    }
    const refs = new Set<string>();
    pack.questions.forEach((q, index) => {
      if (refs.has(q.ref)) {
        ctx.addIssue({
          code: 'custom',
          path: ['questions', index, 'ref'],
          message: `The ref "${q.ref}" is used twice`,
        });
      }
      refs.add(q.ref);
    });
    for (const kind of ['quiz', 'exam'] as const) {
      const seen = new Set<string>();
      pack[kind]?.questions.forEach((item, index) => {
        const path = [kind, 'questions', index, 'ref'];
        if (!refs.has(item.ref)) {
          ctx.addIssue({ code: 'custom', path, message: `No question has the ref "${item.ref}"` });
        } else if (seen.has(item.ref)) {
          ctx.addIssue({ code: 'custom', path, message: `The ref "${item.ref}" is listed twice` });
        }
        seen.add(item.ref);
      });
    }
    // Every alternative of a slot carries the same marks, so every attempt totals the same.
    const marksOf = new Map(pack.questions.map((q) => [q.ref, q.marks]));
    for (const kind of ['quiz', 'exam'] as const) {
      const items = (pack[kind]?.questions ?? []).map((item, position) => ({
        id: item.ref,
        position,
        marks: item.marks ?? marksOf.get(item.ref) ?? 1,
        slot: item.slot ?? null,
      }));
      for (const slot of unevenSlots(items))
        ctx.addIssue({
          code: 'custom',
          path: [kind, 'questions'],
          message: `Slot ${slot} holds questions of different marks; its alternatives carry the same marks`,
        });
    }
    // The quiz shows each solution after a try: a question in both would give the exam away.
    const inQuiz = new Set(pack.quiz?.questions.map((item) => item.ref) ?? []);
    pack.exam?.questions.forEach((item, index) => {
      if (inQuiz.has(item.ref)) {
        ctx.addIssue({
          code: 'custom',
          path: ['exam', 'questions', index, 'ref'],
          message: `The ref "${item.ref}" is in the quiz too; a question is in the quiz or the exam`,
        });
      }
    });
  });

export type PackQuestion = { ref: string } & z.output<typeof authoredQuestionSchema> &
  PackFigureFields;
export type LessonPack = z.output<typeof lessonPackSchema>;
export type LessonPackInput = z.input<typeof lessonPackSchema>;

export interface PackIssue {
  /** Where in the file, such as `questions[2].answer_key.correct`. */
  path: string;
  message: string;
}

export type PackParseResult =
  | { ok: true; pack: LessonPack }
  | { ok: false; reason: 'too_large' | 'not_json' | 'invalid'; issues: PackIssue[] };

/** Formats a zod path as `questions[2].answer_key`. */
export function formatPath(path: ReadonlyArray<PropertyKey>): string {
  return path
    .map((part, i) =>
      typeof part === 'number' ? `[${part}]` : `${i === 0 ? '' : '.'}${String(part)}`,
    )
    .join('');
}

const MAX_ISSUES = 50;

/** Reads a pack from the text of a file. Never throws. */
export function parseLessonPack(text: string): PackParseResult {
  if (new TextEncoder().encode(text).length > LESSON_PACK_MAX_BYTES) {
    return { ok: false, reason: 'too_large', issues: [] };
  }
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'not_json', issues: [] };
  }
  const parsed = lessonPackSchema.safeParse(json);
  if (parsed.success) return { ok: true, pack: parsed.data };
  return {
    ok: false,
    reason: 'invalid',
    issues: parsed.error.issues
      .slice(0, MAX_ISSUES)
      .map((issue) => ({ path: formatPath(issue.path), message: issue.message })),
  };
}
