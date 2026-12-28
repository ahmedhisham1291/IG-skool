'use server';

// A parent's account on the web, by the phone app's rules (docs/adr/0122): email and password
// under the shared policy, then the 6-digit code from the email, then a second step. No answer
// tells whether an address is registered. The account is made at the right code (email-code,
// docs/adr/0136) and is always a parent's: the role is never read from the request
// (handle_new_user() trusts app_metadata only).

import { ROUTES } from '@/lib/access';
import { env } from '@/lib/env';
import { logger } from '@/lib/logger';
import type { ServerSupabase } from '@/lib/supabase/server';
import { checkPassword } from '@ig-skool/shared';
import { redirect } from 'next/navigation';

import { fail, type AuthResult } from '../model/failures';
import {
  emailCodeSchema,
  resetRequestSchema,
  signUpSchema,
  type EmailCodeInput,
  type ResetRequestInput,
  type SignUpInput,
} from '../model/schemas';
import { fault } from './failure-from';
import { onward } from './first-step';
import { isWhatsappOffered } from './queries';
import { authClient } from './server-client';
import { keepSignUpPhone } from './sign-up-phone';
import { emailCodeCheck, emailCodeStart } from './steps';
import { webRole } from './web-role';

/**
 * Emails the code. A registered address gets the same answer. The password is only checked here:
 * the page keeps it and sends it with the code.
 */
export async function signUp(input: SignUpInput): Promise<AuthResult> {
  if (!env.parentWeb) return fault('not_configured');
  // The server, not the form, says whether a number belongs to a sign-up now.
  const parsed = signUpSchema(await isWhatsappOffered()).safeParse(input);
  if (!parsed.success) {
    const onEmail = parsed.error.issues.some((issue) => issue.path[0] === 'email');
    const onPhone = parsed.error.issues.some((issue) => issue.path[0] === 'phone');
    return fail(onEmail ? 'email_invalid' : onPhone ? 'phone_invalid' : 'weak_password');
  }
  const { email, phone, captchaToken } = parsed.data;
  if (env.turnstile && !captchaToken) return fail('captcha_failed');
  const supabase = await authClient();
  if (!supabase) return fault('not_configured');

  const sent = await emailCodeStart(supabase, 'sign_up', email, captchaToken);
  // Also after an error: a cookie set for some addresses only would tell them apart.
  if (phone) await keepSignUpPhone(phone);
  return sent;
}

/** Emails a new code to an address that has not been confirmed yet. */
export async function resendEmailCode(input: ResetRequestInput): Promise<AuthResult> {
  if (!env.parentWeb) return fault('not_configured');
  const parsed = resetRequestSchema.safeParse(input);
  if (!parsed.success) return fail('email_invalid');
  const { email, captchaToken } = parsed.data;
  if (env.turnstile && !captchaToken) return fail('captcha_failed');
  const supabase = await authClient();
  if (!supabase) return fault('not_configured');

  return emailCodeStart(supabase, 'sign_up', email, captchaToken);
}

/**
 * Gives the account the password of the person who has just proved the email. The server has ended
 * every password typed before (end_sign_up_password()), because anybody can sign up with somebody
 * else's address (docs/adr/0132). True when it is set and every other session has ended.
 */
async function ownPassword(
  supabase: ServerSupabase,
  email: string,
  password: string | undefined,
): Promise<boolean> {
  if (!password || !checkPassword(password, { email }).ok) return false;
  const { error } = await supabase.auth.updateUser({ password });
  // A second try after only the sign-out below failed.
  if (error && error.code !== 'same_password') {
    logger.error('The password of a new account was not set', { reason: error.code ?? 'unknown' });
    return false;
  }
  const others = await supabase.auth.signOut({ scope: 'others' });
  if (others.error) {
    const reason = others.error.code ?? 'unknown';
    logger.error('The other sessions of a new account did not end', { reason });
    return false;
  }
  return true;
}

/**
 * Checks the code from the email: it starts a session. The password typed at sign-up is set again;
 * without it (the page was left, or it could not be set) the parent chooses one before going on.
 */
export async function confirmEmailCode(input: EmailCodeInput): Promise<AuthResult> {
  if (!env.parentWeb) return fault('not_configured');
  const parsed = emailCodeSchema.safeParse(input);
  if (!parsed.success) return fail('code_wrong');
  if (env.turnstile && !parsed.data.captchaToken) return fail('captcha_failed');
  const supabase = await authClient();
  if (!supabase) return fault('not_configured');

  const { email, password, ...typed } = parsed.data;
  const proven = await emailCodeCheck(supabase, 'sign_up', { email, ...typed });
  if (!proven.ok) return proven;
  const { userId } = proven.data;
  // The set-password page asks for the password again: the one typed here is not set yet.
  const role = await webRole(supabase, userId, ROUTES.setPassword);
  if (!role.ok) return role;
  if (!role.data) {
    await supabase.auth.signOut({ scope: 'local' });
    return fail('no_web_access');
  }
  if (!(await ownPassword(supabase, email, password))) redirect(ROUTES.setPassword);
  return onward(supabase, null);
}
