// The time limit of every call the service client makes to the database, Storage and Auth
// (docs/adr/0128). A stuck call fails as the shared `internal` error well before the phone
// gives up (15 s, 20 s for deleting a family), so the phone's repeat starts clean. The few
// calls that may rightly take longer are named here, once.
import { type FetchFn, TIME_LIMIT_MS, timeLimitMessage, withTimeLimit } from './time_limit.ts';

/**
 * `request`: a function a phone or the panel waits for. `job`: the publishing workflow and the
 * scheduled functions, whose batch calls nobody waits for.
 */
export type ServiceTier = 'request' | 'job';

export interface ServiceLimits {
  /** Every call of a request. */
  call: number;
  /** Every call of a job, and the long single calls of a request. */
  long: number;
}

export const SERVICE_LIMITS_MS: ServiceLimits = {
  call: TIME_LIMIT_MS.database,
  long: TIME_LIMIT_MS.databaseLong,
};

/** Auth's delete of a user: it cascades through every table that holds the user's rows. */
const AUTH_USER_DELETE = /\/auth\/v1\/admin\/users\/[^/?]+$/;

/** The limit of one call, by tier, method and address. */
export function serviceCallLimitMs(
  tier: ServiceTier,
  method: string,
  url: string,
  limits: ServiceLimits = SERVICE_LIMITS_MS,
): number {
  if (tier === 'job') return limits.long;
  const path = url.split('?')[0] ?? url;
  if (method.toUpperCase() === 'DELETE' && AUTH_USER_DELETE.test(path)) return limits.long;
  return limits.call;
}

function describe(input: RequestInfo | URL, init?: RequestInit): { method: string; url: string } {
  if (input instanceof Request) return { method: init?.method ?? input.method, url: input.url };
  return { method: init?.method ?? 'GET', url: String(input) };
}

/**
 * `fetchFn` with the limit of each call. A call out of time is aborted (the connection is
 * released) and rejects as an AbortError, which supabase-js does not try again and reports
 * with the message `fetch: no answer within N ms`; safeFailure logs it as `time_limit`.
 */
export function serviceFetch(
  tier: ServiceTier,
  fetchFn: FetchFn = fetch,
  limits: ServiceLimits = SERVICE_LIMITS_MS,
): FetchFn {
  return async (input, init) => {
    const { method, url } = describe(input, init);
    const ms = serviceCallLimitMs(tier, method, url, limits);
    try {
      return await withTimeLimit(fetchFn, ms)(input, init);
    } catch (error) {
      if (error instanceof TypeError && error.message === timeLimitMessage(ms))
        throw new DOMException(error.message, 'AbortError');
      throw error;
    }
  };
}
