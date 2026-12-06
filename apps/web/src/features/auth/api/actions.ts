'use server';

// Server actions of the sign-in flow. They run on the server only, so the session cookies stay
// httpOnly and no token ever reaches the browser. Every input is parsed again here; the
// browser's checks are only for comfort.

import {
  ROUTES,
  SEEN_COOKIE,
  destinationAfterSignIn,
  isStaffRole,
  safeNextPath,
  seenCookieOptions,
  seenCookieValue,
  withNext,
} from '@/features/access';
import { env } from '@/lib/env';
import { createSupabaseServerClient, type ServerSupabase } from '@/lib/supabase/server';
import { checkPassword } from '@ig-skool/shared';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { groupSecret, type PhoneEnrolment, type TotpEnrolment } from '../model/enrolment';
import { maskPhone } from '../model/factors';
import { authFailureFrom, fail, type AuthResult } from '../model/failures';
import {
  challengeSchema,
  passwordSchema,
  phoneSchema,
  signInSchema,
  verifySchema,
  type PasswordInput,
  type PhoneInput,
  type SignInInput,
  type VerifyInput,
} from '../model/schemas';
import { withNotice } from '../model/notices';

async function client(): Promise<ServerSupabase | null> {
  if (!env.supabase) return null;
  return createSupabaseServerClient();
}

async function touchSeen() {
  (await cookies()).set(SEEN_COOKIE, seenCookieValue(Date.now()), seenCookieOptions);
}

async function staffRole(supabase: ServerSupabase, userId: string) {
  const { data } = await supabase
    .from('profiles')
    .select('role, deactivated_at')
    .eq('id', userId)
    .maybeSingle();
  if (!data || data.deactivated_at || !isStaffRole(data.role)) return null;
  return data.role;
}

/** Step one: email and password. Sends the user on to the code, or to enrol a second step. */
export async function signIn(input: SignInInput): Promise<AuthResult> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) return fail('invalid_credentials');
  const supabase = await client();
  if (!supabase) return fail('not_configured');

  const { email, password, next } = parsed.data;
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error || !data.user) return fail(error ? authFailureFrom(error) : 'internal');

  if (!(await staffRole(supabase, data.user.id))) {
    await supabase.auth.signOut({ scope: 'local' });
    return fail('not_staff');
  }
  await touchSeen();
  const hasSecondStep = (data.user.factors ?? []).some((f) => f.status === 'verified');
  redirect(withNext(hasSecondStep ? ROUTES.verify : ROUTES.setup, safeNextPath(next)));
}

/** Send a code: on WhatsApp for a phone factor, or open a challenge for the authenticator app. */
export async function sendCode(input: {
  factorId: string;
}): Promise<AuthResult<{ challengeId: string }>> {
  const parsed = challengeSchema.safeParse(input);
  if (!parsed.success) return fail('session_expired');
  const supabase = await client();
  if (!supabase) return fail('not_configured');

  const { data: factors, error: listError } = await supabase.auth.mfa.listFactors();
  if (listError) return fail(authFailureFrom(listError));
  const factor = factors.all.find((f) => f.id === parsed.data.factorId);
  if (!factor) return fail('session_expired');

  const { data, error } =
    factor.factor_type === 'phone'
      ? await supabase.auth.mfa.challenge({ factorId: factor.id, channel: 'whatsapp' })
      : await supabase.auth.mfa.challenge({ factorId: factor.id });
  if (error || !data) return fail(error ? authFailureFrom(error) : 'internal');
  return { ok: true, data: { challengeId: data.id } };
}

async function verifyAndGo(input: VerifyInput, notice?: 'two_step_on'): Promise<AuthResult> {
  const parsed = verifySchema.safeParse(input);
  if (!parsed.success) return fail('code_wrong');
  const supabase = await client();
  if (!supabase) return fail('not_configured');

  const { factorId, challengeId, code, next } = parsed.data;
  const { data, error } = await supabase.auth.mfa.verify({ factorId, challengeId, code });
  if (error || !data) return fail(error ? authFailureFrom(error) : 'internal');

  const role = await staffRole(supabase, data.user.id);
  if (!role) {
    await supabase.auth.signOut({ scope: 'local' });
    return fail('not_staff');
  }
  await touchSeen();
  const destination = destinationAfterSignIn(role, next);
  redirect(notice ? withNotice(destination, notice) : destination);
}

/** Step two: check the code and open the panel. */
export async function verifyCode(input: VerifyInput): Promise<AuthResult> {
  return verifyAndGo(input);
}

