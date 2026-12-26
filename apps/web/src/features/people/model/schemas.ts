// Inputs of the people actions. The actions parse them again on the server.

import { firstNameSchema, schoolYearSchema, usernameSchema } from '@ig-skool/shared';
import { z } from 'zod';

import { strings } from '@/strings';

export const personIdSchema = z.strictObject({ userId: z.uuid() });
export type PersonIdInput = z.infer<typeof personIdSchema>;

/** Disabling needs a reason; enabling does not. */
export const setDeactivatedSchema = z.union([
  z.strictObject({
    userId: z.uuid(),
    deactivated: z.literal(true),
    reason: z.string().trim().min(3).max(300),
  }),
  z.strictObject({ userId: z.uuid(), deactivated: z.literal(false) }),
]);
export type SetDeactivatedInput = z.infer<typeof setDeactivatedSchema>;

const v = strings.people.invite.validation;

/** Inviting a teacher or a parent. The limits are those of the functions' own schema. */
export const invitePersonSchema = z.strictObject({
  email: z
    .string()
    .trim()
    .min(1, v.emailRequired)
    .max(254, v.emailInvalid)
    .pipe(z.email(v.emailInvalid))
    .transform((e) => e.toLowerCase()),
  displayName: z.string().trim().min(1, v.nameRequired).max(80, v.nameLong),
});
export type InvitePersonInput = z.input<typeof invitePersonSchema>;
export const inviteParentSchema = invitePersonSchema;

/**
 * The invite form. A parent's address is typed twice: whoever opens the link gets the account and
 * the children already in it (docs/adr/0130).
 */
export const inviteFormSchema = (twice: boolean) =>
  z
    .object({ ...invitePersonSchema.shape, repeatEmail: z.string() })
    .refine((f) => !twice || f.repeatEmail.trim().toLowerCase() === f.email, {
      path: ['repeatEmail'],
      message: v.emailDiffers,
    });
export type InviteForm = z.input<ReturnType<typeof inviteFormSchema>>;

const c = strings.people.addChild.validation;

/** The fields of "Add a child". The rules are those of create-kid's own schema. */
export const addChildFormSchema = z.object({
  firstName: z.string().refine((s) => firstNameSchema.safeParse(s).success, c.firstName),
  username: z.string().refine((s) => usernameSchema.safeParse(s).success, c.username),
  schoolYear: z.string().refine((s) => schoolYearSchema.safeParse(Number(s)).success, c.schoolYear),
  agreed: z.boolean().refine((b) => b, c.agreed),
});
export type AddChildForm = z.infer<typeof addChildFormSchema>;

export const addChildSchema = z.strictObject({
  /** Null: the admin's own account. */
  parentId: z.uuid().nullable(),
  firstName: firstNameSchema,
  username: usernameSchema,
  schoolYear: schoolYearSchema,
  consentVersion: z.string().min(1).max(40),
  agreed: z.literal(true),
});
export type AddChildInput = Omit<z.input<typeof addChildSchema>, 'schoolYear'> & {
  schoolYear: number;
};

/** An admin makes a child Pro, or takes that back. */
export const setProSchema = z.strictObject({
  childId: z.uuid(),
  pro: z.boolean(),
  reason: z.string().trim().min(3).max(300),
  endsAt: z.iso.datetime().nullable(),
});
export type SetProInput = z.infer<typeof setProSchema>;

export const childIdSchema = z.strictObject({ childId: z.uuid() });
export type ChildIdInput = z.infer<typeof childIdSchema>;
