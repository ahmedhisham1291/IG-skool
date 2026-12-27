// Inputs of the people actions. The actions parse them again on the server.

import { z } from 'zod';

import { childSchema, type ChildInput } from '@/features/add-child';
import { strings } from '@/strings';

export const personIdSchema = z.strictObject({ userId: z.uuid() });
export type PersonIdInput = z.infer<typeof personIdSchema>;

export const setDeactivatedSchema = z.strictObject({
  userId: z.uuid(),
  deactivated: z.boolean(),
});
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

/** A child and whose it is; the fields are those of the shared form. */
export const addChildSchema = childSchema.extend({
  /** Null: the admin's own account. */
  parentId: z.uuid().nullable(),
});
export type AddChildInput = ChildInput & { parentId: string | null };

export const childIdSchema = z.strictObject({ childId: z.uuid() });
export type ChildIdInput = z.infer<typeof childIdSchema>;
