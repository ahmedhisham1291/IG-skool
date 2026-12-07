'use server';

// Server actions of the Security page: change the password, change the WhatsApp number, add
// or remove an authenticator app, sign out everywhere. Our functions refuse a second-step change
// unless the session is strong (adr 0026), and a new password needs the current one.

import { ROUTES, SEEN_COOKIE } from '@/features/access';
import { checkPassword } from '@ig-skool/shared';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { authFailureFrom, fail, type AuthResult } from '../model/failures';
import { verifySchema, type VerifyInput } from '../model/schemas';
import { changePasswordSchema, methodSchema, type ChangePasswordInput } from '../model/security';
import { authClient } from './server-client';
import { confirmMethod, removeStep } from './steps';

const PAGE = '/account/security';

/** A new password: checked by the shared policy, then by Auth (current password, leaks). */
export async function changePassword(input: ChangePasswordInput): Promise<AuthResult> {
  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) return fail('weak_password');
  const supabase = await authClient();
  if (!supabase) return fail('not_configured');

  const { data: userData } = await supabase.auth.getUser();
  const user = userData.user;
  if (!user) return fail('session_expired');
  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name, username')
    .eq('id', user.id)
    .maybeSingle();
  const policy = checkPassword(parsed.data.password, {
    email: user.email,
    firstName: profile?.display_name,
    username: profile?.username,
  });
  if (!policy.ok) return fail('weak_password');

  const { error } = await supabase.auth.updateUser({
    password: parsed.data.password,
    current_password: parsed.data.current,
  });
  if (error) return fail(authFailureFrom(error));
  await supabase.auth.signOut({ scope: 'others' });
  return { ok: true, data: undefined };
}

async function confirmOn(input: VerifyInput, method: 'whatsapp' | 'totp'): Promise<AuthResult> {
  const parsed = verifySchema.safeParse({ ...input, method });
  if (!parsed.success) return fail('code_wrong');
  const supabase = await authClient();
  if (!supabase) return fail('not_configured');
  const result = await confirmMethod(supabase, method, parsed.data.code);
  if (result.ok) revalidatePath(PAGE);
  return result;
}

/** The new number's code is right: it replaces the older number on the server. */
export async function finishNumberChange(input: VerifyInput): Promise<AuthResult> {
  return confirmOn(input, 'whatsapp');
}

/** The authenticator app's first code is right: it is now a second step. */
export async function finishAuthenticator(input: VerifyInput): Promise<AuthResult> {
  return confirmOn(input, 'totp');
}

/** Removes a second step; the server never removes the last one. */
export async function removeMethod(input: { kind: 'totp' | 'whatsapp' }): Promise<AuthResult> {
  const parsed = methodSchema.safeParse(input);
  if (!parsed.success) return fail('session_expired');
  const supabase = await authClient();
  if (!supabase) return fail('not_configured');
  const result = await removeStep(supabase, parsed.data.kind);
  if (result.ok) revalidatePath(PAGE);
  return result;
}

/** Ends every session of the user, this one included. */
export async function signOutEverywhere(): Promise<void> {
  const supabase = await authClient();
  if (supabase) await supabase.auth.signOut({ scope: 'global' });
  (await cookies()).delete(SEEN_COOKIE);
  redirect(`${ROUTES.signIn}?reason=signed_out`);
}
