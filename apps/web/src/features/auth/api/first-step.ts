// What both ways of the first step share (docs/adr/0131): the robot check before anything is asked,
// and what follows a right password. Not server actions: only signIn and signInByNumber call them.
import 'server-only';

import { ROUTES, destinationAfterSignIn, safeNextPath, withNext } from '@/lib/access';
import { env } from '@/lib/env';
import type { ServerSupabase } from '@/lib/supabase/server';
import { redirect } from 'next/navigation';

import { fail, type AuthResult } from '../model/failures';
import { withNotice, type NoticeKey } from '../model/notices';
import { forgetSignUpPhone } from './sign-up-phone';
import { claimParentSession, panelAccess } from './steps';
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
  const role = await webRole(supabase, userId, withNext(ROUTES.signIn, safeNextPath(next)));
  if (!role.ok) return role;
  if (!role.data) {
    await supabase.auth.signOut({ scope: 'local' });
    return fail('no_web_access');
  }
  // A number left by a sign-up in this browser may be another person's.
  await forgetSignUpPhone();
  return onward(supabase, next);
}

/**
 * Where a proven first step leads: a parent without a second step (docs/adr/0132) goes in, on
 * their one session; everyone else goes to the code, or to enrol. Unclear reads as "required".
 */
export async function onward(
  supabase: ServerSupabase,
  next: string | null | undefined,
  notice?: NoticeKey,
): Promise<AuthResult> {
  const access = await panelAccess(supabase);
  if (access?.role === 'parent' && access.second_step_required === false) {
    return enterAsParent(supabase, next, notice);
  }
  redirect(withNext(access?.has_second_step ? ROUTES.verify : ROUTES.setup, safeNextPath(next)));
}

/** The parent's proven session becomes the one session, or it ends: never a half-open one. */
export async function enterAsParent(
  supabase: ServerSupabase,
  next: string | null | undefined,
  notice?: NoticeKey,
): Promise<AuthResult> {
  const claimed = await claimParentSession(supabase);
  if (!claimed.ok) {
    await supabase.auth.signOut({ scope: 'local' });
    return claimed;
  }
  const to = destinationAfterSignIn('parent', next);
  redirect(notice ? withNotice(to, notice) : to);
}
