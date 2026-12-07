// A kid signs in with the one-time code from a parent (adr 0024): kid-sign-in answers the
// tokens of a new session, which the client then keeps in the keychain like any session.
import { AppError, kidSignInRequest, kidSignInResponse } from '@ig-skool/shared';
import { getDeviceId } from '@/lib/deviceId';
import { db, dbError } from '@/lib/db';
import { callFunction } from '@/lib/functions';
import { check, client } from './client';

/** `captchaToken` is the Turnstile pass while Turnstile is on. */
export async function signInWithKidCode(code: string, captchaToken?: string): Promise<void> {
  const body = kidSignInRequest.parse({
    code,
    device_id: await getDeviceId(),
    ...(captchaToken ? { turnstile_token: captchaToken } : {}),
  });
  const tokens = await callFunction('kid-sign-in', body, {
    parse: (data) => {
      const parsed = kidSignInResponse.safeParse(data);
      if (!parsed.success) throw new AppError('internal', 'unexpected kid-sign-in answer');
      return parsed.data;
    },
  });
  check(await client().auth.setSession(tokens));
}

/**
 * Whether this kid session is still the registered one (strong_session() on the server). False
 * after another device signed in with a new code, or after the parent signed this device out.
 */
export async function isRegisteredKidSession(): Promise<boolean> {
  const { data, error } = await db().rpc('strong_session');
  if (error) throw dbError(error, 'strong_session');
  return data === true;
}
