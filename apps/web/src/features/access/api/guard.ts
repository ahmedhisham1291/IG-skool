// The route guard for src/proxy.ts: read the session, decide, and build the response with the
// refreshed session cookies and the idle timer.

import 'server-only';
import { isRole } from '@ig-skool/shared';
import { NextResponse, type NextRequest } from 'next/server';

import { logger } from '@/lib/logger';
import { createSupabaseProxyClient, type ProxySupabase } from '@/lib/supabase/proxy';
import { decideAccess, type SessionState } from '../model/decide';
import { SEEN_COOKIE, isIdleExpired, seenCookieOptions, seenCookieValue } from '../model/idle';

function isPrefetch(request: NextRequest): boolean {
  const h = request.headers;
  return (
    h.has('next-router-prefetch') ||
    h.get('purpose') === 'prefetch' ||
    h.get('sec-purpose')?.includes('prefetch') === true
  );
}

async function readSession(
  supabase: ProxySupabase,
  request: NextRequest,
  now: number,
): Promise<SessionState | null> {
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;

  // One database call carries the role and the session's strength (my_access(), adr 0026):
  // strong_session() decides on the server, the aal claim is not used.
  const { data: rows, error } = await supabase.rpc('my_access');
  if (error) logger.error('Could not read the access in the route guard', { reason: error.code });
  const access = rows?.[0];

  let role: SessionState['role'];
  if (error) role = undefined;
  else if (!access) role = null;
  else role = isRole(access.role) ? access.role : null;

  return {
    strong: access?.strong === true,
    hasSecondStep: access?.has_second_step === true,
    role,
    idleExpired: isIdleExpired(request.cookies.get(SEEN_COOKIE)?.value, now),
  };
}

/**
 * Guard one request. `forwardHeaders` are added to the request the page sees (the CSP nonce).
 */
export async function guardRequest(
  request: NextRequest,
  forwardHeaders: Record<string, string>,
): Promise<NextResponse> {
  const now = Date.now();
  const client = createSupabaseProxyClient(request);
  const session = client ? await readSession(client.supabase, request, now) : null;
  const { pathname, search } = request.nextUrl;
  const decision = decideAccess(pathname, search, session);

  if (decision.kind === 'redirect' && decision.signOut && client) {
    await client.supabase.auth.signOut({ scope: 'local' });
  }

  let response: NextResponse;
  if (decision.kind === 'redirect') {
    response = NextResponse.redirect(new URL(decision.to, request.url));
  } else {
    const headers = new Headers(request.headers);
    for (const [key, value] of Object.entries(forwardHeaders)) headers.set(key, value);
    response = NextResponse.next({ request: { headers } });
  }
  if (client) client.applyTo(response);

  if (decision.kind === 'redirect' && decision.signOut) {
    response.cookies.delete(SEEN_COOKIE);
  } else if (decision.kind === 'allow' && decision.touch && !isPrefetch(request)) {
    response.cookies.set(SEEN_COOKIE, seenCookieValue(now), seenCookieOptions);
  }
  return response;
}
