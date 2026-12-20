// The quiz and exam builder: form values, the payload for save_assessment, and list helpers.

import {
  ASSESSMENT_QUESTIONS_MAX,
  attemptMarks,
  groupSlots,
  MAX_ATTEMPTS_MAX,
  QUESTION_MARKS_MAX,
  TIME_LIMIT_MAX_S,
  TIME_LIMIT_MIN_S,
  toAsciiDigits,
  type QuestionType,
  type SlotItem,
} from '@ig-skool/shared';
import { z } from 'zod';

export type AssessmentKind = 'quiz' | 'exam';
export type Placement = 'none' | 'lesson' | 'section';

export interface BuilderItem {
  questionId: string;
  stem: string;
  type: QuestionType;
  /** The mark in this assessment, as typed. */
  marks: string;
  /**
   * The question's slot (docs/adr/0115), read only: the content packs set it and the database
   * keeps it on save. Null or absent: a slot of its own, as for every question added here.
   */
  slot?: number | null;
}

export interface AssessmentFormValues {
  kind: AssessmentKind;
  title: string;
  placement: Placement;
  lessonId: string;
  sectionId: string;
  timeLimitMin: string;
  maxAttempts: string;
  published: boolean;
  items: BuilderItem[];
}

/**
 * A new quiz or exam. The exam limits start empty: an empty limit is sent as null and the
 * database fills it from the admin's settings (set_exam_defaults), the one source of defaults.
 */
export function emptyAssessmentValues(): AssessmentFormValues {
  return {
    kind: 'quiz',
    title: '',
    placement: 'none',
    lessonId: '',
    sectionId: '',
    timeLimitMin: '',
    maxAttempts: '',
    published: false,
    items: [],
  };
}

const uuid = z.uuid();
const kindSchema = z.enum(['quiz', 'exam']);
const firstOf = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/**
 * The new quiz or exam page: blank, or attached to one lesson when the address names it
 * (`?lesson=<id>&kind=exam`, from the lesson page). Anything else in the address is ignored.
 */
export function newAssessmentValues(
  params: Record<string, string | string[] | undefined>,
): AssessmentFormValues {
  const blank = emptyAssessmentValues();
  const lesson = uuid.safeParse(firstOf(params.lesson));
  if (!lesson.success) return blank;
  const kind = kindSchema.safeParse(firstOf(params.kind));
  return {
    ...blank,
    kind: kind.success ? kind.data : 'quiz',
    placement: 'lesson',
    lessonId: lesson.data,
  };
}

/** What the server action receives and checks again. */
export const assessmentInputSchema = z
  .strictObject({
    id: uuid.nullable(),
    kind: kindSchema,
    title: z.string().trim().min(1).max(160),
    lesson_id: uuid.nullable(),
    section_id: uuid.nullable(),
    time_limit_s: z.number().int().min(TIME_LIMIT_MIN_S).max(TIME_LIMIT_MAX_S).nullable(),
    max_attempts: z.number().int().min(1).max(MAX_ATTEMPTS_MAX).nullable(),
    published: z.boolean(),
    /** The version the builder was loaded with; required to update (checked by the action). */
    expected_updated_at: z.iso.datetime({ offset: true }).nullable(),
    items: z
      .array(
        z.strictObject({
          question_id: uuid,
          marks: z.number().int().min(1).max(QUESTION_MARKS_MAX),
        }),
      )
      .max(ASSESSMENT_QUESTIONS_MAX)
      .refine((items) => new Set(items.map((i) => i.question_id)).size === items.length),
  })
  .superRefine((a, ctx) => {
    if (a.lesson_id && a.section_id)
      ctx.addIssue({ code: 'custom', path: ['lesson_id'], message: 'one' });
    // A quiz has no limits; an exam's null limit takes the admin's default in the database.
    if (a.kind === 'quiz' && a.time_limit_s !== null)
      ctx.addIssue({ code: 'custom', path: ['time_limit_s'], message: 'kind' });
    if (a.kind === 'quiz' && a.max_attempts !== null)
      ctx.addIssue({ code: 'custom', path: ['max_attempts'], message: 'kind' });
    if (a.published && a.items.length === 0)
      ctx.addIssue({ code: 'custom', path: ['items'], message: 'empty' });
  });

export type AssessmentInput = z.infer<typeof assessmentInputSchema>;

export type BuilderField =
  'title' | 'lessonId' | 'sectionId' | 'timeLimitMin' | 'maxAttempts' | 'items' | 'marks';

export type AssessmentCheck =
  { ok: true; input: AssessmentInput } | { ok: false; errors: Partial<Record<BuilderField, true>> };

