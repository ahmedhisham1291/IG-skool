// Every call to an outside service has a time limit, so a service that hangs cannot hold a
// child's or a parent's request until the platform ends the function. One place for the rule
// and the defaults; each port takes its own limit, and tests pass a tiny one.

export type FetchFn = typeof fetch;

/** The default limit of each outside service, in milliseconds. */
export const TIME_LIMIT_MS = {
  /** A CAPTCHA check sits in front of every sign-in: it must be short. */
  captcha: 5_000,
  /** Monitoring is best-effort and runs in the background. */
  monitoring: 5_000,
  auth: 10_000,
  codeSender: 10_000,
  /** Each call of the service client to the database, Storage and Auth (service_limit.ts). */
  database: 10_000,
  /** The calls that may rightly take longer: a job's batches, Auth's delete of a user. */
  databaseLong: 30_000,
  email: 10_000,
  mux: 10_000,
  push: 10_000,
} as const;

/** The message of a call that ran out of time; log_safe.ts reports it as `time_limit`. */
export function timeLimitMessage(ms: number): string {
  return `fetch: no answer within ${ms} ms`;
}

/** Whether an error's message says a call ran out of time, also when a library wrapped it. */
export const TIME_LIMIT_TEXT = /fetch: no answer within \d+ ms/;

/**
 * `fetchFn` with a time limit. A call that runs out of time is aborted and rejects with a
 * TypeError, as fetch does for a network error, so each port reports it as the failure it
 * already reports for one and callers and answers to clients stay the same.
 */
export function withTimeLimit(fetchFn: FetchFn, ms: number): FetchFn {
  return async (input, init) => {
    const limit = AbortSignal.timeout(ms);
    const signal = init?.signal ? AbortSignal.any([init.signal, limit]) : limit;
    try {
      return await fetchFn(input, { ...init, signal });
    } catch (error) {
      if (limit.aborted) throw new TypeError(timeLimitMessage(ms));
      throw error;
    }
  };
}
