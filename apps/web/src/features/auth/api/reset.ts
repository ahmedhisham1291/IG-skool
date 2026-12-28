'use server';

// "Forgot password?" on the sign-in page, for staff and parents. email-code emails the same 6-digit
// reset code as for the phone app (docs/adr/0136); the code is typed on the page, so nothing is
// spent by a link scanner. The first answer is the same whether or not the address
// has an account. After the code, set-password signs out every other session (adr 0059).

import { ROUTES } from '@/lib/access';
import { env } from '@/lib/env';
import { redirect } from 'next/navigation';

import { fail, type AuthResult } from '../model/failures';
import {
  resetCodeSchema,
  resetRequestSchema,
  type ResetCodeInput,
  type ResetRequestInput,
} from '../model/schemas';
import { fault } from './failure-from';
import { authClient } from './server-client';
import { emailCodeCheck, emailCodeStart } from './steps';
import { webRole } from './web-role';

/** Asks for the reset code. Turnstile and the limits per address stand in front of it. */
export async function requestPasswordReset(input: ResetRequestInput): Promise<AuthResult> {
  const parsed = resetRequestSchema.safeParse(input);
  if (!parsed.success) return fail('email_invalid');
  const { email, captchaToken } = parsed.data;
  if (env.turnstile && !captchaToken) return fail('captcha_failed');
  const supabase = await authClient();
  if (!supabase) return fault('not_configured');

  return emailCodeStart(supabase, 'reset', email, captchaToken);
}

/** Check the reset code: staff and parents go on to set a password; anyone else is signed out again. */
export async function verifyResetCode(input: ResetCodeInput): Promise<AuthResult> {
  const parsed = resetCodeSchema.safeParse(input);
  if (!parsed.success) return fail('code_wrong');
  if (env.turnstile && !parsed.data.captchaToken) return fail('captcha_failed');
  const supabase = await authClient();
  if (!supabase) return fault('not_configured');

  const proven = await emailCodeCheck(supabase, 'reset', parsed.data);
  if (!proven.ok) return proven;
  const role = await webRole(supabase, proven.data.userId, ROUTES.setPassword);
  if (!role.ok) return role;
  if (!role.data) {
    await supabase.auth.signOut({ scope: 'local' });
    redirect(`${ROUTES.signIn}?reason=refused`);
  }
  redirect(ROUTES.setPassword);
}
