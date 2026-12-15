// The one Supabase client factory of the panel's server (proxy, server components, server actions,
// route handlers), with the rule for a token refresh that Auth cannot answer (docs/adr/0086).
//
// The panel's server renews every staff session from one address, and Auth limits refreshes per
// address. auth-js 2.120 removes the session when the refresh grant answers 429 once the access
// token has expired, and @supabase/ssr then clears the session cookies; it retries a 5xx or a
// request that got no answer with sleeps for up to about 25 seconds inside the request. Here the
// refresh grant is sent once per client: a 429, a 5xx or no answer becomes one refusal that auth-js
// does not retry, and the removal of the session that auth-js makes for it never reaches the
// cookies. For this request the client has no user (no data is read with a stale token); the
// guard shows "busy" and the next request tries again with the same cookies. A refresh token Auth
// refuses as invalid (400) passes through and ends the session as before.

import { createServerClient, type CookieMethodsServer } from '@supabase/ssr';
import type { Database } from '@ig-skool/shared';

import { logger } from '@/lib/logger';
import { authCookieOptions } from './cookies';

export type PanelSupabase = ReturnType<typeof createServerClient<Database>>;
type SignOut = PanelSupabase['auth']['signOut'];
type Cookies = Required<Pick<CookieMethodsServer, 'getAll' | 'setAll'>>;

interface Watch {
  refused: boolean;
  signingOut: boolean;
}

const watches = new WeakMap<object, Watch>();

/** Whether this client met a refresh that Auth refused for load or did not answer. */
export function refreshRefused(client: object): boolean {
  return watches.get(client)?.refused === true;
}

function urlOf(input: RequestInfo | URL): string {
  if (typeof input === 'string') return input;
  return input instanceof URL ? input.href : input.url;
}

/** auth-js asks for a new access token with POST /auth/v1/token?grant_type=refresh_token. */
export function isRefreshGrant(input: RequestInfo | URL, init?: RequestInit): boolean {
  const method = (init?.method ?? 'GET').toUpperCase();
  const url = urlOf(input);
  return (
    method === 'POST' && url.includes('/auth/v1/token') && url.includes('grant_type=refresh_token')
  );
}

/** The answer auth-js gets for a refused refresh: a 429, which it neither retries nor waits on. */
function refusal(): Response {
  return new Response(
    JSON.stringify({ error_code: 'refresh_refused', msg: 'Token refresh refused for load' }),
    { status: 429, headers: { 'content-type': 'application/json' } },
  );
}

function watchedFetch(watch: Watch): typeof fetch {
  const refuse = (reason: string): Response => {
    watch.refused = true;
    logger.error('Auth refused a token refresh', { reason });
    return refusal();
  };
  return async (input, init) => {
    if (!isRefreshGrant(input, init)) return fetch(input, init);
    let response: Response;
    try {
      response = await fetch(input, init);
    } catch {
      return refuse('no_answer');
    }
    if (response.status === 429 || response.status >= 500) {
      await response.body?.cancel();
      return refuse(`status_${response.status}`);
    }
    if (response.ok) watch.refused = false;
    return response;
  };
}

/**
 * A client whose session cookies survive a refused refresh. An explicit sign-out (local or
 * everywhere) still removes them, as it does today.
 */
export function createPanelClient(url: string, anonKey: string, cookies: Cookies): PanelSupabase {
  const watch: Watch = { refused: false, signingOut: false };
  const client = createServerClient<Database>(url, anonKey, {
    cookieOptions: authCookieOptions,
    global: { fetch: watchedFetch(watch) },
    cookies: {
      getAll: cookies.getAll,
      setAll(list, headers) {
        const keep = watch.refused && !watch.signingOut;
        // A removal is written with an empty value; it follows a refusal only from auth-js.
        return cookies.setAll(keep ? list.filter((cookie) => cookie.value !== '') : list, headers);
      },
    },
  });
  const signOut: SignOut = client.auth.signOut.bind(client.auth);
  client.auth.signOut = async (options) => {
    watch.signingOut = options?.scope !== 'others';
    try {
      return await signOut(options);
    } finally {
      watch.signingOut = false;
    }
  };
  watches.set(client, watch);
  return client;
}
