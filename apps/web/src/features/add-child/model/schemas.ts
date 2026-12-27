// The rules of "Add a child": those of create-kid's own schema, shown field by field in the form
// and checked again in the server actions.

import {
  firstNameSchema,
  schoolYearSchema,
  usernameSchema,
  type CreateKidRequest,
} from '@ig-skool/shared';
import { z } from 'zod';

import { strings } from '@/strings';

const c = strings.people.addChild.validation;

export const addChildFormSchema = z.object({
  firstName: z.string().refine((s) => firstNameSchema.safeParse(s).success, c.firstName),
  username: z.string().refine((s) => usernameSchema.safeParse(s).success, c.username),
  schoolYear: z.string().refine((s) => schoolYearSchema.safeParse(Number(s)).success, c.schoolYear),
  agreed: z.boolean().refine((b) => b, c.agreed),
});
export type AddChildForm = z.infer<typeof addChildFormSchema>;

/** What the form sends. It names no parent: a parent's own id comes from the session. */
export const childSchema = z.strictObject({
  firstName: firstNameSchema,
  username: usernameSchema,
  schoolYear: schoolYearSchema,
  consentVersion: z.string().min(1).max(40),
  agreed: z.literal(true),
});
export type ChildInput = Omit<z.input<typeof childSchema>, 'schoolYear'> & { schoolYear: number };

/** The child as create-kid and admin-create-kid take it. */
export function toKidFields(child: z.output<typeof childSchema>): CreateKidRequest {
  return {
    first_name: child.firstName,
    username: child.username,
    school_year: child.schoolYear,
    consent_text_version: child.consentVersion,
  };
}
