'use server';

// Sign-in by WhatsApp number and the reset by a WhatsApp code (docs/adr/0131), on our own
// functions, called from the panel's server. The answers say nothing about whether a number has an
// account; that a password is refused is said only after the code.

import { ROUTES } from '@/lib/access';
import { env } from '@/lib/env';
import { redirect } from 'next/navigation';

import { fail, type AuthResult } from '../model/failures';
import {
  numberSignInSchema,
  passwordSchema,
  phoneSchema,
  resetPhoneCodeSchema,
  ticketSchema,
  type NumberSignInInput,
  type PhoneInput,
  type ResetPhoneCodeInput,
  type TicketPasswordInput,
} from '../model/schemas';
import { failedAuthCall, fault } from './failure-from';
import { afterFirstStep, missesRobotCheck } from './first-step';
import { authClient } from './server-client';
import { phoneSignIn, whatsappReset } from './steps';

/**
 * Step one by a parent's WhatsApp number: phone-sign-in checks the robot pass, its limits and the
 * password on the server and answers a first-step session. The rest is that of the email way.
 */
export async function signInByNumber(input: NumberSignInInput): Promise<AuthResult> {
  if (!env.parentWeb) return fault('not_configured');
  const parsed = numberSignInSchema.safeParse(input);
  if (!parsed.success) return fail('number_or_password');
  const { phone, password, next, captchaToken } = parsed.data;
  if (missesRobotCheck(captchaToken)) return fail('captcha_failed');
  const supabase = await authClient();
  if (!supabase) return fault('not_configured');
  const tokens = await phoneSignIn(supabase, phone, password, captchaToken);
  if (!tokens.ok) return tokens;
  const { data, error } = await supabase.auth.setSession(tokens.data);
  if (error || !data.user) return failedAuthCall(error);
  return afterFirstStep(supabase, data.user.id, next);
}

/** Sends the reset code when the number belongs to a parent; the answer is always the same. */
export async function requestPhoneReset(input: PhoneInput): Promise<AuthResult> {
  if (!env.parentWeb) return fault('not_configured');
  const parsed = phoneSchema.safeParse(input);
  if (!parsed.success) return fail('phone_invalid');
  const { phone, captchaToken } = parsed.data;
  if (missesRobotCheck(captchaToken)) return fail('captcha_failed');
  const supabase = await authClient();
  if (!supabase) return fault('not_configured');
  const sent = await whatsappReset(supabase, { action: 'start', phone }, captchaToken);
  return sent.ok ? { ok: true, data: undefined } : sent;
}

/** The code from WhatsApp: a ticket for one new password. */
export async function verifyPhoneReset(
  input: ResetPhoneCodeInput,
): Promise<AuthResult<{ ticket: string }>> {
  if (!env.parentWeb) return fault('not_configured');
  const parsed = resetPhoneCodeSchema.safeParse(input);
  if (!parsed.success) return fail('code_wrong');
  const supabase = await authClient();
  if (!supabase) return fault('not_configured');
  const proven = await whatsappReset(supabase, { action: 'verify', ...parsed.data });
  if (!proven.ok) return proven;
  const { ticket } = proven.data;
  return ticket ? { ok: true, data: { ticket } } : fault('internal');
}

/** The new password; every session ends, so the parent signs in with it next. */
export async function finishPhoneReset(input: TicketPasswordInput): Promise<AuthResult> {
  if (!env.parentWeb) return fault('not_configured');
  const { ticket, ...typed } = input;
  const parsed = passwordSchema({}).safeParse(typed);
  if (!parsed.success) return fail('weak_password');
  if (!ticketSchema.safeParse(ticket).success) return fail('code_expired');
  const supabase = await authClient();
  if (!supabase) return fault('not_configured');
  const { password } = parsed.data;
  const saved = await whatsappReset(supabase, { action: 'finish', ticket, password });
  if (!saved.ok) return saved;
  redirect(`${ROUTES.signIn}?reason=password_saved`);
}
