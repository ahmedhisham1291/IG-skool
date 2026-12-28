'use server';

// The button of the emailed link page (/auth/confirm). It proves the email, starts a first-step
// session and sends the user on to set a password. A GET of the page never calls this, so a mail
// scanner that fetches the link leaves the token unused (review E-2, adr 0059). The token is
// never logged.

import { ROUTES } from '@/lib/access';
import { env } from '@/lib/env';
import { redirect } from 'next/navigation';

import { emailLinkSchema, type EmailLink } from '../model/email-link';
import type { FailedAuth } from '../model/failures';
import { authClient } from './server-client';
import { webRole } from './web-role';

const INVALID = `${ROUTES.signIn}?reason=link_invalid`;
const REFUSED = `${ROUTES.signIn}?reason=refused`;
const NOT_OPEN = `${ROUTES.signIn}?reason=parents_closed`;

/** Redirects, except when the token is spent and the role could not be read. */
export async function confirmEmailLink(input: EmailLink): Promise<FailedAuth> {
  const parsed = emailLinkSchema.safeParse(input);
  const supabase = parsed.success ? await authClient() : null;
  if (!parsed.success || !supabase) redirect(INVALID);

  const { type, tokenHash, forParent } = parsed.data;
  // Before the token is spent: the same link works once the parent area is open.
  if (forParent && !env.parentWeb) redirect(NOT_OPEN);
  const { data, error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
  const userId = data?.user?.id;
  if (error || !userId) redirect(INVALID);

  // Staff and parents an admin invited (docs/adr/0130). A kid, a disabled account, and a parent
  // while the parent area is off (PARENT_WEB) are signed out again.
  const role = await webRole(supabase, userId, ROUTES.setPassword);
  if (!role.ok) return role;
  if (!role.data) {
    await supabase.auth.signOut({ scope: 'local' });
    redirect(REFUSED);
  }
  redirect(ROUTES.setPassword);
}
