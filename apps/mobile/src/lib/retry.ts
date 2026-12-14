// Retries with exponential backoff and full jitter: the wait before try n+1 is a random time
// between 0 and min(capMs, baseMs * 2^n), so many phones that failed together do not come back
// on the same second (docs/adr/0031). A policy may also set a time budget for all its tries
// (docs/adr/0054): no try or wait starts once it is used, and each try is told the time left.

export interface RetryPolicy {
  baseMs: number;
  capMs: number;
  /** Tries in all, the first included. */
  maxTries: number;
  /** Time for every try and wait together; without it only `maxTries` ends the retries. */
  totalMs?: number;
}

export interface RetryOptions extends RetryPolicy {
  /** Whether a failure is worth another try; others are thrown at once. */
  retryable: (error: unknown) => boolean;
  /** For tests. */
  random?: () => number;
  sleep?: (ms: number) => Promise<void>;
}

export const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

/** The wait before the try after `failures` failed ones (1 for the first retry). */
export function backoffMs(
  failures: number,
  policy: Pick<RetryPolicy, 'baseMs' | 'capMs'>,
  random = Math.random,
): number {
  const ceiling = Math.min(policy.capMs, policy.baseMs * 2 ** Math.max(0, failures - 1));
  return Math.floor(random() * ceiling);
}

/**
 * Runs `run` until it succeeds, fails for good, or the tries or the time budget are used. `run`
 * gets the time left of the budget (undefined without one), to cut its own time limit to it.
 */
export async function withRetry<T>(
  run: (timeLeftMs: number | undefined) => Promise<T>,
  options: RetryOptions,
): Promise<T> {
  const { retryable, random = Math.random, sleep: wait = sleep, totalMs } = options;
  const endAt = totalMs === undefined ? undefined : Date.now() + totalMs;
  const left = () => (endAt === undefined ? undefined : endAt - Date.now());
  for (let failures = 0; ;) {
    try {
      return await run(left());
    } catch (error) {
      failures++;
      if (failures >= options.maxTries || !retryable(error)) throw error;
      const pause = backoffMs(failures, options, random);
      const remaining = left();
      if (remaining !== undefined && remaining - pause <= 0) throw error;
      await wait(pause);
    }
  }
}
