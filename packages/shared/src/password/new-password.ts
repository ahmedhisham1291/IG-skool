// The one check of a form that chooses a password: the policy, then the same password typed
// twice. Every sign-up, reset, invitation and change form of both apps, and the web panel's
// server actions, refine their schema with it.
import type { z } from 'zod';
import { checkPassword, type PasswordContext, type PasswordProblem } from './policy.ts';

export const NEW_PASSWORD_PROBLEMS = ['mismatch'] as const;
export type NewPasswordProblem = PasswordProblem | (typeof NEW_PASSWORD_PROBLEMS)[number];

export interface NewPasswordFields {
  password: string;
  /** The same password, typed a second time. */
  confirm: string;
}

/**
 * For `schema.superRefine(...)`: the first problem of `password` under that field, and a
 * different `confirm` under that one. `message` gives the words of the app. The context (email,
 * name, username) is fixed, or read from the form's own values.
 */
export function refineNewPassword<T extends NewPasswordFields>(
  message: (problem: NewPasswordProblem) => string,
  context: PasswordContext | ((values: T) => PasswordContext) = {},
) {
  return (values: T, ctx: z.RefinementCtx): void => {
    const known = typeof context === 'function' ? context(values) : context;
    const problem = checkPassword(values.password, known).problems[0];
    if (problem) ctx.addIssue({ code: 'custom', path: ['password'], message: message(problem) });
    if (values.confirm !== values.password) {
      ctx.addIssue({ code: 'custom', path: ['confirm'], message: message('mismatch') });
    }
  };
}
