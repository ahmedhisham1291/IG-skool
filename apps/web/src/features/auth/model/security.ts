// The Security page: which second steps a user has and what they may do with them.
// The server enforces the rest (aal2 for every change, the current password for a new one).

import { z } from 'zod';

import { strings } from '@/strings';
import type { Method } from './factors';
import { passwordSchema } from './schemas';

export interface SecurityState {
  methods: Method[];
  /** WhatsApp can be added or changed only while its switch is on. */
  whatsappOn: boolean;
}

/** A second step may go only while another one stays: nobody removes their last. */
export function canRemove(methods: readonly Method[], factorId: string): boolean {
  return methods.length > 1 && methods.some((m) => m.factorId === factorId);
}

export function hasMethod(methods: readonly Method[], kind: Method['kind']): boolean {
  return methods.some((m) => m.kind === kind);
}

export const changePasswordSchema = passwordSchema.extend({
  current: z.string().min(1, strings.auth.validation.passwordRequired).max(200),
});
export type ChangePasswordInput = z.input<typeof changePasswordSchema>;

export const factorSchema = z.strictObject({ factorId: z.uuid() });
