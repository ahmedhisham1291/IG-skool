// An end-of-unit test (W66c, docs/adr/0067): `content/year-<n>/<unit>/unit-test.json`, one exam
// of the unit's section. Its items are questions of the unit's lesson packs, named by lesson
// folder and ref, or its own questions written like a pack's. By default only the spare questions
// of a pack are used: the kid has seen the others. A question of the lesson's quiz is always
// refused (the database never puts a quiz question in an exam); one of the lesson's exam needs
// `"reuse": true`, and its publish fails once a kid has finished that exam (adr 0074).
import { z } from 'zod';
import { POOL_SLOT_MAX } from '../pools/index.ts';
import type { LessonPack } from './pack.ts';
import {
  ASSESSMENT_QUESTIONS_MAX,
  coverKeySchema,
  formatPath,
  LESSON_PACK_MAX_BYTES,
  MAX_ATTEMPTS_MAX,
  packQuestionsSchema,
  refSchema,
  TIME_LIMIT_MAX_S,
  TIME_LIMIT_MIN_S,
} from './pack.ts';
import { withdrawnSchema } from './withdrawn.ts';

export const UNIT_TEST_FILE = 'unit-test.json';
export const UNIT_TEST_FORMAT = 'ig-skool/unit-test';
export const UNIT_TEST_VERSION = 1;

const folder = z
  .string()
  .max(80)
  .regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, { message: 'A lesson folder of this unit' });
const marks = z.number().int().min(1).max(100).optional();
/** Questions with the same slot are alternatives; each attempt shows one (docs/adr/0115). */
const slot = z.number().int().min(1).max(POOL_SLOT_MAX).optional();

/** A question of a lesson pack of the unit, by its folder and ref. */
export const unitTestLessonItemSchema = z.strictObject({
  lesson: folder,
  ref: refSchema,
  marks,
  slot,
  /**
   * Allows a question of the lesson's exam. The publish is refused once a kid has finished that
   * exam (its answers may have been shown); never allows a quiz question.
   */
  reuse: z.literal(true).optional(),
});
/** A question of the unit test's own `questions`, by ref. */
export const unitTestOwnItemSchema = z.strictObject({
  ref: refSchema,
  marks,
  slot,
  /**
   * The lesson that teaches this question, by its key (`year-8/01-integers/1-4-indices`): a kid's
   * results lead to it (docs/adr/0183).
   */
  teaches: coverKeySchema.optional(),
});

export const unitTestSchema = z
  .strictObject({
    format: z.literal(UNIT_TEST_FORMAT),
    version: z.literal(UNIT_TEST_VERSION),
    title: z.string().trim().min(1).max(160),
    /** The chapter has no exam for now (docs/adr/0129). */
    withdrawn: withdrawnSchema.optional(),
    /** Left out: the admin's exam default from the settings (30 minutes until changed). */
    time_limit_s: z.number().int().min(TIME_LIMIT_MIN_S).max(TIME_LIMIT_MAX_S).optional(),
    /** Left out: the admin's exam default from the settings (2 until changed). */
    max_attempts: z.number().int().min(1).max(MAX_ATTEMPTS_MAX).optional(),
    questions: packQuestionsSchema.optional(),
    items: z
      .array(z.union([unitTestLessonItemSchema, unitTestOwnItemSchema]))
      .min(1)
      .max(ASSESSMENT_QUESTIONS_MAX),
  })
  .superRefine((test, ctx) => {
    const own = new Set<string>();
    test.questions?.forEach((q, index) => {
      if (own.has(q.ref))
        ctx.addIssue({
          code: 'custom',
          path: ['questions', index, 'ref'],
          message: `The ref "${q.ref}" is used twice`,
        });
      own.add(q.ref);
    });
    const seen = new Set<string>();
    const used = new Set<string>();
    test.items.forEach((item, index) => {
      const path = ['items', index];
      const id = 'lesson' in item ? `${item.lesson}/${item.ref}` : item.ref;
      if (seen.has(id)) ctx.addIssue({ code: 'custom', path, message: `"${id}" is listed twice` });
      seen.add(id);
      if ('lesson' in item) return;
      used.add(item.ref);
      if (!own.has(item.ref))
        ctx.addIssue({
          code: 'custom',
          path,
          message: `No own question has the ref "${item.ref}"`,
        });
    });
    test.questions?.forEach((q, index) => {
      if (!used.has(q.ref))
        ctx.addIssue({
          code: 'custom',
          path: ['questions', index, 'ref'],
          message: `The question "${q.ref}" is in no item`,
        });
    });
  });

export type UnitTest = z.output<typeof unitTestSchema>;
export type UnitTestItem = UnitTest['items'][number];

export type UnitTestParse =
  | { ok: true; test: UnitTest }
  | { ok: false; reason: 'too_large' | 'not_json' | 'invalid'; issues: string[] };

/** Reads a `unit-test.json` text; each issue names its place in the file. */
export function parseUnitTest(text: string): UnitTestParse {
  if (new TextEncoder().encode(text).length > LESSON_PACK_MAX_BYTES)
    return { ok: false, reason: 'too_large', issues: [] };
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return { ok: false, reason: 'not_json', issues: [] };
  }
  const parsed = unitTestSchema.safeParse(json);
  if (parsed.success) return { ok: true, test: parsed.data };
  return {
    ok: false,
    reason: 'invalid',
    issues: parsed.error.issues
      .slice(0, 20)
      .map((issue) => `${formatPath(issue.path) || '(file)'}: ${issue.message}`),
  };
}

/** True for an item that names a lesson question. */
export function isLessonItem(
  item: UnitTestItem,
): item is z.output<typeof unitTestLessonItemSchema> {
  return 'lesson' in item;
}

/**
 * The problems of a unit test against the unit's lesson packs (by lesson folder): a folder that
 * is not a lesson of the unit, a ref that is not in the pack, a question of the lesson's quiz
 * (the database refuses a quiz question in an exam, so `reuse` cannot help) or a question of the
 * lesson's exam without `"reuse": true`, or a question of a withdrawn lesson (docs/adr/0129) while
 * the unit test itself is not withdrawn.
 */
export function checkUnitTestRefs(
  test: UnitTest,
  packs: ReadonlyMap<string, LessonPack>,
): string[] {
  const problems: string[] = [];
  test.items.forEach((item, index) => {
    if (!isLessonItem(item)) return;
    const at = `items[${index}] ${item.lesson}/${item.ref}`;
    const pack = packs.get(item.lesson);
    if (!pack) return problems.push(`${at}: no lesson folder ${item.lesson} in this unit`);
    if (!pack.questions.some((q) => q.ref === item.ref))
      return problems.push(`${at}: no question with this ref in the pack`);
    if (pack.lesson.withdrawn && !test.withdrawn)
      problems.push(
        `${at}: the lesson is withdrawn; use a question of another lesson, or withdraw the unit test too`,
      );
    const inLesson = (kind: 'quiz' | 'exam') =>
      pack[kind]?.questions.some((q) => q.ref === item.ref) ?? false;
    if (inLesson('quiz'))
      problems.push(
        `${at}: in the lesson's quiz, and a quiz question can never be in a unit test (an exam); use a spare or an own question`,
      );
    else if (inLesson('exam') && !item.reuse)
      problems.push(
        `${at}: in the lesson's exam; add "reuse": true to use it (publishing fails once a kid has finished that exam)`,
      );
    return undefined;
  });
  return problems;
}
