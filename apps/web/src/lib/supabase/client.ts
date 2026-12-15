// The one Supabase client factory of the panel's server (proxy, server components, server actions,
// route handlers), with the rule for a token refresh that Auth cannot answer (docs/adr/0086).
//
// The panel's server renews every staff session from one address, and Auth limits refreshes per
// address. auth-js 2.120 removes the session when the refresh grant answers 429 once the access
// token has expired, and @supabase/ssr then clears the session cookies; it retries a 5xx or a
// request that got no answer with sleeps for up to about 25 seconds inside the request. Here a
// client sends the refresh grant at most once: a 429, a 5xx or no answer (none before the
// platform would cut the request counts as none) becomes one refusal that auth-js does not
// retry, and the removal of the session that auth-js makes right after it never reaches the
// cookies. For that request the client has no user (no data is read with a stale
// token); the guard shows "busy" and a later request tries again with the same cookies. When the
// proxy met a refusal but the access token still works, it tells the page's clients with a request
// header, and they send no refresh of their own. A refresh token Auth refuses as invalid (400)
// passes through and ends the session as before.

import { createServerClient, type CookieMethodsServer } from '@supabase/ssr';
import type { Database } from '@ig-skool/shared';

import { logger } from '@/lib/logger';
import { authCookieOptions } from './cookies';

export type PanelSupabase = ReturnType<typeof createServerClient<Database>>;
type SignOut = PanelSupabase['auth']['signOut'];
type Cookies = Required<Pick<CookieMethodsServer, 'getAll' | 'setAll'>>;

/**
 * The request header by which the proxy tells the page's clients that this request met a refused
 * refresh. The proxy removes it from every incoming request, so a browser cannot set it.
 */
export const REFRESH_REFUSED_HEADER = 'x-igs-refresh-refused';

export interface Refusal {
  /** Auth's Retry-After in seconds, when it gave one. */
  retryAfterS: number | null;
}

interface Watch {
  refusal: Refusal | null;
  /** auth-js may remove the session next, because of the refusal; set until another request. */
  removalFollows: boolean;
  signingOut: boolean;
}

const watches = new WeakMap<object, Watch>();

/** The refusal this client met (Auth refused the refresh for load or did not answer), or null. */
export function refreshRefusal(client: object): Refusal | null {
  return watches.get(client)?.refusal ?? null;
}

/**
 * How long a refresh may take before it counts as no answer, so the proxy shows "busy" in place
 * of a request the platform cuts. Vercel runs the Next.js proxy as a Node.js function on Fluid
 * compute, whose longest run is 300 seconds (the default on every plan and the most on Hobby; the
 * project sets none): this leaves 15 seconds to write the answer. A refresh Auth completes after
 * the limit has used the refresh token up (docs/adr/0086), so the limit must not cut earlier.
 */
export const REFRESH_TIME_LIMIT_MS = 285_000;

/** An HTTP date as servers send it (IMF-fixdate), such as "Sun, 06 Nov 1994 08:49:37 GMT". */
const HTTP_DATE = /^[A-Z][a-z]{2}, \d{2} [A-Z][a-z]{2} \d{4} \d{2}:\d{2}:\d{2} GMT$/;

/** Retry-After in seconds from either form: a number of seconds or an HTTP date. */
export function retryAfterS(header: string | null, now = Date.now()): number | null {
  const value = header?.trim() ?? '';
  if (/^\d+$/.test(value)) return Number(value);
  const at = HTTP_DATE.test(value) ? Date.parse(value) : Number.NaN;
  return Number.isNaN(at) ? null : Math.max(0, Math.ceil((at - now) / 1000));
}

/** Answers that carry no body. */
const NO_BODY = new Set([101, 204, 205, 304]);

/**
 * The refresh grant, given up after the time limit (the request is aborted too). The body is
 * read within the limit as well, so one that stalls cannot hold the request either.
 */
async function fetchWithin(input: RequestInfo | URL, init?: RequestInit): Promise<Response | null> {
  const controller = new AbortController();
  let timer: ReturnType<typeof setTimeout> | undefined;
  const limit = new Promise<null>((resolve) => {
    timer = setTimeout(() => {
      controller.abort();
      resolve(null);
    }, REFRESH_TIME_LIMIT_MS);
  });
  const signal = init?.signal
    ? AbortSignal.any([init.signal, controller.signal])
    : controller.signal;
  const answer = (async () => {
    const response = await fetch(input, { ...init, signal });
    const body = await response.arrayBuffer();
    return new Response(NO_BODY.has(response.status) ? null : body, {
      status: response.status,
      statusText: response.statusText,
      headers: response.headers,
    });
  })();
  // Aborted after the limit won: that late failure is expected, not unhandled.
  answer.catch(() => undefined);
  try {
    return await Promise.race([answer, limit]);
  } finally {
    clearTimeout(timer);
  }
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
  const refuse = (reason: string, retryAfter: number | null): Response => {
    watch.refusal = { retryAfterS: retryAfter };
    watch.removalFollows = true;
    logger.error('Auth refused a token refresh', { reason });
    return refusal();
  };
  return async (input, init) => {
    if (!isRefreshGrant(input, init)) {
      // A removal after any other request is not the one that follows a refusal.
      watch.removalFollows = false;
      return fetch(input, init);
    }
    if (watch.refusal) {
      // Refused earlier in this request (or the proxy said so): no second refresh, no new log.
      watch.removalFollows = true;
      return refusal();
    }
    let response: Response | null;
    try {
      response = await fetchWithin(input, init);
    } catch {
      return refuse('no_answer', null);
    }
    if (!response) return refuse('time_limit', null);
    if (response.status === 429 || response.status >= 500) {
      await response.body?.cancel();
      return refuse(`status_${response.status}`, retryAfterS(response.headers.get('retry-after')));
    }
    return response;
  };
}

/**
 * A client whose session cookies survive a refused refresh. An explicit sign-out (local or
 * everywhere) still removes them, as it does today. `refused` starts the client as one that met a
 * refusal already: it sends no refresh at all.
 */
export function createPanelClient(
  url: string,
  anonKey: string,
  cookies: Cookies,
  refused = false,
): PanelSupabase {
  const watch: Watch = {
    refusal: refused ? { retryAfterS: null } : null,
    removalFollows: false,
    signingOut: false,
  };
  const client = createServerClient<Database>(url, anonKey, {
    cookieOptions: authCookieOptions,
    global: { fetch: watchedFetch(watch) },
    cookies: {
      getAll: cookies.getAll,
      setAll(list, headers) {
        // A removal is written with an empty value. Only the one auth-js makes right after a
        // refusal is dropped; an explicit sign-out and any later removal go through.
        const keep = watch.removalFollows && !watch.signingOut;
        watch.removalFollows = false;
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
