'use server';

// Server actions of the sign-in flow. They run on the server only, so the session cookies stay
// httpOnly and no token ever reaches the browser. Every input is parsed again here; the
// browser's checks are only for comfort.

import { ROUTES, destinationAfterSignIn, safeNextPath, withNext } from '@/lib/access';
import { redirect } from 'next/navigation';

import {
  groupSecret,
  svgDataUrl,
  type PhoneEnrolment,
  type TotpEnrolment,
} from '../model/enrolment';
import { fail, type AuthResult } from '../model/failures';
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
import { failedAuthCall, fault } from './failure-from';
import { afterFirstStep, enterAsParent, missesRobotCheck, onward } from './first-step';
import { authClient } from './server-client';
import { forgetSignUpPhone } from './sign-up-phone';
import { webRole } from './web-role';
import {
  appStart,
  confirmMethod,
  panelAccess,
  verifyMethod,
  whatsappSend,
  whatsappStart,
} from './steps';

const client = authClient;

/**
 * Step one by email: Auth checks the robot pass and the password. The way by WhatsApp number is an
 * action of its own (signInByNumber), so no value sent here chooses which checks run.
 */
export async function signIn(input: SignInInput): Promise<AuthResult> {
  const parsed = signInSchema.safeParse(input);
  if (!parsed.success) return fail('invalid_credentials');
  const { email, password, next, captchaToken } = parsed.data;
  if (missesRobotCheck(captchaToken)) return fail('captcha_failed');
  const supabase = await client();
  if (!supabase) return fault('not_configured');

  const { data, error } = await supabase.auth.signInWithPassword({
    email,
    password,
    options: { captchaToken },
  });
  // Auth says this only after the right password, so it tells a stranger nothing.
  if (error?.code === 'email_not_confirmed') return fail('email_unconfirmed');
  if (error || !data.user) return failedAuthCall(error);
  return afterFirstStep(supabase, data.user.id, next);
}

/** Send a sign-in code on WhatsApp to the stored number (adr 0026). */
export async function sendCode(input: SendInput): Promise<AuthResult<PhoneEnrolment>> {
  const parsed = sendSchema.safeParse(input);
  if (!parsed.success) return fail('session_expired');
  const supabase = await client();
  if (!supabase) return fault('not_configured');
  const result = await whatsappSend(supabase, parsed.data.captchaToken);
  if (!result.ok) return result;
  return { ok: true, data: { maskedPhone: result.data.masked ?? '' } };
}

async function verifyAndGo(input: VerifyInput, enrolment: boolean): Promise<AuthResult> {
  const parsed = verifySchema.safeParse(input);
  if (!parsed.success) return fail('code_wrong');
  const supabase = await client();
  if (!supabase) return fault('not_configured');

  const { method, code, next } = parsed.data;
  const checked = enrolment
    ? await confirmMethod(supabase, method, code)
    : await verifyMethod(supabase, method, code);
  if (!checked.ok) return checked;

  // The session is strong now: the sign-in page's guard sends it on once the role can be read.
  const goOn = withNext(ROUTES.signIn, safeNextPath(next));
  const { data: claims, error: claimsError } = await supabase.auth.getClaims();
  if (claimsError) return { ...failedAuthCall(claimsError), goOn };
  const userId = claims?.claims.sub;
  const read = userId ? await webRole(supabase, userId, goOn) : null;
  if (read && !read.ok) return read;
  const role = read?.data;
  if (!role) {
    await supabase.auth.signOut({ scope: 'local' });
    return fail('no_web_access');
  }
  if (enrolment) await forgetSignUpPhone();
  if (role === 'parent') {
    return enterAsParent(supabase, next, enrolment ? 'two_step_on' : undefined);
  }
  const destination = destinationAfterSignIn(role, next);
  redirect(enrolment ? withNotice(destination, 'two_step_on') : destination);
}

/** Step two: check the code and open the panel, or the parent's area. */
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
  if (!supabase) return fault('not_configured');
  const result = await appStart(supabase);
  if (!result.ok) return result;
  const { secret, qr_svg } = result.data;
  if (!secret || !qr_svg) return fault('internal');
  return { ok: true, data: { qrCode: svgDataUrl(qr_svg), secret: groupSecret(secret) } };
}

/** Start adding WhatsApp: the number is kept as pending on the server and gets a code. */
export async function startPhoneEnrolment(input: PhoneInput): Promise<AuthResult<PhoneEnrolment>> {
  const parsed = phoneSchema.safeParse(input);
  if (!parsed.success) return fail('phone_invalid');
  const supabase = await client();
  if (!supabase) return fault('not_configured');
  const result = await whatsappStart(supabase, parsed.data.phone, parsed.data.captchaToken);
  if (!result.ok) return result;
  return { ok: true, data: { maskedPhone: result.data.masked ?? '' } };
}

/** Set a password (an invited teacher, or after a reset code). Signs out every other session. */
export async function setPassword(input: PasswordInput): Promise<AuthResult> {
  const supabase = await client();
  if (!supabase) return fault('not_configured');

  const { data: userData, error: userError } = await supabase.auth.getUser();
  if (userError || !userData.user) return fail('session_expired');
  const user = userData.user;
  const { data: profile } = await supabase
    .from('profiles')
    .select('display_name, username')
    .eq('id', user.id)
    .maybeSingle();
  const parsed = passwordSchema({
    email: user.email,
    firstName: profile?.display_name,
    username: profile?.username,
  }).safeParse(input);
  if (!parsed.success) return fail('weak_password');

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  // The same one again is a second try after only the sign-out below failed.
  if (error && error.code !== 'same_password') return failedAuthCall(error);
  // A password is only this person's own once every other session has ended.
  const others = await supabase.auth.signOut({ scope: 'others' });
  if (others.error) return failedAuthCall(others.error);

  const access = await panelAccess(supabase);
  if (access?.strong) {
    const role = await webRole(supabase, user.id, ROUTES.signIn);
    if (!role.ok) return role;
    redirect(
      role.data
        ? withNotice(destinationAfterSignIn(role.data, null), 'password_saved')
        : `${ROUTES.signIn}?reason=password_saved`,
    );
  }
  return onward(supabase, null, 'password_saved');
}

/**
 * Sign out of this browser. `reason` picks the message on the sign-in page; anything but 'idle'
 * (a form's FormData included) means a plain sign-out.
 */
export async function signOut(reason?: unknown): Promise<void> {
  const supabase = await client();
  if (supabase) await supabase.auth.signOut({ scope: 'local' });
  await forgetSignUpPhone();
  redirect(`${ROUTES.signIn}?reason=${reason === 'idle' ? 'idle' : 'signed_out'}`);
}

/** The page is in use: keep the session from timing out (never revives an idle one). */
export async function keepAlive(): Promise<void> {
  const supabase = await client();
  if (!supabase) return;
  const { data } = await supabase.auth.getClaims();
  if (data?.claims.sub) await panelAccess(supabase);
}
