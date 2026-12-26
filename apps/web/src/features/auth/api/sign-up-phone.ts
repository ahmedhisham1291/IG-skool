// The WhatsApp number a parent types at sign-up, kept until its own step after the email code
// (docs/adr/0130): a first-party cookie the browser cannot read, for 15 minutes. It only fills the
// number field of the set-up page; the number counts after its code. It goes with every path: the
// code's action redirects to the set-up page, and Next renders that page inside the action's own
// request, which comes from the sign-up page. A cookie for the set-up path alone is not in it.
import 'server-only';
import { readPhone } from '@ig-skool/shared';
import { cookies } from 'next/headers';

const NAME = 'ig-sign-up-phone';

export async function keepSignUpPhone(phone: string): Promise<void> {
  (await cookies()).set(NAME, phone, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 15 * 60,
    path: '/',
  });
}

export async function readSignUpPhone(): Promise<string | undefined> {
  return readPhone((await cookies()).get(NAME)?.value ?? '') ?? undefined;
}

/** The number has served: its own step is done, or the parent signed out. */
export async function forgetSignUpPhone(): Promise<void> {
  (await cookies()).delete(NAME);
}
