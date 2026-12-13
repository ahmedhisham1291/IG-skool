// Retries with exponential backoff and full jitter: the wait before try n+1 is a random time
// between 0 and min(capMs, baseMs * 2^n), so many phones that failed together do not come back
// on the same second (docs/adr/0031).

export interface RetryPolicy {
  baseMs: number;
  capMs: number;
  /** Tries in all, the first included. */
  maxTries: number;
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

export async function withRetry<T>(run: () => Promise<T>, options: RetryOptions): Promise<T> {
  const { retryable, random = Math.random, sleep: wait = sleep } = options;
  for (let failures = 0; ;) {
    try {
      return await run();
    } catch (error) {
      failures++;
      if (failures >= options.maxTries || !retryable(error)) throw error;
      await wait(backoffMs(failures, options, random));
    }
  }
}
