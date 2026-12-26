'use server';

// The button of the emailed link page (/auth/confirm). It proves the email, starts a first-step
// session and sends the user on to set a password. A GET of the page never calls this, so a mail
// scanner that fetches the link leaves the token unused (review E-2, adr 0059). The token is
// never logged.

import { ROUTES, isStaffRole } from '@/lib/access';
import { redirect } from 'next/navigation';

import { emailLinkSchema, type EmailLink } from '../model/email-link';
import { authClient } from './server-client';
import { webRole } from './web-role';

const INVALID = `${ROUTES.signIn}?reason=link_invalid`;
const REFUSED = `${ROUTES.signIn}?reason=refused`;

export async function confirmEmailLink(input: EmailLink): Promise<never> {
  const parsed = emailLinkSchema.safeParse(input);
  const supabase = parsed.success ? await authClient() : null;
  if (!parsed.success || !supabase) redirect(INVALID);

  const { type, tokenHash } = parsed.data;
  const { data, error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
  const userId = data?.user?.id;
  if (error || !userId) redirect(INVALID);

  // Links are for staff only (parents get codes): a parent's or a kid's link opens nothing here.
  if (!isStaffRole(await webRole(supabase, userId))) {
    await supabase.auth.signOut({ scope: 'local' });
    redirect(REFUSED);
  }
  redirect(ROUTES.setPassword);
}
