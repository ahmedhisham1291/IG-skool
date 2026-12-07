'use server';

// Server actions of the Security page: change the password, change the WhatsApp number, add
// or remove an authenticator app, sign out everywhere. Supabase Auth refuses each of them unless
// the session is aal2, and a new password needs the current one (require_current_password).

import { ROUTES, SEEN_COOKIE } from '@/features/access';
import { checkPassword } from '@ig-skool/shared';
import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { methodsFrom } from '../model/factors';
import { authFailureFrom, fail, type AuthResult } from '../model/failures';
import { verifySchema, type VerifyInput } from '../model/schemas';
import {
  canRemove,
  changePasswordSchema,
  factorSchema,
  type ChangePasswordInput,
} from '../model/security';
import { authClient } from './server-client';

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

/** The new number's code is right: it replaces every older WhatsApp number. */
export async function finishNumberChange(input: VerifyInput): Promise<AuthResult> {
  const parsed = verifySchema.safeParse(input);
  if (!parsed.success) return fail('code_wrong');
  const supabase = await authClient();
  if (!supabase) return fail('not_configured');

  const { factorId, challengeId, code } = parsed.data;
  const { error } = await supabase.auth.mfa.verify({ factorId, challengeId, code });
  if (error) return fail(authFailureFrom(error));
  const { data } = await supabase.auth.mfa.listFactors();
  const older = (data?.all ?? []).filter((f) => f.factor_type === 'phone' && f.id !== factorId);
  for (const factor of older) {
    const removed = await supabase.auth.mfa.unenroll({ factorId: factor.id });
    if (removed.error) return fail(authFailureFrom(removed.error));
  }
  revalidatePath(PAGE);
  return { ok: true, data: undefined };
}

/** The authenticator app's first code is right: it is now a second step. */
export async function finishAuthenticator(input: VerifyInput): Promise<AuthResult> {
  const parsed = verifySchema.safeParse(input);
  if (!parsed.success) return fail('code_wrong');
  const supabase = await authClient();
  if (!supabase) return fail('not_configured');
  const { factorId, challengeId, code } = parsed.data;
  const { error } = await supabase.auth.mfa.verify({ factorId, challengeId, code });
  if (error) return fail(authFailureFrom(error));
  revalidatePath(PAGE);
  return { ok: true, data: undefined };
}

/** Removes a second step, never the last one. */
export async function removeMethod(input: { factorId: string }): Promise<AuthResult> {
  const parsed = factorSchema.safeParse(input);
  if (!parsed.success) return fail('session_expired');
  const supabase = await authClient();
  if (!supabase) return fail('not_configured');
  const { data, error: listError } = await supabase.auth.mfa.listFactors();
  if (listError) return fail(authFailureFrom(listError));
  if (!canRemove(methodsFrom(data.all, true), parsed.data.factorId)) return fail('last_method');
  const { error } = await supabase.auth.mfa.unenroll({ factorId: parsed.data.factorId });
  if (error) return fail(authFailureFrom(error));
  revalidatePath(PAGE);
  return { ok: true, data: undefined };
}

/** Ends every session of the user, this one included. */
export async function signOutEverywhere(): Promise<void> {
  const supabase = await authClient();
  if (supabase) await supabase.auth.signOut({ scope: 'global' });
  (await cookies()).delete(SEEN_COOKIE);
  redirect(`${ROUTES.signIn}?reason=signed_out`);
}
