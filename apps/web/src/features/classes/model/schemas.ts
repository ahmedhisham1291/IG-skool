// Inputs of the class actions. Server actions parse them again; unknown fields are refused.
// The database keeps its own checks (name length, roles of teacher and members).

import { z } from 'zod';

import { strings } from '@/strings';

export const CLASS_NAME_MAX = 120;
export const SEARCH_MIN = 2;
export const SEARCH_MAX = 254;

const t = strings.classes.form;

export const classNameField = z
  .string()
  .trim()
  .min(1, t.nameRequired)
  .max(CLASS_NAME_MAX, t.nameTooLong(CLASS_NAME_MAX));

export const createClassSchema = z.strictObject({
  name: classNameField,
  subjectId: z.uuid(t.subjectRequired),
  teacherId: z.uuid().nullable(),
});

export const updateClassSchema = z.strictObject({
  id: z.uuid(),
  name: classNameField,
  teacherId: z.uuid().nullable(),
});

export const idSchema = z.strictObject({ id: z.uuid() });

export const memberSchema = z.strictObject({ classId: z.uuid(), kidId: z.uuid() });

export const searchSchema = z.strictObject({
  query: z.string().trim().min(SEARCH_MIN).max(SEARCH_MAX),
});

/** The class form in the browser: the teacher select uses '' for "no teacher yet". */
export const classFormSchema = z.object({
  name: classNameField,
  subjectId: z.string().min(1, t.subjectRequired),
  teacherId: z.string(),
});
export type ClassFormValues = z.infer<typeof classFormSchema>;
