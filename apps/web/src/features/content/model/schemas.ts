// Inputs of the content actions. The same schema checks the form in the browser and the input
// of the server action; the database checks the same limits again.

import { isSchoolYear, labSlugSchema, type SchoolYear } from '@ig-skool/shared';
import { z } from 'zod';

import { strings } from '@/strings';
import { SLUG_MAX, SLUG_PATTERN } from './slug';

const f = strings.content.forms;

export const CONTENT_KINDS = ['subject', 'section', 'lesson'] as const;
export type ContentKind = (typeof CONTENT_KINDS)[number];

/** Title limits of the subjects, sections and lessons tables. */
export const TITLE_MAX: Record<ContentKind, number> = { subject: 120, section: 120, lesson: 160 };
export const SUMMARY_MAX = 500;
export const NOTES_MAX = 60_000;

export const titleField = (kind: ContentKind) =>
  z.string().trim().min(1, f.titleRequired).max(TITLE_MAX[kind], f.titleLong(TITLE_MAX[kind]));

export const slugField = z
  .string()
  .trim()
  .min(1, f.slugInvalid)
  .max(SLUG_MAX, f.slugInvalid)
  .regex(SLUG_PATTERN, f.slugInvalid);

/** The school year of a subject (adr 0033); the database checks the same range. */
export const schoolYearField = z
  .unknown()
  .pipe(z.custom<SchoolYear>(isSchoolYear, { message: f.schoolYearInvalid }));

export const subjectFormSchema = z.strictObject({
  title: titleField('subject'),
  slug: slugField,
  schoolYear: schoolYearField,
});

export type TitleForm = { title: string };

export const createSchema = z.discriminatedUnion('kind', [
  z.strictObject({
    kind: z.literal('subject'),
    title: titleField('subject'),
    slug: slugField,
    schoolYear: schoolYearField,
  }),
  z.strictObject({ kind: z.literal('section'), parentId: z.uuid(), title: titleField('section') }),
  z.strictObject({ kind: z.literal('lesson'), parentId: z.uuid(), title: titleField('lesson') }),
]);
export type CreateInput = z.input<typeof createSchema>;

export const renameSchema = z.discriminatedUnion('kind', [
  z.strictObject({
    kind: z.literal('subject'),
    id: z.uuid(),
    title: titleField('subject'),
    slug: slugField,
    schoolYear: schoolYearField,
  }),
  z.strictObject({ kind: z.literal('section'), id: z.uuid(), title: titleField('section') }),
]);
export type RenameInput = z.input<typeof renameSchema>;

export const removeSchema = z.strictObject({ kind: z.enum(CONTENT_KINDS), id: z.uuid() });
export type RemoveInput = z.input<typeof removeSchema>;

export const publishSchema = z.strictObject({
  kind: z.enum(['subject', 'section']),
  id: z.uuid(),
  published: z.boolean(),
});
export type PublishInput = z.input<typeof publishSchema>;

/** One lesson, or every lesson of a chapter, Free or Pro (docs/adr/0127). */
export const lessonsFreeSchema = z.strictObject({
  kind: z.enum(['section', 'lesson']),
  id: z.uuid(),
  free: z.boolean(),
});
export type LessonsFreeInput = z.infer<typeof lessonsFreeSchema>;

export const reorderSchema = z.discriminatedUnion('kind', [
  z.strictObject({ kind: z.literal('subject'), ids: z.array(z.uuid()).min(1).max(200) }),
  z.strictObject({
    kind: z.literal('section'),
    parentId: z.uuid(),
    ids: z.array(z.uuid()).min(1).max(200),
  }),
  z.strictObject({
    kind: z.literal('lesson'),
    parentId: z.uuid(),
    ids: z.array(z.uuid()).min(1).max(200),
  }),
]);
export type ReorderInput = z.input<typeof reorderSchema>;

export const lessonFormSchema = z.strictObject({
  title: titleField('lesson'),
  summary: z.string().trim().max(SUMMARY_MAX, f.summaryLong),
  notesMd: z.string().max(NOTES_MAX, f.notesLong),
  /** The lab bundled with the apps, or '' for none (docs/adr/0034). */
  labSlug: z.union([z.literal(''), labSlugSchema]),
});
export type LessonForm = z.input<typeof lessonFormSchema>;

export const saveLessonSchema = lessonFormSchema.extend({
  id: z.uuid(),
  status: z.enum(['draft', 'published']),
  /** The lesson's updated_at when the form was loaded; a newer row refuses the save. */
  expectedUpdatedAt: z.iso.datetime({ offset: true }),
});
export type SaveLessonInput = z.input<typeof saveLessonSchema>;