function whole(text: string): number {
  const t = toAsciiDigits(text.trim());
  return /^\d+$/.test(t) ? Number(t) : Number.NaN;
}

/** An exam limit as typed: empty means the admin's default (null), else a whole number. */
function limit(text: string, scale = 1): number | null {
  return text.trim() === '' ? null : whole(text) * scale;
}

export function toAssessmentInput(
  values: AssessmentFormValues,
  id: string | null,
  version: string | null = null,
): AssessmentInput {
  const exam = values.kind === 'exam';
  return {
    id,
    kind: values.kind,
    title: values.title,
    lesson_id: values.placement === 'lesson' ? values.lessonId || 'missing' : null,
    section_id: values.placement === 'section' ? values.sectionId || 'missing' : null,
    time_limit_s: exam ? limit(values.timeLimitMin, 60) : null,
    max_attempts: exam ? limit(values.maxAttempts) : null,
    published: values.published,
    expected_updated_at: version,
    items: values.items.map((item) => ({ question_id: item.questionId, marks: whole(item.marks) })),
  };
}

const FIELD_BY_PATH: Record<string, BuilderField> = {
  title: 'title',
  lesson_id: 'lessonId',
  section_id: 'sectionId',
  time_limit_s: 'timeLimitMin',
  max_attempts: 'maxAttempts',
  items: 'items',
};

export function checkAssessment(
  values: AssessmentFormValues,
  id: string | null,
  version: string | null = null,
): AssessmentCheck {
  const parsed = assessmentInputSchema.safeParse(toAssessmentInput(values, id, version));
  if (parsed.success) return { ok: true, input: parsed.data };
  const errors: Partial<Record<BuilderField, true>> = {};
  for (const issue of parsed.error.issues) {
    const [head, , leaf] = issue.path;
    const field = head === 'items' && leaf === 'marks' ? 'marks' : FIELD_BY_PATH[String(head)];
    if (field) errors[field] = true;
  }
  return { ok: false, errors };
}

/** Moves one item up (-1) or down (+1); out of range leaves the list as it was. */
export function moveItem<T>(items: readonly T[], index: number, delta: -1 | 1): T[] {
  const target = index + delta;
  const next = [...items];
  if (index < 0 || index >= items.length || target < 0 || target >= items.length) return next;
  const [moved] = next.splice(index, 1);
  if (moved !== undefined) next.splice(target, 0, moved);
  return next;
}

/** What kids get of a quiz or exam: one question per slot (docs/adr/0115). */
export interface PoolSize {
  /** Questions in one attempt: one per slot. */
  questions: number;
  /** Every question of the assessment, alternatives included. */
  alternatives: number;
  /** The marks of one attempt: one alternative per slot. */
  marks: number;
}

/** The size of an assessment's items, by the slot rules of packages/shared. */
export function poolSize(items: readonly SlotItem[]): PoolSize {
  return {
    questions: groupSlots(items).length,
    alternatives: items.length,
    marks: attemptMarks(items),
  };
}

/** The builder's items as slot items: their order is their position; unreadable marks are 0. */
function asSlotItems(items: readonly BuilderItem[]) {
  return items.map((item, position) => {
    const marks = whole(item.marks);
    return {
      id: item.questionId,
      position,
      marks: Number.isNaN(marks) ? 0 : marks,
      slot: item.slot ?? null,
      item,
    };
  });
}

/** The builder's items grouped by slot, as kids meet them: one question of each group. */
export function builderSlots(items: readonly BuilderItem[]): BuilderItem[][] {
  return groupSlots(asSlotItems(items)).map((group) => group.map((g) => g.item));
}

export function builderSize(items: readonly BuilderItem[]): PoolSize {
  return poolSize(asSlotItems(items));
}

/** The marks of one attempt as typed so far; unreadable marks count as 0. */
export function totalMarks(items: ReadonlyArray<BuilderItem>): number {
  return builderSize(items).marks;
}

/** Moves one slot, with all its alternatives, up (-1) or down (+1). */
export function moveSlot(
  items: readonly BuilderItem[],
  index: number,
  delta: -1 | 1,
): BuilderItem[] {
  return moveItem(builderSlots(items), index, delta).flat();
}

/** Gives every alternative of one slot the same marks, as the database requires. */
export function setSlotMarks(
  items: readonly BuilderItem[],
  index: number,
  marks: string,
): BuilderItem[] {
  const ids = new Set(builderSlots(items)[index]?.map((i) => i.questionId));
  return items.map((item) => (ids.has(item.questionId) ? { ...item, marks } : item));
}
