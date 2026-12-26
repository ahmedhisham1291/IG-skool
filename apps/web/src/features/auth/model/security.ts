// The Security page: which second steps a user has and what they may do with them.
// The server enforces the rest (a strong session for every change, the current password for a
// new one).

import type { PasswordContext } from '@ig-skool/shared';
import { z } from 'zod';

import { strings } from '@/strings';
import type { Method } from './factors';
import { newPasswordFields, newPasswordRule } from './schemas';

export interface SecurityState {
  methods: Method[];
  /** WhatsApp can be added or changed only while the server offers it. */
  whatsappOn: boolean;
  /** The authenticator app can be added only while the server offers it. */
  totpOn: boolean;
}

/** The second-step rules, written once in @ig-skool/shared. */
export { canRemoveSecondStep as canRemove, hasSecondStep as hasMethod } from '@ig-skool/shared';

export function changePasswordSchema(context: PasswordContext) {
  return newPasswordFields
    .extend({ current: z.string().min(1, strings.auth.validation.passwordRequired).max(200) })
    .superRefine(newPasswordRule(context));
}
export type ChangePasswordInput = z.input<ReturnType<typeof changePasswordSchema>>;

export const methodSchema = z.strictObject({ kind: z.enum(['totp', 'whatsapp']) });
