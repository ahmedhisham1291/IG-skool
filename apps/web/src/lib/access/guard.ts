// The route guard for src/proxy.ts: read the session, decide, and build the response with the
// refreshed session cookies. The idle timer is kept on the server (panel_access(), adr 0049).

import 'server-only';
import { NextResponse, type NextRequest } from 'next/server';

import { logger } from '@/lib/logger';
import { REFRESH_REFUSED_HEADER, refreshRefusal } from '@/lib/supabase/client';
import { createSupabaseProxyClient, type ProxySupabase } from '@/lib/supabase/proxy';
import { admittedRole } from './admitted';
import { busyDelayS, busyResponse } from './busy';
import { decideAccess, type SessionState } from './decide';
import { isSignOutRequest, signOutResponse } from './sign-out';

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
): Promise<SessionState | null> {
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (!claims?.sub) return null;

  // One database call carries the role, the session's strength (adr 0026) and whether it has been
  // idle past the limit (adr 0049). A request is activity and refreshes it; a prefetch is not.
  const { data: rows, error } = await supabase.rpc('panel_access', {
    p_touch: !isPrefetch(request),
  });
  if (error) logger.error('Could not read the access in the route guard', { reason: error.code });
  const access = rows?.[0];

  let role: SessionState['role'];
  if (error) role = undefined;
  else if (!access) role = null;
  else role = admittedRole(access.role);

  return {
    strong: access?.strong === true,
    hasSecondStep: access?.has_second_step === true,
    role,
    idleExpired: access?.idle_expired === true,
    // Only a clear "no" lets a parent go without one.
    secondStepRequired: access?.second_step_required !== false,
    replaced: access?.replaced === true,
  };
}

/**
 * Guard one request. `forwardHeaders` are added to the request the page sees (the CSP nonce).
 */
export async function guardRequest(
  request: NextRequest,
  forwardHeaders: Record<string, string>,
): Promise<NextResponse> {
  // Signing out needs no session and never waits on Auth, so it works on the busy page too.
  if (isSignOutRequest(request)) return signOutResponse(request);
  const client = createSupabaseProxyClient(request);
  const session = client ? await readSession(client.supabase, request) : null;
  // Auth refused to renew the session for load (docs/adr/0086): the person stays signed in with
  // the same cookies, nothing is read for them, and a later request tries again.
  const refusal = client ? refreshRefusal(client.supabase) : null;
  if (!session && client && refusal) {
    return client.applyTo(busyResponse(forwardHeaders['x-nonce'], busyDelayS(refusal.retryAfterS)));
  }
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
    // Only the proxy says whether this request met a refused refresh; never the browser.
    headers.delete(REFRESH_REFUSED_HEADER);
    if (refusal) headers.set(REFRESH_REFUSED_HEADER, '1');
    response = NextResponse.next({ request: { headers } });
  }
  if (client) client.applyTo(response);
  return response;
}
