// The Security screen (W24): the second steps a person has and what they may do with them.
// The server enforces the rest: every change needs an aal2 session, a new password the current.
import type { PasswordContext } from '@ig-skool/shared';
import { z } from 'zod';
import { strings } from '@/strings';
import { passwordMessage } from './password';

export interface Method {
  factorId: string;
  kind: 'totp' | 'whatsapp';
  /** WhatsApp only: the number masked like +20 ••• ••• 4821. */
  maskedPhone: string | null;
}

/** A second step may go only while another one stays: nobody removes their last. */
export function canRemove(methods: readonly Method[], factorId: string): boolean {
  return methods.length > 1 && methods.some((m) => m.factorId === factorId);
}

export function hasMethod(methods: readonly Method[], kind: Method['kind']): boolean {
  return methods.some((m) => m.kind === kind);
}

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
