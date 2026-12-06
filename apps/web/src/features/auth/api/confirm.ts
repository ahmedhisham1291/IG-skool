// The link in an invite or password-reset email lands on /auth/confirm. It proves the email,
// starts a first-step session and sends the user to set a password.

import 'server-only';
import { ROUTES, SEEN_COOKIE, seenCookieOptions, seenCookieValue } from '@/features/access';
import { env } from '@/lib/env';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { cookies } from 'next/headers';

const LINK_TYPES = ['invite', 'recovery'] as const;
type LinkType = (typeof LINK_TYPES)[number];

function isLinkType(value: string | null): value is LinkType {
  return value !== null && (LINK_TYPES as readonly string[]).includes(value);
}

/** Returns the path to go to next. */
export async function confirmEmailLink(params: URLSearchParams): Promise<string> {
  const tokenHash = params.get('token_hash');
  const type = params.get('type');
  const invalid = `${ROUTES.signIn}?reason=link_invalid`;
  if (!env.supabase || !tokenHash || tokenHash.length > 256 || !isLinkType(type)) return invalid;

  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.auth.verifyOtp({ type, token_hash: tokenHash });
  if (error) return invalid;
  (await cookies()).set(SEEN_COOKIE, seenCookieValue(Date.now()), seenCookieOptions);
  return ROUTES.setPassword;
}