/** Enrolment: the last code turns two-step sign-in on. */
export async function finishEnrolment(input: VerifyInput): Promise<AuthResult> {
  return verifyAndGo(input, 'two_step_on');
}

/** Remove half-finished factors of one kind, so abandoned attempts do not pile up. */
async function clearUnverified(supabase: ServerSupabase, kind: 'totp' | 'phone') {
  const { data } = await supabase.auth.mfa.listFactors();
  const stale = (data?.all ?? []).filter((f) => f.factor_type === kind && f.status !== 'verified');
  for (const factor of stale) await supabase.auth.mfa.unenroll({ factorId: factor.id });
}

/** Start adding an authenticator app: a new key and its QR code. */
export async function startTotpEnrolment(): Promise<AuthResult<TotpEnrolment>> {
  const supabase = await client();
  if (!supabase) return fail('not_configured');
  await clearUnverified(supabase, 'totp');

  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: 'totp',
    issuer: env.appName,
    friendlyName: `Authenticator app ${Date.now()}`,
  });
  if (error || !data) return fail(error ? authFailureFrom(error) : 'internal');
  const challenge = await supabase.auth.mfa.challenge({ factorId: data.id });
  if (challenge.error || !challenge.data) {
    return fail(challenge.error ? authFailureFrom(challenge.error) : 'internal');
  }
  return {
    ok: true,
    data: {
      factorId: data.id,
      challengeId: challenge.data.id,
      qrCode: data.totp.qr_code,
      secret: groupSecret(data.totp.secret),
    },
  };
}

/** Start adding WhatsApp: register the number and send it a code. */
export async function startPhoneEnrolment(input: PhoneInput): Promise<AuthResult<PhoneEnrolment>> {
  const parsed = phoneSchema.safeParse(input);
  if (!parsed.success) return fail('phone_invalid');
  const supabase = await client();
  if (!supabase) return fail('not_configured');
  await clearUnverified(supabase, 'phone');

  const { phone } = parsed.data;
  const { data, error } = await supabase.auth.mfa.enroll({
    factorType: 'phone',
    phone,
    friendlyName: `WhatsApp ${Date.now()}`,
  });
  if (error || !data) return fail(error ? authFailureFrom(error) : 'internal');
  const challenge = await supabase.auth.mfa.challenge({ factorId: data.id, channel: 'whatsapp' });
  if (challenge.error || !challenge.data) {
    return fail(challenge.error ? authFailureFrom(challenge.error) : 'internal');
  }
  return {
    ok: true,
    data: { factorId: data.id, challengeId: challenge.data.id, maskedPhone: maskPhone(phone) },
  };
}

/** Set a password (an invited teacher, or after a reset link). Signs out every other session. */
export async function setPassword(input: PasswordInput): Promise<AuthResult> {
  const parsed = passwordSchema.safeParse(input);
  if (!parsed.success) return fail('weak_password');
  const supabase = await client();
  if (!supabase) return fail('not_configured');

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) return fail('session_expired');
  const user = userData.user;
  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name, username')
    .eq('id', user.id)
    .maybeSingle();
  const check = checkPassword(parsed.data.password, {
    email: user.email,
    firstName: profile?.display_name,
    username: profile?.username,
  });
  if (!check.ok) return fail('weak_password');

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) return fail(authFailureFrom(error));
  await supabase.auth.signOut({ scope: 'others' });
  await touchSeen();

  const { data: claims } = await supabase.auth.getClaims();
  if (claims?.claims.aal === 'aal2') {
    const role = await staffRole(supabase, user.id);
    redirect(
      role
        ? withNotice(destinationAfterSignIn(role, null), 'password_saved')
        : `${ROUTES.signIn}?reason=password_saved`,
    );
  }
  const hasSecondStep = (user.factors ?? []).some((f) => f.status === 'verified');
  redirect(hasSecondStep ? ROUTES.verify : ROUTES.setup);
}

/**
 * Sign out of this browser. `reason` picks the message on the sign-in page; anything but 'idle'
 * (a form's FormData included) means a plain sign-out.
 */
export async function signOut(reason?: unknown): Promise<void> {
  const supabase = await client();
  if (supabase) await supabase.auth.signOut({ scope: 'local' });
  (await cookies()).delete(SEEN_COOKIE);
  redirect(`${ROUTES.signIn}?reason=${reason === 'idle' ? 'idle' : 'signed_out'}`);
}

/** The page is in use: keep the session from timing out. */
export async function keepAlive(): Promise<void> {
  const supabase = await client();
  if (!supabase) return;
  const { data } = await supabase.auth.getClaims();
  if (data?.claims.sub) await touchSeen();
}
