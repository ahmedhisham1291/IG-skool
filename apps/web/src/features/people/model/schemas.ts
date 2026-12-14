// Inputs of the people actions. The actions parse them again on the server.

import { z } from 'zod';

import { strings } from '@/strings';

export const personIdSchema = z.strictObject({ userId: z.uuid() });
export type PersonIdInput = z.infer<typeof personIdSchema>;

export const setDeactivatedSchema = z.strictObject({
  userId: z.uuid(),
  deactivated: z.boolean(),
});
export type SetDeactivatedInput = z.infer<typeof setDeactivatedSchema>;

const v = strings.people.invite.validation;

/** "Invite a teacher" (review E-5). The limits are those of invite-teacher's own schema. */
export const inviteTeacherSchema = z.strictObject({
  email: z
    .string()
    .trim()
    .min(1, v.emailRequired)
    .max(254, v.emailInvalid)
    .pipe(z.email(v.emailInvalid))
    .transform((e) => e.toLowerCase()),
  displayName: z.string().trim().min(1, v.nameRequired).max(80, v.nameLong),
});
export type InviteTeacherInput = z.input<typeof inviteTeacherSchema>;
