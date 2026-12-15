// What the phone sends while Supabase Auth refuses token refreshes for load (docs/adr/0077).
//
// Auth limits refreshes per client address, and a school behind one address can reach the limit
// at the start of a lesson. auth-js treats a 429 like a refused refresh token: once the access
// token has expired it removes the session, and a kid would need a new code from a parent. Here a
// 429 to the refresh grant fails like a lost connection instead, which auth-js keeps the session
// for and tries again later; and until a pause has passed, further refreshes fail on the phone
// without a request, so the retries of auth-js never become a burst against a limiter that
// refills slowly. A refresh token that Auth refuses as invalid (400) still ends the session.
//
// While the refresh waits, the access token may have expired and the client would send the
// publishable key in its place: Postgres would then answer as nobody (an RPC such as
// strong_session() says false, which signs a kid out), not as the kid. So while someone is signed
// in, a database, function or storage request without the user's token is not sent either, and
// fails like a lost connection: screens show their retry state until the refresh succeeds.

import { urlOf } from './timedFetch';

type Fetch = (input: RequestInfo | URL, init?: RequestInit) => Promise<Response>;

/** The pause after the first refusal; it doubles with each refusal in a row, up to the cap. */
export const REFRESH_PAUSE_BASE_MS = 60_000;
export const REFRESH_PAUSE_CAP_MS = 10 * 60_000;
/** A Retry-After longer than this is cut to it. */
export const RETRY_AFTER_CAP_MS = 30 * 60_000;

/** The message of a request that was not sent; `dbError` reads it as a lost connection. */
export const NOT_SENT = 'Network request failed: the session is being renewed';

function notSent(): Error {
  return new TypeError(NOT_SENT);
}

/** auth-js asks for a new access token with POST /auth/v1/token?grant_type=refresh_token. */
export function isRefreshGrant(input: RequestInfo | URL, init?: RequestInit): boolean {
  const method = (init?.method ?? 'GET').toUpperCase();
  const url = urlOf(input);
  return (
    method === 'POST' && url.includes('/auth/v1/token') && url.includes('grant_type=refresh_token')
  );
}

/** Retry-After in milliseconds: seconds or an HTTP date; null when missing or unreadable. */
export function retryAfterMs(header: string | null, now: number): number | null {
  if (!header) return null;
  const value = header.trim();
  if (/^\d+$/.test(value)) return Number(value) * 1000;
  const at = Date.parse(value);
  return Number.isNaN(at) ? null : Math.max(0, at - now);
}

/**
 * The pause after `refusals` refusals in a row: a random time between half and all of
 * min(cap, base * 2^(refusals - 1)), so phones refused together come back spread out. When Auth
 * asks for a longer wait with Retry-After, the pause is that wait plus the same random spread, so
 * the phones behind one address do not all come back in the same second either.
 */
export function refreshPauseMs(
  refusals: number,
  retryAfter: number | null,
  random: () => number = Math.random,
): number {
  const ceiling = Math.min(
    REFRESH_PAUSE_CAP_MS,
    REFRESH_PAUSE_BASE_MS * 2 ** Math.max(0, refusals - 1),
  );
  const spread = (random() * ceiling) / 2;
  const asked = Math.min(retryAfter ?? 0, RETRY_AFTER_CAP_MS);
  const jittered = Math.floor(ceiling / 2 + spread);
  return jittered >= asked ? jittered : Math.floor(asked + spread);
}

export interface Clock {
  now: () => number;
  random: () => number;
}

const realClock: Clock = { now: () => Date.now(), random: Math.random };

/** Wraps `next` so a refresh refused for load keeps the session and is not repeated at once. */
export function refreshGate(next: Fetch, clock: Clock = realClock): Fetch {
  let refusals = 0;
  let pausedUntil = 0;
  return async (input, init) => {
    if (!isRefreshGrant(input, init)) return next(input, init);
    if (clock.now() < pausedUntil) throw notSent();
    const response = await next(input, init);
    if (response.status === 429) {
      refusals += 1;
      const now = clock.now();
      const pause = refreshPauseMs(
        refusals,
        retryAfterMs(response.headers.get('retry-after'), now),
        clock.random,
      );
      pausedUntil = now + pause;
      throw notSent();
    }
    if (response.ok) {
      refusals = 0;
      pausedUntil = 0;
    }
    return response;
  };
}

const USER_PATHS = ['/rest/v1/', '/functions/v1/', '/storage/v1/'];

export interface SignedInGuardOptions {
  /** The project's address. */
  url: string;
  /** The publishable key, which the client sends in place of a missing user token. */
  anonKey: string;
  /** Whether the app has someone signed in. */
  signedIn: () => boolean;
}

/** An address as its normalised origin (host in lower case, no default port) and its path. */
function place(address: string): { origin: string; path: string } | null {
  try {
    const url = new URL(address);
    return { origin: url.origin, path: url.pathname };
  } catch {
    return null;
  }
}

/** Wraps `next` so that, while someone is signed in, no request goes out as nobody. */
export function signedInGuard(next: Fetch, options: SignedInGuardOptions): Fetch {
  const base = place(options.url);
  const basePath = base?.path.replace(/\/+$/, '') ?? '';
  return (input, init) => {
    const target = place(urlOf(input));
    const ours =
      base !== null &&
      target?.origin === base.origin &&
      USER_PATHS.some((path) => target.path.startsWith(basePath + path));
    if (ours && options.signedIn()) {
      const auth = new Headers(init?.headers).get('authorization');
      if (!auth || auth === `Bearer ${options.anonKey}`) return Promise.reject(notSent());
    }
    return next(input, init);
  };
}
