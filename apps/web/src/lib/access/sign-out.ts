// Sign out of this browser from a plain form (POST /sign-out), answered by the proxy itself so it
// works whether or not Auth can be reached: the busy page has no script and offers it
// (docs/adr/0086). Auth's own sign-out is tried once, for a short time; this browser's session
// cookies go whatever it answers.

import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';

import { authCookieOptions } from '@/lib/supabase/cookies';
import { createSupabaseProxyClient } from '@/lib/supabase/proxy';
import { ROUTES } from './routes';

/** How long the sign-out waits for Auth before it lets this browser go anyway. */
export const SIGN_OUT_WAIT_MS = 3000;

/** The session cookies @supabase/ssr writes: the token (or its chunks) and the code verifier. */
const SESSION_COOKIE = /^sb-.+-auth-token/;

export function isSignOutRequest(request: NextRequest): boolean {
  return request.method === 'POST' && request.nextUrl.pathname === ROUTES.signOut;
}

function within(work: Promise<unknown>, ms: number): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    void work.then(
      () => {
        clearTimeout(timer);
        resolve();
      },
      () => {
        clearTimeout(timer);
        resolve();
      },
    );
  });
}

export async function signOutResponse(request: NextRequest): Promise<NextResponse> {
  const response = NextResponse.redirect(
    new URL(`${ROUTES.signIn}?reason=signed_out`, request.url),
    303,
  );
  const client = createSupabaseProxyClient(request);
  if (client) {
    // Revokes the refresh token when Auth answers. While Auth refuses, auth-js removes the
    // session without a call; a sign-out that hangs is left behind.
    await within(client.supabase.auth.signOut({ scope: 'local' }), SIGN_OUT_WAIT_MS);
    client.applyTo(response);
  }
  for (const { name } of request.cookies.getAll()) {
    if (SESSION_COOKIE.test(name)) {
      response.cookies.set(name, '', { ...authCookieOptions, maxAge: 0 });
    }
  }
  response.headers.set('cache-control', 'private, no-store');
  return response;
}
