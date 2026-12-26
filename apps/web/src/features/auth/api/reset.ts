'use server';

// "Forgot password?" on the sign-in page, for staff and parents. Auth emails the same 6-digit
// reset code as the phone app (supabase/templates/recovery.html); the code is typed on the page, so
// nothing is spent by a link scanner. The first answer is the same whether or not the address
// has an account. After the code, set-password signs out every other session (adr 0059).

import { ROUTES } from '@/lib/access';
import { env } from '@/lib/env';
import { logger } from '@/lib/logger';
import { redirect } from 'next/navigation';

import { authFailureFrom, fail, type AuthResult } from '../model/failures';
import {
  resetCodeSchema,
  resetRequestSchema,
  type ResetCodeInput,
  type ResetRequestInput,
} from '../model/schemas';
import { authClient } from './server-client';
import { webRole } from './web-role';

const SENT: AuthResult = { ok: true, data: undefined };

/** Ask Auth for the reset code. Turnstile and Auth's own limits stand in front of it. */
export async function requestPasswordReset(input: ResetRequestInput): Promise<AuthResult> {
  const parsed = resetRequestSchema.safeParse(input);
  if (!parsed.success) return fail('email_invalid');
  const { email, captchaToken } = parsed.data;
  if (env.turnstile && !captchaToken) return fail('captcha_failed');
  const supabase = await authClient();
  if (!supabase) return fail('not_configured');

  const { error } = await supabase.auth.resetPasswordForEmail(email, { captchaToken });
  if (!error) return SENT;
  const failure = authFailureFrom(error);
  // The bot check and a dropped connection say nothing about the address. Anything else (the
  // one-a-minute limit Auth keeps per account above all) could, so it reads as sent.
  if (failure === 'captcha_failed' || failure === 'network') return fail(failure);
  if (failure === 'internal')
    logger.error('Password reset request failed', { reason: error.code ?? 'unknown' });
  return SENT;
}

/** Check the reset code: staff and parents go on to set a password; anyone else is signed out again. */
export async function verifyResetCode(input: ResetCodeInput): Promise<AuthResult> {
  const parsed = resetCodeSchema.safeParse(input);
  if (!parsed.success) return fail('code_wrong');
  const supabase = await authClient();
  if (!supabase) return fail('not_configured');

  const { email, code } = parsed.data;
  const { data, error } = await supabase.auth.verifyOtp({ email, token: code, type: 'recovery' });
  const userId = data?.user?.id;
  if (error || !userId) {
    const failure = error ? authFailureFrom(error) : 'internal';
    return fail(failure === 'rate_limited' || failure === 'network' ? failure : 'code_wrong');
  }
  if (!(await webRole(supabase, userId))) {
    await supabase.auth.signOut({ scope: 'local' });
    redirect(`${ROUTES.signIn}?reason=refused`);
  }
  redirect(ROUTES.setPassword);
}
