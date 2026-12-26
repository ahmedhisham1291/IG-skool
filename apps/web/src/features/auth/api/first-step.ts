// What both ways of the first step share (docs/adr/0130): the robot check before anything is asked,
// and what follows a right password. Not server actions: only signIn and signInByNumber call them.
import 'server-only';

import { ROUTES, safeNextPath, withNext } from '@/lib/access';
import { env } from '@/lib/env';
import type { ServerSupabase } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

import { fail, type AuthResult } from '../model/failures';
import { forgetSignUpPhone } from './sign-up-phone';
import { panelAccess } from './steps';
import { webRole } from './web-role';

/** While Turnstile is on, a try without its pass goes no further. Auth or our function checks it. */
export function missesRobotCheck(captchaToken: string | undefined): boolean {
  return env.turnstile !== null && !captchaToken;
}

/** The password was right: on to the code, or to enrol a second step; a kid is signed out. */
export async function afterFirstStep(
  supabase: ServerSupabase,
  userId: string,
  next: string | undefined,
): Promise<AuthResult> {
  if (!(await webRole(supabase, userId))) {
    await supabase.auth.signOut({ scope: 'local' });
    return fail('no_web_access');
  }
  // A number left by a sign-up in this browser may be another person's.
  await forgetSignUpPhone();
  const access = await panelAccess(supabase);
  redirect(withNext(access?.has_second_step ? ROUTES.verify : ROUTES.setup, safeNextPath(next)));
}
