// The Security screen (W24): the second steps a person has and what they may do with them.
// The server enforces the rest: every change needs a strong session, a new password the current.
import type { PasswordContext } from '@ig-skool/shared';
import { z } from 'zod';
import { strings } from '@/strings';
import { passwordMessage } from './password';

export interface Method {
  kind: 'totp' | 'whatsapp';
  /** WhatsApp only: the number masked like +20 ••• ••• 4821. */
  maskedPhone: string | null;
}

/** The second-step rules, written once in @ig-skool/shared. */
export { canRemoveSecondStep as canRemove, hasSecondStep as hasMethod } from '@ig-skool/shared';

export function changePasswordSchema(context: PasswordContext) {
  return z
    .object({
      current: z.string().min(1, { message: strings.auth.validation.passwordRequired }),
      password: z.string(),
    })
    .superRefine((values, ctx) => {
      const message = passwordMessage(values.password, context);
      if (message) ctx.addIssue({ code: 'custom', path: ['password'], message });
    });
}
export type ChangePasswordValues = { current: string; password: string };
