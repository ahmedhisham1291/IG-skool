// Inputs of the people actions. The actions parse them again on the server.

import { z } from 'zod';

export const personIdSchema = z.strictObject({ userId: z.uuid() });
export type PersonIdInput = z.infer<typeof personIdSchema>;

export const setDeactivatedSchema = z.strictObject({
  userId: z.uuid(),
  deactivated: z.boolean(),
});
export type SetDeactivatedInput = z.infer<typeof setDeactivatedSchema>;
