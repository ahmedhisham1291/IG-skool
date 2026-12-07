// Inputs of the people actions. The actions parse them again on the server.

import { passwordInputSchema } from '@ig-skool/shared';
import { z } from 'zod';

export const personIdSchema = z.strictObject({ userId: z.uuid() });
export type PersonIdInput = z.infer<typeof personIdSchema>;

export const setDeactivatedSchema = z.strictObject({
  userId: z.uuid(),
  deactivated: z.boolean(),
});
export type SetDeactivatedInput = z.infer<typeof setDeactivatedSchema>;

export const resetPasswordSchema = z.strictObject({
  kidId: z.uuid(),
  password: passwordInputSchema,
});
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
