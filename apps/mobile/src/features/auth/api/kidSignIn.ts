// A kid signs in with the one-time code from a parent (adr 0025): kid-sign-in answers the
// tokens of a new session, which the client then keeps in the keychain like any session.
import { AppError, kidSignInRequest, kidSignInResponse } from '@ig-skool/shared';
import { getDeviceId } from '@/lib/deviceId';
import { db, dbError } from '@/lib/db';
import { callFunction } from '@/lib/functions';
import { client } from './client';
import { startSessionOnce } from './spentCode';

/**
 * `captchaToken` is the Turnstile pass while Turnstile is on. A code the server has taken signs in
 * at the next press too, when only the request after it failed (spentCode.ts).
 */
export async function signInWithKidCode(code: string, captchaToken?: string): Promise<void> {
  const body = kidSignInRequest.parse({
    code,
    device_id: await getDeviceId(),
    ...(captchaToken ? { turnstile_token: captchaToken } : {}),
  });
  await startSessionOnce(client, `kid:${body.code}`, () =>
    callFunction('kid-sign-in', body, {
      parse: (data) => {
        const parsed = kidSignInResponse.safeParse(data);
        if (!parsed.success) throw new AppError('internal', 'unexpected kid-sign-in answer');
        return parsed.data;
      },
    }),
  );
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
