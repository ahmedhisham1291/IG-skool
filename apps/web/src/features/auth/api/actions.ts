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
import type { ServerSupabase } from '@/lib/supabase/server';
import { checkPassword } from '@ig-skool/shared';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import {
  groupSecret,
  svgDataUrl,
  type PhoneEnrolment,
  type TotpEnrolment,
} from '../model/enrolment';
import { authFailureFrom, fail, type AuthResult } from '../model/failures';
import {
  passwordSchema,
  phoneSchema,
  sendSchema,
  signInSchema,
  verifySchema,
  type PasswordInput,
  type PhoneInput,
  type SendInput,
  type SignInInput,
  type VerifyInput,
} from '../model/schemas';
import { withNotice } from '../model/notices';
import { authClient } from './server-client';
import {
  appStart,
  confirmMethod,
  myAccess,
  verifyMethod,
  whatsappSend,
  whatsappStart,
} from './steps';

const client = authClient;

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

  const { email, password, next, captchaToken } = parsed.data;
  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
    options: { captchaToken },
  });
  if (error || !data.user) return fail(error ? authFailureFrom(error) : 'internal');

  if (!(await staffRole(supabase, data.user.id))) {
    await supabase.auth.signOut({ scope: 'local' });
    return fail('not_staff');
  }
  await touchSeen();
  const access = await myAccess(supabase);
  redirect(withNext(access?.has_second_step ? ROUTES.verify : ROUTES.setup, safeNextPath(next)));
}

/** Send a sign-in code on WhatsApp to the stored number (adr 0026). */
export async function sendCode(input: SendInput): Promise<AuthResult<PhoneEnrolment>> {
  const parsed = sendSchema.safeParse(input);
  if (!parsed.success) return fail('session_expired');
  const supabase = await client();
  if (!supabase) return fail('not_configured');
  const result = await whatsappSend(supabase, parsed.data.captchaToken);
  if (!result.ok) return result;
  return { ok: true, data: { maskedPhone: result.data.masked ?? '' } };
}

async function verifyAndGo(input: VerifyInput, enrolment: boolean): Promise<AuthResult> {
  const parsed = verifySchema.safeParse(input);
  if (!parsed.success) return fail('code_wrong');
  const supabase = await client();
  if (!supabase) return fail('not_configured');

  const { method, code, next } = parsed.data;
  const checked = enrolment
    ? await confirmMethod(supabase, method, code)
    : await verifyMethod(supabase, method, code);
  if (!checked.ok) return checked;

  const { data: claims } = await supabase.auth.getClaims();
  const role = claims?.claims.sub ? await staffRole(supabase, claims.claims.sub) : null;
  if (!role) {
    await supabase.auth.signOut({ scope: 'local' });
    return fail('not_staff');
  }
  await touchSeen();
  const destination = destinationAfterSignIn(role, next);
  redirect(enrolment ? withNotice(destination, 'two_step_on') : destination);
}

/** Step two: check the code and open the panel. */
export async function verifyCode(input: VerifyInput): Promise<AuthResult> {
  return verifyAndGo(input, false);
}

/** Set-up: the last code turns two-step sign-in on. */
export async function finishEnrolment(input: VerifyInput): Promise<AuthResult> {
  return verifyAndGo(input, true);
}

/** Start adding an authenticator app: a new key and its QR code, made by two-step-app. */
export async function startTotpEnrolment(): Promise<AuthResult<TotpEnrolment>> {
  const supabase = await client();
  if (!supabase) return fail('not_configured');
  const result = await appStart(supabase);
  if (!result.ok) return result;
  const { secret, qr_svg } = result.data;
  if (!secret || !qr_svg) return fail('internal');
  return { ok: true, data: { qrCode: svgDataUrl(qr_svg), secret: groupSecret(secret) } };
}

/** Start adding WhatsApp: the number is kept as pending on the server and gets a code. */
export async function startPhoneEnrolment(input: PhoneInput): Promise<AuthResult<PhoneEnrolment>> {
  const parsed = phoneSchema.safeParse(input);
  if (!parsed.success) return fail('phone_invalid');
  const supabase = await client();
  if (!supabase) return fail('not_configured');
  const result = await whatsappStart(supabase, parsed.data.phone, parsed.data.captchaToken);
  if (!result.ok) return result;
  return { ok: true, data: { maskedPhone: result.data.masked ?? '' } };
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

  const access = await myAccess(supabase);
  if (access?.strong) {
    const role = await staffRole(supabase, user.id);
    redirect(
      role
        ? withNotice(destinationAfterSignIn(role, null), 'password_saved')
        : `${ROUTES.signIn}?reason=password_saved`,
    );
  }
  redirect(access?.has_second_step ? ROUTES.verify : ROUTES.setup);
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
