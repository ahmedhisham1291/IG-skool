import { backoffMs, withRetry } from '../retry';

const policy = { baseMs: 1000, capMs: 8000, maxTries: 4 };

describe('backoffMs', () => {
  it('doubles the ceiling up to the cap, with full jitter', () => {
    expect([1, 2, 3, 4, 5].map((n) => backoffMs(n, policy, () => 0.999))).toEqual([
      999, 1998, 3996, 7992, 7992,
    ]);
    expect(backoffMs(3, policy, () => 0)).toBe(0);
    expect(backoffMs(3, policy, () => 0.5)).toBe(2000);
  });
});

describe('withRetry', () => {
  const waits: number[] = [];
  const options = {
    ...policy,
    retryable: (e: unknown) => e === 'timeout',
    random: () => 0.5,
    sleep: async (ms: number) => {
      waits.push(ms);
    },
  };
  beforeEach(() => waits.splice(0));

  it('tries again after a timed-out first request', async () => {
    const run = jest.fn().mockRejectedValueOnce('timeout').mockResolvedValueOnce('ok');
    await expect(withRetry(run, options)).resolves.toBe('ok');
    expect(run).toHaveBeenCalledTimes(2);
    expect(waits).toEqual([500]);
  });

  it('stops at once on a failure that is not worth another try', async () => {
    const run = jest.fn().mockRejectedValue('refused');
    await expect(withRetry(run, options)).rejects.toBe('refused');
    expect(run).toHaveBeenCalledTimes(1);
  });

  it('gives up after maxTries', async () => {
    const run = jest.fn().mockRejectedValue('timeout');
    await expect(withRetry(run, options)).rejects.toBe('timeout');
    expect(run).toHaveBeenCalledTimes(4);
    expect(waits).toEqual([500, 1000, 2000]);
  });

  it('stops when the time budget is used, and gives the last try only what is left', async () => {
    jest.useFakeTimers();
    try {
      const limits: (number | undefined)[] = [];
      const run = jest.fn(
        (limit?: number) =>
          new Promise<never>((_, reject) => {
            limits.push(limit);
            setTimeout(() => reject('timeout'), Math.min(20_000, limit ?? 20_000));
          }),
      );
      let outcome: unknown = 'still running';
      void withRetry(run, {
        baseMs: 1000,
        capMs: 1000,
        maxTries: 10,
        totalMs: 50_000,
        retryable: (e: unknown) => e === 'timeout',
        random: () => 0,
        sleep: async () => undefined,
      }).catch((e: unknown) => {
        outcome = e;
      });
      await jest.advanceTimersByTimeAsync(50_000);
      expect(outcome).toBe('timeout');
      expect(limits).toEqual([50_000, 30_000, 10_000]);
    } finally {
      jest.useRealTimers();
    }
  });
});
