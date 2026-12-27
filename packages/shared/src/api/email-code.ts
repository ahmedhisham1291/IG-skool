// email-code: the 6-digit code by email of a sign-up and of a forgotten password, made and checked
// by our own function (docs/adr/0136). Called with the publishable key and no session.
import { z } from 'zod';
import { emailSchema } from './account-recovery.ts';
import { oneTimeCodeSchema } from './accounts.ts';

export const EMAIL_CODE_PURPOSES = ['sign_up', 'reset'] as const;
export type EmailCodePurpose = (typeof EMAIL_CODE_PURPOSES)[number];

const common = {
  purpose: z.enum(EMAIL_CODE_PURPOSES),
  email: emailSchema,
  turnstile_token: z.string().min(1).max(2048).optional(),
};

export const emailCodeRequest = z.discriminatedUnion('action', [
  /** Sends a code. The answer is the same whether or not the address has an account. */
  z.strictObject({ action: z.literal('start'), ...common }),
  /** The right code answers a session, which then sets the password. */
  z.strictObject({ action: z.literal('check'), ...common, code: oneTimeCodeSchema }),
]);
export const emailCodeStarted = z.object({ ok: z.literal(true) });
export const emailCodeSession = z.object({
  access_token: z.string().min(1),
  refresh_token: z.string().min(1),
});
export const emailCodeResponse = z.union([emailCodeSession, emailCodeStarted]);
export type EmailCodeRequest = z.infer<typeof emailCodeRequest>;

/** The minutes a lock still lasts, for its message; never 0. */
export function minutesLeft(retryAfterS: number | undefined): number {
  return Math.max(1, Math.ceil((retryAfterS ?? 15 * 60) / 60));
}
